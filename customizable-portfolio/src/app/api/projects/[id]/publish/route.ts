import { z } from "zod";
import { json, notFound, parseBody, requireApiUser, route } from "@/lib/api";
import { setPublished } from "@/lib/projects";

const body = z.object({ published: z.boolean(), featured: z.boolean().optional() });

export const POST = route<{ id: string }>(async (req, { params }) => {
  const user = await requireApiUser();
  const { published } = await parseBody(req, body);
  const rows = await setPublished(user.id, [(await params).id], published);
  if (!rows.length) throw notFound("Project");
  return json({ item: rows[0] });
});
