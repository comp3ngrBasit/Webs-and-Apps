import { Globe, Link2 } from "lucide-react";
import { BRAND_PATHS } from "./brand-paths";

export function SocialIcon({ platform, size = 18 }: { platform: string; size?: number }) {
  if (platform === "LinkedIn")
    return (
      <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden>
        <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4V21H3V9.75Zm6.5 0h3.83v1.54h.06c.53-1 1.84-2.06 3.79-2.06 4.05 0 4.8 2.67 4.8 6.13V21h-4v-4.98c0-1.19-.02-2.72-1.66-2.72-1.66 0-1.92 1.3-1.92 2.63V21h-4V9.75Z" />
      </svg>
    );
  const path = BRAND_PATHS[platform];
  if (path)
    return (
      <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden>
        <path d={path} />
      </svg>
    );
  return platform === "Website" ? <Globe size={size} aria-hidden /> : <Link2 size={size} aria-hidden />;
}
