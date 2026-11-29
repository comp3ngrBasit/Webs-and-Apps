"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { animate, useReducedMotion } from "framer-motion";
import { MoveHorizontal } from "lucide-react";
import { PortfolioView } from "@/components/portfolio/portfolio-view";
import { DEFAULT_APPEARANCE, type AppearanceConfig } from "@/lib/appearance";
import { samplePortfolio } from "@/lib/sample";

const W = 1440;
const OFFSET = 150; // skip most of the cover so the split shows the name and featured work
const darkData = samplePortfolio(["#1C1C1C", "#FFD600", "#FFFFFF"]);
const lightData = samplePortfolio(["#F1EDE5", "#A67C52", "#29251F"]);
const sections = (["projects", "featured", "about", "skills", "experience", "education", "certifications", "contact"] as const).map((id) => ({ id, visible: true }));
const dark: AppearanceConfig = { ...DEFAULT_APPEARANCE, layout: "minimal", theme: "dark", accent: "signal", font: "grotesk", sections };
const light: AppearanceConfig = { ...DEFAULT_APPEARANCE, layout: "minimal", theme: "light", accent: "walnut", font: "editorial", sections };

/** The same portfolio rendered in both themes, with a draggable divider between them. */
export function ThemeSplit() {
  const box = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(0);
  const [pos, setPos] = useState(100);
  const reduce = useReducedMotion();
  const dragging = useRef(false);

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (reduce) { setPos(50); return; }
    const c = animate(100, 50, { duration: 1.4, delay: 0.5, ease: [0.65, 0, 0.35, 1], onUpdate: setPos });
    return () => c.stop();
  }, [reduce]);

  const scale = w ? w / W : 0.5;
  const H = 900;
  const move = (clientX: number) => {
    const r = box.current!.getBoundingClientRect();
    setPos(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)));
  };

  const frame = (data: typeof darkData, appearance: AppearanceConfig) => (
    <div style={{ width: W, height: H / scale, transform: `scale(${scale})`, transformOrigin: "top left" }} className="pointer-events-none overflow-hidden" aria-hidden>
      <div style={{ marginTop: -OFFSET }}>
        <PortfolioView data={data} appearance={appearance} projectHref={() => "#"} embedded />
      </div>
    </div>
  );

  return (
    <div
      ref={box}
      className="relative select-none overflow-hidden rounded-xl border border-line shadow-lift"
      style={{ height: Math.min(H, Math.max(420, H * scale)) }}
      onPointerDown={(e) => { dragging.current = true; (e.target as HTMLElement).setPointerCapture?.(e.pointerId); move(e.clientX); }}
      onPointerMove={(e) => dragging.current && move(e.clientX)}
      onPointerUp={() => (dragging.current = false)}
    >
      <div className="absolute inset-0">{frame(darkData, dark)}</div>
      <div className="absolute inset-0" style={{ clipPath: `inset(0 0 0 ${pos}%)` }}>{frame(lightData, light)}</div>
      <div className="absolute inset-y-0 w-px bg-white/70 mix-blend-difference" style={{ left: `${pos}%` }} />
      <button
        type="button"
        role="slider"
        aria-label="Compare dark and light themes"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(pos)}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") setPos((p) => Math.max(0, p - 5));
          if (e.key === "ArrowRight") setPos((p) => Math.min(100, p + 5));
        }}
        className="absolute top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize items-center justify-center rounded-full border border-white/20 bg-[#0A0A0A] text-[#FFD600] shadow-lift"
        style={{ left: `${pos}%` }}
      >
        <MoveHorizontal size={18} />
      </button>
      <span className="pointer-events-none absolute bottom-4 left-4 rounded-full bg-black/70 px-3 py-1 text-xs text-white backdrop-blur">Black & Yellow</span>
      <span className="pointer-events-none absolute bottom-4 right-4 rounded-full bg-white/80 px-3 py-1 text-xs text-[#29251F] backdrop-blur">White & Wood</span>
    </div>
  );
}
