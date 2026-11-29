import { eq } from "drizzle-orm";
import { DashboardShell } from "@/components/dashboard/shell";
import { db } from "@/db";
import { profiles } from "@/db/schema";
import { requirePageUser } from "@/lib/auth/session";
import { getSettings } from "@/lib/portfolio";

export const dynamic = "force-dynamic";
export const metadata = { title: "Dashboard", robots: { index: false } };

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requirePageUser();
  const [[profile], settings] = await Promise.all([
    db.select({ name: profiles.fullName, avatarUrl: profiles.avatarUrl }).from(profiles).where(eq(profiles.userId, user.id)),
    getSettings(user.id),
  ]);
  return (
    <DashboardShell
      user={{
        username: user.username,
        email: user.email,
        name: profile?.name ?? "",
        avatarUrl: profile?.avatarUrl ?? null,
        verified: !!user.emailVerified,
        isPublic: settings.isPublic,
      }}
    >
      {children}
    </DashboardShell>
  );
}
