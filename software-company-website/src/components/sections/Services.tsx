"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { services, type Service } from "@/data/services";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";

const accent = {
  blue: { hex: "#3987FF", tile: "from-blue/25 to-blue/5 text-blue" },
  violet: { hex: "#865DFF", tile: "from-violet/25 to-violet/5 text-violet" },
  cyan: { hex: "#39D5E8", tile: "from-cyan/25 to-cyan/5 text-cyan" },
};

export function Services() {
  return (
    <section id="services" className="relative py-24 sm:py-32" aria-labelledby="services-title">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-line-strong to-transparent" />
      <div className="container-x">
        <SectionHeading
          id="services-title"
          eyebrow="Services"
          title={
            <>
              End-to-end engineering, <span className="text-gradient">from idea to intelligence.</span>
            </>
          }
          description="Eight disciplines, one accountable team. Pick a single capability or let us own the full product lifecycle."
        />

        <ul className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((s, i) => (
            <Reveal as="li" key={s.slug} delay={(i % 4) * 0.06}>
              <ServiceCard service={s} index={i} />
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

function ServiceCard({ service: s, index }: { service: Service; index: number }) {
  const a = accent[s.accent];
  const onMove = (e: React.PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  return (
    <article
      onPointerMove={onMove}
      className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-ink-800/60 p-6 transition-all duration-500 hover:-translate-y-1 hover:border-line-strong hover:bg-ink-700/70"
      style={{ ["--c" as string]: a.hex }}
    >
      {/* cursor spotlight */}
      <div
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{
          background:
            "radial-gradient(320px circle at var(--mx, 50%) var(--my, 0%), color-mix(in srgb, var(--c) 16%, transparent), transparent 65%)",
        }}
      />
      <div className="relative flex items-start justify-between">
        <span className={`grid size-12 place-items-center rounded-xl bg-gradient-to-br ring-1 ring-white/10 ${a.tile}`}>
          <s.icon className="size-[22px]" strokeWidth={1.6} />
        </span>
        <span className="font-mono text-xs text-subtle">0{index + 1}</span>
      </div>

      <h3 className="relative mt-6 text-[17px] font-semibold leading-snug">{s.title}</h3>
      <p className="relative mt-2.5 text-sm leading-relaxed text-muted">{s.short}</p>

      <ul className="relative mt-5 flex flex-wrap gap-1.5" aria-label="Technologies">
        {s.technologies.map((t) => (
          <li key={t} className="rounded-md border border-line bg-white/[0.03] px-2 py-0.5 text-[11px] text-muted">
            {t}
          </li>
        ))}
      </ul>

      <Link
        href={`/services/${s.slug}`}
        className="relative mt-auto inline-flex items-center gap-1 pt-6 text-sm font-medium text-fg/90 transition-colors hover:text-fg after:absolute after:inset-0 after:content-['']"
        aria-label={`Learn more about ${s.title}`}
      >
        Learn more
        <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" style={{ color: a.hex }} />
      </Link>
    </article>
  );
}
