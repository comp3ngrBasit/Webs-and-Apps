import { eq } from "drizzle-orm";
import { db } from "@/db";
import { portfolioSettings } from "@/db/schema";
import { json, requireApiUser, route } from "@/lib/api";
import { getSettings } from "@/lib/portfolio";

/** Publishes the draft appearance and makes the portfolio public. */
export const POST = route(async () => {
  const user = await requireApiUser();
  const current = await getSettings(user.id);
  const [row] = await db
    .update(portfolioSettings)
    .set({ published: current.draft, publishedAt: new Date(), isPublic: true })
    .where(eq(portfolioSettings.userId, user.id))
    .returning();
  return json({ settings: row });
});
