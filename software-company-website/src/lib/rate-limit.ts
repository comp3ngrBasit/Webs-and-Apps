/**
 * Minimal sliding-window rate limiter (in-memory, per server instance).
 * Good enough for a contact form on a single instance; for multi-region
 * serverless deployments swap this for Upstash Redis / Vercel KV.
 */
const hits = new Map<string, number[]>();

export function rateLimit(key: string, limit = 5, windowMs = 10 * 60 * 1000) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= limit) {
    hits.set(key, recent);
    return { ok: false, retryAfter: Math.ceil((windowMs - (now - recent[0])) / 1000) };
  }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) hits.clear(); // memory guard
  return { ok: true, retryAfter: 0 };
}
