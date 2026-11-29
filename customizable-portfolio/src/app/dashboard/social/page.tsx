import { asc, eq } from "drizzle-orm";
import { SocialManager } from "@/components/dashboard/managers";
import { db } from "@/db";
import { socialLinks } from "@/db/schema";
import { requirePageUser } from "@/lib/auth/session";

export const metadata = { title: "Social links" };

export default async function Page() {
  const user = await requirePageUser();
  const rows = await db.select().from(socialLinks).where(eq(socialLinks.userId, user.id)).orderBy(asc(socialLinks.position));
  return <SocialManager initial={rows} />;
}
