import { z } from "zod";

// eslint-disable-next-line no-control-regex
const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
const clean = (s: string) => s.replace(CONTROL, "").trim();

export const text = (max: number) => z.string().max(max * 2).default("").transform(clean).pipe(z.string().max(max, `Use ${max} characters or fewer`));
export const requiredText = (max: number, label: string) =>
  z.string({ error: `${label} is required` }).transform(clean).pipe(z.string().min(1, `${label} is required`).max(max, `${label} is too long`));

export const url = z
  .string()
  .transform(clean)
  .refine((v) => {
    if (!v) return true;
    try {
      const u = new URL(v);
      return u.protocol === "https:" || u.protocol === "http:";
    } catch {
      return false;
    }
  }, "Enter a full link starting with https://")
  .transform((v) => v || null);
export const optionalUrl = url.nullable().optional().transform((v) => v ?? null);

/** Uploaded file URLs are either our own /api/files paths or remote https storage. */
export const mediaUrl = z
  .string()
  .max(1000)
  .refine((v) => v.startsWith("/api/files/") || /^https:\/\//.test(v), "Invalid file")
  .nullable()
  .optional()
  .transform((v) => v ?? null);

export const optionalDate = z
  .union([z.string(), z.null()])
  .optional()
  .transform((v, ctx) => {
    if (!v) return null;
    const d = new Date(v.length === 7 ? `${v}-01` : v);
    if (Number.isNaN(d.getTime())) {
      ctx.addIssue({ code: "custom", message: "Enter a valid date" });
      return z.NEVER;
    }
    return d;
  });

export const list = (maxItems: number, maxLen = 120) =>
  z.array(text(maxLen)).max(maxItems).default([]).transform((a) => a.filter(Boolean));

export const RESERVED_USERNAMES = new Set([
  "api", "dashboard", "login", "logout", "register", "signup", "signin", "forgot-password",
  "reset-password", "verify-email", "settings", "admin", "about", "pricing", "features", "help",
  "support", "terms", "privacy", "blog", "static", "assets", "_next", "favicon.ico", "robots.txt",
  "sitemap.xml", "preview", "www", "mail", "foliocraft", "app", "explore", "u", "p",
]);

export const username = z
  .string()
  .transform((v) => v.trim().toLowerCase())
  .pipe(
    z
      .string()
      .min(3, "Use at least 3 characters")
      .max(30, "Use 30 characters or fewer")
      .regex(/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/, "Use lowercase letters, numbers and single hyphens")
      .refine((v) => !v.includes("--"), "Use single hyphens only")
      .refine((v) => !RESERVED_USERNAMES.has(v), "That username is reserved"),
  );

export const email = z.string().transform((v) => v.trim().toLowerCase()).pipe(z.string().email("Enter a valid email address").max(254));
export const password = z
  .string()
  .min(8, "Use at least 8 characters")
  .max(128, "Use 128 characters or fewer")
  .refine((v) => /[a-zA-Z]/.test(v) && /\d/.test(v), "Include at least one letter and one number");

/* ───────────── Auth ───────────── */
export const registerSchema = z.object({ email, username, password, fullName: requiredText(80, "Name") });
export const loginSchema = z.object({ email, password: z.string().min(1, "Enter your password").max(128) });
export const forgotSchema = z.object({ email });
export const resetSchema = z.object({ token: z.string().min(10).max(200), password });

/* ───────────── Content ───────────── */
export const profileSchema = z.object({
  fullName: text(80),
  title: text(100),
  tagline: text(160),
  bio: text(3000),
  introduction: text(600),
  location: text(100),
  email: z.union([z.literal(""), email]).default(""),
  phone: text(40).refine((v) => !v || /^[+()\d\s.-]{5,40}$/.test(v), "Enter a valid phone number"),
  avatarUrl: mediaUrl,
  coverUrl: mediaUrl,
  resumeUrl: mediaUrl,
  resumeName: text(200).nullable().optional().transform((v) => v || null),
});

export const extraLinkSchema = z.object({ label: requiredText(60, "Link label"), url: z.string().url("Enter a valid link").refine((v) => /^https?:\/\//.test(v), "Link must start with http(s)://") });

export const projectSchema = z.object({
  title: requiredText(120, "Title"),
  summary: text(300),
  overview: text(8000),
  objectives: text(4000),
  problem: text(4000),
  solution: text(4000),
  process: text(8000),
  results: text(4000),
  category: text(60),
  technologies: list(30, 40),
  tools: list(30, 40),
  achievements: list(20, 240),
  githubUrl: optionalUrl,
  liveUrl: optionalUrl,
  externalUrl: optionalUrl,
  extraLinks: z.array(extraLinkSchema).max(10).default([]),
  thumbnailUrl: mediaUrl,
  images: z.array(z.object({ url: mediaUrl.pipe(z.string()), caption: text(200).default("") })).max(20).default([]),
  startDate: optionalDate,
  endDate: optionalDate,
  status: z.enum(["COMPLETED", "IN_PROGRESS"]).default("COMPLETED"),
  featured: z.boolean().default(false),
  published: z.boolean().default(false),
});
export type ProjectInput = z.input<typeof projectSchema>;

export const SKILL_CATEGORIES = [
  "Programming", "Data Science", "Artificial Intelligence", "Design", "Marketing", "Business", "Engineering", "Other",
] as const;

export const skillSchema = z.object({
  name: requiredText(60, "Skill name"),
  category: text(40).transform((v) => v || "Other"),
  level: z.coerce.number().int().min(1).max(5),
  related: list(15, 40),
  icon: text(8).nullable().optional().transform((v) => v || null),
});

export const EMPLOYMENT_TYPES = ["Full-time", "Part-time", "Contract", "Freelance", "Internship", "Apprenticeship", "Volunteer"] as const;

export const experienceSchema = z
  .object({
    company: requiredText(100, "Company"),
    title: requiredText(100, "Job title"),
    employmentType: z.enum(EMPLOYMENT_TYPES).default("Full-time"),
    location: text(100),
    startDate: optionalDate,
    endDate: optionalDate,
    current: z.boolean().default(false),
    description: text(3000),
    responsibilities: list(20, 300),
    achievements: list(20, 300),
  })
  .superRefine((v, ctx) => {
    if (!v.startDate) ctx.addIssue({ code: "custom", path: ["startDate"], message: "Start date is required" });
    if (!v.current && v.endDate && v.startDate && v.endDate < v.startDate)
      ctx.addIssue({ code: "custom", path: ["endDate"], message: "End date must be after the start date" });
  })
  .transform((v) => ({ ...v, startDate: v.startDate as Date, endDate: v.current ? null : v.endDate }));

export const educationSchema = z
  .object({
    institution: requiredText(120, "Institution"),
    degree: requiredText(120, "Degree"),
    field: text(120),
    startDate: optionalDate,
    endDate: optionalDate,
    description: text(3000),
    achievements: list(20, 300),
  })
  .refine((v) => !(v.startDate && v.endDate && v.endDate < v.startDate), { path: ["endDate"], message: "Graduation must be after the start date" });

export const certificationSchema = z
  .object({
    name: requiredText(150, "Certification name"),
    issuer: requiredText(120, "Issuing organization"),
    issueDate: optionalDate,
    expirationDate: optionalDate,
    credentialId: text(120),
    verificationUrl: optionalUrl,
    imageUrl: mediaUrl,
  })
  .refine((v) => !(v.issueDate && v.expirationDate && v.expirationDate < v.issueDate), {
    path: ["expirationDate"],
    message: "Expiration must be after the issue date",
  });

export const SOCIAL_PLATFORMS = [
  "LinkedIn", "GitHub", "GitLab", "Behance", "Dribbble", "Instagram", "X", "YouTube", "Website", "Other",
] as const;

export const socialLinkSchema = z.object({
  platform: z.enum(SOCIAL_PLATFORMS),
  label: text(60),
  url: z
    .string()
    .transform(clean)
    .pipe(z.string().url("Enter a full link starting with https://").refine((v) => /^https?:\/\//.test(v), "Link must start with https://")),
});

export const reorderSchema = z.object({ ids: z.array(z.string().max(64)).max(500) });
