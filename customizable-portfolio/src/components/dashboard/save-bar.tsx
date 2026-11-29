"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Loader2 } from "lucide-react";

/** Floating unsaved-changes bar. The submit button posts the surrounding form. */
export function SaveBar({ show, busy, onDiscard, label, message = "You have unsaved changes" }: { show: boolean; busy: boolean; onDiscard: () => void; label: string; message?: string }) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-30 flex justify-center px-4 lg:pl-[264px]">
      <AnimatePresence>
        {show && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ type: "spring", damping: 28, stiffness: 320 }}
            className="pointer-events-auto flex w-full max-w-xl items-center justify-between gap-3 rounded-lg border border-line bg-elevated px-4 py-3 shadow-lift"
            role="status"
          >
            <span className="text-sm text-muted">{message}</span>
            <div className="flex gap-2">
              <button type="button" className="btn-ghost btn-sm" onClick={onDiscard} disabled={busy}>Discard</button>
              <button type="submit" className="btn-primary btn-sm" disabled={busy}>
                {busy && <Loader2 size={14} className="animate-spin" />} {label}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
