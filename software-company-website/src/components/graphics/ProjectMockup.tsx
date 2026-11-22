"use client";

import { motion } from "framer-motion";
import type { Project } from "@/data/projects";

const accentHex = { blue: "#3987FF", violet: "#865DFF", cyan: "#39D5E8" } as const;

/** Browser-framed, fully vector product mockups — one per project type. */
export function ProjectMockup({ project }: { project: Project }) {
  const accent = accentHex[project.accent];
  return (
    <div className="relative overflow-hidden rounded-2xl border border-line bg-ink-950 shadow-2xl shadow-black/50">
      <div className="flex items-center gap-2 border-b border-line bg-ink-800/80 px-4 py-2.5">
        <span className="size-2.5 rounded-full bg-white/15" />
        <span className="size-2.5 rounded-full bg-white/15" />
        <span className="size-2.5 rounded-full bg-white/15" />
        <span className="ml-3 hidden h-5 flex-1 max-w-[260px] items-center rounded-md bg-white/[0.04] px-2.5 font-mono text-[10px] text-subtle sm:flex">
          app.{project.slug}.demo
        </span>
        <span className="ml-auto rounded-md border border-amber-300/20 bg-amber-300/10 px-2 py-0.5 text-[10px] font-medium text-amber-200">
          Sample data
        </span>
      </div>
      <div className="flex aspect-[16/10]">
        <Sidebar accent={accent} />
        <div className="relative flex-1 overflow-hidden p-3 sm:p-5">
          {project.mockup === "documents" && <DocumentsView accent={accent} />}
          {project.mockup === "agents" && <AgentsView accent={accent} />}
          {project.mockup === "analytics" && <AnalyticsView accent={accent} />}
          {project.mockup === "vision" && <VisionView accent={accent} />}
        </div>
      </div>
    </div>
  );
}

function Sidebar({ accent }: { accent: string }) {
  return (
    <div className="hidden w-[16%] min-w-[70px] flex-col gap-2 border-r border-line bg-ink-900/60 p-3 sm:flex">
      <div className="mb-2 h-5 w-5 rounded-md" style={{ background: accent }} />
      {[70, 55, 80, 50, 65].map((w, i) => (
        <div key={i} className={`flex items-center gap-1.5 rounded-md px-1.5 py-1.5 ${i === 0 ? "bg-white/[0.06]" : ""}`}>
          <span className="size-2.5 shrink-0 rounded-sm bg-white/20" />
          <span className="h-1.5 rounded-full bg-white/15" style={{ width: `${w}%` }} />
        </div>
      ))}
    </div>
  );
}

const Line = ({ w, className = "" }: { w: string; className?: string }) => (
  <span className={`block h-1.5 rounded-full bg-white/10 ${className}`} style={{ width: w }} />
);

