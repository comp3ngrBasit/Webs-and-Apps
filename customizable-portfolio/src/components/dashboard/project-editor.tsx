"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Copy, Eye, Loader2, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import type { ExtraLink, Project, ProjectImage } from "@/db/schema";
import { ListInput, Select, Switch, TagInput, TextArea, TextField } from "@/components/ui/fields";
import { useConfirm } from "@/components/ui/modal";
import { GalleryUpload, ImageUpload } from "@/components/ui/upload";
import { api, ApiError, toMonth } from "@/lib/client";

type Form = {
  title: string; summary: string; overview: string; objectives: string; problem: string; solution: string; process: string; results: string;
  category: string; technologies: string[]; tools: string[]; achievements: string[];
  githubUrl: string; liveUrl: string; externalUrl: string; extraLinks: ExtraLink[];
  thumbnailUrl: string | null; images: { url: string; caption: string }[];
  startDate: string; endDate: string; status: "COMPLETED" | "IN_PROGRESS"; featured: boolean; published: boolean;
};

const CATEGORY_SUGGESTIONS = ["Web App", "Mobile App", "Data Science", "Machine Learning", "UI/UX Design", "Branding", "Research", "Open Source", "Marketing Campaign", "Hardware"];

function toForm(p?: (Project & { images: ProjectImage[] }) | null): Form {
  return {
    title: p?.title ?? "", summary: p?.summary ?? "", overview: p?.overview ?? "", objectives: p?.objectives ?? "",
    problem: p?.problem ?? "", solution: p?.solution ?? "", process: p?.process ?? "", results: p?.results ?? "",
    category: p?.category ?? "", technologies: p?.technologies ?? [], tools: p?.tools ?? [], achievements: p?.achievements ?? [],
    githubUrl: p?.githubUrl ?? "", liveUrl: p?.liveUrl ?? "", externalUrl: p?.externalUrl ?? "", extraLinks: p?.extraLinks ?? [],
    thumbnailUrl: p?.thumbnailUrl ?? null, images: p?.images.map((i) => ({ url: i.url, caption: i.caption })) ?? [],
    startDate: toMonth(p?.startDate), endDate: toMonth(p?.endDate), status: p?.status ?? "COMPLETED",
    featured: p?.featured ?? false, published: p?.published ?? false,
  };
}

