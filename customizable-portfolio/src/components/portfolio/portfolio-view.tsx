import { ArrowUpRight, Download, Mail, MapPin, Menu, Phone, Star } from "lucide-react";
import type { Certification, Education, Experience, Project, ProjectImage, Skill, SocialLink } from "@/db/schema";
import { appearanceStyle, SECTION_LABELS, type AppearanceConfig, type SectionId } from "@/lib/appearance";
import { cx, formatMonth, formatRange, hostname, initials } from "@/lib/format";
import type { PortfolioData } from "@/lib/portfolio";
import { SocialIcon } from "./social-icon";

type Data = Pick<PortfolioData, "username" | "profile" | "projects" | "skills" | "experiences" | "educations" | "certifications" | "socialLinks">;
type P = Project & { images: ProjectImage[] };

const LEVELS = ["", "Beginner", "Familiar", "Proficient", "Advanced", "Expert"];

/**
 * Renders a full portfolio. Pure and hook-free so it works both as a server component
 * (public pages) and inside the client-side appearance editor for instant previews.
 * Uses container queries so the embedded preview reflows like a real device would.
 */
export function PortfolioView({
  data, appearance, projectHref, embedded = false,
}: {
  data: Data;
  appearance: AppearanceConfig;
  projectHref: (p: P) => string;
  embedded?: boolean;
}) {
  const visible = appearance.sections.filter((s) => s.visible && hasContent(s.id, data)).map((s) => s.id);
  const p = data.profile;
  const name = p?.fullName || data.username;
  const ctx = { data, appearance, projectHref, name };

  return (
    <div data-theme={appearance.theme} style={appearanceStyle(appearance)} className="@container min-h-full bg-bg font-body text-fg antialiased">
      {appearance.layout === "split" ? (
        <div className="@5xl:grid @5xl:grid-cols-[minmax(320px,0.8fr)_minmax(0,1.6fr)]">
          <aside className="border-line @5xl:sticky @5xl:top-0 @5xl:h-dvh @5xl:border-r">
            <SplitSidebar ctx={ctx} sections={visible} embedded={embedded} />
          </aside>
          <main className="min-w-0">
            {visible.map((id, i) => <Section key={id} id={id} ctx={ctx} index={i} compact />)}
            <Footer name={name} />
          </main>
        </div>
      ) : (
        <>
          <TopNav name={name} sections={visible} resumeUrl={p?.resumeUrl ?? null} embedded={embedded} />
          {appearance.layout === "minimal" ? <MinimalHero ctx={ctx} /> : <SpotlightHero ctx={ctx} />}
          <main>
            {visible.map((id, i) => <Section key={id} id={id} ctx={ctx} index={i} />)}
          </main>
          <Footer name={name} />
        </>
      )}
    </div>
  );
}

type Ctx = { data: Data; appearance: AppearanceConfig; projectHref: (p: P) => string; name: string };

function hasContent(id: SectionId, d: Data) {
  switch (id) {
    case "about": return !!(d.profile?.bio || d.profile?.introduction);
    case "featured": return d.projects.some((p) => p.featured);
    case "projects": return d.projects.length > 0;
    case "skills": return d.skills.length > 0;
    case "experience": return d.experiences.length > 0;
    case "education": return d.educations.length > 0;
    case "certifications": return d.certifications.length > 0;
    case "contact": return !!(d.profile?.email || d.profile?.phone || d.socialLinks.length);
  }
}

const NAV_LABEL: Partial<Record<SectionId, string>> = { about: "About", featured: "Featured", projects: "Work", skills: "Skills", experience: "Experience", education: "Education", certifications: "Certifications", contact: "Contact" };

/* ───────────────────────── Chrome ───────────────────────── */

function Avatar({ url, name, className }: { url?: string | null; name: string; className?: string }) {
  return url ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={url} alt={name} className={cx("rounded-full object-cover", className)} />
  ) : (
    <span className={cx("flex items-center justify-center rounded-full bg-accent font-display text-on-accent", className)}>{initials(name)}</span>
  );
}

