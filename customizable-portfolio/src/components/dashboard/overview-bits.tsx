"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";

export function CopyLink({ url, display }: { url: string; display: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(url);
          setCopied(true);
          toast.success("Portfolio link copied");
          setTimeout(() => setCopied(false), 1800);
        } catch {
          toast.error("Couldn't copy. Select the link and copy it manually.");
        }
      }}
      className="group inline-flex max-w-full items-center gap-2 rounded-full border border-line bg-bg-2 py-1.5 pl-4 pr-2 text-sm hover:border-accent/60"
    >
      <span className="truncate font-medium">{display}</span>
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-card text-muted group-hover:text-accent-ink">
        {copied ? <Check size={14} /> : <Copy size={14} />}
      </span>
    </button>
  );
}
