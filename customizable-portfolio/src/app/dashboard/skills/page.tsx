import { asc, eq } from "drizzle-orm";
import { SkillsManager } from "@/components/dashboard/managers";
import { db } from "@/db";
import { skills } from "@/db/schema";
import { requirePageUser } from "@/lib/auth/session";

export const metadata = { title: "Skills" };

export default async function Page() {
  const user = await requirePageUser();
  const rows = await db.select().from(skills).where(eq(skills.userId, user.id)).orderBy(asc(skills.position));
  return <SkillsManager initial={rows} />;
}
