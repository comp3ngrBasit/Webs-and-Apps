"use client";

import { useRef } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { processSteps } from "@/data/content";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";

export function Process() {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 70%", "end 60%"] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 90, damping: 24, mass: 0.4 });

  return (
    <section id="process" className="relative py-24 sm:py-32" aria-labelledby="process-title">
      <div className="container-x">
        <SectionHeading
          id="process-title"
          eyebrow="How we work"
          title={
            <>
              From first call <span className="text-gradient">to production — and beyond.</span>
            </>
          }
          description="A proven six-stage process that keeps you in control, removes surprises and gets working software into your hands early."
        />

        <ol ref={ref} className="relative mx-auto mt-20 max-w-5xl">
          {/* rail */}
          <div className="absolute bottom-0 left-[23px] top-0 w-px bg-line lg:left-1/2 lg:-translate-x-1/2" aria-hidden />
          <motion.div
            style={{ scaleY }}
            className="absolute bottom-0 left-[23px] top-0 w-px origin-top bg-gradient-to-b from-cyan via-blue to-violet lg:left-1/2 lg:-translate-x-1/2"
            aria-hidden
          />

          {processSteps.map((s, i) => {
            const right = i % 2 === 1;
            return (
              <li key={s.title} className="relative grid pb-14 last:pb-0 lg:grid-cols-2 lg:gap-16">
                {/* node */}
                <span className="absolute left-0 top-0 z-10 grid size-12 place-items-center rounded-2xl border border-line-strong bg-ink-800 shadow-[0_0_0_6px_var(--color-ink-900)] lg:left-1/2 lg:-translate-x-1/2">
                  <s.icon className="size-5 text-cyan" strokeWidth={1.7} />
                </span>

                <Reveal
                  className={`pl-20 lg:pl-0 ${right ? "lg:col-start-2 lg:pl-12" : "lg:pr-12 lg:text-right"}`}
                >
                  <span className="font-mono text-xs text-blue">Step {String(i + 1).padStart(2, "0")}</span>
                  <h3 className="mt-2 text-xl font-semibold sm:text-2xl">{s.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted sm:text-[15px]">{s.description}</p>
                  <span className="mt-4 inline-flex items-center gap-2 rounded-full border border-line bg-white/[0.03] px-3 py-1 text-xs text-fg/80">
                    <span className="size-1.5 rounded-full bg-violet" />
                    {s.output}
                  </span>
                </Reveal>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
