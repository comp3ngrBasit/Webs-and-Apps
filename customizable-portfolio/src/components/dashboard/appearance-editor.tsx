"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Check, Eye, EyeOff, Globe, Loader2, Lock, Monitor, Smartphone, Tablet } from "lucide-react";
import { toast } from "sonner";
import { PortfolioView } from "@/components/portfolio/portfolio-view";
import { Switch } from "@/components/ui/fields";
import { SortableList } from "@/components/ui/sortable";
import { useConfirm } from "@/components/ui/modal";
import {
  ACCENTS, FONTS, LAYOUTS, SECTION_LABELS, type AppearanceConfig, type FontId, type LayoutId, type ThemeName,
} from "@/lib/appearance";
import { api } from "@/lib/client";
import { cx } from "@/lib/format";
import type { PortfolioData } from "@/lib/portfolio";

type Settings = { isPublic: boolean; draft: AppearanceConfig; published: AppearanceConfig | null; publishedAt: string | Date | null };

const DEVICES = { desktop: { w: 1280, icon: Monitor, label: "Desktop" }, tablet: { w: 820, icon: Tablet, label: "Tablet" }, mobile: { w: 390, icon: Smartphone, label: "Mobile" } } as const;

function Group({ title, children, hint }: { title: string; children: React.ReactNode; hint?: string }) {
  return (
    <div className="border-b border-line px-5 py-5 last:border-b-0">
      <h3 className="mb-3 text-sm font-semibold" style={{ fontFamily: "var(--font-body)", letterSpacing: 0 }}>{title}</h3>
      {children}
      {hint && <p className="mt-2.5 text-xs text-muted">{hint}</p>}
    </div>
  );
}

