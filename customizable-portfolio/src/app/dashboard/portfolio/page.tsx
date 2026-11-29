import { eq } from "drizzle-orm";
import { ProfileEditor } from "@/components/dashboard/profile-editor";
import { db } from "@/db";
import { profiles } from "@/db/schema";
import { requirePageUser } from "@/lib/auth/session";

export const metadata = { title: "My Portfolio" };

export default async function Page() {
  const user = await requirePageUser();
  const [profile] = await db.select().from(profiles).where(eq(profiles.userId, user.id));
  return <ProfileEditor initial={profile ?? null} />;
}
