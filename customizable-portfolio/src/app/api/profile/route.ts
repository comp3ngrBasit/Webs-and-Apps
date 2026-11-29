import { eq } from "drizzle-orm";
import { db } from "@/db";
import { profiles } from "@/db/schema";
import { json, parseBody, requireApiUser, route } from "@/lib/api";
import { profileSchema } from "@/lib/validation";

export const GET = route(async () => {
  const user = await requireApiUser();
  const [profile] = await db.select().from(profiles).where(eq(profiles.userId, user.id));
  return json({ profile });
});

export const PUT = route(async (req) => {
  const user = await requireApiUser();
  const data = await parseBody(req, profileSchema);
  const [profile] = await db
    .insert(profiles)
    .values({ ...data, userId: user.id })
    .onConflictDoUpdate({ target: profiles.userId, set: data })
    .returning();
  return json({ profile });
});
