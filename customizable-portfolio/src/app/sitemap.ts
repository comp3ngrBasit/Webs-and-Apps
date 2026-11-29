import type { MetadataRoute } from "next";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { portfolioSettings, projects, users } from "@/db/schema";
import { appUrl } from "@/lib/email";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = appUrl();
  const rows = await db
    .select({ username: users.username, slug: projects.slug, updated: projects.updatedAt })
    .from(users)
    .innerJoin(portfolioSettings, and(eq(portfolioSettings.userId, users.id), eq(portfolioSettings.isPublic, true)))
    .leftJoin(projects, and(eq(projects.userId, users.id), eq(projects.published, true)));
  const out: MetadataRoute.Sitemap = [{ url: base, changeFrequency: "weekly", priority: 1 }];
  const seen = new Set<string>();
  for (const r of rows) {
    if (!seen.has(r.username)) {
      seen.add(r.username);
      out.push({ url: `${base}/${r.username}`, changeFrequency: "weekly", priority: 0.8 });
    }
    if (r.slug) out.push({ url: `${base}/${r.username}/projects/${r.slug}`, lastModified: r.updated ?? undefined, priority: 0.6 });
  }
  return out;
}
