import type { LucideIcon } from "lucide-react";
import { cx } from "@/lib/format";

export function EmptyState({
  icon: Icon, title, body, action, className,
}: { icon: LucideIcon; title: string; body: string; action?: React.ReactNode; className?: string }) {
  return (
    <div className={cx("flex flex-col items-center rounded-lg border border-dashed border-line px-6 py-16 text-center", className)}>
      <div className="relative mb-5">
        <div className="absolute inset-0 -m-3 rounded-full bg-accent/10 blur-xl" />
        <div className="relative flex h-12 w-12 items-center justify-center rounded-md border border-line bg-card text-accent-ink">
          <Icon size={22} />
        </div>
      </div>
      <h3 className="text-lg">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted">{body}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function SkeletonRows({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Loading">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="surface flex items-center gap-4 p-4">
          <div className="skeleton h-12 w-16" />
          <div className="flex-1 space-y-2">
            <div className="skeleton h-3.5 w-1/3" />
            <div className="skeleton h-3 w-2/3" />
          </div>
        </div>
      ))}
    </div>
  );
}
