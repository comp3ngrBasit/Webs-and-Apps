import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight, Calendar, CheckCircle2, Layers, Star } from "lucide-react";
import { PreviewBanner } from "@/components/portfolio/preview-banner";
import { SocialIcon } from "@/components/portfolio/social-icon";
import { getCurrentUser } from "@/lib/auth/session";
import { appearanceStyle } from "@/lib/appearance";
import { appUrl } from "@/lib/email";
import { cx, formatRange, hostname, initials } from "@/lib/format";
import { loadPortfolio } from "@/lib/portfolio";
import { trackView } from "@/lib/views";

type Props = { params: Promise<{ username: string; slug: string }>; searchParams: Promise<{ preview?: string }> };

export const dynamic = "force-dynamic";

async function load({ params, searchParams }: Props) {
  const [{ username, slug }, { preview }, viewer] = await Promise.all([params, searchParams, getCurrentUser()]);
  const isPreview = preview === "1";
  const data = await loadPortfolio(decodeURIComponent(username), isPreview ? "preview" : "public", viewer?.id);
  if (!data || data.hidden) return null;
  const idx = data.projects.findIndex((p) => p.slug === slug);
  if (idx === -1) return null;
  return { data, project: data.projects[idx], idx, isPreview };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const r = await load(props);
  if (!r) return { title: "Project not found", robots: { index: false } };
  const name = r.data.profile?.fullName || r.data.username;
  const title = `${r.project.title} — ${name}`;
  const description = (r.project.summary || r.project.overview).slice(0, 160) || `A project by ${name}`;
  const img = r.project.thumbnailUrl || r.project.images[0]?.url;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: `/${r.data.username}/projects/${r.project.slug}` },
    openGraph: { title, description, type: "article", images: img ? [img.startsWith("http") ? img : `${appUrl()}${img}`] : undefined },
    twitter: { card: img ? "summary_large_image" : "summary", title, description },
  };
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-4 border-t border-line py-10 md:grid-cols-[220px_minmax(0,1fr)] md:gap-10">
      <h2 className="text-2xl leading-tight">{title}</h2>
      <div>{children}</div>
    </section>
  );
}

const Prose = ({ text }: { text: string }) => <p className="prose-body text-[17px]">{text}</p>;

