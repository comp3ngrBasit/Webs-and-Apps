import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, Check } from "lucide-react";
import { services, getService } from "@/data/services";
import { PageHero, CtaBand } from "@/components/layout/PageShell";
import { Reveal } from "@/components/ui/Reveal";
import { JsonLd } from "@/components/layout/JsonLd";
import { siteConfig } from "@/config/site";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = getService((await params).slug);
  if (!s) return {};
  return {
    title: s.title,
    description: s.short,
    alternates: { canonical: `/services/${s.slug}` },
    openGraph: { title: `${s.title} · ${siteConfig.name}`, description: s.short },
  };
}

export default async function ServicePage({ params }: Props) {
  const s = getService((await params).slug);
  if (!s) notFound();
  const others = services.filter((o) => o.slug !== s.slug).slice(0, 3);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: s.title,
          description: s.description,
          provider: { "@type": "Organization", name: siteConfig.legalName, url: siteConfig.url },
          url: `${siteConfig.url}/services/${s.slug}`,
        }}
      />
      <PageHero eyebrow="Service" title={s.title} description={s.description} back={{ href: "/#services", label: "All services" }}>
        <ul className="mt-8 flex flex-wrap gap-2">
          {s.technologies.map((t) => (
            <li key={t} className="rounded-full border border-line bg-white/[0.03] px-3 py-1 text-xs text-muted">{t}</li>
          ))}
        </ul>
      </PageHero>

      <section className="container-x grid gap-6 pb-20 md:grid-cols-2">
        <Reveal className="surface rounded-3xl p-8">
          <h2 className="text-xl font-semibold">What you get</h2>
          <ul className="mt-6 space-y-3.5">
            {s.deliverables.map((d) => (
              <li key={d} className="flex gap-3 text-[15px] text-fg/90">
                <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-blue/15">
                  <Check className="size-3 text-blue" strokeWidth={3} />
                </span>
                {d}
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal delay={0.08} className="surface rounded-3xl p-8">
          <h2 className="text-xl font-semibold">Typical use cases</h2>
          <ul className="mt-6 space-y-3">
            {s.useCases.map((u) => (
              <li key={u} className="rounded-xl border border-line bg-ink-900/50 px-4 py-3 text-[15px] text-fg/90">{u}</li>
            ))}
          </ul>
        </Reveal>
      </section>

      <section className="container-x pb-20">
        <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-subtle">Related services</h2>
        <ul className="mt-6 grid gap-4 md:grid-cols-3">
          {others.map((o) => (
            <li key={o.slug}>
              <Link href={`/services/${o.slug}`} className="group flex h-full items-start justify-between gap-4 rounded-2xl border border-line bg-ink-800/50 p-6 transition-colors hover:border-line-strong">
                <span>
                  <o.icon className="size-5 text-cyan" strokeWidth={1.7} />
                  <span className="mt-4 block font-semibold">{o.title}</span>
                  <span className="mt-1.5 block text-sm text-muted">{o.short}</span>
                </span>
                <ArrowUpRight className="size-4 shrink-0 text-subtle transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <CtaBand />
    </>
  );
}
