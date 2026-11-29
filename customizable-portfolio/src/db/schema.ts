import { relations, sql } from "drizzle-orm";
import {
  boolean,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { createId } from "@/lib/id";
import type { AppearanceConfig } from "@/lib/appearance";

const id = () =>
  text("id")
    .primaryKey()
    .$defaultFn(() => createId());
const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();
const updatedAt = () =>
  timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date());
const userRef = () =>
  text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" });
const textArray = (name: string) =>
  text(name)
    .array()
    .notNull()
    .default(sql`ARRAY[]::text[]`);

export const projectStatus = pgEnum("project_status", ["COMPLETED", "IN_PROGRESS"]);
export const tokenType = pgEnum("token_type", ["EMAIL_VERIFICATION", "PASSWORD_RESET"]);

/* ───────────────────────── Accounts ───────────────────────── */

export const users = pgTable("users", {
  id: id(),
  email: text("email").notNull().unique(),
  username: text("username").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  emailVerified: timestamp("email_verified", { withTimezone: true }),
  uiTheme: text("ui_theme").notNull().default("dark"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const sessions = pgTable(
  "sessions",
  {
    id: id(),
    tokenHash: text("token_hash").notNull().unique(),
    userId: userRef(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    userAgent: text("user_agent"),
    createdAt: createdAt(),
  },
  (t) => [index("sessions_user_idx").on(t.userId)],
);

export const authTokens = pgTable(
  "auth_tokens",
  {
    id: id(),
    tokenHash: text("token_hash").notNull().unique(),
    type: tokenType("type").notNull(),
    userId: userRef(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    usedAt: timestamp("used_at", { withTimezone: true }),
    createdAt: createdAt(),
  },
  (t) => [index("auth_tokens_user_type_idx").on(t.userId, t.type)],
);

/* ───────────────────────── Portfolio content ───────────────────────── */

export const profiles = pgTable("profiles", {
  id: id(),
  userId: userRef().unique(),
  fullName: text("full_name").notNull().default(""),
  title: text("title").notNull().default(""),
  tagline: text("tagline").notNull().default(""),
  bio: text("bio").notNull().default(""),
  introduction: text("introduction").notNull().default(""),
  location: text("location").notNull().default(""),
  email: text("email").notNull().default(""),
  phone: text("phone").notNull().default(""),
  avatarUrl: text("avatar_url"),
  coverUrl: text("cover_url"),
  resumeUrl: text("resume_url"),
  resumeName: text("resume_name"),
  updatedAt: updatedAt(),
});

export type ExtraLink = { label: string; url: string };

export const projects = pgTable(
  "projects",
  {
    id: id(),
    userId: userRef(),
    title: text("title").notNull(),
    slug: text("slug").notNull(),
    summary: text("summary").notNull().default(""),
    overview: text("overview").notNull().default(""),
    objectives: text("objectives").notNull().default(""),
    problem: text("problem").notNull().default(""),
    solution: text("solution").notNull().default(""),
    process: text("process").notNull().default(""),
    results: text("results").notNull().default(""),
    category: text("category").notNull().default(""),
    technologies: textArray("technologies"),
    tools: textArray("tools"),
    achievements: textArray("achievements"),
    githubUrl: text("github_url"),
    liveUrl: text("live_url"),
    externalUrl: text("external_url"),
    extraLinks: jsonb("extra_links").$type<ExtraLink[]>().notNull().default([]),
    thumbnailUrl: text("thumbnail_url"),
    startDate: timestamp("start_date", { withTimezone: true, mode: "date" }),
    endDate: timestamp("end_date", { withTimezone: true, mode: "date" }),
    status: projectStatus("status").notNull().default("COMPLETED"),
    featured: boolean("featured").notNull().default(false),
    published: boolean("published").notNull().default(false),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    position: integer("position").notNull().default(0),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    uniqueIndex("projects_user_slug_uq").on(t.userId, t.slug),
    index("projects_user_pos_idx").on(t.userId, t.position),
  ],
);

export const projectImages = pgTable(
  "project_images",
  {
    id: id(),
    projectId: text("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    url: text("url").notNull(),
    caption: text("caption").notNull().default(""),
    position: integer("position").notNull().default(0),
    createdAt: createdAt(),
  },
  (t) => [index("project_images_project_idx").on(t.projectId, t.position)],
);

export const skills = pgTable(
  "skills",
  {
    id: id(),
    userId: userRef(),
    name: text("name").notNull(),
    category: text("category").notNull().default("Other"),
    level: integer("level").notNull().default(3),
    related: textArray("related"),
    icon: text("icon"),
    position: integer("position").notNull().default(0),
    createdAt: createdAt(),
  },
  (t) => [index("skills_user_idx").on(t.userId)],
);

export const experiences = pgTable(
  "experiences",
  {
    id: id(),
    userId: userRef(),
    company: text("company").notNull(),
    title: text("title").notNull(),
    employmentType: text("employment_type").notNull().default("Full-time"),
    location: text("location").notNull().default(""),
    startDate: timestamp("start_date", { withTimezone: true, mode: "date" }).notNull(),
    endDate: timestamp("end_date", { withTimezone: true, mode: "date" }),
    current: boolean("current").notNull().default(false),
    description: text("description").notNull().default(""),
    responsibilities: textArray("responsibilities"),
    achievements: textArray("achievements"),
    position: integer("position").notNull().default(0),
    createdAt: createdAt(),
  },
  (t) => [index("experiences_user_idx").on(t.userId)],
);

export const educations = pgTable(
  "educations",
  {
    id: id(),
    userId: userRef(),
    institution: text("institution").notNull(),
    degree: text("degree").notNull(),
    field: text("field").notNull().default(""),
    startDate: timestamp("start_date", { withTimezone: true, mode: "date" }),
    endDate: timestamp("end_date", { withTimezone: true, mode: "date" }),
    description: text("description").notNull().default(""),
    achievements: textArray("achievements"),
    position: integer("position").notNull().default(0),
    createdAt: createdAt(),
  },
  (t) => [index("educations_user_idx").on(t.userId)],
);

export const certifications = pgTable(
  "certifications",
  {
    id: id(),
    userId: userRef(),
    name: text("name").notNull(),
    issuer: text("issuer").notNull(),
    issueDate: timestamp("issue_date", { withTimezone: true, mode: "date" }),
    expirationDate: timestamp("expiration_date", { withTimezone: true, mode: "date" }),
    credentialId: text("credential_id").notNull().default(""),
    verificationUrl: text("verification_url"),
    imageUrl: text("image_url"),
    position: integer("position").notNull().default(0),
    createdAt: createdAt(),
  },
  (t) => [index("certifications_user_idx").on(t.userId)],
);

export const socialLinks = pgTable(
  "social_links",
  {
    id: id(),
    userId: userRef(),
    platform: text("platform").notNull(),
    label: text("label").notNull().default(""),
    url: text("url").notNull(),
    position: integer("position").notNull().default(0),
  },
  (t) => [index("social_links_user_idx").on(t.userId)],
);

/** `draft` is what the owner is editing; `published` is what visitors see. */
export const portfolioSettings = pgTable("portfolio_settings", {
  id: id(),
  userId: userRef().unique(),
  isPublic: boolean("is_public").notNull().default(false),
  draft: jsonb("draft").$type<AppearanceConfig>().notNull(),
  published: jsonb("published").$type<AppearanceConfig>(),
  publishedAt: timestamp("published_at", { withTimezone: true }),
  updatedAt: updatedAt(),
});

export const portfolioViews = pgTable(
  "portfolio_views",
  {
    id: id(),
    userId: userRef(),
    projectId: text("project_id").references(() => projects.id, { onDelete: "set null" }),
    visitorHash: text("visitor_hash").notNull(),
    path: text("path").notNull(),
    referrer: text("referrer"),
    createdAt: createdAt(),
  },
  (t) => [
    index("views_user_created_idx").on(t.userId, t.createdAt),
    index("views_dedupe_idx").on(t.visitorHash, t.path, t.createdAt),
  ],
);

/* ───────────────────────── Relations ───────────────────────── */

export const usersRelations = relations(users, ({ one, many }) => ({
  profile: one(profiles, { fields: [users.id], references: [profiles.userId] }),
  settings: one(portfolioSettings, { fields: [users.id], references: [portfolioSettings.userId] }),
  projects: many(projects),
  skills: many(skills),
  experiences: many(experiences),
  educations: many(educations),
  certifications: many(certifications),
  socialLinks: many(socialLinks),
  sessions: many(sessions),
}));

export const profilesRelations = relations(profiles, ({ one }) => ({
  user: one(users, { fields: [profiles.userId], references: [users.id] }),
}));
export const settingsRelations = relations(portfolioSettings, ({ one }) => ({
  user: one(users, { fields: [portfolioSettings.userId], references: [users.id] }),
}));
export const projectsRelations = relations(projects, ({ one, many }) => ({
  user: one(users, { fields: [projects.userId], references: [users.id] }),
  images: many(projectImages),
}));
export const projectImagesRelations = relations(projectImages, ({ one }) => ({
  project: one(projects, { fields: [projectImages.projectId], references: [projects.id] }),
}));
export const skillsRelations = relations(skills, ({ one }) => ({
  user: one(users, { fields: [skills.userId], references: [users.id] }),
}));
export const experiencesRelations = relations(experiences, ({ one }) => ({
  user: one(users, { fields: [experiences.userId], references: [users.id] }),
}));
export const educationsRelations = relations(educations, ({ one }) => ({
  user: one(users, { fields: [educations.userId], references: [users.id] }),
}));
export const certificationsRelations = relations(certifications, ({ one }) => ({
  user: one(users, { fields: [certifications.userId], references: [users.id] }),
}));
export const socialLinksRelations = relations(socialLinks, ({ one }) => ({
  user: one(users, { fields: [socialLinks.userId], references: [users.id] }),
}));
export const sessionsRelations = relations(sessions, ({ one }) => ({
  user: one(users, { fields: [sessions.userId], references: [users.id] }),
}));

export type User = typeof users.$inferSelect;
export type Profile = typeof profiles.$inferSelect;
export type Project = typeof projects.$inferSelect;
export type ProjectImage = typeof projectImages.$inferSelect;
export type Skill = typeof skills.$inferSelect;
export type Experience = typeof experiences.$inferSelect;
export type Education = typeof educations.$inferSelect;
export type Certification = typeof certifications.$inferSelect;
export type SocialLink = typeof socialLinks.$inferSelect;
export type PortfolioSettingsRow = typeof portfolioSettings.$inferSelect;
