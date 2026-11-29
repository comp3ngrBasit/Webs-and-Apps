import { HttpError, json, requireApiUser, route } from "@/lib/api";
import { rateLimit } from "@/lib/rate-limit";
import { storeFile, UploadError, type UploadKind } from "@/lib/storage";

export const POST = route(async (req) => {
  const user = await requireApiUser();
  if (!rateLimit(`upload:${user.id}`, 60, 10 * 60e3).ok) throw new HttpError(429, "Upload limit reached. Try again in a few minutes.");
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  const kind = (form?.get("kind") === "document" ? "document" : "image") as UploadKind;
  if (!(file instanceof File)) throw new HttpError(400, "Choose a file to upload");
  try {
    const buf = Buffer.from(await file.arrayBuffer());
    const url = await storeFile(user.id, buf, kind);
    return json({ url, name: file.name.slice(0, 200) }, 201);
  } catch (e) {
    if (e instanceof UploadError) throw new HttpError(422, e.message);
    throw e;
  }
});
