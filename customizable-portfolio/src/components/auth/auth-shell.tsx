import Link from "next/link";
import { Logo } from "@/components/ui/logo";
import { ThemeToggle } from "@/components/ui/theme";

export function AuthShell({ title, subtitle, children, footer }: { title: string; subtitle: string; children: React.ReactNode; footer?: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <div className="flex flex-col px-6 py-6 sm:px-12">
        <div className="flex items-center justify-between">
          <Logo />
          <ThemeToggle />
        </div>
        <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-12">
          <h1 className="text-[32px] leading-tight">{title}</h1>
          <p className="mt-2 text-sm text-muted">{subtitle}</p>
          <div className="mt-8">{children}</div>
          {footer && <div className="mt-8 text-sm text-muted">{footer}</div>}
        </main>
        <p className="text-xs text-muted">
          <Link href="/" className="hover:text-fg">Back to FolioCraft</Link>
        </p>
      </div>
      <aside className="relative hidden overflow-hidden border-l border-line bg-bg-2 lg:block" aria-hidden>
        <AuthArt />
      </aside>
    </div>
  );
}

function AuthArt() {
  return (
    <div className="absolute inset-0 flex flex-col justify-between p-14">
      <div className="pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-accent/10 blur-3xl" />
      <p className="relative font-display text-[56px] leading-[0.95] xl:text-[72px]">
        Your work.
        <br />
        Your story.
        <br />
        <span className="text-accent-ink">Your portfolio.</span>
      </p>
      <div className="relative ml-auto w-[min(420px,90%)] rotate-[-2deg] rounded-lg border border-line bg-card p-5 shadow-lift">
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-full bg-gradient-to-br from-accent to-accent-2" />
          <div>
            <div className="font-display text-lg leading-tight">Amara Okafor</div>
            <div className="text-xs text-muted">Product designer, Lagos</div>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          {["Fintech onboarding", "Clinic booking app"].map((t, i) => (
            <div key={t} className="overflow-hidden rounded-md border border-line bg-bg-2">
              <div className={i === 0 ? "h-20 bg-[linear-gradient(135deg,rgb(var(--c-accent)/.35),transparent)]" : "h-20 bg-[linear-gradient(135deg,rgb(var(--c-accent-2)/.25),rgb(var(--c-card)))]"} />
              <div className="px-2.5 py-2 text-xs">{t}</div>
            </div>
          ))}
        </div>
        <div className="mt-3 flex gap-1.5">
          {["Figma", "Research", "Prototyping"].map((s) => (
            <span key={s} className="chip">{s}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
