"use client";

import { motion, useMotionValue, useSpring, useTransform, useReducedMotion } from "framer-motion";
import { Bot, CheckCircle2, Cpu, GitBranch } from "lucide-react";
import { useRef } from "react";

/**
 * Custom hero visual: an orbital "neural core" with floating glass UI panels.
 * Pure SVG + CSS — no images. Subtle pointer parallax on desktop.
 */
export function HeroVisual() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 18 });
  const sy = useSpring(my, { stiffness: 60, damping: 18 });

  const coreX = useTransform(sx, (v) => v * 10);
  const coreY = useTransform(sy, (v) => v * 10);
  const cardX = useTransform(sx, (v) => v * -22);
  const cardY = useTransform(sy, (v) => v * -22);
  const card2X = useTransform(sx, (v) => v * 18);
  const card2Y = useTransform(sy, (v) => v * 18);

  const onMove = (e: React.PointerEvent) => {
    if (reduce || !ref.current || e.pointerType !== "mouse") return;
    const r = ref.current.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={() => {
        mx.set(0);
        my.set(0);
      }}
      className="relative mx-auto aspect-square w-full max-w-[560px] select-none"
      aria-hidden
    >
      {/* glow */}
      <div className="absolute inset-[12%] rounded-full bg-[radial-gradient(circle,rgb(57_135_255/0.35),rgb(134_93_255/0.15)_45%,transparent_70%)] blur-2xl" />

      <motion.div style={{ x: coreX, y: coreY }} className="absolute inset-0">
        <NeuralCore />
      </motion.div>

      {/* Code panel */}
      <motion.div
        style={{ x: cardX, y: cardY }}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="absolute left-[-2%] top-[4%] w-[62%] sm:left-[-8%] sm:top-[8%] sm:w-[54%]"
      >
        <div className="surface animate-float rounded-2xl p-3.5 shadow-2xl shadow-black/40 sm:p-4">
          <div className="mb-3 flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-[#ff5f57]/80" />
            <span className="size-2 rounded-full bg-[#febc2e]/80" />
            <span className="size-2 rounded-full bg-[#28c840]/80" />
            <span className="ml-2 font-mono text-[10px] text-subtle">agent.ts</span>
          </div>
          <pre className="overflow-hidden font-mono text-[8.5px] leading-[1.7] sm:text-[11px]">
            <code>
              <span className="text-violet">const</span> <span className="text-cyan">agent</span> = <span className="text-blue">createAgent</span>({"{"}
              {"\n"}  model: <span className="text-[#9be29b]">&quot;reasoning&quot;</span>,
              {"\n"}  tools: [crm, email, search],
              {"\n"}  guardrails: <span className="text-violet">true</span>,
              {"\n"}{"}"});
              {"\n"}
              {"\n"}<span className="text-violet">await</span> agent.<span className="text-blue">run</span>(task);
            </code>
          </pre>
        </div>
      </motion.div>

      {/* Pipeline status panel */}
      <motion.div
        style={{ x: card2X, y: card2Y }}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.85, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="absolute bottom-[6%] right-[-2%] hidden w-[52%] sm:right-[-6%] sm:block"
      >
        <div className="surface rounded-2xl p-4 shadow-2xl shadow-black/40 [animation-delay:-3s] animate-float">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-muted">Deployment pipeline</span>
            <span className="flex items-center gap-1 rounded-full bg-emerald-400/10 px-2 py-0.5 text-[10px] text-emerald-300">
              <span className="size-1.5 animate-pulse-soft rounded-full bg-emerald-400" /> live
            </span>
          </div>
          <ul className="mt-3 space-y-2">
            {[
              { icon: GitBranch, label: "Build & test" },
              { icon: Cpu, label: "Model evaluation" },
              { icon: CheckCircle2, label: "Deploy to cloud" },
            ].map(({ icon: Icon, label }, i) => (
              <li key={label} className="flex items-center gap-2.5">
                <span className="grid size-6 place-items-center rounded-md bg-white/[0.05]">
                  <Icon className="size-3.5 text-cyan" />
                </span>
                <span className="flex-1 text-[11px] text-fg/90">{label}</span>
                <span className="h-1 w-12 overflow-hidden rounded-full bg-white/10">
                  <motion.span
                    className="block h-full rounded-full bg-gradient-to-r from-blue to-cyan"
                    initial={{ width: 0 }}
                    animate={{ width: "100%" }}
                    transition={{ delay: 1.2 + i * 0.5, duration: 1.1, ease: "easeOut" }}
                  />
                </span>
              </li>
            ))}
          </ul>
        </div>
      </motion.div>

      {/* Agent chip */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 1.1, duration: 0.6 }}
        className="absolute bottom-[10%] right-[4%] sm:bottom-auto sm:right-[6%] sm:top-[14%]"
      >
        <div className="surface flex items-center gap-2 rounded-full py-1.5 pl-1.5 pr-3 shadow-xl shadow-black/30">
          <span className="grid size-7 place-items-center rounded-full bg-gradient-to-br from-violet to-blue">
            <Bot className="size-3.5 text-white" />
          </span>
          <span className="text-[11px] font-medium">Agent active</span>
        </div>
      </motion.div>
    </div>
  );
}

