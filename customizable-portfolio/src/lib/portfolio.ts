import "server-only";
import { createHash } from "crypto";
import { and, asc, count, desc, eq, gt, sql } from "drizzle-orm";
import { cache } from "react";
import { db } from "@/db";
import {
  certifications,
  educations,
  experiences,
  portfolioSettings,
  portfolioViews,
  profiles,
  projectImages,
  projects,
  skills,
  socialLinks,
  users,
  type Profile,
} from "@/db/schema";
import { DEFAULT_APPEARANCE, normalizeAppearance, type AppearanceConfig } from "./appearance";

export async function getSettings(userId: string) {
  const [row] = await db.select().from(portfolioSettings).where(eq(portfolioSettings.userId, userId));
  if (row) return { ...row, draft: normalizeAppearance(row.draft), published: row.published ? normalizeAppearance(row.published) : null };
  const [created] = await db
    .insert(portfolioSettings)
    .values({ userId, draft: DEFAULT_APPEARANCE })
    .onConflictDoNothing()
    .returning();
  return { ...(created ?? (await db.select().from(portfolioSettings).where(eq(portfolioSettings.userId, userId)))[0]), draft: DEFAULT_APPEARANCE, published: null };
}

/** All content needed to render a portfolio. `mode: "preview"` includes drafts and the draft appearance. */
export const loadPortfolio = cache(async (username: string, mode: "public" | "preview", viewerId?: string) => {
  const [user] = await db.select({ id: users.id, username: users.username }).from(users).where(eq(users.username, username.toLowerCase()));
  if (!user) return null;
  const isOwner = viewerId === user.id;
  const settings = await getSettings(user.id);
  if (mode === "preview" && !isOwner) return null;
  if (mode === "public" && !settings.isPublic) return isOwner ? { hidden: true as const, username: user.username } : null;

  const appearance: AppearanceConfig =
    mode === "preview" ? settings.draft : (settings.published ?? settings.draft);
  const onlyPublished = mode === "public";

  const [profile, projectRows, skillRows, expRows, eduRows, certRows, socialRows] = await Promise.all([
    db.select().from(profiles).where(eq(profiles.userId, user.id)).then((r) => r[0] ?? null),
    db.query.projects.findMany({
      where: and(eq(projects.userId, user.id), onlyPublished ? eq(projects.published, true) : undefined),
      orderBy: asc(projects.position),
      with: { images: { orderBy: asc(projectImages.position) } },
    }),
    db.select().from(skills).where(eq(skills.userId, user.id)).orderBy(asc(skills.position)),
    db.select().from(experiences).where(eq(experiences.userId, user.id)).orderBy(asc(experiences.position), desc(experiences.startDate)),
    db.select().from(educations).where(eq(educations.userId, user.id)).orderBy(asc(educations.position)),
    db.select().from(certifications).where(eq(certifications.userId, user.id)).orderBy(asc(certifications.position)),
    db.select().from(socialLinks).where(eq(socialLinks.userId, user.id)).orderBy(asc(socialLinks.position)),
  ]);

  return {
    hidden: false as const,
    userId: user.id,
    username: user.username,
    isOwner,
    isPublic: settings.isPublic,
    appearance,
    profile: profile as Profile | null,
    projects: projectRows,
    skills: skillRows,
    experiences: expRows,
    educations: eduRows,
    certifications: certRows,
    socialLinks: socialRows,
  };
});

export type PortfolioData = Exclude<NonNullable<Awaited<ReturnType<typeof loadPortfolio>>>, { hidden: true }>;

/** Records a view at most once per visitor/path every 30 minutes. Visitor identity is a salted hash, never raw IP. */
export async function recordView(userId: string, path: string, ip: string, ua: string, referrer: string | null, projectId?: string) {
  const salt = process.env.SESSION_SECRET ?? "foliocraft";
  const day = new Date().toISOString().slice(0, 10);
  const visitorHash = createHash("sha256").update(`${salt}:${day}:${ip}:${ua}`).digest("hex").slice(0, 32);
  const [{ n }] = await db
    .select({ n: count() })
    .from(portfolioViews)
    .where(and(eq(portfolioViews.visitorHash, visitorHash), eq(portfolioViews.path, path), gt(portfolioViews.createdAt, new Date(Date.now() - 30 * 60e3))));
  if (n > 0) return;
  await db.insert(portfolioViews).values({ userId, path, visitorHash, referrer: referrer?.slice(0, 300) ?? null, projectId: projectId ?? null });
}

