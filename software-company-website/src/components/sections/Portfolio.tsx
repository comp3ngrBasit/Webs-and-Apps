import Link from "next/link";
import { ArrowRight, Info } from "lucide-react";
import { projects } from "@/data/projects";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { ProjectMockup } from "@/components/graphics/ProjectMockup";

export function Portfolio() {
  return (
    <section id="work" className="relative overflow-x-clip py-24 sm:py-32" aria-labelledby="work-title">
      <div className="container-x">
        <SectionHeading
          id="work-title"
          eyebrow="Featured work"
          title={
            <>
              Solutions we design <span className="text-gradient">and know how to build.</span>
            </>
          }
          description="A selection of product concepts that show our capabilities across AI, automation, analytics and computer vision."
        />
        <Reveal className="mx-auto mt-6 flex max-w-xl items-center justify-center gap-2 text-center text-xs text-subtle">
          <Info className="size-3.5 shrink-0" />
          These are demo concepts built to illustrate our capabilities — not client engagements.
        </Reveal>

        <div className="mt-16 space-y-24 sm:space-y-28">
          {projects.map((p, i) => (
            <article
              key={p.slug}
              className="grid items-center gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-14"
              aria-labelledby={`p-${p.slug}`}
            >
              <Reveal className={`group ${i % 2 ? "lg:order-2" : ""}`}>
                <Link href={`/work/${p.slug}`} aria-label={`View ${p.title} project`} className="block">
                  <div className="relative transition-transform duration-700 ease-out group-hover:-translate-y-1.5 group-hover:scale-[1.01]">
                    <div
                      className="absolute -inset-6 -z-10 rounded-[2rem] opacity-50 blur-3xl transition-opacity duration-700 group-hover:opacity-80"
                      style={{
                        background: `radial-gradient(circle at 50% 50%, ${
                          p.accent === "cyan" ? "#39D5E8" : p.accent === "violet" ? "#865DFF" : "#3987FF"
                        }33, transparent 70%)`,
                      }}
                    />
                    <ProjectMockup project={p} />
                  </div>
                </Link>
              </Reveal>

              <Reveal delay={0.1} className={i % 2 ? "lg:order-1" : ""}>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-xs font-medium uppercase tracking-[0.16em] text-cyan">{p.category}</span>
                  {p.demo && (
                    <span className="rounded-full border border-amber-300/25 bg-amber-300/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-200">
                      Demo concept
                    </span>
                  )}
                </div>
                <h3 id={`p-${p.slug}`} className="mt-4 text-3xl font-semibold sm:text-[2.1rem]">
                  {p.title}
                </h3>
                <p className="mt-4 leading-relaxed text-muted">{p.overview}</p>

                <dl className="mt-6 space-y-5 border-l border-line pl-5">
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wider text-subtle">Problem solved</dt>
                    <dd className="mt-1.5 text-sm leading-relaxed text-fg/85">{p.problem}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wider text-subtle">Key functionality</dt>
                    <dd className="mt-1.5">
                      <ul className="grid gap-1.5 text-sm text-fg/85 sm:grid-cols-2">
                        {p.functionality.map((f) => (
                          <li key={f} className="flex gap-2">
                            <span className="mt-[7px] size-1 shrink-0 rounded-full bg-cyan" />
                            {f}
                          </li>
                        ))}
                      </ul>
                    </dd>
                  </div>
                </dl>

                <ul className="mt-6 flex flex-wrap gap-1.5" aria-label="Technologies used">
                  {p.technologies.map((t) => (
                    <li key={t} className="rounded-md border border-line bg-white/[0.03] px-2.5 py-1 text-xs text-muted">
                      {t}
                    </li>
                  ))}
                </ul>

                <Link
                  href={`/work/${p.slug}`}
                  className="group/btn mt-8 inline-flex items-center gap-2 rounded-full border border-line-strong px-5 py-2.5 text-sm font-medium transition-all hover:border-white/30 hover:bg-white/[0.05]"
                >
                  View Project
                  <ArrowRight className="size-4 transition-transform group-hover/btn:translate-x-0.5" />
                </Link>
              </Reveal>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
