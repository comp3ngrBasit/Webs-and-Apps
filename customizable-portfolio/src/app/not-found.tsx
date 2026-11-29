import Link from "next/link";
import { Logo } from "@/components/ui/logo";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col">
      <div className="px-6 py-6"><Logo /></div>
      <main className="mx-auto flex max-w-lg flex-1 flex-col items-start justify-center px-6 pb-24">
        <p className="font-display text-[120px] leading-none text-accent-ink">404</p>
        <h1 className="mt-4 text-3xl">This page isn't here</h1>
        <p className="mt-3 text-muted">The link may be mistyped, or the portfolio or project is private or was removed.</p>
        <div className="mt-8 flex gap-3">
          <Link href="/" className="btn-primary">Go to FolioCraft</Link>
          <Link href="/register" className="btn-secondary">Create your portfolio</Link>
        </div>
      </main>
    </div>
  );
}
