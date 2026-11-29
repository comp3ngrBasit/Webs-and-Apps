import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { projects } from "@/db/schema";
import { json, notFound, parseBody, requireApiUser, route } from "@/lib/api";

const body = z.object({ featured: z.boolean() });

export const POST = route<{ id: string }>(async (req, { params }) => {
  const user = await requireApiUser();
  const { featured } = await parseBody(req, body);
  const [row] = await db
    .update(projects)
    .set({ featured })
    .where(and(eq(projects.id, (await params).id), eq(projects.userId, user.id)))
    .returning({ id: projects.id, featured: projects.featured });
  if (!row) throw notFound("Project");
  return json({ item: row });
});
