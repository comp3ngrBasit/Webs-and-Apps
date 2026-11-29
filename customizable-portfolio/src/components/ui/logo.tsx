import Link from "next/link";
import { cx } from "@/lib/format";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cx("h-7 w-7", className)} aria-hidden>
      <rect x="2" y="2" width="28" height="28" rx="7" className="fill-accent" />
      <path d="M10 9h12v3.4h-8.2v3.1h7v3.3h-7V23H10z" className="fill-on-accent" />
      <rect x="19.5" y="19.6" width="3.4" height="3.4" rx="1" className="fill-on-accent" />
    </svg>
  );
}

export function Logo({ href = "/", className }: { href?: string; className?: string }) {
  return (
    <Link href={href} className={cx("inline-flex items-center gap-2.5 font-display text-[19px] tracking-tight", className)} aria-label="FolioCraft home">
      <LogoMark />
      <span>FolioCraft</span>
    </Link>
  );
}
