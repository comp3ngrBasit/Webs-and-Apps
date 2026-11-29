import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { HttpError, json, parseBody, route } from "@/lib/api";
import { issueToken } from "@/lib/auth/tokens";
import { sendPasswordResetEmail } from "@/lib/email";
import { rateLimit } from "@/lib/rate-limit";
import { clientIp } from "@/lib/request";
import { forgotSchema } from "@/lib/validation";

export const POST = route(async (req) => {
  const { email } = await parseBody(req, forgotSchema);
  if (!rateLimit(`forgot:${await clientIp()}`, 5, 15 * 60e3).ok)
    throw new HttpError(429, "Too many requests. Try again in a few minutes.");
  const [user] = await db.select({ id: users.id, email: users.email }).from(users).where(eq(users.email, email)).limit(1);
  if (user) {
    const token = await issueToken(user.id, "PASSWORD_RESET");
    await sendPasswordResetEmail(user.email, token).catch((e) => console.error("[email]", e));
  }
  // Same response whether or not the account exists, so emails can't be enumerated.
  return json({ ok: true });
});