function TopNav({ name, sections, resumeUrl, embedded }: { name: string; sections: SectionId[]; resumeUrl: string | null; embedded: boolean }) {
  const links = sections.filter((s) => s !== "featured").slice(0, 6);
  return (
    <header className={cx("z-30 border-b border-line/70 bg-bg/80 backdrop-blur-md", embedded ? "sticky top-0" : "sticky top-0")}>
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 @3xl:px-8">
        <a href="#top" className="font-display text-lg">{name}</a>
        <nav className="hidden items-center gap-1 @3xl:flex" aria-label="Portfolio sections">
          {links.map((s) => <a key={s} href={`#${s}`} className="rounded-sm px-3 py-2 text-sm text-muted transition-colors hover:text-fg">{NAV_LABEL[s]}</a>)}
          {resumeUrl && <a href={resumeUrl} target="_blank" rel="noreferrer" className="btn-primary btn-sm ml-2"><Download size={14} /> Resume</a>}
        </nav>
        <details className="group relative @3xl:hidden">
          <summary className="icon-btn list-none [&::-webkit-details-marker]:hidden" aria-label="Open navigation"><Menu size={20} /></summary>
          <div className="absolute right-0 top-11 w-52 rounded-md border border-line bg-elevated p-1.5 shadow-lift">
            {links.map((s) => <a key={s} href={`#${s}`} className="block rounded-sm px-3 py-2 text-sm hover:bg-card">{NAV_LABEL[s]}</a>)}
            {resumeUrl && <a href={resumeUrl} target="_blank" rel="noreferrer" className="mt-1 block rounded-sm bg-accent px-3 py-2 text-sm font-semibold text-on-accent">Download resume</a>}
          </div>
        </details>
      </div>
    </header>
  );
}

function Socials({ links, className }: { links: SocialLink[]; className?: string }) {
  if (!links.length) return null;
  return (
    <ul className={cx("flex flex-wrap gap-2", className)}>
      {links.map((l) => (
        <li key={l.id}>
          <a href={l.url} target="_blank" rel="noopener noreferrer me" aria-label={l.label || l.platform} title={l.label || l.platform}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-line text-muted transition-[color,border-color,box-shadow] hover:border-accent hover:text-accent-ink hover:shadow-glow">
            <SocialIcon platform={l.platform} size={17} />
          </a>
        </li>
      ))}
    </ul>
  );
}

function HeroActions({ ctx }: { ctx: Ctx }) {
  const p = ctx.data.profile;
  return (
    <div className="flex flex-wrap items-center gap-3">
      {p?.email && <a href={`mailto:${p.email}`} className="btn-primary btn-lg"><Mail size={18} /> Get in touch</a>}
      {p?.resumeUrl && <a href={p.resumeUrl} target="_blank" rel="noreferrer" className="btn-secondary btn-lg"><Download size={18} /> Resume</a>}
      {!p?.email && ctx.data.projects.length > 0 && <a href="#projects" className="btn-primary btn-lg">See my work</a>}
    </div>
  );
}