export default async function ProjectPage(props: Props) {
  const r = await load(props);
  if (!r) notFound();
  const { data, project: p, idx, isPreview } = r;
  if (!isPreview) await trackView(data.userId, `/${data.username}/projects/${p.slug}`, data.isOwner, p.id);

  const q = isPreview ? "?preview=1" : "";
  const prev = data.projects[idx - 1];
  const next = data.projects[idx + 1];
  const name = data.profile?.fullName || data.username;
  const hero = p.thumbnailUrl || p.images[0]?.url;
  const gallery = p.images.filter((im) => im.url !== hero || p.images.length > 1);
  const dates = formatRange(p.startDate, p.endDate, p.status === "IN_PROGRESS" && !p.endDate);
  const links = [
    p.liveUrl && { label: "Live demo", url: p.liveUrl, primary: true },
    p.githubUrl && { label: "Source code", url: p.githubUrl, github: true },
    p.externalUrl && { label: hostname(p.externalUrl), url: p.externalUrl },
    ...p.extraLinks.map((l) => ({ label: l.label, url: l.url })),
  ].filter(Boolean) as { label: string; url: string; primary?: boolean; github?: boolean }[];

  return (
    <div data-theme={data.appearance.theme} style={appearanceStyle(data.appearance)} className="min-h-dvh bg-bg font-body text-fg">
      {isPreview && <PreviewBanner isPublic={data.isPublic} username={data.username} />}
      {isPreview && !p.published && (
        <div className="border-b border-line bg-accent/10 px-5 py-2 text-center text-sm">This project is a draft. Publish it to show it on your portfolio.</div>
      )}

      <header className="border-b border-line">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 md:px-8">
          <Link href={`/${data.username}${q}`} className="inline-flex items-center gap-2 text-sm text-muted hover:text-fg"><ArrowLeft size={16} /> {name}</Link>
          {data.profile?.email && <a href={`mailto:${data.profile.email}`} className="btn-primary btn-sm">Get in touch</a>}
        </div>
      </header>

      <main>
        <section className="mx-auto max-w-6xl px-5 pb-10 pt-14 md:px-8 md:pt-20">
          <div className="flex flex-wrap items-center gap-2 text-sm text-muted">
            {p.featured && <span className="chip-accent"><Star size={11} fill="currentColor" /> Featured</span>}
            {p.category && <span className="chip">{p.category}</span>}
            <span className="chip">{p.status === "IN_PROGRESS" ? "In progress" : "Completed"}</span>
          </div>
          <h1 className="mt-5 max-w-4xl text-[40px] leading-[1.02] md:text-[68px]">{p.title}</h1>
          {p.summary && <p className="mt-6 max-w-3xl text-lg leading-relaxed text-muted md:text-xl">{p.summary}</p>}

          <div className="mt-10 grid gap-6 border-y border-line py-6 sm:grid-cols-3">
            {dates && <Meta icon={Calendar} label="Timeline" value={dates} />}
            {p.technologies.length > 0 && <Meta icon={Layers} label="Built with" value={p.technologies.slice(0, 4).join(", ")} />}
            {links.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                {links.slice(0, 2).map((l) => (
                  <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" className={l.primary ? "btn-primary" : "btn-secondary"}>
                    {l.github ? <SocialIcon platform="GitHub" size={15} /> : <ArrowUpRight size={15} />} {l.label}
                  </a>
                ))}
              </div>
            )}
          </div>
        </section>

        {hero && (
          <div className="mx-auto max-w-6xl px-5 md:px-8">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={hero} alt={p.title} className="aspect-[16/9] w-full rounded-xl border border-line object-cover shadow-lift" />
          </div>
        )}

        <div className="mx-auto max-w-6xl px-5 py-10 md:px-8 md:py-16">
          {p.overview && <Block title="Overview"><Prose text={p.overview} /></Block>}
          {p.objectives && <Block title="Objectives"><Prose text={p.objectives} /></Block>}
          {(p.problem || p.solution) && (
            <Block title="Problem & solution">
              <div className="grid gap-5 lg:grid-cols-2">
                {p.problem && (
                  <div className="surface p-6">
                    <div className="text-sm font-semibold text-muted">The problem</div>
                    <p className="mt-3 whitespace-pre-line leading-relaxed">{p.problem}</p>
                  </div>
                )}
                {p.solution && (
                  <div className="surface p-6 ring-1 ring-accent/30">
                    <div className="text-sm font-semibold text-accent-ink">The solution</div>
                    <p className="mt-3 whitespace-pre-line leading-relaxed">{p.solution}</p>
                  </div>
                )}
              </div>
            </Block>
          )}
          {(p.technologies.length > 0 || p.tools.length > 0) && (
            <Block title="Technologies">
              <div className="space-y-5">
                {p.technologies.length > 0 && <div className="flex flex-wrap gap-2">{p.technologies.map((t) => <span key={t} className="rounded-sm border border-line bg-bg-2 px-3 py-1.5 text-sm">{t}</span>)}</div>}
                {p.tools.length > 0 && (
                  <div>
                    <div className="mb-2 text-sm text-muted">Tools and frameworks</div>
                    <div className="flex flex-wrap gap-2">{p.tools.map((t) => <span key={t} className="chip">{t}</span>)}</div>
                  </div>
                )}
              </div>
            </Block>
          )}
          {p.process && <Block title="Development process"><Prose text={p.process} /></Block>}
          {gallery.length > 0 && (
            <Block title="Screenshots">
              <div className="grid gap-5 sm:grid-cols-2">
                {gallery.map((im, i) => (
                  <figure key={im.id} className={cx(gallery.length % 2 === 1 && i === 0 && "sm:col-span-2")}>
                    <a href={im.url} target="_blank" rel="noreferrer" className="block overflow-hidden rounded-lg border border-line">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={im.url} alt={im.caption || `${p.title} screenshot ${i + 1}`} loading="lazy" className="w-full object-cover transition-transform duration-700 hover:scale-[1.02]" />
                    </a>
                    {im.caption && <figcaption className="mt-2 text-sm text-muted">{im.caption}</figcaption>}
                  </figure>
                ))}
              </div>
            </Block>
          )}
          {(p.results || p.achievements.length > 0) && (
            <Block title="Results & achievements">
              {p.results && <Prose text={p.results} />}
              {p.achievements.length > 0 && (
                <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                  {p.achievements.map((a, i) => (
                    <li key={i} className="flex gap-3 rounded-md border border-line bg-bg-2 p-4 text-[15px] leading-snug">
                      <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-accent-ink" /> {a}
                    </li>
                  ))}
                </ul>
              )}
            </Block>
          )}
          {links.length > 2 && (
            <Block title="Links">
              <ul className="divide-y divide-line border-y border-line">
                {links.map((l) => (
                  <li key={l.url}>
                    <a href={l.url} target="_blank" rel="noopener noreferrer" className="group flex items-center justify-between py-3.5">
                      <span>{l.label}</span>
                      <span className="flex items-center gap-2 text-sm text-muted group-hover:text-accent-ink">{hostname(l.url)} <ArrowUpRight size={15} /></span>
                    </a>
                  </li>
                ))}
              </ul>
            </Block>
          )}
        </div>

        {(prev || next) && (
          <nav className="border-t border-line" aria-label="More projects">
            <div className="mx-auto grid max-w-6xl md:grid-cols-2">
              {prev ? <Adjacent dir="prev" href={`/${data.username}/projects/${prev.slug}${q}`} title={prev.title} img={prev.thumbnailUrl} /> : <div />}
              {next ? <Adjacent dir="next" href={`/${data.username}/projects/${next.slug}${q}`} title={next.title} img={next.thumbnailUrl} /> : <div />}
            </div>
          </nav>
        )}
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-8 text-sm text-muted md:px-8">
          <Link href={`/${data.username}${q}`} className="hover:text-fg">© {new Date().getFullYear()} {name}</Link>
          <Link href="/" className="hover:text-fg">Made with <span className="font-semibold text-fg">FolioCraft</span></Link>
        </div>
      </footer>
    </div>
  );
}

