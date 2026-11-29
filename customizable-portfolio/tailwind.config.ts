import type { Config } from "tailwindcss";
import containerQueries from "@tailwindcss/container-queries";

const c = (v: string) => `rgb(var(--c-${v}) / <alpha-value>)`;

export default {
  content: ["./src/**/*.{ts,tsx}"],
  darkMode: ["selector", '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        bg: c("bg"),
        "bg-2": c("bg-2"),
        card: c("card"),
        elevated: c("elevated"),
        accent: c("accent"),
        "accent-2": c("accent-2"),
        "accent-ink": c("accent-ink"),
        "on-accent": c("on-accent"),
        fg: c("text"),
        muted: c("muted"),
        line: c("border"),
        danger: c("danger"),
        success: c("success"),
      },
      fontFamily: {
        display: "var(--font-display)",
        body: "var(--font-body)",
      },
      borderRadius: {
        sm: "var(--radius-sm)",
        DEFAULT: "var(--radius-md)",
        md: "var(--radius-md)",
        lg: "var(--radius-lg)",
        xl: "var(--radius-xl)",
      },
      boxShadow: {
        card: "var(--shadow-card)",
        lift: "var(--shadow-lift)",
        glow: "var(--shadow-glow)",
      },
      maxWidth: { prose: "68ch" },
      keyframes: {
        shimmer: { "100%": { transform: "translateX(100%)" } },
      },
      animation: { shimmer: "shimmer 1.6s infinite" },
    },
  },
  plugins: [containerQueries],
} satisfies Config;
