import Link from "next/link";
import { siteConfig } from "@/config/site";

export function LogoMark({ className = "size-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <defs>
        <linearGradient id="lm-g" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop stopColor="#39D5E8" />
          <stop offset=".5" stopColor="#3987FF" />
          <stop offset="1" stopColor="#865DFF" />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="30" height="30" rx="9" fill="#101827" stroke="url(#lm-g)" strokeOpacity=".6" />
      <path d="M9 21.5 16 25l7-3.5M9 16.5 16 20l7-3.5" stroke="url(#lm-g)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity=".75" />
      <path d="M16 7 9 10.5 16 14l7-3.5L16 7Z" fill="url(#lm-g)" />
    </svg>
  );
}

export function Logo() {
  return (
    <Link href="/" className="group inline-flex items-center gap-2.5" aria-label={`${siteConfig.name} home`}>
      <LogoMark className="size-8 transition-transform duration-500 group-hover:rotate-[8deg]" />
      <span className="font-display text-[17px] font-semibold tracking-tight">{siteConfig.name}</span>
    </Link>
  );
}