function Meta({ icon: Icon, label, value }: { icon: typeof Calendar; label: string; value: string }) {
  return (
    <div className="flex gap-3">
      <Icon size={18} className="mt-0.5 text-accent-ink" />
      <div>
        <div className="text-xs text-muted">{label}</div>
        <div className="mt-0.5 text-sm font-medium">{value}</div>
      </div>
    </div>
  );
}

function Adjacent({ dir, href, title, img }: { dir: "prev" | "next"; href: string; title: string; img: string | null }) {
  return (
    <Link href={href} className={cx("group flex items-center gap-5 px-5 py-8 transition-colors hover:bg-bg-2 md:px-8", dir === "next" && "md:flex-row-reverse md:text-right md:border-l md:border-line")}>
      <div className="h-16 w-24 shrink-0 overflow-hidden rounded-md border border-line bg-card">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {img ? <img src={img} alt="" className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center font-display text-accent-ink">{initials(title)}</div>}
      </div>
      <div className="min-w-0">
        <div className="flex items-center gap-1.5 text-xs text-muted md:[.flex-row-reverse_&]:justify-end">
          {dir === "prev" ? <><ArrowLeft size={13} /> Previous project</> : <>Next project <ArrowRight size={13} /></>}
        </div>
        <div className="mt-1 truncate font-display text-xl group-hover:text-accent-ink">{title}</div>
      </div>
    </Link>
  );
}