/* ---------- DocuFlow: document + extracted fields ---------- */
function DocumentsView({ accent }: { accent: string }) {
  const fields = [
    { k: "Invoice no.", v: 92 },
    { k: "Vendor", v: 97 },
    { k: "Issue date", v: 88 },
    { k: "Total amount", v: 95 },
    { k: "Tax ID", v: 74 },
  ];
  return (
    <div className="grid h-full grid-cols-[1fr_1.1fr] gap-3 sm:gap-4">
      <div className="relative rounded-lg bg-[#e9edf5] p-3 sm:p-4">
        <div className="mb-3 h-2.5 w-1/2 rounded bg-slate-400/70" />
        {["80%", "60%", "70%"].map((w, i) => (
          <span key={i} className="mb-1.5 block h-1.5 rounded bg-slate-300" style={{ width: w }} />
        ))}
        <div className="my-3 space-y-1.5">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex justify-between">
              <span className="h-1.5 w-1/2 rounded bg-slate-300" />
              <span className="h-1.5 w-1/5 rounded bg-slate-300" />
            </div>
          ))}
        </div>
        <div className="mt-4 space-y-1.5">
          {["90%", "75%", "85%", "40%"].map((w, i) => (
            <span key={i} className="block h-1.5 rounded bg-slate-300" style={{ width: w }} />
          ))}
        </div>
        <div className="absolute bottom-3 right-3 h-3 w-1/3 rounded bg-slate-400/70 sm:bottom-4 sm:right-4" />
        <motion.div
          className="absolute left-2 right-2 h-6 rounded border-2"
          style={{ borderColor: accent, background: `${accent}22` }}
          initial={{ top: "18%" }}
          whileInView={{ top: ["18%", "48%", "72%", "18%"] }}
          viewport={{ once: false }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-semibold text-fg sm:text-xs">Extracted fields</span>
          <span className="rounded-full px-2 py-0.5 text-[9px] font-medium" style={{ background: `${accent}22`, color: accent }}>
            AI
          </span>
        </div>
        {fields.map((f, i) => (
          <div key={f.k} className="rounded-md border border-line bg-white/[0.03] p-1.5 sm:p-2">
            <div className="flex items-center justify-between">
              <span className="text-[9px] text-muted sm:text-[10px]">{f.k}</span>
              <span className="font-mono text-[9px] text-subtle">{f.v}%</span>
            </div>
            <div className="mt-1 h-1 overflow-hidden rounded-full bg-white/10">
              <motion.div
                className="h-full rounded-full"
                style={{ background: f.v < 80 ? "#f59e0b" : accent }}
                initial={{ width: 0 }}
                whileInView={{ width: `${f.v}%` }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 + i * 0.12, duration: 0.9 }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- AgentDesk: workflow graph ---------- */
function AgentsView({ accent }: { accent: string }) {
  const nodes = [
    { x: 10, y: 205, label: "New request", sub: "Trigger" },
    { x: 180, y: 205, label: "Classify intent", sub: "LLM agent" },
    { x: 360, y: 105, label: "Update CRM", sub: "Tool" },
    { x: 360, y: 305, label: "Draft reply", sub: "LLM agent" },
    { x: 535, y: 205, label: "Approval", sub: "Human review" },
  ];
  const edges: [number, number][] = [[0, 1], [1, 2], [1, 3], [2, 4], [3, 4]];
  const W = 140;
  const H = 56;
  return (
    <svg viewBox="0 0 690 450" className="h-full w-full">
      <defs>
        <pattern id="dots" width="20" height="20" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="1" fill="rgba(255,255,255,.07)" />
        </pattern>
      </defs>
      <rect width="690" height="450" fill="url(#dots)" />
      {edges.map(([a, b], i) => {
        const A = nodes[a];
        const B = nodes[b];
        const x1 = A.x + W;
        const y1 = A.y + H / 2;
        const x2 = B.x;
        const y2 = B.y + H / 2;
        const mx = (x1 + x2) / 2;
        const d = `M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}`;
        return (
          <g key={i}>
            <path d={d} fill="none" stroke="rgba(255,255,255,.15)" strokeWidth="1.5" />
            <path d={d} fill="none" stroke={accent} strokeWidth="2" strokeDasharray="6 34" className="animate-dash" style={{ animationDelay: `${i * -0.5}s` }} />
          </g>
        );
      })}
      {nodes.map((n, i) => (
        <g key={n.label}>
          <rect x={n.x} y={n.y} width={W} height={H} rx="10" fill="#131F30" stroke={i === 4 ? "#865DFF" : "rgba(255,255,255,.14)"} />
          <circle cx={n.x + 18} cy={n.y + H / 2} r="8" fill={i === 0 ? "#39D5E8" : i === 4 ? "#865DFF" : accent} opacity=".9" />
          <text x={n.x + 34} y={n.y + 24} fill="#F5F7FC" fontSize="14" fontFamily="Inter, sans-serif" fontWeight="600">
            {n.label}
          </text>
          <text x={n.x + 34} y={n.y + 41} fill="#6b7a90" fontSize="12" fontFamily="Inter, sans-serif">
            {n.sub}
          </text>
        </g>
      ))}
      <g transform="translate(420 14)">
        <rect width="260" height="36" rx="18" fill="rgba(57,213,232,.1)" stroke="rgba(57,213,232,.3)" />
        <circle cx="20" cy="18" r="5" fill="#39D5E8" className="animate-pulse-soft" />
        <text x="34" y="23" fill="#39D5E8" fontSize="13.5" fontFamily="Inter, sans-serif">Run in progress · step 3 of 5</text>
      </g>
    </svg>
  );
}

/* ---------- InsightBoard: analytics ---------- */
function AnalyticsView({ accent }: { accent: string }) {
  const pts = [30, 42, 38, 55, 50, 64, 60, 72, 69, 82, 78, 90];
  const path = pts.map((v, i) => `${i === 0 ? "M" : "L"}${(i / (pts.length - 1)) * 400},${120 - v}`).join(" ");
  const forecast = `M400,${120 - 90} L440,${120 - 95} L480,${120 - 100}`;
  return (
    <div className="flex h-full flex-col gap-3">
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        {["Revenue", "Active users", "Conversion"].map((k, i) => (
          <div key={k} className="rounded-lg border border-line bg-white/[0.03] p-2 sm:p-3">
            <span className="text-[9px] text-muted sm:text-[10px]">{k}</span>
            <div className="mt-1.5 flex items-end justify-between">
              <span className="h-2.5 w-10 rounded bg-white/25 sm:h-3 sm:w-14" />
              <span className="text-[9px] font-medium" style={{ color: i === 2 ? "#39D5E8" : accent }}>
                ▲
              </span>
            </div>
          </div>
        ))}
      </div>
      <div className="relative flex-1 rounded-lg border border-line bg-white/[0.02] p-2 sm:p-3">
        <div className="mb-1 flex items-center gap-3 text-[9px] text-muted">
          <span className="flex items-center gap-1"><span className="h-0.5 w-3" style={{ background: accent }} /> Actual</span>
          <span className="flex items-center gap-1"><span className="h-0.5 w-3 border-t border-dashed border-violet" /> Forecast</span>
        </div>
        <svg viewBox="0 0 480 130" preserveAspectRatio="none" className="h-[calc(100%-14px)] w-full">
          <defs>
            <linearGradient id="area" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={accent} stopOpacity=".35" />
              <stop offset="1" stopColor={accent} stopOpacity="0" />
            </linearGradient>
          </defs>
          {[30, 60, 90].map((y) => (
            <line key={y} x1="0" x2="480" y1={y} y2={y} stroke="rgba(255,255,255,.06)" />
          ))}
          <path d={`${path} L400,130 L0,130 Z`} fill="url(#area)" />
          <motion.path
            d={path}
            fill="none"
            stroke={accent}
            strokeWidth="2.5"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.6, ease: "easeInOut" }}
          />
          <path d={forecast} fill="none" stroke="#865DFF" strokeWidth="2" strokeDasharray="5 5" />
          <circle cx="400" cy={120 - 90} r="4" fill="#F5F7FC" />
        </svg>
      </div>
      <div className="grid h-[22%] grid-cols-12 items-end gap-1 rounded-lg border border-line bg-white/[0.02] p-2">
        {[40, 65, 50, 80, 55, 90, 70, 60, 85, 45, 75, 95].map((h, i) => (
          <motion.span
            key={i}
            className="rounded-sm"
            style={{ background: i % 4 === 3 ? "#39D5E8" : `${accent}aa` }}
            initial={{ height: 0 }}
            whileInView={{ height: `${h}%` }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.04, duration: 0.6 }}
          />
        ))}
      </div>
    </div>
  );
}

/* ---------- VisionQC: inspection grid ---------- */
function VisionView({ accent }: { accent: string }) {
  const items = Array.from({ length: 8 }, (_, i) => i);
  const defect = 5;
  return (
    <div className="grid h-full grid-cols-[1.6fr_1fr] gap-3 sm:gap-4">
      <div className="relative grid grid-cols-4 grid-rows-2 gap-2 rounded-lg border border-line bg-[#0b1322] p-2 sm:gap-3 sm:p-3">
        {items.map((i) => (
          <div key={i} className="relative grid place-items-center rounded-md bg-white/[0.03]">
            <svg viewBox="0 0 40 40" className="w-[60%]">
              <circle cx="20" cy="20" r="15" fill="#1f2d44" stroke="#3b4d6b" strokeWidth="1.5" />
              <circle cx="20" cy="20" r="6" fill="#0b1322" stroke="#3b4d6b" />
              {i === defect && <path d="M27 11 l-5 6 l3 2 l-4 5" stroke="#f87171" strokeWidth="1.5" fill="none" />}
            </svg>
            <span
              className="absolute inset-1 rounded border"
              style={{ borderColor: i === defect ? "#f87171" : `${accent}88` }}
            />
            <span
              className="absolute left-1 top-1 rounded-sm px-1 text-[7px] font-semibold text-ink-900 sm:text-[8px]"
              style={{ background: i === defect ? "#f87171" : accent }}
            >
              {i === defect ? "defect" : "ok"}
            </span>
          </div>
        ))}
        <motion.div
          className="pointer-events-none absolute inset-x-2 h-px"
          style={{ background: `linear-gradient(90deg, transparent, ${accent}, transparent)`, boxShadow: `0 0 12px ${accent}` }}
          animate={{ top: ["6%", "94%", "6%"] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-[10px] font-semibold sm:text-xs">Inspection feed</span>
        {["Line A · cam 1", "Line A · cam 2", "Line B · cam 1", "Line B · cam 2"].map((c, i) => (
          <div key={c} className="flex items-center gap-2 rounded-md border border-line bg-white/[0.03] p-1.5 sm:p-2">
            <span className={`size-1.5 rounded-full ${i === 1 ? "bg-red-400" : "bg-emerald-400"}`} />
            <span className="text-[9px] text-muted sm:text-[10px]">{c}</span>
          </div>
        ))}
        <div className="mt-auto rounded-md border border-line bg-white/[0.03] p-2">
          <span className="text-[9px] text-muted">Defect heatmap</span>
          <div className="mt-1.5 grid grid-cols-6 gap-0.5">
            {Array.from({ length: 18 }, (_, i) => (
              <span
                key={i}
                className="aspect-square rounded-[2px]"
                style={{ background: accent, opacity: [0.1, 0.25, 0.5, 0.15, 0.8, 0.3][(i * 7) % 6] }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
