"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { TextField } from "@/components/ui/fields";
import { Modal } from "@/components/ui/modal";
import { useTheme } from "@/components/ui/theme";
import { api, ApiError } from "@/lib/client";
import { cx } from "@/lib/format";
import { PageHeader } from "./shell";

function Panel({ title, description, children, danger }: { title: string; description: string; children: React.ReactNode; danger?: boolean }) {
  return (
    <section className={cx("surface grid gap-6 p-6 md:grid-cols-[240px_1fr]", danger && "!border-danger/40 border")}>
      <div>
        <h2 className={cx("text-lg", danger && "text-danger")}>{title}</h2>
        <p className="mt-1 text-sm text-muted">{description}</p>
      </div>
      <div>{children}</div>
    </section>
  );
}

export function SettingsForms({ username, email, verified, appUrl }: { username: string; email: string; verified: boolean; appUrl: string }) {
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const [acct, setAcct] = useState({ username, email });
  const [acctErr, setAcctErr] = useState<Record<string, string>>({});
  const [acctBusy, setAcctBusy] = useState(false);
  const [pw, setPw] = useState({ currentPassword: "", newPassword: "" });
  const [pwErr, setPwErr] = useState<Record<string, string>>({});
  const [pwBusy, setPwBusy] = useState(false);
  const [del, setDel] = useState({ open: false, password: "", error: "", busy: false });

  const saveAccount = async () => {
    setAcctBusy(true);
    setAcctErr({});
    try {
      const r = await api<{ emailChanged: boolean }>("/api/account", { method: "PATCH", body: acct });
      toast.success(r.emailChanged ? "Saved. Confirm your new email from your inbox." : "Account updated");
      router.refresh();
    } catch (e) {
      if (e instanceof ApiError) { setAcctErr(e.fieldErrors); if (!Object.keys(e.fieldErrors).length) toast.error(e.message); }
    } finally {
      setAcctBusy(false);
    }
  };

  const changePassword = async () => {
    setPwBusy(true);
    setPwErr({});
    try {
      await api("/api/account/password", { body: pw });
      setPw({ currentPassword: "", newPassword: "" });
      toast.success("Password changed. Other devices were signed out.");
    } catch (e) {
      if (e instanceof ApiError) { setPwErr(e.fieldErrors); if (!Object.keys(e.fieldErrors).length) toast.error(e.message); }
    } finally {
      setPwBusy(false);
    }
  };

  const deleteAccount = async () => {
    setDel((d) => ({ ...d, busy: true, error: "" }));
    try {
      await api("/api/account", { method: "DELETE", body: { password: del.password } });
      toast.success("Your account was deleted");
      router.replace("/");
      router.refresh();
    } catch (e) {
      setDel((d) => ({ ...d, busy: false, error: (e as ApiError).fieldErrors?.password ?? (e as Error).message }));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Settings" description="Your account, sign-in and preferences." />

      <Panel title="Account" description="Changing your username changes your portfolio link. Old links stop working.">
        <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); saveAccount(); }}>
          <TextField label="Username" value={acct.username} onChange={(v) => setAcct({ ...acct, username: v.toLowerCase().replace(/[^a-z0-9-]/g, "") })} error={acctErr.username} hint={`${appUrl.replace(/^https?:\/\//, "")}/${acct.username || "username"}`} maxLength={30} />
          <TextField label="Email" type="email" value={acct.email} onChange={(v) => setAcct({ ...acct, email: v })} error={acctErr.email} hint={verified ? "Confirmed" : "Not confirmed yet"} />
          <button className="btn-primary" disabled={acctBusy || (acct.username === username && acct.email === email)}>{acctBusy && <Loader2 size={16} className="animate-spin" />} Save account</button>
        </form>
      </Panel>

      <Panel title="Password" description="Use at least 8 characters with a letter and a number.">
        <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); changePassword(); }}>
          <TextField label="Current password" type="password" autoComplete="current-password" value={pw.currentPassword} onChange={(v) => setPw({ ...pw, currentPassword: v })} error={pwErr.currentPassword} />
          <TextField label="New password" type="password" autoComplete="new-password" value={pw.newPassword} onChange={(v) => setPw({ ...pw, newPassword: v })} error={pwErr.newPassword} />
          <button className="btn-primary" disabled={pwBusy || !pw.currentPassword || !pw.newPassword}>{pwBusy && <Loader2 size={16} className="animate-spin" />} Change password</button>
        </form>
      </Panel>

      <Panel title="Dashboard theme" description="How FolioCraft looks to you. Your public portfolio's theme is set in Appearance.">
        <div className="grid max-w-md grid-cols-2 gap-3">
          {(["dark", "light"] as const).map((t) => (
            <button key={t} onClick={() => setTheme(t)} aria-pressed={theme === t} className={cx("overflow-hidden rounded-md border text-left", theme === t ? "border-accent shadow-glow" : "border-line hover:border-fg/30")}>
              <div data-theme={t} className="flex h-16 gap-2 bg-bg p-2.5">
                <div className="w-6 rounded-[3px] bg-bg-2" />
                <div className="flex-1 space-y-1.5"><div className="h-2 w-12 rounded-full bg-fg/80" /><div className="h-4 w-10 rounded-[3px] bg-accent" /></div>
              </div>
              <div className="border-t border-line px-3 py-2 text-xs font-semibold">{t === "dark" ? "Black & Yellow" : "White & Wood"}</div>
            </button>
          ))}
        </div>
      </Panel>

      <Panel title="Your data" description="Download everything you've added to FolioCraft as a JSON file.">
        <a href="/api/account/export" className="btn-secondary" download>Download my data</a>
      </Panel>

      <Panel title="Delete account" description="Permanently removes your account, portfolio, projects and uploads." danger>
        <button className="btn-danger" onClick={() => setDel({ open: true, password: "", error: "", busy: false })}>Delete my account</button>
      </Panel>

      <Modal
        open={del.open}
        onClose={() => !del.busy && setDel({ ...del, open: false })}
        title="Delete your account?"
        description="This can't be undone. Your portfolio link will stop working immediately."
        size="sm"
        footer={
          <>
            <button className="btn-ghost" onClick={() => setDel({ ...del, open: false })} disabled={del.busy}>Cancel</button>
            <button className="btn-danger" onClick={deleteAccount} disabled={del.busy || !del.password}>{del.busy && <Loader2 size={16} className="animate-spin" />} Delete account</button>
          </>
        }
      >
        <form onSubmit={(e) => { e.preventDefault(); deleteAccount(); }}>
          <TextField label="Enter your password to confirm" type="password" autoComplete="current-password" value={del.password} onChange={(password) => setDel({ ...del, password })} error={del.error} />
        </form>
      </Modal>
    </div>
  );
}
