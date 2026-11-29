import { json, notFound, requireApiUser, route } from "@/lib/api";
import { duplicateProject } from "@/lib/projects";

export const POST = route<{ id: string }>(async (_req, { params }) => {
  const user = await requireApiUser();
  const copy = await duplicateProject(user.id, (await params).id);
  if (!copy) throw notFound("Project");
  return json({ item: copy }, 201);
});
