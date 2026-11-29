import "server-only";
import { and, asc, eq, inArray, like, ne, or, sql } from "drizzle-orm";
import type { z } from "zod";
import { db } from "@/db";
import { projectImages, projects } from "@/db/schema";
import { slugify } from "./slug";
import type { projectSchema } from "./validation";

type ProjectData = z.output<typeof projectSchema>;

export async function uniqueSlug(userId: string, title: string, excludeId?: string) {
  const base = slugify(title);
  const rows = await db
    .select({ slug: projects.slug })
    .from(projects)
    .where(
      and(
        eq(projects.userId, userId),
        or(eq(projects.slug, base), like(projects.slug, `${base}-%`)),
        excludeId ? ne(projects.id, excludeId) : undefined,
      ),
    );
  const taken = new Set(rows.map((r) => r.slug));
  if (!taken.has(base)) return base;
  for (let i = 2; ; i++) if (!taken.has(`${base}-${i}`)) return `${base}-${i}`;
}

export async function getOwnedProject(userId: string, id: string) {
  const row = await db.query.projects.findFirst({
    where: and(eq(projects.id, id), eq(projects.userId, userId)),
    with: { images: { orderBy: asc(projectImages.position) } },
  });
  return row ?? null;
}

export async function createProject(userId: string, data: ProjectData) {
  const { images, ...fields } = data;
  const slug = await uniqueSlug(userId, fields.title);
  return db.transaction(async (tx) => {
    // New projects go to the top of the list.
    await tx.update(projects).set({ position: sql`${projects.position} + 1` }).where(eq(projects.userId, userId));
    const [p] = await tx
      .insert(projects)
      .values({
        ...fields,
        userId,
        slug,
        position: 0,
        thumbnailUrl: fields.thumbnailUrl ?? images[0]?.url ?? null,
        publishedAt: fields.published ? new Date() : null,
      })
      .returning();
    if (images.length)
      await tx.insert(projectImages).values(images.map((im, i) => ({ projectId: p.id, url: im.url, caption: im.caption, position: i })));
    return p;
  });
}

export async function updateProject(userId: string, id: string, data: ProjectData) {
  const current = await getOwnedProject(userId, id);
  if (!current) return null;
  const { images, ...fields } = data;
  const slug = current.title === fields.title ? current.slug : await uniqueSlug(userId, fields.title, id);
  return db.transaction(async (tx) => {
    const [p] = await tx
      .update(projects)
      .set({
        ...fields,
        slug,
        publishedAt: fields.published ? (current.publishedAt ?? new Date()) : null,
      })
      .where(and(eq(projects.id, id), eq(projects.userId, userId)))
      .returning();
    await tx.delete(projectImages).where(eq(projectImages.projectId, id));
    if (images.length)
      await tx.insert(projectImages).values(images.map((im, i) => ({ projectId: id, url: im.url, caption: im.caption, position: i })));
    return p;
  });
}

export async function duplicateProject(userId: string, id: string) {
  const src = await getOwnedProject(userId, id);
  if (!src) return null;
  const { id: _id, slug: _s, createdAt: _c, updatedAt: _u, images, publishedAt: _pa, position: _pos, ...rest } = src;
  void _id; void _s; void _c; void _u; void _pa; void _pos;
  const title = `${src.title} (copy)`.slice(0, 120);
  const slug = await uniqueSlug(userId, title);
  return db.transaction(async (tx) => {
    // Insert right after the source.
    const after = await tx
      .select({ id: projects.id, position: projects.position })
      .from(projects)
      .where(and(eq(projects.userId, userId)))
      .orderBy(asc(projects.position));
    const idx = after.findIndex((r) => r.id === id);
    const ids = after.map((r) => r.id);
    const [p] = await tx
      .insert(projects)
      .values({ ...rest, title, slug, userId, published: false, featured: false, publishedAt: null, position: 0 })
      .returning();
    ids.splice(idx + 1, 0, p.id);
    for (let i = 0; i < ids.length; i++) await tx.update(projects).set({ position: i }).where(eq(projects.id, ids[i]));
    if (images.length)
      await tx.insert(projectImages).values(images.map((im) => ({ projectId: p.id, url: im.url, caption: im.caption, position: im.position })));
    return p;
  });
}

export async function setPublished(userId: string, ids: string[], published: boolean) {
  return db
    .update(projects)
    .set({ published, publishedAt: published ? new Date() : null })
    .where(and(eq(projects.userId, userId), inArray(projects.id, ids)))
    .returning({ id: projects.id, published: projects.published });
}
