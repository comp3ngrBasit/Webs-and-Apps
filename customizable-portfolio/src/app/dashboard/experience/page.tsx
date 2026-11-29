import { asc, eq } from "drizzle-orm";
import { ExperienceManager } from "@/components/dashboard/managers";
import { db } from "@/db";
import { experiences } from "@/db/schema";
import { requirePageUser } from "@/lib/auth/session";

export const metadata = { title: "Experience" };

export default async function Page() {
  const user = await requirePageUser();
  const rows = await db.select().from(experiences).where(eq(experiences.userId, user.id)).orderBy(asc(experiences.position));
  return <ExperienceManager initial={rows} />;
}
