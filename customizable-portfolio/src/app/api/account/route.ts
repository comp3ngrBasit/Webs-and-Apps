import { and, eq, ne, or } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { users } from "@/db/schema";
import { HttpError, json, parseBody, requireApiUser, route } from "@/lib/api";
import { verifyPassword } from "@/lib/auth/password";
import { destroySession } from "@/lib/auth/session";
import { issueToken } from "@/lib/auth/tokens";
import { sendVerificationEmail } from "@/lib/email";
import { email, username } from "@/lib/validation";

export const PATCH = route(async (req) => {
  const user = await requireApiUser();
  const data = await parseBody(req, z.object({ username, email }));
  const clash = await db
    .select({ username: users.username, email: users.email })
    .from(users)
    .where(and(ne(users.id, user.id), or(eq(users.username, data.username), eq(users.email, data.email))));
  const fieldErrors: Record<string, string> = {};
  if (clash.some((u) => u.username === data.username)) fieldErrors.username = "That username is taken";
  if (clash.some((u) => u.email === data.email)) fieldErrors.email = "Another account uses this email";
  if (Object.keys(fieldErrors).length) throw new HttpError(409, "Check the highlighted fields", fieldErrors);
  const emailChanged = data.email !== user.email;
  await db
    .update(users)
    .set({ username: data.username, email: data.email, ...(emailChanged ? { emailVerified: null } : {}) })
    .where(eq(users.id, user.id));
  if (emailChanged) await sendVerificationEmail(data.email, await issueToken(user.id, "EMAIL_VERIFICATION"));
  return json({ ok: true, emailChanged });
});

export const DELETE = route(async (req) => {
  const user = await requireApiUser();
  const { password } = await parseBody(req, z.object({ password: z.string().min(1, "Enter your password") }));
  const [row] = await db.select({ hash: users.passwordHash }).from(users).where(eq(users.id, user.id));
  if (!row || !(await verifyPassword(password, row.hash))) throw new HttpError(403, "Password is incorrect", { password: "Password is incorrect" });
  await destroySession();
  await db.delete(users).where(eq(users.id, user.id)); // cascades to all content
  return json({ ok: true });
});