export function profileCompletion(input: {
  profile: Profile | null;
  projects: number;
  skills: number;
  experience: number;
  education: number;
  social: number;
}) {
  const p = input.profile;
  const checks: { label: string; done: boolean; href: string }[] = [
    { label: "Add your name and title", done: !!(p?.fullName && p?.title), href: "/dashboard/portfolio" },
    { label: "Upload a profile photo", done: !!p?.avatarUrl, href: "/dashboard/portfolio" },
    { label: "Write a short bio", done: (p?.bio?.length ?? 0) >= 40, href: "/dashboard/portfolio" },
    { label: "Add a tagline", done: !!p?.tagline, href: "/dashboard/portfolio" },
    { label: "Add a cover image", done: !!p?.coverUrl, href: "/dashboard/portfolio" },
    { label: "Upload your resume", done: !!p?.resumeUrl, href: "/dashboard/portfolio" },
    { label: "Publish a project", done: input.projects > 0, href: "/dashboard/projects" },
    { label: "List three skills", done: input.skills >= 3, href: "/dashboard/skills" },
    { label: "Add work experience", done: input.experience > 0, href: "/dashboard/experience" },
    { label: "Add education", done: input.education > 0, href: "/dashboard/education" },
    { label: "Connect a social profile", done: input.social > 0, href: "/dashboard/social" },
  ];
  const pct = Math.round((checks.filter((c) => c.done).length / checks.length) * 100);
  return { pct, checks };
}

export async function dashboardStats(userId: string) {
  const since = new Date(Date.now() - 30 * 864e5);
  const [[proj], [views30], [viewsAll], daily, [sk], [ex], [ed], [so], recent, profile, settings] = await Promise.all([
    db
      .select({
        total: count(),
        published: sql<number>`count(*) filter (where ${projects.published})`.mapWith(Number),
        featured: sql<number>`count(*) filter (where ${projects.featured})`.mapWith(Number),
      })
      .from(projects)
      .where(eq(projects.userId, userId)),
    db.select({ n: count() }).from(portfolioViews).where(and(eq(portfolioViews.userId, userId), gt(portfolioViews.createdAt, since))),
    db.select({ n: count() }).from(portfolioViews).where(eq(portfolioViews.userId, userId)),
    db
      .select({ day: sql<string>`to_char(date_trunc('day', ${portfolioViews.createdAt}), 'YYYY-MM-DD')`, n: count() })
      .from(portfolioViews)
      .where(and(eq(portfolioViews.userId, userId), gt(portfolioViews.createdAt, new Date(Date.now() - 14 * 864e5))))
      .groupBy(sql`1`),
    db.select({ n: count() }).from(skills).where(eq(skills.userId, userId)),
    db.select({ n: count() }).from(experiences).where(eq(experiences.userId, userId)),
    db.select({ n: count() }).from(educations).where(eq(educations.userId, userId)),
    db.select({ n: count() }).from(socialLinks).where(eq(socialLinks.userId, userId)),
    db.select().from(projects).where(eq(projects.userId, userId)).orderBy(desc(projects.createdAt)).limit(5),
    db.select().from(profiles).where(eq(profiles.userId, userId)).then((r) => r[0] ?? null),
    getSettings(userId),
  ]);

  const byDay = new Map(daily.map((d) => [d.day, d.n]));
  const series = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(Date.now() - (13 - i) * 864e5).toISOString().slice(0, 10);
    return { day: d, n: byDay.get(d) ?? 0 };
  });

  return {
    projects: { total: proj.total, published: proj.published, drafts: proj.total - proj.published, featured: proj.featured },
    views: { last30: views30.n, all: viewsAll.n, series },
    completion: profileCompletion({ profile, projects: proj.published, skills: sk.n, experience: ex.n, education: ed.n, social: so.n }),
    recent,
    profile,
    settings,
  };
}
