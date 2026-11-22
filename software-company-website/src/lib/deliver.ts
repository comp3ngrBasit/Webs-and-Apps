import "server-only";
import type { ContactInput } from "./validation";

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Send a notification email through Resend's REST API. */
async function sendEmail(data: ContactInput) {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  if (!key || !to) return false;
  const from = process.env.CONTACT_FROM_EMAIL ?? "Website <onboarding@resend.dev>";

  const rows: [string, string | undefined][] = [
    ["Name", data.name],
    ["Email", data.email],
    ["Company", data.company || "—"],
    ["Project type", data.projectType],
    ["Budget", data.budget || "—"],
  ];
  const html = `
    <h2 style="font-family:sans-serif">New project inquiry</h2>
    <table style="font-family:sans-serif;font-size:14px;border-collapse:collapse">
      ${rows.map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#666">${k}</td><td>${esc(v ?? "")}</td></tr>`).join("")}
    </table>
    <p style="font-family:sans-serif;font-size:14px;white-space:pre-wrap;margin-top:16px">${esc(data.message)}</p>`;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from,
      to: [to],
      reply_to: data.email,
      subject: `New inquiry: ${data.projectType} — ${data.name}`,
      html,
    }),
  });
  if (!res.ok) throw new Error(`Resend error ${res.status}: ${await res.text()}`);
  return true;
}

/** Store the inquiry in Supabase via its REST API (see supabase/schema.sql). */
async function storeInquiry(data: ContactInput, userAgent: string | null) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return false;
  const res = await fetch(`${url.replace(/\/$/, "")}/rest/v1/inquiries`, {
    method: "POST",
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      Prefer: "return=minimal",
    },
    body: JSON.stringify({
      name: data.name,
      email: data.email,
      company: data.company || null,
      project_type: data.projectType,
      budget: data.budget || null,
      message: data.message,
      user_agent: userAgent?.slice(0, 300) ?? null,
    }),
  });
  if (!res.ok) throw new Error(`Supabase error ${res.status}: ${await res.text()}`);
  return true;
}

export type DeliveryResult = { delivered: boolean; channels: string[] };

export async function deliverInquiry(data: ContactInput, userAgent: string | null): Promise<DeliveryResult> {
  const results = await Promise.allSettled([sendEmail(data), storeInquiry(data, userAgent)]);
  const channels: string[] = [];
  results.forEach((r, i) => {
    if (r.status === "fulfilled" && r.value) channels.push(i === 0 ? "email" : "database");
    if (r.status === "rejected") console.error("[contact] delivery failed:", r.reason);
  });

  if (channels.length === 0) {
    const configured = Boolean(process.env.RESEND_API_KEY || process.env.SUPABASE_URL);
    if (!configured && process.env.NODE_ENV !== "production") {
      // Local development without providers: log instead of failing.
      console.info("[contact] (dev) inquiry received:", { ...data, message: data.message.slice(0, 200) });
      return { delivered: true, channels: ["console"] };
    }
    return { delivered: false, channels };
  }
  return { delivered: true, channels };
}
