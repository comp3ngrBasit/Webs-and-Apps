import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { projects } from "@/db/schema";
import { json, notFound, parseBody, requireApiUser, route } from "@/lib/api";
import { getOwnedProject, updateProject } from "@/lib/projects";
import { projectSchema } from "@/lib/validation";

type P = { id: string };

export const GET = route<P>(async (_req, { params }) => {
  const user = await requireApiUser();
  const project = await getOwnedProject(user.id, (await params).id);
  if (!project) throw notFound("Project");
  return json({ item: project });
});

export const PUT = route<P>(async (req, { params }) => {
  const user = await requireApiUser();
  const data = await parseBody(req, projectSchema);
  const project = await updateProject(user.id, (await params).id, data);
  if (!project) throw notFound("Project");
  return json({ item: project });
});

export const DELETE = route<P>(async (_req, { params }) => {
  const user = await requireApiUser();
  const rows = await db
    .delete(projects)
    .where(and(eq(projects.id, (await params).id), eq(projects.userId, user.id)))
    .returning({ id: projects.id });
  if (!rows.length) throw notFound("Project");
  return json({ ok: true });
});