export function AppearanceEditor({ initial, data }: { initial: Settings; data: PortfolioData }) {
  const confirm = useConfirm();
  const [cfg, setCfg] = useState<AppearanceConfig>(initial.draft);
  const [published, setPublished] = useState<AppearanceConfig | null>(initial.published);
  const [isPublic, setIsPublic] = useState(initial.isPublic);
  const [saveState, setSaveState] = useState<"saved" | "saving" | "error">("saved");
  const [busy, setBusy] = useState(false);
  const [device, setDevice] = useState<keyof typeof DEVICES>("desktop");
  const first = useRef(true);

  // Autosave the draft shortly after each change.
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    setSaveState("saving");
    const t = setTimeout(async () => {
      try {
        await api("/api/appearance", { method: "PUT", body: cfg });
        setSaveState("saved");
      } catch {
        setSaveState("error");
      }
    }, 600);
    return () => clearTimeout(t);
  }, [cfg]);

  const unpublished = useMemo(() => !published || JSON.stringify(published) !== JSON.stringify(cfg), [published, cfg]);
  const set = (p: Partial<AppearanceConfig>) => setCfg((c) => ({ ...c, ...p }));
  const setTheme = (theme: ThemeName) => set({ theme, accent: ACCENTS[theme][0].id });

  const publish = async () => {
    setBusy(true);
    try {
      await api("/api/appearance", { method: "PUT", body: cfg });
      await api("/api/appearance/publish", { method: "POST" });
      setPublished(cfg);
      setIsPublic(true);
      setSaveState("saved");
      toast.success("Published — your portfolio is live");
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const toggleVisibility = async (v: boolean) => {
    if (!v) {
      const ok = await confirm({ title: "Make your portfolio private?", message: "Anyone with your link will see a “not found” page until you publish again. Your content is kept.", confirmLabel: "Make private" });
      if (!ok) return;
    }
    setIsPublic(v);
    try {
      await api("/api/appearance", { method: "PATCH", body: { isPublic: v } });
      if (v && !published) setPublished(cfg);
      toast.success(v ? "Your portfolio is public" : "Your portfolio is private");
    } catch (e) {
      setIsPublic(!v);
      toast.error((e as Error).message);
    }
  };

  return (
    <div className="-mx-4 -my-8 sm:-mx-8 sm:-my-10">
      <div className="flex flex-wrap items-center gap-3 border-b border-line bg-bg-2 px-4 py-4 sm:px-8">
        <div className="mr-auto">
          <h1 className="text-2xl leading-tight">Appearance & Themes</h1>
          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted" aria-live="polite">
            {saveState === "saving" ? <><Loader2 size={12} className="animate-spin" /> Saving draft…</> : saveState === "error" ? <span className="text-danger">Draft not saved. Check your connection.</span> : <><Check size={12} /> Draft saved{unpublished ? " · not published yet" : " · matches your live portfolio"}</>}
          </p>
        </div>
        <span className={cx("chip", isPublic && "!border-success/40 !text-success")}>{isPublic ? <Globe size={12} /> : <Lock size={12} />} {isPublic ? "Public" : "Private"}</span>
        <a href={`/${data.username}?preview=1`} target="_blank" rel="noreferrer" className="btn-secondary"><Eye size={16} /> Full preview</a>
        <button className="btn-primary" onClick={publish} disabled={busy || (!unpublished && isPublic)}>
          {busy && <Loader2 size={16} className="animate-spin" />}
          {!unpublished && isPublic ? "Published" : "Publish"}
        </button>
      </div>

      <div className="grid lg:grid-cols-[340px_minmax(0,1fr)]">
        <div className="border-b border-line bg-bg-2 lg:sticky lg:top-16 lg:h-[calc(100dvh-4rem-81px)] lg:overflow-y-auto lg:border-b-0 lg:border-r">
          <Group title="Theme">
            <div className="grid grid-cols-2 gap-3">
              {(["dark", "light"] as const).map((t) => (
                <button key={t} onClick={() => setTheme(t)} aria-pressed={cfg.theme === t} className={cx("overflow-hidden rounded-md border text-left transition-shadow", cfg.theme === t ? "border-accent shadow-glow" : "border-line hover:border-fg/30")}>
                  <div data-theme={t} className="bg-bg p-3">
                    <div className="h-2 w-10 rounded-full bg-fg/80" />
                    <div className="mt-1.5 h-1.5 w-16 rounded-full bg-muted/60" />
                    <div className="mt-3 flex gap-1.5">
                      <div className="h-5 w-10 rounded-[3px] bg-accent" />
                      <div className="h-5 w-8 rounded-[3px] border border-line bg-card" />
                    </div>
                  </div>
                  <div className="border-t border-line px-3 py-2 text-xs font-semibold">{t === "dark" ? "Black & Yellow" : "White & Wood"}</div>
                </button>
              ))}
            </div>
          </Group>

          <Group title="Accent color" hint={`${ACCENTS[cfg.theme].find((a) => a.id === cfg.accent)?.name} — tuned for the ${cfg.theme} theme`}>
            <div className="flex gap-2.5">
              {ACCENTS[cfg.theme].map((a) => (
                <button key={a.id} onClick={() => set({ accent: a.id })} aria-label={a.name} aria-pressed={cfg.accent === a.id} title={a.name}
                  className={cx("h-9 w-9 rounded-full ring-offset-2 ring-offset-bg-2 transition-shadow", cfg.accent === a.id ? "ring-2 ring-fg" : "ring-1 ring-line hover:ring-fg/40")}
                  style={{ background: a.fill }}>
                  {cfg.accent === a.id && <Check size={16} className="mx-auto" style={{ color: a.onFill }} />}
                </button>
              ))}
            </div>
          </Group>

          <Group title="Layout">
            <div className="grid gap-2">
              {(Object.keys(LAYOUTS) as LayoutId[]).map((id) => (
                <button key={id} onClick={() => set({ layout: id })} aria-pressed={cfg.layout === id} className={cx("flex items-center gap-3 rounded-md border p-2.5 text-left", cfg.layout === id ? "border-accent bg-accent/5" : "border-line hover:border-fg/30")}>
                  <LayoutGlyph id={id} active={cfg.layout === id} />
                  <div>
                    <div className="text-sm font-semibold">{LAYOUTS[id].name}</div>
                    <div className="text-xs text-muted">{LAYOUTS[id].description}</div>
                  </div>
                </button>
              ))}
            </div>
          </Group>

          <Group title="Projects">
            <div className="grid grid-cols-2 gap-1 rounded-md border border-line p-1">
              {(["grid", "list"] as const).map((v) => (
                <button key={v} onClick={() => set({ projectLayout: v })} aria-pressed={cfg.projectLayout === v} className={cx("rounded-sm py-1.5 text-sm capitalize", cfg.projectLayout === v ? "bg-card font-semibold shadow-card" : "text-muted hover:text-fg")}>{v}</button>
              ))}
            </div>
          </Group>

          <Group title="Typography">
            <div className="grid grid-cols-2 gap-2">
              {(Object.keys(FONTS) as FontId[]).map((id) => (
                <button key={id} onClick={() => set({ font: id })} aria-pressed={cfg.font === id} className={cx("rounded-md border p-3 text-left", cfg.font === id ? "border-accent bg-accent/5" : "border-line hover:border-fg/30")}>
                  <div className="text-2xl leading-none" style={{ fontFamily: FONTS[id].display }}>Aa</div>
                  <div className="mt-2 text-xs font-semibold">{FONTS[id].name}</div>
                  <div className="text-[11px] text-muted">{FONTS[id].description}</div>
                </button>
              ))}
            </div>
          </Group>

          <Group title="Sections" hint="Drag to reorder. Sections without content stay hidden automatically.">
            <SortableList
              items={cfg.sections}
              onReorder={(sections) => set({ sections })}
              className="space-y-1.5"
              renderItem={(s, handle) => (
                <div className={cx("flex items-center gap-1 rounded-sm border border-line bg-bg py-1 pl-1 pr-1.5", !s.visible && "opacity-60")}>
                  {handle}
                  <span className="flex-1 text-sm">{SECTION_LABELS[s.id]}</span>
                  <button className="icon-btn h-8 w-8" onClick={() => set({ sections: cfg.sections.map((x) => (x.id === s.id ? { ...x, visible: !x.visible } : x)) })} aria-label={s.visible ? `Hide ${SECTION_LABELS[s.id]}` : `Show ${SECTION_LABELS[s.id]}`} aria-pressed={s.visible}>
                    {s.visible ? <Eye size={15} /> : <EyeOff size={15} />}
                  </button>
                </div>
              )}
            />
          </Group>

          <Group title="Visibility">
            <Switch label="Public portfolio" description={isPublic ? "Anyone with your link can view it" : "Only you can see it, in preview"} checked={isPublic} onChange={toggleVisibility} />
          </Group>
        </div>

        <div className="min-w-0 bg-bg p-4 sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <span className="text-sm text-muted">Live preview, including draft projects</span>
            <div className="flex rounded-sm border border-line bg-bg-2 p-0.5" role="group" aria-label="Preview device">
              {(Object.keys(DEVICES) as (keyof typeof DEVICES)[]).map((d) => {
                const I = DEVICES[d].icon;
                return (
                  <button key={d} className={cx("icon-btn h-8 w-8", device === d && "!bg-card !text-fg")} onClick={() => setDevice(d)} aria-label={DEVICES[d].label} aria-pressed={device === d}><I size={16} /></button>
                );
              })}
            </div>
          </div>
          <PreviewFrame width={DEVICES[device].w}>
            <PortfolioView data={data} appearance={cfg} projectHref={(p) => `/${data.username}/projects/${p.slug}?preview=1`} embedded />
          </PreviewFrame>
        </div>
      </div>
    </div>
  );
}

/** Renders children at a device width and scales it down to fit the available space. */
function PreviewFrame({ width, children }: { width: number; children: React.ReactNode }) {
  const outer = useRef<HTMLDivElement>(null);
  const [avail, setAvail] = useState(0);
  useLayoutEffect(() => {
    const el = outer.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setAvail(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const scale = avail ? Math.min(1, avail / width) : 1;
  const height = 780;
  return (
    <div ref={outer} className="w-full">
      <div className="mx-auto overflow-hidden rounded-lg border border-line shadow-lift transition-[width] duration-300" style={{ width: width * scale, height }}>
        <div
          className="overflow-y-auto overflow-x-hidden"
          style={{ width, height: height / scale, transform: `scale(${scale})`, transformOrigin: "top left" }}
          // Links inside the preview open in a new tab so the editor is never lost.
          onClickCapture={(e) => {
            const a = (e.target as HTMLElement).closest("a");
            if (!a) return;
            const href = a.getAttribute("href") ?? "";
            if (href.startsWith("#")) {
              e.preventDefault();
              const target = (e.currentTarget as HTMLElement).querySelector(href === "#" ? "body" : href);
              target?.scrollIntoView({ behavior: "smooth" });
              return;
            }
            e.preventDefault();
            window.open(href, "_blank", "noopener");
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}

function LayoutGlyph({ id, active }: { id: LayoutId; active: boolean }) {
  const a = active ? "fill-accent" : "fill-muted/50";
  const l = "fill-line";
  return (
    <svg viewBox="0 0 48 36" className="h-9 w-12 shrink-0 rounded-[4px] border border-line bg-bg" aria-hidden>
      {id === "spotlight" && (<><rect x="0" y="0" width="48" height="12" className={l} /><circle cx="10" cy="13" r="5" className={a} /><rect x="6" y="21" width="22" height="3" rx="1" className={a} /><rect x="6" y="27" width="16" height="2" rx="1" className={l} /></>)}
      {id === "split" && (<><rect x="0" y="0" width="17" height="36" className={l} /><circle cx="8.5" cy="9" r="4" className={a} /><rect x="4" y="16" width="9" height="2" rx="1" className={a} /><rect x="21" y="5" width="23" height="10" rx="1.5" className={l} /><rect x="21" y="19" width="23" height="10" rx="1.5" className={l} /></>)}
      {id === "minimal" && (<><circle cx="9" cy="8" r="3" className={a} /><rect x="6" y="15" width="34" height="4" rx="1" className={a} /><rect x="6" y="22" width="26" height="4" rx="1" className={a} /><rect x="6" y="30" width="18" height="2" rx="1" className={l} /></>)}
    </svg>
  );
}
