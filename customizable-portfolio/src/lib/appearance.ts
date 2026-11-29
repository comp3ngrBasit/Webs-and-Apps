import { z } from "zod";

export type ThemeName = "dark" | "light";

export const SECTION_IDS = [
  "about",
  "featured",
  "projects",
  "skills",
  "experience",
  "education",
  "certifications",
  "contact",
] as const;
export type SectionId = (typeof SECTION_IDS)[number];

export const SECTION_LABELS: Record<SectionId, string> = {
  about: "About me",
  featured: "Featured projects",
  projects: "All projects",
  skills: "Skills & technologies",
  experience: "Experience",
  education: "Education",
  certifications: "Certifications",
  contact: "Contact",
};

export type AccentPreset = {
  id: string;
  name: string;
  /** Fill colour for buttons, highlights. */
  fill: string;
  /** Text-safe variant for links and small type on the page background. */
  ink: string;
  /** Text colour on top of `fill`. */
  onFill: string;
};

export const ACCENTS: Record<ThemeName, AccentPreset[]> = {
  dark: [
    { id: "signal", name: "Signal yellow", fill: "#FFD600", ink: "#FFD600", onFill: "#0A0A0A" },
    { id: "amber", name: "Amber", fill: "#EAB308", ink: "#F5C443", onFill: "#0A0A0A" },
    { id: "ember", name: "Ember", fill: "#FF8A3D", ink: "#FF9F5E", onFill: "#0A0A0A" },
    { id: "glacier", name: "Glacier", fill: "#8FD3FF", ink: "#A6DDFF", onFill: "#0A0A0A" },
    { id: "orchid", name: "Orchid", fill: "#C7A6FF", ink: "#D3B8FF", onFill: "#0A0A0A" },
  ],
  light: [
    { id: "walnut", name: "Walnut", fill: "#A67C52", ink: "#70543E", onFill: "#FFFFFF" },
    { id: "oak", name: "Oak", fill: "#C19A6B", ink: "#7A5C3A", onFill: "#29251F" },
    { id: "moss", name: "Moss", fill: "#5F6F3A", ink: "#4A5730", onFill: "#FFFFFF" },
    { id: "harbor", name: "Harbor", fill: "#3F5F7A", ink: "#2F4B62", onFill: "#FFFFFF" },
    { id: "mulberry", name: "Mulberry", fill: "#7A4462", ink: "#62344E", onFill: "#FFFFFF" },
  ],
};

export const FONTS = {
  grotesk: {
    name: "Grotesk",
    description: "Confident and contemporary",
    display: "'Bricolage Grotesque Variable', system-ui, sans-serif",
    body: "'Manrope Variable', system-ui, sans-serif",
  },
  editorial: {
    name: "Editorial",
    description: "Warm serif headlines",
    display: "'Fraunces Variable', Georgia, serif",
    body: "'Manrope Variable', system-ui, sans-serif",
  },
  classic: {
    name: "Classic",
    description: "High-contrast and formal",
    display: "'Playfair Display Variable', Georgia, serif",
    body: "'DM Sans Variable', system-ui, sans-serif",
  },
  technical: {
    name: "Technical",
    description: "Precise and engineered",
    display: "'Space Grotesk Variable', system-ui, sans-serif",
    body: "'Inter Variable', system-ui, sans-serif",
  },
} as const;
export type FontId = keyof typeof FONTS;

export const LAYOUTS = {
  spotlight: { name: "Spotlight", description: "Large hero with cover image and portrait" },
  split: { name: "Split", description: "Profile pinned on the left, work on the right" },
  minimal: { name: "Minimal", description: "Quiet, text-first single column" },
} as const;
export type LayoutId = keyof typeof LAYOUTS;

export const appearanceSchema = z.object({
  theme: z.enum(["dark", "light"]),
  layout: z.enum(["spotlight", "split", "minimal"]),
  projectLayout: z.enum(["grid", "list"]),
  accent: z.string().max(32),
  font: z.enum(["grotesk", "editorial", "classic", "technical"]),
  sections: z
    .array(z.object({ id: z.enum(SECTION_IDS), visible: z.boolean() }))
    .max(SECTION_IDS.length),
});
export type AppearanceConfig = z.infer<typeof appearanceSchema>;

export const DEFAULT_APPEARANCE: AppearanceConfig = {
  theme: "dark",
  layout: "spotlight",
  projectLayout: "grid",
  accent: "signal",
  font: "grotesk",
  sections: SECTION_IDS.map((id) => ({ id, visible: true })),
};

/** Repairs partial/legacy configs so rendering never breaks. */
export function normalizeAppearance(input: unknown): AppearanceConfig {
  const parsed = appearanceSchema.partial().safeParse(input);
  const c = { ...DEFAULT_APPEARANCE, ...(parsed.success ? parsed.data : {}) };
  const seen = new Set<SectionId>();
  const sections = (c.sections ?? []).filter((s) => {
    if (seen.has(s.id)) return false;
    seen.add(s.id);
    return true;
  });
  for (const id of SECTION_IDS) if (!seen.has(id)) sections.push({ id, visible: true });
  const accent = ACCENTS[c.theme].some((a) => a.id === c.accent) ? c.accent : ACCENTS[c.theme][0].id;
  return { ...c, sections, accent };
}

export function resolveAccent(config: AppearanceConfig): AccentPreset {
  return ACCENTS[config.theme].find((a) => a.id === config.accent) ?? ACCENTS[config.theme][0];
}

function hexToChannels(hex: string) {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map((x) => x + x).join("") : h, 16);
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
}

/** CSS custom properties that re-skin a subtree for a portfolio's appearance. */
export function appearanceStyle(config: AppearanceConfig): Record<string, string> {
  const accent = resolveAccent(config);
  const font = FONTS[config.font];
  return {
    "--c-accent": hexToChannels(accent.fill),
    "--c-accent-ink": hexToChannels(accent.ink),
    "--c-on-accent": hexToChannels(accent.onFill),
    "--font-display": font.display,
    "--font-body": font.body,
  };
}
