"use client";

import { motion } from "framer-motion";
import { ArrowRight, ShieldCheck, Sparkles } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { HeroVisual } from "@/components/graphics/HeroVisual";

const ease = [0.22, 1, 0.36, 1] as const;
const item = (delay: number) => ({
  initial: { opacity: 0, y: 22 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.8, delay, ease },
});

const marquee = [
  "Python", "TypeScript", "React", "Next.js", "FastAPI", ".NET", "PyTorch", "TensorFlow",
  "LangChain", "n8n", "PostgreSQL", "MongoDB", "Azure", "AWS", "Docker", "GitHub Actions",
];

export function Hero() {
  return (
    <section className="relative overflow-hidden pt-[72px]" aria-labelledby="hero-title">
      {/* Background */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="grid-bg absolute inset-0 [mask-image:radial-gradient(ellipse_80%_60%_at_50%_0%,#000_40%,transparent_100%)]" />
        <div className="absolute -top-40 left-1/2 h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-blue/20 blur-[120px]" />
        <div className="absolute right-[-10%] top-[20%] h-[400px] w-[400px] rounded-full bg-violet/20 blur-[120px]" />
      </div>

      <div className="container-x grid items-center gap-14 pb-16 pt-12 sm:pt-16 lg:grid-cols-[1.05fr_1fr] lg:gap-8 lg:pb-24 lg:pt-20">
        <div className="relative z-10 max-w-2xl">
          <motion.div {...item(0)}>
            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white/[0.03] py-1 pl-1 pr-3.5 text-xs text-muted backdrop-blur">
              <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-blue to-violet px-2 py-0.5 text-[11px] font-medium text-white">
                <Sparkles className="size-3" /> AI-native
              </span>
              Software engineering studio
            </span>
          </motion.div>

          <motion.h1
            id="hero-title"
            {...item(0.08)}
            className="mt-7 text-[2.6rem] font-semibold leading-[1.04] tracking-[-0.035em] sm:text-6xl lg:text-[4.1rem]"
          >
            We engineer software <span className="text-gradient">that thinks, scales</span> and delivers.
          </motion.h1>

          <motion.p {...item(0.16)} className="mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
            Custom software, AI agents and cloud platforms — designed with care and built to production standards. We
            turn complex ideas into reliable products that move your business forward.
          </motion.p>

          <motion.div {...item(0.24)} className="mt-9 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/#services" size="lg">
              <span>Explore Our Services</span>
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </ButtonLink>
            <ButtonLink href="/#contact" variant="secondary" size="lg">
              <span>Let&apos;s Discuss Your Project</span>
            </ButtonLink>
          </motion.div>

          <motion.div {...item(0.32)} className="mt-10 flex items-start gap-3 border-l-2 border-cyan/40 pl-4">
            <ShieldCheck className="mt-0.5 size-5 shrink-0 text-cyan" />
            <p className="text-sm leading-relaxed text-muted">
              <span className="font-medium text-fg">Quality, guaranteed by process.</span> Typed, tested and reviewed code ·
              transparent weekly demos · long-term support.
            </p>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.1, delay: 0.15, ease }}
          className="relative px-6 sm:px-10 lg:px-0"
        >
          <HeroVisual />
        </motion.div>
      </div>

      {/* Technology marquee */}
      <div className="relative border-y border-line bg-ink-950/50 py-5">
        <p className="sr-only">Technologies we work with</p>
        <div className="flex overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]">
          <motion.ul
            className="flex shrink-0 gap-12 pr-12"
            animate={{ x: ["0%", "-50%"] }}
            transition={{ duration: 40, ease: "linear", repeat: Infinity }}
          >
            {[...marquee, ...marquee].map((t, i) => (
              <li
                key={i}
                aria-hidden={i >= marquee.length}
                className="flex items-center gap-3 whitespace-nowrap font-display text-sm font-medium text-subtle"
              >
                <span className="size-1 rounded-full bg-blue/60" />
                {t}
              </li>
            ))}
          </motion.ul>
        </div>
      </div>
    </section>
  );
}
