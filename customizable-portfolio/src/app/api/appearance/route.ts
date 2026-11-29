import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { portfolioSettings } from "@/db/schema";
import { json, parseBody, requireApiUser, route } from "@/lib/api";
import { appearanceSchema, normalizeAppearance } from "@/lib/appearance";
import { getSettings } from "@/lib/portfolio";

export const GET = route(async () => {
  const user = await requireApiUser();
  return json({ settings: await getSettings(user.id) });
});

/** Saves the draft appearance (not visible to visitors until published). */
export const PUT = route(async (req) => {
  const user = await requireApiUser();
  const draft = normalizeAppearance(await parseBody(req, appearanceSchema));
  await getSettings(user.id);
  const [row] = await db.update(portfolioSettings).set({ draft }).where(eq(portfolioSettings.userId, user.id)).returning();
  return json({ settings: row });
});

/** Toggles whether the public portfolio URL is reachable. */
export const PATCH = route(async (req) => {
  const user = await requireApiUser();
  const { isPublic } = await parseBody(req, z.object({ isPublic: z.boolean() }));
  const current = await getSettings(user.id);
  const [row] = await db
    .update(portfolioSettings)
    .set({ isPublic, published: current.published ?? current.draft, publishedAt: current.publishedAt ?? new Date() })
    .where(eq(portfolioSettings.userId, user.id))
    .returning();
  return json({ settings: row });
});
