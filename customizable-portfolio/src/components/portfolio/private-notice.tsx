import Link from "next/link";
import { Lock } from "lucide-react";

export function PrivateNotice({ username }: { username: string }) {
  return (
    <div className="flex min-h-dvh items-center justify-center px-6">
      <div className="max-w-md text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-md border border-line bg-card text-accent-ink"><Lock size={22} /></div>
        <h1 className="mt-6 text-3xl">Your portfolio is private</h1>
        <p className="mt-3 text-muted">Visitors see a “not found” page until you publish. You can preview it any time.</p>
        <div className="mt-8 flex justify-center gap-3">
          <Link href={`/${username}?preview=1`} className="btn-secondary">Preview</Link>
          <Link href="/dashboard/appearance" className="btn-primary">Publish portfolio</Link>
        </div>
      </div>
    </div>
  );
}
