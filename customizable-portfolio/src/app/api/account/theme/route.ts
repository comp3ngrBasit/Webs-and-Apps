import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { users } from "@/db/schema";
import { json, parseBody, requireApiUser, route } from "@/lib/api";

export const POST = route(async (req) => {
  const user = await requireApiUser();
  const { theme } = await parseBody(req, z.object({ theme: z.enum(["dark", "light"]) }));
  await db.update(users).set({ uiTheme: theme }).where(eq(users.id, user.id));
  return json({ ok: true });
});
