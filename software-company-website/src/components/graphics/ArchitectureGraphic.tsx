/** Isometric stack illustrating the layers we engineer end-to-end. */
export function ArchitectureGraphic() {
  const layers = [
    { label: "Experience", sub: "Web · Mobile · Dashboards", color: "#39D5E8" },
    { label: "Intelligence", sub: "AI models · Agents", color: "#865DFF" },
    { label: "Services", sub: "APIs · Integrations", color: "#3987FF" },
    { label: "Data", sub: "Pipelines · Databases", color: "#5f7bff" },
    { label: "Cloud", sub: "Infrastructure · CI/CD", color: "#2a5fc4" },
  ];
  const cx = 180;
  const w = 140; // half width
  const h = 72; // half height
  const t = 12; // thickness
  const gap = 66;
  const top = 110;

  return (
    <div className="relative mx-auto w-full max-w-[540px]" aria-hidden>
      <div className="absolute inset-0 rounded-[2rem] bg-[radial-gradient(circle_at_40%_45%,rgb(134_93_255/0.22),transparent_65%)]" />
      <svg viewBox="0 0 540 520" className="relative w-full">
        <defs>
          {layers.map((l, i) => (
            <linearGradient key={i} id={`lay${i}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor={l.color} stopOpacity={i === 0 ? 0.55 : 0.28} />
              <stop offset="1" stopColor="#101827" stopOpacity=".9" />
            </linearGradient>
          ))}
        </defs>

        {/* vertical spine */}
        <line x1={cx} y1={top} x2={cx} y2={top + gap * 4} stroke="rgba(57,213,232,.35)" strokeDasharray="3 6" className="animate-dash" />

        {[...layers].reverse().map((l, ri) => {
          const i = layers.length - 1 - ri;
          const cy = top + i * gap;
          const face = `M${cx},${cy - h} L${cx + w},${cy} L${cx},${cy + h} L${cx - w},${cy} Z`;
          const left = `M${cx - w},${cy} L${cx},${cy + h} L${cx},${cy + h + t} L${cx - w},${cy + t} Z`;
          const right = `M${cx + w},${cy} L${cx},${cy + h} L${cx},${cy + h + t} L${cx + w},${cy + t} Z`;
          return (
            <g key={l.label} className="animate-float" style={{ animationDelay: `${i * -0.7}s`, animationDuration: "8s" }}>
              <path d={left} fill="#0b1220" stroke="rgba(255,255,255,.08)" />
              <path d={right} fill="#0e1729" stroke="rgba(255,255,255,.08)" />
              <path d={face} fill={`url(#lay${i})`} stroke={l.color} strokeOpacity=".55" />
              {/* grid lines on face */}
              {[0.33, 0.66].map((f) => (
                <g key={f} stroke="rgba(255,255,255,.07)">
                  <line x1={cx - w + w * f} y1={cy - h * f} x2={cx + w * f} y2={cy + h - h * f} />
                  <line x1={cx + w - w * f} y1={cy - h * f} x2={cx - w * f} y2={cy + h - h * f} />
                </g>
              ))}
              <circle cx={cx} cy={cy} r="4" fill={l.color} />
              {/* leader + label */}
              <line x1={cx + w} y1={cy} x2={cx + w + 40} y2={cy} stroke="rgba(255,255,255,.18)" />
              <circle cx={cx + w + 40} cy={cy} r="2.5" fill={l.color} />
              <text x={cx + w + 52} y={cy - 2} fill="#F5F7FC" fontSize="15" fontWeight="600" fontFamily="Sora Variable, Inter, sans-serif">
                {l.label}
              </text>
              <text x={cx + w + 52} y={cy + 16} fill="#6b7a90" fontSize="11.5" fontFamily="Inter Variable, Inter, sans-serif">
                {l.sub}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
