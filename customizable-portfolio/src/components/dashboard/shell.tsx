"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  BadgeCheck, Briefcase, ExternalLink, FolderKanban, GraduationCap, LayoutGrid, Link2, LogOut, Menu, Palette,
  Settings, Sparkles, UserRound, X,
} from "lucide-react";
import { toast } from "sonner";
import { Logo } from "@/components/ui/logo";
import { ThemeToggle } from "@/components/ui/theme";
import { api } from "@/lib/client";
import { cx, initials } from "@/lib/format";

export const NAV = [
  { href: "/dashboard", label: "Overview", icon: LayoutGrid },
  { href: "/dashboard/portfolio", label: "My Portfolio", icon: UserRound },
  { href: "/dashboard/projects", label: "Projects", icon: FolderKanban },
  { href: "/dashboard/skills", label: "Skills", icon: Sparkles },
  { href: "/dashboard/experience", label: "Experience", icon: Briefcase },
  { href: "/dashboard/education", label: "Education", icon: GraduationCap },
  { href: "/dashboard/certifications", label: "Certifications", icon: BadgeCheck },
  { href: "/dashboard/social", label: "Social Links", icon: Link2 },
  { href: "/dashboard/appearance", label: "Appearance & Themes", icon: Palette },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
] as const;

type ShellUser = { username: string; email: string; name: string; avatarUrl: string | null; verified: boolean; isPublic: boolean };

export function DashboardShell({ user, children }: { user: ShellUser; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  useEffect(() => setOpen(false), [pathname]);

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[264px_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-dvh border-r border-line bg-bg-2 lg:block">
        <Sidebar user={user} />
      </aside>

      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <motion.div className="absolute inset-0 bg-black/60" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
            <motion.aside
              className="absolute inset-y-0 left-0 w-[280px] border-r border-line bg-bg-2 shadow-lift"
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ type: "spring", damping: 32, stiffness: 340 }}
            >
              <button className="icon-btn absolute right-3 top-4" onClick={() => setOpen(false)} aria-label="Close menu"><X size={18} /></button>
              <Sidebar user={user} />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-bg/85 px-4 backdrop-blur-md sm:px-8">
          <button className="icon-btn lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu"><Menu size={20} /></button>
          <div className="lg:hidden"><Logo href="/dashboard" /></div>
          <div className="ml-auto flex items-center gap-2">
            <Link href={user.isPublic ? `/${user.username}` : `/${user.username}?preview=1`} target="_blank" className="btn-secondary btn-sm hidden sm:inline-flex">
              <ExternalLink size={14} />
              {user.isPublic ? "View portfolio" : "Preview portfolio"}
            </Link>
            <ThemeToggle />
          </div>
        </header>
        {!user.verified && <VerifyBanner email={user.email} />}
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-8 sm:py-10">{children}</main>
      </div>
    </div>
  );
}

function Sidebar({ user }: { user: ShellUser }) {
  const pathname = usePathname();
  const router = useRouter();
  const logout = async () => {
    await api("/api/auth/logout", { method: "POST" }).catch(() => {});
    router.replace("/login");
    router.refresh();
  };
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center px-5">
        <Logo href="/dashboard" />
      </div>
      <nav className="flex-1 overflow-y-auto px-3 py-3" aria-label="Dashboard">
        <ul className="space-y-0.5">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = href === "/dashboard" ? pathname === href : pathname.startsWith(href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cx(
                    "group relative flex items-center gap-3 rounded-sm px-3 py-2 text-sm transition-colors",
                    active ? "bg-card font-semibold text-fg" : "text-muted hover:bg-card/60 hover:text-fg",
                  )}
                >
                  {active && <motion.span layoutId="nav-pill" className="absolute inset-y-1.5 left-0 w-[3px] rounded-full bg-accent" />}
                  <Icon size={17} className={active ? "text-accent-ink" : ""} />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="border-t border-line p-3">
        <div className="flex items-center gap-3 rounded-sm px-2 py-2">
          {user.avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={user.avatarUrl} alt="" className="h-9 w-9 rounded-full object-cover" />
          ) : (
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent text-xs font-bold text-on-accent">{initials(user.name || user.username)}</span>
          )}
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-semibold">{user.name || user.username}</div>
            <div className="truncate text-xs text-muted">/{user.username}</div>
          </div>
          <button className="icon-btn" onClick={logout} aria-label="Sign out" title="Sign out"><LogOut size={16} /></button>
        </div>
      </div>
    </div>
  );
}

function VerifyBanner({ email }: { email: string }) {
  const [sent, setSent] = useState(false);
  return (
    <div className="border-b border-line bg-accent/10 px-4 py-2.5 text-sm sm:px-8">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-3 gap-y-1">
        <span>Confirm <strong className="font-semibold">{email}</strong> to secure your account.</span>
        <button
          className="font-semibold text-accent-ink underline-offset-4 hover:underline disabled:opacity-60"
          disabled={sent}
          onClick={async () => {
            try {
              await api("/api/auth/resend", { method: "POST" });
              setSent(true);
              toast.success("Confirmation email sent");
            } catch (e) {
              toast.error((e as Error).message);
            }
          }}
        >
          {sent ? "Email sent" : "Resend email"}
        </button>
      </div>
    </div>
  );
}

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-[28px] leading-tight sm:text-[32px]">{title}</h1>
        {description && <p className="mt-1.5 max-w-xl text-sm text-muted">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
