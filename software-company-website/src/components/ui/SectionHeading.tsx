import type { ReactNode } from "react";
import { Reveal } from "./Reveal";

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex w-fit items-center gap-2 rounded-full border border-line bg-white/[0.03] px-3 py-1 text-xs font-medium uppercase tracking-[0.18em] text-cyan">
      <span className="size-1.5 rounded-full bg-cyan shadow-[0_0_10px_#39d5e8]" aria-hidden />
      {children}
    </span>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
  id,
}: {
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  align?: "center" | "left";
  id?: string;
}) {
  const alignCls = align === "center" ? "mx-auto text-center items-center" : "items-start";
  return (
    <Reveal className={`flex max-w-2xl flex-col gap-5 ${alignCls}`}>
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 id={id} className="text-3xl font-semibold leading-[1.1] sm:text-4xl lg:text-[2.75rem]">
        {title}
      </h2>
      {description && <p className="text-base leading-relaxed text-muted sm:text-lg">{description}</p>}
    </Reveal>
  );
}