function SpotlightHero({ ctx }: { ctx: Ctx }) {
  const p = ctx.data.profile;
  return (
    <section id="top" className="relative">
      <div className="relative h-56 overflow-hidden border-b border-line @3xl:h-80">
        {p?.coverUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={p.coverUrl} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="h-full w-full bg-bg-2">
            <div className="absolute inset-0 opacity-[0.55] [background-image:radial-gradient(rgb(var(--c-border))_1px,transparent_1px)] [background-size:22px_22px]" />
            <div className="absolute -right-24 -top-32 h-96 w-96 rounded-full bg-accent/20 blur-3xl" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/10 to-transparent" />
      </div>
      <div className="mx-auto max-w-6xl px-5 @3xl:px-8">
        <div className="-mt-16 flex flex-col gap-8 pb-16 @3xl:-mt-20 @4xl:flex-row @4xl:items-end @4xl:justify-between @4xl:pb-24">
          <div className="max-w-3xl">
            <Avatar url={p?.avatarUrl} name={ctx.name} className="relative h-32 w-32 border-4 border-bg text-4xl shadow-lift @3xl:h-40 @3xl:w-40" />
            <h1 className="mt-6 text-[44px] leading-[0.98] @3xl:text-[72px]">{ctx.name}</h1>
            {p?.title && <p className="mt-4 text-lg text-accent-ink @3xl:text-xl">{p.title}</p>}
            {p?.tagline && <p className="mt-5 font-display text-2xl leading-snug text-fg/90 @3xl:text-[30px]">{p.tagline}</p>}
            {p?.introduction && <p className="mt-5 max-w-prose text-base leading-relaxed text-muted @3xl:text-lg">{p.introduction}</p>}
            <div className="mt-8"><HeroActions ctx={ctx} /></div>
          </div>
          <div className="flex flex-col gap-4 @4xl:items-end">
            {p?.location && <span className="inline-flex items-center gap-2 text-sm text-muted"><MapPin size={15} /> {p.location}</span>}
            <Socials links={ctx.data.socialLinks} />
          </div>
        </div>
      </div>
    </section>
  );
}

function MinimalHero({ ctx }: { ctx: Ctx }) {
  const p = ctx.data.profile;
  return (
    <section id="top" className="mx-auto max-w-4xl px-5 pb-16 pt-16 @3xl:px-8 @3xl:pb-24 @3xl:pt-28">
      <div className="flex items-center gap-4">
        <Avatar url={p?.avatarUrl} name={ctx.name} className="h-14 w-14 text-lg" />
        <div>
          <div className="font-semibold">{ctx.name}</div>
          <div className="text-sm text-muted">{[p?.title, p?.location].filter(Boolean).join(" — ")}</div>
        </div>
      </div>
      <h1 className="mt-10 text-[40px] leading-[1.04] @3xl:text-[64px]">{p?.tagline || p?.title || `Hi, I'm ${ctx.name}.`}</h1>
      {p?.introduction && <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">{p.introduction}</p>}
      <div className="mt-10 flex flex-wrap items-center gap-6">
        <HeroActions ctx={ctx} />
        <Socials links={ctx.data.socialLinks} />
      </div>
    </section>
  );
}

function SplitSidebar({ ctx, sections, embedded }: { ctx: Ctx; sections: SectionId[]; embedded: boolean }) {
  const p = ctx.data.profile;
  return (
    <div id="top" className={cx("flex flex-col justify-between gap-10 px-6 py-10 @3xl:px-10 @5xl:h-full @5xl:py-14", embedded && "@5xl:h-[900px]")}>
      <div>
        <Avatar url={p?.avatarUrl} name={ctx.name} className="h-24 w-24 text-3xl" />
        <h1 className="mt-6 text-[40px] leading-[1.02] @5xl:text-[44px]">{ctx.name}</h1>
        {p?.title && <p className="mt-3 text-accent-ink">{p.title}</p>}
        {p?.tagline && <p className="mt-4 font-display text-xl leading-snug">{p.tagline}</p>}
        {p?.introduction && <p className="mt-4 text-sm leading-relaxed text-muted">{p.introduction}</p>}
        <nav className="mt-10 hidden @5xl:block" aria-label="Portfolio sections">
          <ul className="space-y-1">
            {sections.map((s) => (
              <li key={s}>
                <a href={`#${s}`} className="group flex items-center gap-3 py-1.5 text-sm text-muted hover:text-fg">
                  <span className="h-px w-6 bg-line transition-all group-hover:w-10 group-hover:bg-accent" />
                  {NAV_LABEL[s]}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="space-y-5">
        <HeroActions ctx={ctx} />
        <Socials links={ctx.data.socialLinks} />
        {p?.location && <p className="inline-flex items-center gap-2 text-sm text-muted"><MapPin size={15} /> {p.location}</p>}
      </div>
    </div>
  );
}

function Footer({ name }: { name: string }) {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-8 text-sm text-muted @2xl:flex-row @2xl:items-center @2xl:justify-between @3xl:px-8">
        <span>© {new Date().getFullYear()} {name}</span>
        <a href="/" className="hover:text-fg">Made with <span className="font-semibold text-fg">FolioCraft</span></a>
      </div>
    </footer>
  );
}

/* ───────────────────────── Sections ───────────────────────── */

function Section({ id, ctx, index, compact }: { id: SectionId; ctx: Ctx; index: number; compact?: boolean }) {
  const body = {
    about: <About ctx={ctx} />,
    featured: <Featured ctx={ctx} />,
    projects: <Projects ctx={ctx} />,
    skills: <Skills skills={ctx.data.skills} />,
    experience: <Timeline items={ctx.data.experiences} />,
    education: <EducationList items={ctx.data.educations} />,
    certifications: <Certs items={ctx.data.certifications} />,
    contact: <Contact ctx={ctx} />,
  }[id];
  const title = id === "contact" ? "Let's work together" : id === "projects" && ctx.data.projects.some((p) => p.featured) ? "More work" : SECTION_LABELS[id];
  return (
    <section id={id} className={cx("scroll-mt-20", index > 0 || compact ? "border-t border-line" : "")}>
      <div className={cx("mx-auto px-5 py-16 @3xl:px-8 @3xl:py-24", compact ? "max-w-4xl @5xl:px-12" : "max-w-6xl")}>
        <div className="mb-10 flex items-end justify-between gap-6 @3xl:mb-14">
          <h2 className="text-[32px] leading-tight @3xl:text-[44px]">{title}</h2>
          {id === "projects" && <span className="pb-2 text-sm tabular-nums text-muted">{ctx.data.projects.length} project{ctx.data.projects.length === 1 ? "" : "s"}</span>}
        </div>
        {body}
      </div>
    </section>
  );
}

function About({ ctx }: { ctx: Ctx }) {
  const p = ctx.data.profile!;
  const years = ctx.data.experiences.length
    ? Math.max(0, Math.floor((Date.now() - Math.min(...ctx.data.experiences.map((e) => new Date(e.startDate).getTime()))) / (365.25 * 864e5)))
    : 0;
  const facts = [
    years > 0 && { k: "Experience", v: `${years}+ year${years === 1 ? "" : "s"}` },
    ctx.data.projects.length > 0 && { k: "Projects", v: String(ctx.data.projects.length) },
    p.location && { k: "Based in", v: p.location },
    ctx.data.experiences.find((e) => e.current) && { k: "Currently", v: ctx.data.experiences.find((e) => e.current)!.company },
  ].filter(Boolean) as { k: string; v: string }[];
  return (
    <div className="grid gap-10 @4xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <p className="whitespace-pre-line text-lg leading-[1.75] text-fg/85">{p.bio || p.introduction}</p>
      {facts.length > 0 && (
        <dl className="grid grid-cols-2 gap-px self-start overflow-hidden rounded-lg border border-line bg-line">
          {facts.map((f) => (
            <div key={f.k} className="bg-bg-2 p-5">
              <dt className="text-xs text-muted">{f.k}</dt>
              <dd className="mt-1.5 font-display text-xl leading-tight">{f.v}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}

function ProjectLinks({ p, small }: { p: P; small?: boolean }) {
  const cls = small ? "btn-ghost btn-sm -ml-3" : "btn-secondary btn-sm";
  return (
    <div className="flex flex-wrap gap-2">
      {p.liveUrl && <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" className={cls}><ArrowUpRight size={14} /> Live demo</a>}
      {p.githubUrl && <a href={p.githubUrl} target="_blank" rel="noopener noreferrer" className={cls}><SocialIcon platform="GitHub" size={14} /> Code</a>}
    </div>
  );
}

function Thumb({ p, className }: { p: P; className?: string }) {
  const src = p.thumbnailUrl || p.images[0]?.url;
  return (
    <div className={cx("overflow-hidden bg-card", className)}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={p.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
      ) : (
        <div className="relative flex h-full w-full items-end bg-bg-2 p-5">
          <div className="absolute inset-0 opacity-60 [background-image:linear-gradient(rgb(var(--c-border))_1px,transparent_1px),linear-gradient(90deg,rgb(var(--c-border))_1px,transparent_1px)] [background-size:28px_28px]" />
          <span className="relative font-display text-3xl text-accent-ink">{initials(p.title)}</span>
        </div>
      )}
    </div>
  );
}

function Featured({ ctx }: { ctx: Ctx }) {
  const items = ctx.data.projects.filter((p) => p.featured);
  return (
    <div className="space-y-6">
      {items.map((p, i) => (
        <article key={p.id} className="group surface overflow-hidden transition-shadow hover:shadow-lift">
          <a href={ctx.projectHref(p)} className={cx("grid @3xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]", i % 2 === 1 && "@3xl:[&>*:first-child]:order-2")}>
            <Thumb p={p} className="aspect-[16/10] @3xl:aspect-auto @3xl:min-h-[340px]" />
            <div className="flex flex-col justify-between gap-6 p-6 @3xl:p-10">
              <div>
                <div className="flex items-center gap-2 text-xs text-muted">
                  <Star size={13} className="text-accent-ink" fill="currentColor" />
                  <span>Featured</span>
                  {p.category && <><span aria-hidden>·</span><span>{p.category}</span></>}
                </div>
                <h3 className="mt-3 text-[28px] leading-tight @3xl:text-[34px]">{p.title}</h3>
                {p.summary && <p className="mt-3 leading-relaxed text-muted">{p.summary}</p>}
              </div>
              <div className="space-y-5">
                {p.technologies.length > 0 && <div className="flex flex-wrap gap-1.5">{p.technologies.slice(0, 6).map((t) => <span key={t} className="chip">{t}</span>)}</div>}
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent-ink">Read the case study <ArrowUpRight size={16} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></span>
              </div>
            </div>
          </a>
        </article>
      ))}
    </div>
  );
}

function Projects({ ctx }: { ctx: Ctx }) {
  const hasFeatured = ctx.data.projects.some((p) => p.featured);
  const items = hasFeatured ? ctx.data.projects.filter((p) => !p.featured) : ctx.data.projects;
  const list = items.length ? items : ctx.data.projects;
  if (ctx.appearance.projectLayout === "list")
    return (
      <ul className="divide-y divide-line border-y border-line">
        {list.map((p) => (
          <li key={p.id}>
            <a href={ctx.projectHref(p)} className="group grid items-center gap-5 py-6 @2xl:grid-cols-[140px_minmax(0,1fr)_auto]">
              <Thumb p={p} className="hidden aspect-[4/3] rounded-md @2xl:block" />
              <div className="min-w-0">
                <h3 className="text-2xl leading-tight transition-colors group-hover:text-accent-ink">{p.title}</h3>
                {p.summary && <p className="mt-1.5 line-clamp-2 text-sm text-muted">{p.summary}</p>}
                <div className="mt-3 flex flex-wrap gap-1.5">{p.technologies.slice(0, 5).map((t) => <span key={t} className="chip">{t}</span>)}</div>
              </div>
              <div className="flex items-center gap-4 text-sm text-muted">
                <span>{p.category}</span>
                {p.endDate && <span className="tabular-nums">{new Date(p.endDate).getUTCFullYear()}</span>}
                <ArrowUpRight size={20} className="text-fg transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </div>
            </a>
          </li>
        ))}
      </ul>
    );
  return (
    <div className="grid gap-6 @2xl:grid-cols-2 @5xl:grid-cols-3">
      {list.map((p) => (
        <article key={p.id} className="group flex flex-col">
          <a href={ctx.projectHref(p)} className="block overflow-hidden rounded-lg border border-line">
            <Thumb p={p} className="aspect-[4/3]" />
          </a>
          <div className="mt-4 flex flex-1 flex-col">
            <div className="flex items-center gap-2 text-xs text-muted">
              {p.category && <span>{p.category}</span>}
              {p.status === "IN_PROGRESS" && <span className="chip-accent">In progress</span>}
            </div>
            <h3 className="mt-1.5 text-xl leading-snug"><a href={ctx.projectHref(p)} className="transition-colors hover:text-accent-ink">{p.title}</a></h3>
            {p.summary && <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">{p.summary}</p>}
            <div className="mt-auto pt-4"><ProjectLinks p={p} small /></div>
          </div>
        </article>
      ))}
    </div>
  );
}

function Skills({ skills }: { skills: Skill[] }) {
  const groups = new Map<string, Skill[]>();
  for (const s of skills) groups.set(s.category, [...(groups.get(s.category) ?? []), s]);
  return (
    <div className="grid gap-x-12 gap-y-10 @3xl:grid-cols-2">
      {[...groups].map(([cat, list]) => (
        <div key={cat}>
          <h3 className="mb-4 text-sm font-semibold text-muted" style={{ fontFamily: "var(--font-body)", letterSpacing: 0 }}>{cat}</h3>
          <ul className="space-y-3.5">
            {list.map((s) => (
              <li key={s.id}>
                <div className="flex items-baseline justify-between gap-3">
                  <span className="font-medium">{s.icon && <span className="mr-1.5">{s.icon}</span>}{s.name}</span>
                  <span className="text-xs text-muted">{LEVELS[s.level]}</span>
                </div>
                <div className="mt-2 h-1 overflow-hidden rounded-full bg-line" role="meter" aria-valuemin={1} aria-valuemax={5} aria-valuenow={s.level} aria-label={`${s.name} proficiency`}>
                  <div className="h-full rounded-full bg-accent" style={{ width: `${s.level * 20}%` }} />
                </div>
                {s.related.length > 0 && <p className="mt-1.5 text-xs text-muted">{s.related.join(", ")}</p>}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

function Timeline({ items }: { items: Experience[] }) {
  return (
    <ol className="relative space-y-12 border-l border-line pl-8 @3xl:pl-0 @3xl:border-l-0">
      {items.map((e) => (
        <li key={e.id} className="relative @3xl:grid @3xl:grid-cols-[200px_minmax(0,1fr)] @3xl:gap-10">
          <span className={cx("absolute -left-[37px] top-1.5 h-[9px] w-[9px] rounded-full ring-4 ring-bg @3xl:hidden", e.current ? "bg-accent" : "bg-muted")} />
          <div className="mb-2 text-sm text-muted @3xl:mb-0 @3xl:pt-1">
            <div className="tabular-nums">{formatRange(e.startDate, e.endDate, e.current)}</div>
            <div className="mt-1 text-xs">{e.employmentType}{e.location && ` · ${e.location}`}</div>
          </div>
          <div className="@3xl:border-l @3xl:border-line @3xl:pl-10">
            <h3 className="text-2xl leading-tight">{e.title}</h3>
            <p className="mt-1 text-accent-ink">{e.company}</p>
            {e.description && <p className="mt-4 whitespace-pre-line leading-relaxed text-fg/80">{e.description}</p>}
            {e.responsibilities.length > 0 && (
              <ul className="mt-4 space-y-1.5 text-sm text-muted">
                {e.responsibilities.map((r, i) => <li key={i} className="flex gap-3"><span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-muted" />{r}</li>)}
              </ul>
            )}
            {e.achievements.length > 0 && (
              <ul className="mt-4 space-y-1.5 text-sm">
                {e.achievements.map((a, i) => <li key={i} className="flex gap-3"><Star size={13} className="mt-1 shrink-0 text-accent-ink" fill="currentColor" />{a}</li>)}
              </ul>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}

function EducationList({ items }: { items: Education[] }) {
  return (
    <div className="grid gap-5 @3xl:grid-cols-2">
      {items.map((e) => (
        <div key={e.id} className="surface p-6">
          <div className="text-sm tabular-nums text-muted">{formatRange(e.startDate, e.endDate)}</div>
          <h3 className="mt-2 text-xl leading-snug">{e.degree}{e.field && <span className="text-muted">, {e.field}</span>}</h3>
          <p className="mt-1 text-accent-ink">{e.institution}</p>
          {e.description && <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted">{e.description}</p>}
          {e.achievements.length > 0 && (
            <ul className="mt-3 space-y-1 text-sm">{e.achievements.map((a, i) => <li key={i} className="flex gap-2.5"><Star size={12} className="mt-1 shrink-0 text-accent-ink" fill="currentColor" />{a}</li>)}</ul>
          )}
        </div>
      ))}
    </div>
  );
}

function Certs({ items }: { items: Certification[] }) {
  return (
    <ul className="grid gap-4 @2xl:grid-cols-2 @5xl:grid-cols-3">
      {items.map((c) => {
        const expired = c.expirationDate && new Date(c.expirationDate) < new Date();
        return (
          <li key={c.id} className="surface flex flex-col overflow-hidden">
            {c.imageUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={c.imageUrl} alt={`${c.name} certificate`} loading="lazy" className="aspect-[16/9] w-full border-b border-line object-cover" />
            )}
            <div className="flex flex-1 flex-col p-5">
              <h3 className="text-lg leading-snug">{c.name}</h3>
              <p className="mt-1 text-sm text-accent-ink">{c.issuer}</p>
              <p className="mt-3 text-xs text-muted">
                {c.issueDate && `Issued ${formatMonth(c.issueDate)}`}
                {c.expirationDate && ` · ${expired ? "Expired" : "Expires"} ${formatMonth(c.expirationDate)}`}
                {c.credentialId && <><br />Credential {c.credentialId}</>}
              </p>
              {c.verificationUrl && (
                <a href={c.verificationUrl} target="_blank" rel="noopener noreferrer" className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-accent-ink hover:underline">
                  Verify credential <ArrowUpRight size={14} />
                </a>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function Contact({ ctx }: { ctx: Ctx }) {
  const p = ctx.data.profile;
  return (
    <div className="grid gap-10 @4xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] @4xl:items-end">
      <div>
        <p className="max-w-xl text-lg leading-relaxed text-muted">
          {p?.email ? "Have a role, a project or just a question? Send a message and I'll get back to you." : "Find me on any of these platforms."}
        </p>
        {p?.email && (
          <a href={`mailto:${p.email}`} className="mt-6 inline-block break-all font-display text-[28px] leading-tight underline decoration-accent decoration-2 underline-offset-[10px] transition-colors hover:text-accent-ink @3xl:text-[40px]">
            {p.email}
          </a>
        )}
      </div>
      <div className="space-y-5">
        <ul className="space-y-2 text-sm">
          {p?.phone && <li className="flex items-center gap-3"><Phone size={16} className="text-muted" /><a href={`tel:${p.phone.replace(/\s/g, "")}`} className="hover:text-accent-ink">{p.phone}</a></li>}
          {p?.location && <li className="flex items-center gap-3"><MapPin size={16} className="text-muted" />{p.location}</li>}
          {ctx.data.socialLinks.filter((s) => s.platform === "Website").map((s) => (
            <li key={s.id} className="flex items-center gap-3"><SocialIcon platform="Website" size={16} /><a href={s.url} target="_blank" rel="noopener noreferrer me" className="hover:text-accent-ink">{hostname(s.url)}</a></li>
          ))}
        </ul>
        <Socials links={ctx.data.socialLinks} />
      </div>
    </div>
  );
}
