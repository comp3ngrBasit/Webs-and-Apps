import "server-only";
import { headers } from "next/headers";
import { after } from "next/server";
import { recordView } from "./portfolio";

const BOT = /bot|crawler|spider|crawling|preview|facebookexternalhit|slurp|bingpreview|headless|curl|wget|python-requests|httpie/i;

/** Schedules a view to be recorded after the response is sent. Skips bots and the owner. */
export async function trackView(userId: string, path: string, isOwner: boolean, projectId?: string) {
  if (isOwner) return;
  const h = await headers();
  const ua = h.get("user-agent") ?? "";
  if (!ua || BOT.test(ua)) return;
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
  const ref = h.get("referer");
  after(() => recordView(userId, path, ip, ua, ref, projectId).catch((e) => console.error("[views]", e)));
}
