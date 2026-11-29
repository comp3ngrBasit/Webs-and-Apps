import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { ResetForm } from "@/components/auth/forms";

export const metadata = { title: "Choose a new password" };

export default async function ResetPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  return (
    <AuthShell title="Choose a new password" subtitle="You'll be signed out of other devices for safety.">
      {token ? (
        <ResetForm token={token} />
      ) : (
        <p className="text-sm text-muted">
          This page needs the link from your reset email. <Link href="/forgot-password" className="link">Request a new link</Link>
        </p>
      )}
    </AuthShell>
  );
}
