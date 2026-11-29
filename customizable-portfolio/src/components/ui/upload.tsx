"use client";

import { useRef, useState } from "react";
import { FileText, ImagePlus, Loader2, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { uploadFile } from "@/lib/client";
import { cx } from "@/lib/format";

const ACCEPT_IMG = "image/jpeg,image/png,image/webp,image/gif";

function useUploader(kind: "image" | "document") {
  const [busy, setBusy] = useState(false);
  const run = async (files: File[]) => {
    setBusy(true);
    const out: { url: string; name: string }[] = [];
    for (const f of files) {
      const limit = kind === "image" ? 5 : 10;
      if (f.size > limit * 1024 * 1024) {
        toast.error(`${f.name} is larger than ${limit} MB`);
        continue;
      }
      try {
        out.push(await uploadFile(f, kind));
      } catch (e) {
        toast.error(`${f.name}: ${(e as Error).message}`);
      }
    }
    setBusy(false);
    return out;
  };
  return { busy, run };
}

export function ImageUpload({
  value, onChange, label, aspect = "aspect-[16/9]", rounded = false, hint,
}: { value: string | null; onChange: (url: string | null) => void; label: string; aspect?: string; rounded?: boolean; hint?: string }) {
  const input = useRef<HTMLInputElement>(null);
  const { busy, run } = useUploader("image");
  const [over, setOver] = useState(false);
  const handle = async (files: FileList | null) => {
    if (!files?.length) return;
    const [r] = await run([files[0]]);
    if (r) onChange(r.url);
  };
  return (
    <div>
      <span className="field-label">{label}</span>
      <div
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); handle(e.dataTransfer.files); }}
        className={cx(
          "group relative overflow-hidden border border-dashed transition-colors",
          rounded ? "h-28 w-28 rounded-full" : `${aspect} w-full rounded-md`,
          over ? "border-accent bg-accent/5" : "border-line bg-bg-2 hover:border-fg/30",
        )}
      >
        {value ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={value} alt="" className="h-full w-full object-cover" />
            <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/55 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
              <button type="button" className="btn-secondary btn-sm" onClick={() => input.current?.click()}>Replace</button>
              <button type="button" className="icon-btn bg-black/40 text-white hover:bg-black/60 hover:text-white" aria-label={`Remove ${label}`} onClick={() => onChange(null)}>
                <Trash2 size={16} />
              </button>
            </div>
          </>
        ) : (
          <button type="button" onClick={() => input.current?.click()} className="flex h-full w-full flex-col items-center justify-center gap-1.5 text-muted hover:text-fg">
            {busy ? <Loader2 className="animate-spin" size={20} /> : <ImagePlus size={20} />}
            {!rounded && <span className="text-xs">{busy ? "Uploading…" : "Drop an image or click to upload"}</span>}
          </button>
        )}
        {busy && value && <div className="absolute inset-0 flex items-center justify-center bg-black/50"><Loader2 className="animate-spin text-white" /></div>}
      </div>
      {hint && <p className="field-hint">{hint}</p>}
      <input ref={input} type="file" accept={ACCEPT_IMG} className="sr-only" tabIndex={-1} onChange={(e) => { handle(e.target.files); e.target.value = ""; }} />
    </div>
  );
}

export function GalleryUpload({
  value, onChange, max = 20,
}: { value: { url: string; caption: string }[]; onChange: (v: { url: string; caption: string }[]) => void; max?: number }) {
  const input = useRef<HTMLInputElement>(null);
  const { busy, run } = useUploader("image");
  const add = async (files: FileList | null) => {
    if (!files?.length) return;
    const room = max - value.length;
    const res = await run(Array.from(files).slice(0, room));
    if (res.length) onChange([...value, ...res.map((r) => ({ url: r.url, caption: "" }))]);
  };
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= value.length) return;
    const next = [...value];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  return (
    <div>
      <span className="field-label">Screenshots & gallery</span>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {value.map((im, i) => (
          <div key={im.url + i} className="group overflow-hidden rounded-md border border-line bg-bg-2">
            <div className="relative aspect-[4/3]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={im.url} alt={im.caption} className="h-full w-full object-cover" />
              <div className="absolute right-1.5 top-1.5 flex gap-1 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
                <button type="button" className="rounded bg-black/60 px-1.5 text-xs text-white" onClick={() => move(i, -1)} aria-label="Move earlier">‹</button>
                <button type="button" className="rounded bg-black/60 px-1.5 text-xs text-white" onClick={() => move(i, 1)} aria-label="Move later">›</button>
                <button type="button" className="rounded bg-black/60 p-1 text-white" onClick={() => onChange(value.filter((_, j) => j !== i))} aria-label="Remove image"><Trash2 size={12} /></button>
              </div>
            </div>
            <input
              className="w-full border-t border-line bg-transparent px-2 py-1.5 text-xs outline-none placeholder:text-muted/60"
              placeholder="Caption (optional)"
              value={im.caption}
              maxLength={200}
              onChange={(e) => onChange(value.map((x, j) => (j === i ? { ...x, caption: e.target.value } : x)))}
            />
          </div>
        ))}
        {value.length < max && (
          <button
            type="button"
            onClick={() => input.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); add(e.dataTransfer.files); }}
            className="flex aspect-[4/3] flex-col items-center justify-center gap-1.5 rounded-md border border-dashed border-line bg-bg-2 text-muted hover:border-fg/30 hover:text-fg"
          >
            {busy ? <Loader2 className="animate-spin" size={18} /> : <Upload size={18} />}
            <span className="text-xs">{busy ? "Uploading…" : "Add images"}</span>
          </button>
        )}
      </div>
      <p className="field-hint">JPG, PNG, WebP or GIF up to 5 MB each. The first image is used as the hero when there is no thumbnail.</p>
      <input ref={input} type="file" multiple accept={ACCEPT_IMG} className="sr-only" tabIndex={-1} onChange={(e) => { add(e.target.files); e.target.value = ""; }} />
    </div>
  );
}

export function DocumentUpload({
  value, name, onChange, label,
}: { value: string | null; name: string | null; onChange: (url: string | null, name: string | null) => void; label: string }) {
  const input = useRef<HTMLInputElement>(null);
  const { busy, run } = useUploader("document");
  return (
    <div>
      <span className="field-label">{label}</span>
      {value ? (
        <div className="flex items-center gap-3 rounded-md border border-line bg-bg-2 px-3 py-2.5">
          <FileText size={18} className="text-accent-ink" />
          <a href={value} target="_blank" rel="noreferrer" className="flex-1 truncate text-sm hover:underline">{name || "Resume"}</a>
          <button type="button" className="btn-ghost btn-sm" onClick={() => input.current?.click()}>Replace</button>
          <button type="button" className="icon-btn" aria-label="Remove resume" onClick={() => onChange(null, null)}><Trash2 size={16} /></button>
        </div>
      ) : (
        <button type="button" onClick={() => input.current?.click()} className="flex w-full items-center gap-3 rounded-md border border-dashed border-line bg-bg-2 px-3 py-3 text-sm text-muted hover:border-fg/30 hover:text-fg">
          {busy ? <Loader2 className="animate-spin" size={18} /> : <Upload size={18} />}
          {busy ? "Uploading…" : "Upload a PDF (max 10 MB)"}
        </button>
      )}
      <input
        ref={input}
        type="file"
        accept="application/pdf"
        className="sr-only"
        tabIndex={-1}
        onChange={async (e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (!f) return;
          const [r] = await run([f]);
          if (r) onChange(r.url, r.name);
        }}
      />
    </div>
  );
}
