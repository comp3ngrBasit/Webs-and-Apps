import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/forms";

export const metadata = { title: "Create your account" };

export default function RegisterPage() {
  return (
    <AuthShell title="Start your portfolio" subtitle="Free to start. No code, no templates to wrestle with." footer={<>Already have an account? <Link href="/login" className="link">Sign in</Link></>}>
      <RegisterForm />
    </AuthShell>
  );
}