function NeuralCore() {
  // Node positions on three orbits
  const orbit = (r: number, n: number, offset = 0) =>
    Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2 + offset;
      return { x: 280 + r * Math.cos(a), y: 280 + r * Math.sin(a) };
    });
  const inner = orbit(95, 6, 0.3);
  const mid = orbit(165, 9, 0.1);
  const outer = orbit(235, 12, 0.5);

  return (
    <svg viewBox="0 0 560 560" className="h-full w-full">
      <defs>
        <radialGradient id="core" cx="50%" cy="42%" r="60%">
          <stop offset="0" stopColor="#bcd6ff" />
          <stop offset=".25" stopColor="#3987FF" />
          <stop offset=".65" stopColor="#4b2fb8" />
          <stop offset="1" stopColor="#080D19" />
        </radialGradient>
        <radialGradient id="coreGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#39D5E8" stopOpacity=".55" />
          <stop offset="1" stopColor="#39D5E8" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="ring" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#39D5E8" stopOpacity=".7" />
          <stop offset=".5" stopColor="#3987FF" stopOpacity=".15" />
          <stop offset="1" stopColor="#865DFF" stopOpacity=".6" />
        </linearGradient>
        <linearGradient id="link" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#3987FF" stopOpacity=".05" />
          <stop offset=".5" stopColor="#39D5E8" stopOpacity=".5" />
          <stop offset="1" stopColor="#865DFF" stopOpacity=".05" />
        </linearGradient>
      </defs>

      {/* orbits */}
      <g fill="none">
        <circle cx="280" cy="280" r="235" stroke="url(#ring)" strokeWidth="1" opacity=".5" />
        <circle cx="280" cy="280" r="165" stroke="rgba(255,255,255,.08)" strokeDasharray="3 7" />
        <circle cx="280" cy="280" r="95" stroke="url(#ring)" strokeWidth="1" opacity=".7" />
      </g>

      {/* connections */}
      <g stroke="url(#link)" strokeWidth="1" fill="none">
        {inner.map((p, i) => (
          <line key={`a${i}`} x1="280" y1="280" x2={p.x} y2={p.y} />
        ))}
        {mid.map((p, i) => {
          const q = inner[i % inner.length];
          return <line key={`b${i}`} x1={q.x} y1={q.y} x2={p.x} y2={p.y} />;
        })}
        {outer.map((p, i) => {
          const q = mid[i % mid.length];
          return <line key={`c${i}`} x1={q.x} y1={q.y} x2={p.x} y2={p.y} opacity=".6" />;
        })}
      </g>

      {/* animated data flow on a few links */}
      <g stroke="#39D5E8" strokeWidth="1.5" fill="none" strokeLinecap="round">
        {mid.slice(0, 5).map((p, i) => (
          <line
            key={`f${i}`}
            x1="280"
            y1="280"
            x2={p.x}
            y2={p.y}
            strokeDasharray="4 36"
            className="animate-dash"
            style={{ animationDelay: `${i * -0.6}s` }}
            opacity=".8"
          />
        ))}
      </g>

      {/* rotating outer ring nodes */}
      <g className="origin-center animate-spin-slow" style={{ transformOrigin: "280px 280px" }}>
        {outer.map((p, i) => (
          <circle key={`o${i}`} cx={p.x} cy={p.y} r={i % 3 === 0 ? 3.5 : 2} fill={i % 2 ? "#865DFF" : "#3987FF"} opacity=".8" />
        ))}
      </g>

      {mid.map((p, i) => (
        <g key={`m${i}`}>
          <circle cx={p.x} cy={p.y} r="7" fill="#39D5E8" opacity=".12" />
          <circle cx={p.x} cy={p.y} r="3" fill="#39D5E8" className="animate-pulse-soft" style={{ animationDelay: `${i * 0.35}s` }} />
        </g>
      ))}
      {inner.map((p, i) => (
        <circle key={`i${i}`} cx={p.x} cy={p.y} r="4.5" fill="#F5F7FC" opacity=".9" />
      ))}

      {/* core */}
      <circle cx="280" cy="280" r="90" fill="url(#coreGlow)" />
      <circle cx="280" cy="280" r="54" fill="url(#core)" />
      <circle cx="280" cy="280" r="54" fill="none" stroke="rgba(255,255,255,.25)" />
      <ellipse cx="268" cy="262" rx="20" ry="11" fill="#fff" opacity=".18" />
      {/* abstract chip glyph */}
      <g stroke="#F5F7FC" strokeWidth="1.6" fill="none" opacity=".9" strokeLinecap="round">
        <rect x="266" y="266" width="28" height="28" rx="6" />
        <path d="M273 266v-6M280 266v-6M287 266v-6M273 294v6M280 294v6M287 294v6M266 273h-6M266 280h-6M266 287h-6M294 273h6M294 280h6M294 287h6" />
      </g>
    </svg>
  );
}
