"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Moon, Sun } from "lucide-react";
import type { ThemeName } from "@/lib/appearance";
import { cx } from "@/lib/format";

const ThemeCtx = createContext<{ theme: ThemeName; setTheme: (t: ThemeName) => void; toggle: () => void }>({
  theme: "dark",
  setTheme: () => {},
  toggle: () => {},
});

export const useTheme = () => useContext(ThemeCtx);

export function ThemeProvider({ initial, signedIn, children }: { initial: ThemeName; signedIn: boolean; children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeName>(initial);

  useEffect(() => {
    // Pick up a stored preference on first visit when no cookie was sent yet.
    try {
      const stored = localStorage.getItem("fc_theme");
      if ((stored === "dark" || stored === "light") && stored !== initial) setThemeState(stored);
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const setTheme = useCallback(
    (t: ThemeName) => {
      setThemeState(t);
      try {
        localStorage.setItem("fc_theme", t);
      } catch {}
      document.cookie = `fc_theme=${t}; path=/; max-age=31536000; samesite=lax`;
      if (signedIn) fetch("/api/account/theme", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ theme: t }) }).catch(() => {});
    },
    [signedIn],
  );

  return (
    <ThemeCtx.Provider value={{ theme, setTheme, toggle: () => setTheme(theme === "dark" ? "light" : "dark") }}>
      {children}
    </ThemeCtx.Provider>
  );
}

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, toggle } = useTheme();
  const next = theme === "dark" ? "light" : "dark";
  return (
    <button
      type="button"
      onClick={toggle}
      className={cx("icon-btn relative overflow-hidden", className)}
      aria-label={`Switch to ${next} theme`}
      title={`Switch to ${next} theme`}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={theme}
          initial={{ y: 14, opacity: 0, rotate: -30 }}
          animate={{ y: 0, opacity: 1, rotate: 0 }}
          exit={{ y: -14, opacity: 0, rotate: 30 }}
          transition={{ duration: 0.22 }}
          className="flex"
        >
          {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}
