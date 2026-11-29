import { and, asc, eq, ilike, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { projects } from "@/db/schema";
import { json, parseBody, requireApiUser, route } from "@/lib/api";
import { createProject } from "@/lib/projects";
import { projectSchema } from "@/lib/validation";

export const GET = route(async (req) => {
  const user = await requireApiUser();
  const sp = req.nextUrl.searchParams;
  const q = sp.get("q")?.trim().slice(0, 100);
  const status = sp.get("status");
  const category = sp.get("category");
  const conds = [eq(projects.userId, user.id)];
  if (q) {
    const pat = `%${q.replace(/[%_\\]/g, (m) => `\\${m}`)}%`;
    conds.push(or(ilike(projects.title, pat), ilike(projects.summary, pat), sql`array_to_string(${projects.technologies}, ' ') ILIKE ${pat}`)!);
  }
  if (status === "published") conds.push(eq(projects.published, true));
  if (status === "draft") conds.push(eq(projects.published, false));
  if (status === "featured") conds.push(eq(projects.featured, true));
  if (category) conds.push(eq(projects.category, category));
  const items = await db.select().from(projects).where(and(...conds)).orderBy(asc(projects.position));
  return json({ items });
});

export const POST = route(async (req) => {
  const user = await requireApiUser();
  const data = await parseBody(req, projectSchema);
  const project = await createProject(user.id, data);
  return json({ item: project }, 201);
});