function Card({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <section className="surface p-5 sm:p-6">
      <h2 className="text-lg">{title}</h2>
      {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      <div className="mt-5 space-y-4">{children}</div>
    </section>
  );
}

export function ProjectEditor({ project, username }: { project: (Project & { images: ProjectImage[] }) | null; username: string }) {
  const router = useRouter();
  const confirm = useConfirm();
  const [saved, setSaved] = useState(() => toForm(project));
  const [f, setF] = useState(saved);
  const [slug, setSlug] = useState(project?.slug);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<null | "save" | "publish">(null);
  const isNew = !project;
  const dirty = useMemo(() => JSON.stringify(f) !== JSON.stringify(saved), [f, saved]);
  const set = (p: Partial<Form>) => setF((x) => ({ ...x, ...p }));

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => { if (dirty) e.preventDefault(); };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const save = async (publish?: boolean) => {
    const body = { ...f, published: publish ?? f.published, extraLinks: f.extraLinks.filter((l) => l.label || l.url) };
    setBusy(publish === undefined ? "save" : "publish");
    setErrors({});
    try {
      const { item } = await api<{ item: Project }>(isNew ? "/api/projects" : `/api/projects/${project.id}`, { method: isNew ? "POST" : "PUT", body });
      const next = { ...body };
      setSaved(next);
      setF(next);
      setSlug(item.slug);
      toast.success(publish === true ? "Published — it's live on your portfolio" : publish === false ? "Moved to drafts" : isNew ? "Project created" : "Changes saved");
      if (isNew) router.replace(`/dashboard/projects/${item.id}`);
      else router.refresh();
    } catch (e) {
      if (e instanceof ApiError) {
        setErrors(e.fieldErrors);
        toast.error(Object.keys(e.fieldErrors).length ? "Some fields need attention" : e.message);
        const first = Object.keys(e.fieldErrors)[0];
        if (first) document.querySelector(`[data-field="${first.split(".")[0]}"]`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    } finally {
      setBusy(null);
    }
  };

  const remove = async () => {
    if (!project) return;
    const ok = await confirm({ title: `Delete “${project.title}”?`, message: "The project, its images and its page will be removed. This can't be undone.", confirmLabel: "Delete project", destructive: true });
    if (!ok) return;
    try {
      await api(`/api/projects/${project.id}`, { method: "DELETE" });
      toast.success("Project deleted");
      router.replace("/dashboard/projects");
      router.refresh();
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  const duplicate = async () => {
    if (!project) return;
    try {
      const { item } = await api<{ item: Project }>(`/api/projects/${project.id}/duplicate`, { method: "POST" });
      toast.success("Duplicated as a draft");
      router.push(`/dashboard/projects/${item.id}`);
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  return (
    <form onSubmit={(e) => { e.preventDefault(); save(); }}>
      <div className="mb-6 flex items-center justify-between gap-3">
        <Link href="/dashboard/projects" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg"><ArrowLeft size={16} /> Projects</Link>
        {dirty && <span className="text-xs text-muted">Unsaved changes</span>}
      </div>
      <h1 className="mb-8 text-[28px] leading-tight sm:text-[32px]">{isNew ? "New project" : f.title || "Untitled project"}</h1>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-6">
          <Card title="Basics">
            <div data-field="title"><TextField label="Project title" value={f.title} onChange={(title) => set({ title })} error={errors.title} required maxLength={120} /></div>
            <TextArea label="Short description" value={f.summary} onChange={(summary) => set({ summary })} rows={2} maxLength={300} hint="Shown on project cards. One or two sentences." />
          </Card>

          <Card title="Images" description="A gallery of screenshots shown on the project page.">
            <GalleryUpload value={f.images} onChange={(images) => set({ images })} />
          </Card>

          <Card title="The story" description="Each section appears on the project page only when filled in.">
            <TextArea label="Detailed overview" value={f.overview} onChange={(overview) => set({ overview })} rows={5} maxLength={8000} />
            <TextArea label="Objectives" value={f.objectives} onChange={(objectives) => set({ objectives })} rows={3} maxLength={4000} />
            <div className="grid gap-4 sm:grid-cols-2">
              <TextArea label="Problem" value={f.problem} onChange={(problem) => set({ problem })} rows={4} maxLength={4000} />
              <TextArea label="Solution" value={f.solution} onChange={(solution) => set({ solution })} rows={4} maxLength={4000} />
            </div>
            <TextArea label="Development process" value={f.process} onChange={(process) => set({ process })} rows={4} maxLength={8000} />
            <TextArea label="Results" value={f.results} onChange={(results) => set({ results })} rows={3} maxLength={4000} />
            <ListInput label="Key achievements" value={f.achievements} onChange={(achievements) => set({ achievements })} placeholder="e.g. Cut page load time by 40%" />
          </Card>

          <Card title="Technologies & tools">
            <TagInput label="Technologies used" value={f.technologies} onChange={(technologies) => set({ technologies })} placeholder="React, PostgreSQL, Python" />
            <TagInput label="Tools and frameworks" value={f.tools} onChange={(tools) => set({ tools })} placeholder="Figma, Docker, Next.js" />
          </Card>

          <Card title="Links">
            <div className="grid gap-4 sm:grid-cols-2">
              <div data-field="githubUrl"><TextField label="GitHub repository" type="url" value={f.githubUrl} onChange={(githubUrl) => set({ githubUrl })} error={errors.githubUrl} placeholder="https://github.com/…" /></div>
              <div data-field="liveUrl"><TextField label="Live demo" type="url" value={f.liveUrl} onChange={(liveUrl) => set({ liveUrl })} error={errors.liveUrl} placeholder="https://" /></div>
              <div data-field="externalUrl" className="sm:col-span-2"><TextField label="External project page" type="url" value={f.externalUrl} onChange={(externalUrl) => set({ externalUrl })} error={errors.externalUrl} placeholder="Case study, Behance, App Store…" /></div>
            </div>
            <div data-field="extraLinks">
              <span className="field-label">More links</span>
              <div className="space-y-2">
                {f.extraLinks.map((l, i) => (
                  <div key={i} className="flex gap-2">
                    <input className="input w-36 shrink-0 sm:w-44" placeholder="Label" value={l.label} aria-label={`Link ${i + 1} label`} aria-invalid={!!errors[`extraLinks.${i}.label`]} onChange={(e) => set({ extraLinks: f.extraLinks.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)) })} />
                    <input className="input" placeholder="https://" type="url" value={l.url} aria-label={`Link ${i + 1} URL`} aria-invalid={!!errors[`extraLinks.${i}.url`]} onChange={(e) => set({ extraLinks: f.extraLinks.map((x, j) => (j === i ? { ...x, url: e.target.value } : x)) })} />
                    <button type="button" className="icon-btn shrink-0" aria-label="Remove link" onClick={() => set({ extraLinks: f.extraLinks.filter((_, j) => j !== i) })}><X size={16} /></button>
                  </div>
                ))}
              </div>
              {Object.entries(errors).filter(([k]) => k.startsWith("extraLinks")).slice(0, 1).map(([k, v]) => <p key={k} className="field-error">{v}</p>)}
              {f.extraLinks.length < 10 && (
                <button type="button" className="btn-ghost btn-sm mt-2 -ml-3" onClick={() => set({ extraLinks: [...f.extraLinks, { label: "", url: "" }] })}><Plus size={14} /> Add link</button>
              )}
            </div>
          </Card>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <section className="surface p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg">Publishing</h2>
              <span className={f.published ? "chip-accent" : "chip"}>{saved.published ? "Published" : "Draft"}</span>
            </div>
            <div className="mt-5 space-y-4">
              <Switch label="Featured project" description="Highlighted at the top of your portfolio" checked={f.featured} onChange={(featured) => set({ featured })} />
            </div>
            <div className="mt-5 grid gap-2">
              {saved.published ? (
                <>
                  <button type="submit" className="btn-primary w-full" disabled={!!busy}>{busy === "save" && <Loader2 size={16} className="animate-spin" />} Save changes</button>
                  <button type="button" className="btn-secondary w-full" disabled={!!busy} onClick={() => save(false)}>{busy === "publish" && <Loader2 size={16} className="animate-spin" />} Unpublish</button>
                </>
              ) : (
                <>
                  <button type="button" className="btn-primary w-full" disabled={!!busy} onClick={() => save(true)}>{busy === "publish" && <Loader2 size={16} className="animate-spin" />} Publish</button>
                  <button type="submit" className="btn-secondary w-full" disabled={!!busy}>{busy === "save" && <Loader2 size={16} className="animate-spin" />} {isNew ? "Save as draft" : "Save draft"}</button>
                </>
              )}
            </div>
            {!isNew && (
              <div className="mt-4 flex items-center justify-between border-t border-line pt-4">
                <a href={`/${username}/projects/${slug}?preview=1`} target="_blank" rel="noreferrer" className={`btn-ghost btn-sm -ml-3 ${dirty ? "pointer-events-none opacity-50" : ""}`} title={dirty ? "Save first to preview your changes" : undefined}>
                  <Eye size={14} /> Preview
                </a>
                <div className="flex">
                  <button type="button" className="icon-btn" onClick={duplicate} aria-label="Duplicate project" title="Duplicate"><Copy size={16} /></button>
                  <button type="button" className="icon-btn hover:!text-danger" onClick={remove} aria-label="Delete project" title="Delete"><Trash2 size={16} /></button>
                </div>
              </div>
            )}
          </section>

          <section className="surface p-5">
            <ImageUpload label="Thumbnail" value={f.thumbnailUrl} onChange={(thumbnailUrl) => set({ thumbnailUrl })} aspect="aspect-[16/10]" hint="Used on cards and as the hero image." />
          </section>

          <section className="surface space-y-4 p-5">
            <div>
              <TextField label="Category" value={f.category} onChange={(category) => set({ category })} list="category-suggestions" maxLength={60} placeholder="e.g. Web App" />
              <datalist id="category-suggestions">{CATEGORY_SUGGESTIONS.map((c) => <option key={c} value={c} />)}</datalist>
            </div>
            <Select label="Status" value={f.status} onChange={(status) => set({ status: status as Form["status"] })} options={[{ value: "COMPLETED", label: "Completed" }, { value: "IN_PROGRESS", label: "In progress" }]} />
            <div className="grid grid-cols-2 gap-3">
              <TextField label="Started" type="month" value={f.startDate} onChange={(startDate) => set({ startDate })} error={errors.startDate} />
              <TextField label={f.status === "IN_PROGRESS" ? "Target end" : "Completed"} type="month" value={f.endDate} onChange={(endDate) => set({ endDate })} error={errors.endDate} />
            </div>
          </section>
        </aside>
      </div>
    </form>
  );
}
