import "server-only";
import { createHash } from "crypto";
import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import { createId } from "./id";

export type UploadKind = "image" | "document";

const LIMITS: Record<UploadKind, number> = { image: 5 * 1024 * 1024, document: 10 * 1024 * 1024 };

const SIGNATURES: { mime: string; ext: string; kind: UploadKind; test: (b: Buffer) => boolean }[] = [
  { mime: "image/jpeg", ext: "jpg", kind: "image", test: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  { mime: "image/png", ext: "png", kind: "image", test: (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) },
  { mime: "image/gif", ext: "gif", kind: "image", test: (b) => b.subarray(0, 4).toString("ascii") === "GIF8" },
  { mime: "image/webp", ext: "webp", kind: "image", test: (b) => b.subarray(0, 4).toString("ascii") === "RIFF" && b.subarray(8, 12).toString("ascii") === "WEBP" },
  { mime: "application/pdf", ext: "pdf", kind: "document", test: (b) => b.subarray(0, 5).toString("ascii") === "%PDF-" },
];

export const MIME_BY_EXT: Record<string, string> = Object.fromEntries(SIGNATURES.map((s) => [s.ext, s.mime]));

export class UploadError extends Error {}

/** Checks real file bytes (not the client-supplied type) and size. */
export function inspectUpload(buf: Buffer, kind: UploadKind) {
  if (buf.length === 0) throw new UploadError("The file is empty");
  if (buf.length > LIMITS[kind])
    throw new UploadError(`Files must be under ${LIMITS[kind] / 1024 / 1024} MB`);
  const sig = SIGNATURES.find((s) => s.test(buf));
  if (!sig || (kind === "image" && sig.kind !== "image"))
    throw new UploadError(kind === "image" ? "Upload a JPG, PNG, WebP or GIF image" : "Upload a PDF or an image");
  return sig;
}

export const uploadDir = () => path.resolve(process.env.UPLOAD_DIR ?? "uploads");

export function storageDriver(): "cloudinary" | "supabase" | "local" {
  if (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET) return "cloudinary";
  if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) return "supabase";
  return "local";
}

export async function storeFile(userId: string, buf: Buffer, kind: UploadKind): Promise<string> {
  const sig = inspectUpload(buf, kind);
  const key = `${userId}/${createId()}.${sig.ext}`;
  const driver = storageDriver();

  if (driver === "cloudinary") {
    const cloud = process.env.CLOUDINARY_CLOUD_NAME!;
    const timestamp = Math.floor(Date.now() / 1000).toString();
    const folder = `foliocraft/${userId}`;
    const publicId = key.split("/")[1].replace(/\.\w+$/, "");
    const toSign = `folder=${folder}&public_id=${publicId}&timestamp=${timestamp}${process.env.CLOUDINARY_API_SECRET}`;
    const form = new FormData();
    form.append("file", new Blob([new Uint8Array(buf)], { type: sig.mime }));
    form.append("api_key", process.env.CLOUDINARY_API_KEY!);
    form.append("timestamp", timestamp);
    form.append("folder", folder);
    form.append("public_id", publicId);
    form.append("signature", createHash("sha1").update(toSign).digest("hex"));
    const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/${sig.kind === "image" ? "image" : "raw"}/upload`, { method: "POST", body: form });
    if (!res.ok) throw new Error(`Cloudinary upload failed: ${res.status} ${await res.text()}`);
    return ((await res.json()) as { secure_url: string }).secure_url;
  }

  if (driver === "supabase") {
    const base = process.env.SUPABASE_URL!.replace(/\/$/, "");
    const bucket = process.env.SUPABASE_BUCKET ?? "foliocraft";
    const res = await fetch(`${base}/storage/v1/object/${bucket}/${key}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
        "Content-Type": sig.mime,
        "x-upsert": "false",
      },
      body: new Uint8Array(buf),
    });
    if (!res.ok) throw new Error(`Supabase upload failed: ${res.status} ${await res.text()}`);
    return `${base}/storage/v1/object/public/${bucket}/${key}`;
  }

  const full = path.join(uploadDir(), key);
  await mkdir(path.dirname(full), { recursive: true });
  await writeFile(full, buf);
  return `/api/files/${key}`;
}

export async function readLocalFile(segments: string[]) {
  if (segments.length !== 2 || !/^[a-z0-9]+$/i.test(segments[0]) || !/^[a-z0-9]+\.(jpg|png|gif|webp|pdf)$/i.test(segments[1]))
    return null;
  const root = uploadDir();
  const full = path.resolve(root, ...segments);
  if (!full.startsWith(root + path.sep)) return null;
  try {
    const data = await readFile(full);
    const ext = segments[1].split(".").pop()!.toLowerCase();
    return { data, mime: MIME_BY_EXT[ext] ?? "application/octet-stream" };
  } catch {
    return null;
  }
}
