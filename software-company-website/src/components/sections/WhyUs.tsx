import { advantages } from "@/data/content";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";

export function WhyUs() {
  return (
    <section className="relative overflow-hidden bg-ink-800/40 py-24 sm:py-32" aria-labelledby="why-title">
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[500px] w-[800px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet/10 blur-[140px]" />
      <div className="container-x relative">
        <SectionHeading
          id="why-title"
          eyebrow="Why choose us"
          title={
            <>
              Built different. <span className="text-gradient">Built to last.</span>
            </>
          }
          description="We hold ourselves to the standards of the best engineering teams in the world — and we make those standards visible to you."
        />

        <div className="mt-16 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {/* Statement card */}
          <Reveal className="md:col-span-2 lg:col-span-1 lg:row-span-4">
            <div className="ring-gradient relative flex h-full flex-col justify-between overflow-hidden rounded-3xl bg-gradient-to-br from-blue/20 via-ink-700 to-violet/15 p-8">
              <CodeQualityGlyph />
              <div className="mt-10">
                <p className="font-display text-2xl font-semibold leading-snug">
                  “Software is a long-term asset. We build it like one.”
                </p>
                <p className="mt-4 text-sm leading-relaxed text-muted">
                  Every engagement follows the same disciplined playbook: clear architecture, automated testing, code review and
                  documentation — so your product stays fast to change for years.
                </p>
              </div>
            </div>
          </Reveal>

          {advantages.map((a, i) => (
            <Reveal key={a.title} delay={(i % 2) * 0.07} className={i === advantages.length - 1 ? "md:col-span-2" : ""}>
              <div className="group flex h-full gap-4 rounded-2xl border border-line bg-ink-900/50 p-6 transition-all duration-500 hover:border-line-strong hover:bg-ink-700/50">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-line bg-white/[0.03] transition-all duration-500 group-hover:border-cyan/40 group-hover:bg-cyan/10">
                  <a.icon className="size-5 text-cyan" strokeWidth={1.7} />
                </span>
                <div>
                  <h3 className="font-sans text-[15px] font-semibold">{a.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">{a.description}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function CodeQualityGlyph() {
  const rows = [
    { w: 70, c: "#865DFF" },
    { w: 45, c: "#3987FF", i: 1 },
    { w: 60, c: "#39D5E8", i: 1 },
    { w: 35, c: "#3987FF", i: 2 },
    { w: 50, c: "#A0AEC0", i: 1 },
    { w: 25, c: "#865DFF" },
  ];
  return (
    <div className="rounded-2xl border border-line bg-ink-950/60 p-5" aria-hidden>
      <div className="mb-4 flex items-center justify-between">
        <span className="font-mono text-[11px] text-subtle">quality-gate</span>
        <span className="rounded-full bg-emerald-400/10 px-2 py-0.5 font-mono text-[10px] text-emerald-300">passing</span>
      </div>
      <div className="space-y-2.5">
        {rows.map((r, idx) => (
          <div key={idx} className="flex items-center gap-2" style={{ paddingLeft: (r.i ?? 0) * 16 }}>
            <span className="font-mono text-[10px] text-subtle/60">{idx + 1}</span>
            <span className="h-1.5 rounded-full" style={{ width: `${r.w}%`, background: r.c, opacity: 0.7 }} />
          </div>
        ))}
      </div>
      <div className="mt-5 grid grid-cols-3 gap-2 border-t border-line pt-4">
        {["Types", "Tests", "Review"].map((k) => (
          <div key={k} className="flex items-center gap-1.5 text-[11px] text-muted">
            <span className="grid size-3.5 place-items-center rounded-full bg-emerald-400/20">
              <span className="size-1.5 rounded-full bg-emerald-400" />
            </span>
            {k}
          </div>
        ))}
      </div>
    </div>
  );
}
