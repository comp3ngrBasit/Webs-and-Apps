import { asc, eq } from "drizzle-orm";
import { CertificationsManager } from "@/components/dashboard/managers";
import { db } from "@/db";
import { certifications } from "@/db/schema";
import { requirePageUser } from "@/lib/auth/session";

export const metadata = { title: "Certifications" };

export default async function Page() {
  const user = await requirePageUser();
  const rows = await db.select().from(certifications).where(eq(certifications.userId, user.id)).orderBy(asc(certifications.position));
  return <CertificationsManager initial={rows} />;
}
