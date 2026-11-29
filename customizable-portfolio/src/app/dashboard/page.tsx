import Link from "next/link";
import { ArrowUpRight, CheckCircle2, Circle, FolderKanban, Palette, Plus, UserRound } from "lucide-react";
import { CopyLink } from "@/components/dashboard/overview-bits";
import { EmptyState } from "@/components/ui/states";
import { requirePageUser } from "@/lib/auth/session";
import { appUrl } from "@/lib/email";
import { cx, timeAgo } from "@/lib/format";
import { dashboardStats } from "@/lib/portfolio";

export default async function OverviewPage() {
  const user = await requirePageUser();
  const s = await dashboardStats(user.id);
  const first = s.profile?.fullName?.split(" ")[0] || user.username;
  const url = `${appUrl()}/${user.username}`;
  const maxDay = Math.max(1, ...s.views.series.map((d) => d.n));

  const tiles = [
    { label: "Total projects", value: s.projects.total, note: `${s.projects.featured} featured` },
    { label: "Published", value: s.projects.published, note: "Visible on your portfolio" },
    { label: "Drafts", value: s.projects.drafts, note: "Only you can see these" },
    { label: "Portfolio views", value: s.views.last30, note: `Last 30 days · ${s.views.all} all time` },
  ];

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm text-muted">Good to see you, {first}.</p>
          <h1 className="mt-1 text-[32px] leading-tight sm:text-[40px]">Your portfolio at a glance</h1>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <CopyLink url={url} display={url.replace(/^https?:\/\//, "")} />
            <span className={cx("chip", s.settings.isPublic && "!border-success/40 !text-success")}>
              <span className={cx("h-1.5 w-1.5 rounded-full", s.settings.isPublic ? "bg-success" : "bg-muted")} />
              {s.settings.isPublic ? "Live" : "Private"}
            </span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/dashboard/appearance" className="btn-secondary"><Palette size={16} /> Customize</Link>
          <Link href="/dashboard/projects/new" className="btn-primary"><Plus size={16} /> New project</Link>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Statistics">
        {tiles.map((t) => (
          <div key={t.label} className="surface p-5">
            <div className="text-sm text-muted">{t.label}</div>
            <div className="mt-2 font-display text-[40px] leading-none tabular-nums">{t.value}</div>
            <div className="mt-3 text-xs text-muted">{t.note}</div>
          </div>
        ))}
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <div className="surface p-6 lg:col-span-2">
          <div className="flex items-baseline justify-between">
            <h2 className="text-lg">Views, last 14 days</h2>
            <span className="text-xs text-muted">Unique visitors per page, counted every 30 minutes</span>
          </div>
          <div className="mt-6 flex h-40 items-end gap-1.5" role="img" aria-label={`Daily views: ${s.views.series.map((d) => d.n).join(", ")}`}>
            {s.views.series.map((d) => (
              <div key={d.day} className="group relative flex h-full flex-1 flex-col justify-end">
                <div
                  className={cx("rounded-t-[3px] transition-colors", d.n ? "bg-accent/80 group-hover:bg-accent" : "bg-line/70")}
                  style={{ height: `${Math.max(4, (d.n / maxDay) * 100)}%` }}
                />
                <span className="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-elevated px-1.5 py-0.5 text-[11px] opacity-0 shadow-card group-hover:opacity-100">
                  {d.n} · {new Date(d.day).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" })}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-2 flex justify-between text-[11px] text-muted">
            <span>{new Date(s.views.series[0].day).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" })}</span>
            <span>Today</span>
          </div>
        </div>

        <div className="surface p-6">
          <div className="flex items-center gap-4">
            <CompletionRing pct={s.completion.pct} />
            <div>
              <h2 className="text-lg">Profile completion</h2>
              <p className="text-xs text-muted">Complete profiles get more replies.</p>
            </div>
          </div>
          <ul className="mt-5 space-y-2">
            {s.completion.checks
              .slice()
              .sort((a, b) => Number(a.done) - Number(b.done))
              .slice(0, 5)
              .map((c) => (
                <li key={c.label}>
                  <Link href={c.href} className={cx("flex items-center gap-2.5 text-sm", c.done ? "text-muted line-through decoration-muted/40" : "hover:text-accent-ink")}>
                    {c.done ? <CheckCircle2 size={16} className="text-success" /> : <Circle size={16} className="text-muted" />}
                    {c.label}
                  </Link>
                </li>
              ))}
          </ul>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <div className="surface p-6 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg">Recently added</h2>
            <Link href="/dashboard/projects" className="text-sm text-muted hover:text-fg">All projects</Link>
          </div>
          {s.recent.length === 0 ? (
            <EmptyState
              icon={FolderKanban}
              title="Add your first project"
              body="Projects are the heart of your portfolio. Add one with a few images and a link, then publish it."
              action={<Link href="/dashboard/projects/new" className="btn-primary"><Plus size={16} /> New project</Link>}
              className="py-10"
            />
          ) : (
            <ul className="divide-y divide-line">
              {s.recent.map((p) => (
                <li key={p.id}>
                  <Link href={`/dashboard/projects/${p.id}`} className="group flex items-center gap-4 py-3">
                    <div className="h-12 w-16 shrink-0 overflow-hidden rounded-sm border border-line bg-bg-2">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {p.thumbnailUrl && <img src={p.thumbnailUrl} alt="" className="h-full w-full object-cover" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-medium group-hover:text-accent-ink">{p.title}</div>
                      <div className="text-xs text-muted">{p.category || "Uncategorized"} · added {timeAgo(p.createdAt)}</div>
                    </div>
                    <span className={p.published ? "chip-accent" : "chip"}>{p.published ? "Published" : "Draft"}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="surface p-6">
          <h2 className="mb-4 text-lg">Quick actions</h2>
          <div className="grid gap-2">
            {[
              { href: "/dashboard/projects/new", label: "Add a project", icon: Plus },
              { href: "/dashboard/portfolio", label: "Edit your profile", icon: UserRound },
              { href: "/dashboard/appearance", label: "Change theme and layout", icon: Palette },
              { href: `/${user.username}?preview=1`, label: "Preview your portfolio", icon: ArrowUpRight, external: true },
            ].map((a) => (
              <Link
                key={a.label}
                href={a.href}
                target={a.external ? "_blank" : undefined}
                className="flex items-center gap-3 rounded-md border border-line bg-bg-2 px-4 py-3 text-sm transition-colors hover:border-accent/60"
              >
                <a.icon size={16} className="text-accent-ink" />
                {a.label}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

function CompletionRing({ pct }: { pct: number }) {
  const r = 26, c = 2 * Math.PI * r;
  return (
    <div className="relative h-16 w-16 shrink-0">
      <svg viewBox="0 0 64 64" className="h-16 w-16 -rotate-90">
        <circle cx="32" cy="32" r={r} fill="none" strokeWidth="6" className="stroke-line" />
        <circle cx="32" cy="32" r={r} fill="none" strokeWidth="6" strokeLinecap="round" className="stroke-accent" strokeDasharray={c} strokeDashoffset={c - (pct / 100) * c} />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-sm font-bold tabular-nums">{pct}%</span>
    </div>
  );
}
