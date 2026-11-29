import { projects } from "@/db/schema";
import { json, parseBody, requireApiUser, route } from "@/lib/api";
import { reorderOwned } from "@/lib/crud";
import { reorderSchema } from "@/lib/validation";

export const POST = route(async (req) => {
  const user = await requireApiUser();
  const { ids } = await parseBody(req, reorderSchema);
  await reorderOwned(projects, user.id, ids);
  return json({ ok: true });
});
