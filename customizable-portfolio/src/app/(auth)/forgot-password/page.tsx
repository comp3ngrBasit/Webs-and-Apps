import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { ForgotForm } from "@/components/auth/forms";

export const metadata = { title: "Reset your password" };

export default function ForgotPage() {
  return (
    <AuthShell title="Reset your password" subtitle="Enter the email on your account and we'll send a reset link." footer={<>Remembered it? <Link href="/login" className="link">Sign in</Link></>}>
      <ForgotForm />
    </AuthShell>
  );
}
