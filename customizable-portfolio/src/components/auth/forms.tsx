"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, Eye, EyeOff, Loader2, MailCheck } from "lucide-react";
import { toast } from "sonner";
import { TextField } from "@/components/ui/fields";
import { api, ApiError } from "@/lib/client";

function useSubmit() {
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setErrors({});
    setFormError("");
    try {
      await fn();
    } catch (e) {
      if (e instanceof ApiError) {
        setErrors(e.fieldErrors);
        if (!Object.keys(e.fieldErrors).length || e.status === 401 || e.status === 429) setFormError(e.message);
      } else setFormError("Something went wrong. Try again.");
    } finally {
      setBusy(false);
    }
  };
  return { busy, errors, formError, run };
}

function PasswordField({ value, onChange, error, label = "Password", hint, autoComplete }: { value: string; onChange: (v: string) => void; error?: string; label?: string; hint?: string; autoComplete: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <TextField label={label} type={show ? "text" : "password"} value={value} onChange={onChange} error={error} hint={hint} autoComplete={autoComplete} required className="[&_input]:pr-10" />
      <button type="button" onClick={() => setShow(!show)} className="absolute right-1 top-[30px] icon-btn h-8 w-8" aria-label={show ? "Hide password" : "Show password"}>
        {show ? <EyeOff size={16} /> : <Eye size={16} />}
      </button>
    </div>
  );
}

const FormError = ({ msg }: { msg: string }) =>
  msg ? <div role="alert" className="rounded-sm border border-danger/40 bg-danger/10 px-3 py-2.5 text-sm text-danger">{msg}</div> : null;

export function LoginForm() {
  const router = useRouter();
  const next = useSearchParams().get("next");
  const [f, setF] = useState({ email: "", password: "" });
  const { busy, errors, formError, run } = useSubmit();
  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        run(async () => {
          await api("/api/auth/login", { body: f });
          router.replace(next?.startsWith("/dashboard") ? next : "/dashboard");
          router.refresh();
        });
      }}
    >
      <FormError msg={formError} />
      <TextField label="Email" type="email" autoComplete="email" value={f.email} onChange={(email) => setF({ ...f, email })} error={errors.email} required />
      <PasswordField value={f.password} onChange={(password) => setF({ ...f, password })} error={errors.password} autoComplete="current-password" />
      <div className="flex justify-end">
        <Link href="/forgot-password" className="text-sm text-muted hover:text-fg">Forgot password?</Link>
      </div>
      <button className="btn-primary btn-lg w-full" disabled={busy}>
        {busy && <Loader2 className="animate-spin" size={18} />} Sign in
      </button>
    </form>
  );
}

export function RegisterForm() {
  const router = useRouter();
  const [f, setF] = useState({ fullName: "", username: "", email: "", password: "" });
  const { busy, errors, formError, run } = useSubmit();
  const handle = f.username || "yourname";
  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        run(async () => {
          await api("/api/auth/register", { body: f });
          toast.success("Account created. Check your inbox to confirm your email.");
          router.replace("/dashboard?welcome=1");
          router.refresh();
        });
      }}
    >
      <FormError msg={formError} />
      <TextField label="Full name" autoComplete="name" value={f.fullName} onChange={(fullName) => setF({ ...f, fullName })} error={errors.fullName} required />
      <TextField
        label="Username"
        autoComplete="username"
        value={f.username}
        onChange={(v) => setF({ ...f, username: v.toLowerCase().replace(/[^a-z0-9-]/g, "") })}
        error={errors.username}
        hint={`Your portfolio will live at foliocraft.com/${handle}`}
        maxLength={30}
        required
      />
      <TextField label="Email" type="email" autoComplete="email" value={f.email} onChange={(email) => setF({ ...f, email })} error={errors.email} required />
      <PasswordField value={f.password} onChange={(password) => setF({ ...f, password })} error={errors.password} hint="At least 8 characters with a letter and a number" autoComplete="new-password" />
      <button className="btn-primary btn-lg w-full" disabled={busy}>
        {busy && <Loader2 className="animate-spin" size={18} />} Create account
      </button>
      <p className="text-center text-xs text-muted">Your portfolio stays private until you publish it.</p>
    </form>
  );
}

export function ForgotForm() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const { busy, errors, formError, run } = useSubmit();
  if (sent)
    return (
      <div className="surface flex gap-3 p-5">
        <MailCheck className="shrink-0 text-accent-ink" />
        <div className="text-sm">
          <p className="font-semibold">Check your inbox</p>
          <p className="mt-1 text-muted">If an account exists for {email}, a reset link is on its way. It works for one hour.</p>
        </div>
      </div>
    );
  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        run(async () => {
          await api("/api/auth/forgot", { body: { email } });
          setSent(true);
        });
      }}
    >
      <FormError msg={formError} />
      <TextField label="Email" type="email" autoComplete="email" value={email} onChange={setEmail} error={errors.email} required />
      <button className="btn-primary btn-lg w-full" disabled={busy}>
        {busy && <Loader2 className="animate-spin" size={18} />} Send reset link
      </button>
    </form>
  );
}

export function ResetForm({ token }: { token: string }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [done, setDone] = useState(false);
  const { busy, errors, formError, run } = useSubmit();
  if (done)
    return (
      <div className="surface flex gap-3 p-5">
        <CheckCircle2 className="shrink-0 text-success" />
        <div className="text-sm">
          <p className="font-semibold">Password updated</p>
          <p className="mt-1 text-muted">Taking you to your dashboard…</p>
        </div>
      </div>
    );
  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        run(async () => {
          await api("/api/auth/reset", { body: { token, password } });
          setDone(true);
          setTimeout(() => {
            router.replace("/dashboard");
            router.refresh();
          }, 900);
        });
      }}
    >
      <FormError msg={formError || errors.token || ""} />
      <PasswordField label="New password" value={password} onChange={setPassword} error={errors.password} hint="At least 8 characters with a letter and a number" autoComplete="new-password" />
      <button className="btn-primary btn-lg w-full" disabled={busy}>
        {busy && <Loader2 className="animate-spin" size={18} />} Save new password
      </button>
    </form>
  );
}
