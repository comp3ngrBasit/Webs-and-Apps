import "server-only";
import nodemailer, { type Transporter } from "nodemailer";

const appName = "FolioCraft";
export const appUrl = () => (process.env.APP_URL ?? "http://localhost:3000").replace(/\/$/, "");

let transport: Transporter | null = null;
function getTransport() {
  if (!process.env.SMTP_HOST) return null;
  transport ??= nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT ?? 587),
    secure: process.env.SMTP_SECURE === "true",
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
  });
  return transport;
}

export const emailEnabled = () => Boolean(process.env.SMTP_HOST);

function layout(heading: string, body: string, cta: { label: string; url: string }) {
  return `<!doctype html><html><body style="margin:0;background:#0A0A0A;font-family:Helvetica,Arial,sans-serif;color:#fff">
  <table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:40px 16px">
  <table width="480" cellpadding="0" cellspacing="0" style="background:#141414;border:1px solid #303030;border-radius:12px">
  <tr><td style="padding:32px">
    <div style="font-weight:700;font-size:18px;margin-bottom:24px">Folio<span style="color:#FFD600">Craft</span></div>
    <h1 style="font-size:22px;margin:0 0 12px">${heading}</h1>
    <p style="color:#A3A3A3;line-height:1.6;margin:0 0 24px">${body}</p>
    <a href="${cta.url}" style="display:inline-block;background:#FFD600;color:#0A0A0A;padding:12px 20px;border-radius:8px;font-weight:700;text-decoration:none">${cta.label}</a>
    <p style="color:#6b6b6b;font-size:12px;margin:24px 0 0;word-break:break-all">Or paste this link into your browser: ${cta.url}</p>
  </td></tr></table></td></tr></table></body></html>`;
}

async function send(to: string, subject: string, html: string, text: string) {
  const t = getTransport();
  if (!t) {
    // Development fallback: no SMTP configured, so print the message to the server log.
    console.info(`\n[email] To: ${to}\n[email] Subject: ${subject}\n[email] ${text}\n`);
    return;
  }
  await t.sendMail({ from: process.env.EMAIL_FROM ?? `${appName} <no-reply@foliocraft.app>`, to, subject, html, text });
}

export async function sendVerificationEmail(to: string, token: string) {
  const url = `${appUrl()}/verify-email?token=${encodeURIComponent(token)}`;
  await send(
    to,
    "Confirm your FolioCraft email",
    layout("Confirm your email", "Confirm this address so recruiters can reach you and you can recover your account.", { label: "Confirm email", url }),
    `Confirm your email: ${url}`,
  );
}

export async function sendPasswordResetEmail(to: string, token: string) {
  const url = `${appUrl()}/reset-password?token=${encodeURIComponent(token)}`;
  await send(
    to,
    "Reset your FolioCraft password",
    layout("Reset your password", "This link works for one hour. If you didn't ask for a reset, you can ignore this email.", { label: "Choose a new password", url }),
    `Reset your password: ${url}`,
  );
}
