import { eq, or } from "drizzle-orm";
import { db } from "@/db";
import { portfolioSettings, profiles, users } from "@/db/schema";
import { HttpError, json, parseBody, route } from "@/lib/api";
import { DEFAULT_APPEARANCE } from "@/lib/appearance";
import { hashPassword } from "@/lib/auth/password";
import { createSession } from "@/lib/auth/session";
import { issueToken } from "@/lib/auth/tokens";
import { sendVerificationEmail } from "@/lib/email";
import { rateLimit } from "@/lib/rate-limit";
import { registerSchema } from "@/lib/validation";
import { clientIp } from "@/lib/request";

export const POST = route(async (req) => {
  const rl = rateLimit(`register:${await clientIp()}`, 10, 60 * 60e3);
  if (!rl.ok) throw new HttpError(429, "Too many sign-up attempts. Try again later.");
  const data = await parseBody(req, registerSchema);

  const existing = await db
    .select({ email: users.email, username: users.username })
    .from(users)
    .where(or(eq(users.email, data.email), eq(users.username, data.username)));
  const fieldErrors: Record<string, string> = {};
  if (existing.some((u) => u.email === data.email)) fieldErrors.email = "An account with this email already exists";
  if (existing.some((u) => u.username === data.username)) fieldErrors.username = "That username is taken";
  if (Object.keys(fieldErrors).length) throw new HttpError(409, "Check the highlighted fields", fieldErrors);

  const passwordHash = await hashPassword(data.password);
  const user = await db.transaction(async (tx) => {
    const [u] = await tx.insert(users).values({ email: data.email, username: data.username, passwordHash }).returning();
    await tx.insert(profiles).values({ userId: u.id, fullName: data.fullName, email: data.email });
    await tx.insert(portfolioSettings).values({ userId: u.id, draft: DEFAULT_APPEARANCE });
    return u;
  });

  const token = await issueToken(user.id, "EMAIL_VERIFICATION");
  await sendVerificationEmail(user.email, token).catch((e) => console.error("[email]", e));
  await createSession(user.id);
  return json({ ok: true, username: user.username }, 201);
});
