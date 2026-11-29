import Link from "next/link";
import { eq } from "drizzle-orm";
import { CheckCircle2, XCircle } from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";
import { db } from "@/db";
import { users } from "@/db/schema";
import { consumeToken } from "@/lib/auth/tokens";

export const metadata = { title: "Confirm your email" };
export const dynamic = "force-dynamic";

export default async function VerifyPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  const userId = token ? await consumeToken(token, "EMAIL_VERIFICATION") : null;
  if (userId) await db.update(users).set({ emailVerified: new Date() }).where(eq(users.id, userId));
  return (
    <AuthShell title={userId ? "Email confirmed" : "Link not valid"} subtitle={userId ? "Thanks — your account is fully set up." : "This confirmation link has expired or was already used."}>
      <div className="surface flex items-start gap-3 p-5 text-sm">
        {userId ? <CheckCircle2 className="shrink-0 text-success" /> : <XCircle className="shrink-0 text-danger" />}
        <div>
          <p className="text-muted">
            {userId ? "You can keep building your portfolio." : "Sign in and use “Resend email” on your dashboard to get a fresh link."}
          </p>
          <Link href="/dashboard" className="btn-primary mt-4">Go to dashboard</Link>
        </div>
      </div>
    </AuthShell>
  );
}
