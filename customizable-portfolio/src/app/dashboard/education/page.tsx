import { asc, eq } from "drizzle-orm";
import { EducationManager } from "@/components/dashboard/managers";
import { db } from "@/db";
import { educations } from "@/db/schema";
import { requirePageUser } from "@/lib/auth/session";

export const metadata = { title: "Education" };

export default async function Page() {
  const user = await requirePageUser();
  const rows = await db.select().from(educations).where(eq(educations.userId, user.id)).orderBy(asc(educations.position));
  return <EducationManager initial={rows} />;
}
