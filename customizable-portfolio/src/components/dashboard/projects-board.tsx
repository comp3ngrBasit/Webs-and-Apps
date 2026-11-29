"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Copy, Eye, FolderKanban, LayoutGrid, List, Pencil, Plus, Search, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { Project } from "@/db/schema";
import { Menu } from "@/components/ui/menu";
import { useConfirm } from "@/components/ui/modal";
import { SortableList } from "@/components/ui/sortable";
import { EmptyState } from "@/components/ui/states";
import { api } from "@/lib/client";
import { cx, timeAgo } from "@/lib/format";
import { PageHeader } from "./shell";

type Filter = "all" | "published" | "draft" | "featured";

export function ProjectsBoard({ initial, username }: { initial: Project[]; username: string }) {
  const router = useRouter();
  const confirm = useConfirm();
  const [items, setItems] = useState(initial);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [category, setCategory] = useState("");
  const [view, setView] = useState<"list" | "grid">("list");

  const categories = useMemo(() => [...new Set(items.map((p) => p.category).filter(Boolean))].sort(), [items]);
  const counts = useMemo(
    () => ({ all: items.length, published: items.filter((p) => p.published).length, draft: items.filter((p) => !p.published).length, featured: items.filter((p) => p.featured).length }),
    [items],
  );
  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return items.filter((p) => {
      if (filter === "published" && !p.published) return false;
      if (filter === "draft" && p.published) return false;
      if (filter === "featured" && !p.featured) return false;
      if (category && p.category !== category) return false;
      if (!needle) return true;
      return [p.title, p.summary, p.category, ...p.technologies, ...p.tools].some((s) => s.toLowerCase().includes(needle));
    });
  }, [items, q, filter, category]);
  const canReorder = view === "list" && filter === "all" && !q && !category;

  const patch = (id: string, p: Partial<Project>) => setItems((xs) => xs.map((x) => (x.id === id ? { ...x, ...p } : x)));

  const togglePublish = async (p: Project) => {
    patch(p.id, { published: !p.published });
    try {
      await api(`/api/projects/${p.id}/publish`, { body: { published: !p.published } });
      toast.success(p.published ? "Moved to drafts" : "Published — it's live on your portfolio");
    } catch (e) {
      patch(p.id, { published: p.published });
      toast.error((e as Error).message);
    }
  };
  const toggleFeatured = async (p: Project) => {
    patch(p.id, { featured: !p.featured });
    try {
      await api(`/api/projects/${p.id}/feature`, { body: { featured: !p.featured } });
    } catch (e) {
      patch(p.id, { featured: p.featured });
      toast.error((e as Error).message);
    }
  };
  const duplicate = async (p: Project) => {
    try {
      const { item } = await api<{ item: Project }>(`/api/projects/${p.id}/duplicate`, { method: "POST" });
      setItems((xs) => {
        const i = xs.findIndex((x) => x.id === p.id);
        const next = [...xs];
        next.splice(i + 1, 0, item);
        return next;
      });
      toast.success("Project duplicated as a draft");
    } catch (e) {
      toast.error((e as Error).message);
    }
  };
  const remove = async (p: Project) => {
    const ok = await confirm({ title: `Delete “${p.title}”?`, message: "The project, its images and its page will be removed. This can't be undone.", confirmLabel: "Delete project", destructive: true });
    if (!ok) return;
    const prev = items;
    setItems((xs) => xs.filter((x) => x.id !== p.id));
    try {
      await api(`/api/projects/${p.id}`, { method: "DELETE" });
      toast.success("Project deleted");
      router.refresh();
    } catch (e) {
      setItems(prev);
      toast.error((e as Error).message);
    }
  };
  const reorder = async (next: Project[]) => {
    const prev = items;
    setItems(next);
    try {
      await api("/api/projects/reorder", { body: { ids: next.map((p) => p.id) } });
    } catch {
      setItems(prev);
      toast.error("Couldn't save the new order");
    }
  };
  const menu = (p: Project) => [
    { label: "Edit", icon: Pencil, onClick: () => router.push(`/dashboard/projects/${p.id}`) },
    { label: "Preview", icon: Eye, onClick: () => window.open(`/${username}/projects/${p.slug}?preview=1`, "_blank") },
    { label: "Duplicate", icon: Copy, onClick: () => duplicate(p) },
    "divider" as const,
    { label: "Delete", icon: Trash2, onClick: () => remove(p), danger: true },
  ];

  const tabs: { id: Filter; label: string }[] = [
    { id: "all", label: "All" },
    { id: "published", label: "Published" },
    { id: "draft", label: "Drafts" },
    { id: "featured", label: "Featured" },
  ];

  return (
    <div>
      <PageHeader
        title="Projects"
        description="Everything you've built. Published projects appear on your portfolio in this order."
        actions={<Link href="/dashboard/projects/new" className="btn-primary"><Plus size={16} /> New project</Link>}
      />

      {items.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No projects yet"
          body="Add a project with a thumbnail, a short story and links to the code or live demo. You can keep it as a draft until it's ready."
          action={<Link href="/dashboard/projects/new" className="btn-primary"><Plus size={16} /> Add your first project</Link>}
        />
      ) : (
        <>
          <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center">
            <div className="flex gap-1 overflow-x-auto rounded-md border border-line bg-bg-2 p-1" role="tablist" aria-label="Filter projects">
              {tabs.map((t) => (
                <button
                  key={t.id}
                  role="tab"
                  aria-selected={filter === t.id}
                  onClick={() => setFilter(t.id)}
                  className={cx("flex items-center gap-1.5 whitespace-nowrap rounded-sm px-3 py-1.5 text-sm transition-colors", filter === t.id ? "bg-card font-semibold text-fg shadow-card" : "text-muted hover:text-fg")}
                >
                  {t.label} <span className="text-xs tabular-nums text-muted">{counts[t.id]}</span>
                </button>
              ))}
            </div>
            <div className="relative flex-1">
              <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
              <input className="input pl-9" placeholder="Search by title, technology or tool" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search projects" />
            </div>
            <div className="flex gap-2">
              {categories.length > 0 && (
                <select className="input w-auto" value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filter by category">
                  <option value="">All categories</option>
                  {categories.map((c) => <option key={c}>{c}</option>)}
                </select>
              )}
              <div className="flex rounded-sm border border-line bg-bg-2 p-0.5">
                <button className={cx("icon-btn h-8 w-8", view === "list" && "!bg-card !text-fg")} onClick={() => setView("list")} aria-label="List view" aria-pressed={view === "list"}><List size={16} /></button>
                <button className={cx("icon-btn h-8 w-8", view === "grid" && "!bg-card !text-fg")} onClick={() => setView("grid")} aria-label="Grid view" aria-pressed={view === "grid"}><LayoutGrid size={16} /></button>
              </div>
            </div>
          </div>

          {filtered.length === 0 ? (
            <EmptyState icon={Search} title="No matching projects" body="Try another search term or clear the filters." action={<button className="btn-secondary" onClick={() => { setQ(""); setFilter("all"); setCategory(""); }}>Clear filters</button>} />
          ) : view === "list" ? (
            <SortableList
              items={filtered}
              onReorder={reorder}
              disabled={!canReorder}
              className="space-y-2.5"
              renderItem={(p, handle) => (
                <div className="surface flex items-center gap-3 p-2.5 pr-3 sm:gap-4">
                  {handle ?? <span className="w-1" />}
                  <Link href={`/dashboard/projects/${p.id}`} className="h-14 w-20 shrink-0 overflow-hidden rounded-sm border border-line bg-bg-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {p.thumbnailUrl ? <img src={p.thumbnailUrl} alt="" className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center text-muted"><FolderKanban size={18} /></div>}
                  </Link>
                  <div className="min-w-0 flex-1">
                    <Link href={`/dashboard/projects/${p.id}`} className="block truncate font-medium hover:text-accent-ink">{p.title}</Link>
                    <div className="mt-0.5 flex items-center gap-2 truncate text-xs text-muted">
                      {p.category && <span>{p.category}</span>}
                      {p.category && <span aria-hidden>·</span>}
                      <span>{p.status === "IN_PROGRESS" ? "In progress" : "Completed"}</span>
                      <span aria-hidden>·</span>
                      <span>Updated {timeAgo(p.updatedAt)}</span>
                    </div>
                  </div>
                  <button className={cx("icon-btn", p.featured && "!text-accent-ink")} onClick={() => toggleFeatured(p)} aria-label={p.featured ? "Remove from featured" : "Mark as featured"} aria-pressed={p.featured} title={p.featured ? "Featured" : "Mark as featured"}>
                    <Star size={17} fill={p.featured ? "currentColor" : "none"} />
                  </button>
                  <button
                    onClick={() => togglePublish(p)}
                    className={cx("hidden h-8 min-w-[96px] items-center justify-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-colors sm:inline-flex", p.published ? "border-success/40 bg-success/10 text-success" : "border-line text-muted hover:text-fg")}
                    aria-label={p.published ? "Unpublish" : "Publish"}
                  >
                    <span className={cx("h-1.5 w-1.5 rounded-full", p.published ? "bg-success" : "bg-muted")} />
                    {p.published ? "Published" : "Draft"}
                  </button>
                  <Menu items={[...(p.published ? [] : [{ label: "Publish", icon: Eye, onClick: () => togglePublish(p) }]), ...menu(p)]} />
                </div>
              )}
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((p) => (
                <div key={p.id} className="surface group overflow-hidden">
                  <Link href={`/dashboard/projects/${p.id}`} className="block aspect-[16/10] overflow-hidden border-b border-line bg-bg-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {p.thumbnailUrl ? <img src={p.thumbnailUrl} alt="" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" /> : <div className="flex h-full items-center justify-center text-muted"><FolderKanban size={28} /></div>}
                  </Link>
                  <div className="flex items-start gap-2 p-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <Link href={`/dashboard/projects/${p.id}`} className="truncate font-medium hover:text-accent-ink">{p.title}</Link>
                        {p.featured && <Star size={13} className="shrink-0 text-accent-ink" fill="currentColor" aria-label="Featured" />}
                      </div>
                      <div className="mt-1 text-xs text-muted">{p.category || "Uncategorized"}</div>
                      <button onClick={() => togglePublish(p)} className={cx("mt-3", p.published ? "chip-accent" : "chip")}>{p.published ? "Published" : "Draft"}</button>
                    </div>
                    <Menu items={menu(p)} />
                  </div>
                </div>
              ))}
            </div>
          )}
          <p className="mt-4 text-xs text-muted">
            {canReorder ? "Drag the handle to reorder. The order is saved instantly." : view === "grid" ? "Switch to list view to reorder projects." : "Clear search and filters to reorder projects."}
          </p>
        </>
      )}
    </div>
  );
}
