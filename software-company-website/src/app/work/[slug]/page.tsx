import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Info } from "lucide-react";
import { projects, getProject } from "@/data/projects";
import { PageHero, CtaBand } from "@/components/layout/PageShell";
import { ProjectMockup } from "@/components/graphics/ProjectMockup";
import { Reveal } from "@/components/ui/Reveal";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getProject((await params).slug);
  if (!p) return {};
  return { title: `${p.title} — ${p.category}`, description: p.overview, alternates: { canonical: `/work/${p.slug}` } };
}

export default async function ProjectPage({ params }: Props) {
  const p = getProject((await params).slug);
  if (!p) notFound();
  const idx = projects.findIndex((x) => x.slug === p.slug);
  const next = projects[(idx + 1) % projects.length];

  return (
    <>
      <PageHero eyebrow={p.category} title={p.title} description={p.overview} back={{ href: "/#work", label: "All work" }}>
        {p.demo && (
          <p className="mt-6 inline-flex items-center gap-2 rounded-xl border border-amber-300/20 bg-amber-300/[0.07] px-4 py-2.5 text-sm text-amber-100/90">
            <Info className="size-4 shrink-0" /> Demo concept — illustrates our capabilities; not a client engagement.
          </p>
        )}
      </PageHero>

      <section className="container-x pb-20">
        <Reveal>
          <ProjectMockup project={p} />
        </Reveal>
      </section>

      <section className="container-x grid gap-6 pb-20 lg:grid-cols-3">
        <Reveal className="surface rounded-3xl p-8">
          <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-subtle">The problem</h2>
          <p className="mt-4 leading-relaxed text-fg/90">{p.problem}</p>
        </Reveal>
        <Reveal delay={0.06} className="surface rounded-3xl p-8">
          <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-subtle">Key functionality</h2>
          <ul className="mt-4 space-y-2.5">
            {p.functionality.map((f) => (
              <li key={f} className="flex gap-2.5 text-fg/90">
                <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-cyan" /> {f}
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal delay={0.12} className="surface rounded-3xl p-8">
          <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-subtle">Technologies</h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {p.technologies.map((t) => (
              <li key={t} className="rounded-full border border-line bg-white/[0.03] px-3 py-1 text-sm text-muted">{t}</li>
            ))}
          </ul>
        </Reveal>
      </section>

      <section className="container-x pb-20">
        <Link href={`/work/${next.slug}`} className="group flex items-center justify-between rounded-2xl border border-line bg-ink-800/50 p-6 transition-colors hover:border-line-strong sm:p-8">
          <span>
            <span className="text-xs uppercase tracking-[0.16em] text-subtle">Next project</span>
            <span className="mt-2 block font-display text-2xl font-semibold">{next.title}</span>
          </span>
          <ArrowRight className="size-6 text-muted transition-transform group-hover:translate-x-1" />
        </Link>
      </section>
      <CtaBand />
    </>
  );
}
