import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { HttpError, json, parseBody, route } from "@/lib/api";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { createSession } from "@/lib/auth/session";
import { rateLimit } from "@/lib/rate-limit";
import { clientIp } from "@/lib/request";
import { loginSchema } from "@/lib/validation";

// Constant-time-ish failure path: compare against a dummy hash when the user doesn't exist.
let dummyHash: Promise<string> | null = null;
const getDummyHash = () => (dummyHash ??= hashPassword("not-a-real-password-1"));

export const POST = route(async (req) => {
  const data = await parseBody(req, loginSchema);
  const ip = await clientIp();
  const rl = rateLimit(`login:${ip}:${data.email}`, 8, 15 * 60e3);
  if (!rl.ok) throw new HttpError(429, `Too many attempts. Try again in ${Math.ceil(rl.retryAfter / 60)} minutes.`);

  const [user] = await db.select().from(users).where(eq(users.email, data.email)).limit(1);
  const valid = await verifyPassword(data.password, user?.passwordHash ?? (await getDummyHash()));
  if (!user || !valid) throw new HttpError(401, "That email and password don't match an account");

  await createSession(user.id);
  return json({ ok: true });
});
