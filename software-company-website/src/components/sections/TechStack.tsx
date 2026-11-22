"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { techStack } from "@/data/content";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";

export function TechStack() {
  const [active, setActive] = useState(0);
  const cat = techStack[active];

  return (
    <section id="expertise" className="relative overflow-hidden bg-ink-800/40 py-24 sm:py-32" aria-labelledby="expertise-title">
      <div className="grid-bg pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_70%_60%_at_50%_50%,#000,transparent)]" />
      <div className="container-x relative">
        <SectionHeading
          id="expertise-title"
          eyebrow="Expertise"
          title={
            <>
              A modern stack, <span className="text-gradient">chosen with intent.</span>
            </>
          }
          description="We work with battle-tested technologies across the full stack and pick the right tool for each problem."
        />

        <Reveal className="mt-14 grid gap-6 lg:grid-cols-[280px_1fr]">
          {/* Category tabs */}
          <div
            role="tablist"
            aria-label="Technology categories"
            className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0"
          >
            {techStack.map((c, i) => {
              const selected = i === active;
              return (
                <button
                  key={c.name}
                  role="tab"
                  id={`tab-${i}`}
                  aria-selected={selected}
                  aria-controls="tech-panel"
                  onClick={() => setActive(i)}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowDown" || e.key === "ArrowRight") setActive((active + 1) % techStack.length);
                    if (e.key === "ArrowUp" || e.key === "ArrowLeft") setActive((active - 1 + techStack.length) % techStack.length);
                  }}
                  tabIndex={selected ? 0 : -1}
                  className={`relative flex shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-left text-sm transition-colors ${
                    selected ? "text-fg" : "text-muted hover:bg-white/[0.03] hover:text-fg"
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId="tech-tab"
                      className="absolute inset-0 rounded-xl border border-line-strong bg-ink-700"
                      transition={{ type: "spring", stiffness: 400, damping: 34 }}
                    />
                  )}
                  <c.icon className={`relative size-4 ${selected ? "text-cyan" : ""}`} />
                  <span className="relative font-medium">{c.name}</span>
                  <span className="relative ml-auto hidden font-mono text-xs text-subtle lg:inline">{c.items.length}</span>
                </button>
              );
            })}
          </div>

          {/* Panel */}
          <div
            id="tech-panel"
            role="tabpanel"
            aria-labelledby={`tab-${active}`}
            className="surface relative min-h-[320px] overflow-hidden rounded-3xl p-6 sm:p-8"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold">{cat.name}</h3>
              <span className="text-xs text-subtle">{cat.items.length} technologies</span>
            </div>
            <AnimatePresence mode="wait">
              <motion.ul
                key={cat.name}
                className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4"
                initial="hidden"
                animate="show"
                exit="hidden"
                variants={{ show: { transition: { staggerChildren: 0.05 } } }}
              >
                {cat.items.map((t) => (
                  <motion.li
                    key={t.name}
                    variants={{ hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } }}
                    className="group flex flex-col items-start gap-4 rounded-2xl border border-line bg-ink-900/60 p-4 transition-colors hover:border-line-strong"
                  >
                    <TechGlyph abbr={t.abbr} color={t.color} />
                    <span className="text-sm font-medium">{t.name}</span>
                  </motion.li>
                ))}
              </motion.ul>
            </AnimatePresence>
          </div>
        </Reveal>

        {/* Compact overview of all categories */}
        <Reveal delay={0.1} className="mt-10 grid gap-x-8 gap-y-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
          {techStack.map((c) => (
            <p key={c.name} className="text-muted">
              <span className="font-medium text-fg">{c.name}:</span> {c.items.map((i) => i.name).join(", ")}
            </p>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

function TechGlyph({ abbr, color }: { abbr: string; color: string }) {
  return (
    <span
      className="relative grid size-12 place-items-center rounded-xl font-display text-sm font-bold transition-transform duration-300 group-hover:scale-105"
      style={{
        color,
        background: `linear-gradient(145deg, color-mix(in srgb, ${color} 22%, transparent), color-mix(in srgb, ${color} 4%, transparent))`,
        boxShadow: `inset 0 0 0 1px color-mix(in srgb, ${color} 30%, transparent)`,
      }}
      aria-hidden
    >
      {abbr}
    </span>
  );
}
