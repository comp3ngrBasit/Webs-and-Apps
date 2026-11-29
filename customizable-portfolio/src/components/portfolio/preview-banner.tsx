import Link from "next/link";
import { Eye } from "lucide-react";

export function PreviewBanner({ isPublic, username, back = "/dashboard" }: { isPublic: boolean; username: string; back?: string }) {
  return (
    <div data-theme="dark" className="sticky top-0 z-50 border-b border-line bg-bg-2 text-fg">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-1 px-5 py-2.5 text-sm">
        <Eye size={16} className="text-accent" />
        <span>
          <strong className="font-semibold">Preview.</strong>{" "}
          <span className="text-muted">Only you can see this. Drafts and unpublished appearance changes are included.</span>
        </span>
        <div className="ml-auto flex gap-2">
          {isPublic && <Link href={`/${username}`} className="btn-ghost btn-sm">View live</Link>}
          <Link href={back} className="btn-primary btn-sm">Back to dashboard</Link>
        </div>
      </div>
    </div>
  );
}
