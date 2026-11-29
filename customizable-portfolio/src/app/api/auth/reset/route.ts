import { eq } from "drizzle-orm";
import { db } from "@/db";
import { sessions, users } from "@/db/schema";
import { HttpError, json, parseBody, route } from "@/lib/api";
import { hashPassword } from "@/lib/auth/password";
import { createSession } from "@/lib/auth/session";
import { consumeToken } from "@/lib/auth/tokens";
import { resetSchema } from "@/lib/validation";

export const POST = route(async (req) => {
  const { token, password } = await parseBody(req, resetSchema);
  const userId = await consumeToken(token, "PASSWORD_RESET");
  if (!userId) throw new HttpError(400, "This reset link has expired or was already used. Request a new one.");
  await db.update(users).set({ passwordHash: await hashPassword(password), emailVerified: new Date() }).where(eq(users.id, userId));
  await db.delete(sessions).where(eq(sessions.userId, userId)); // sign out everywhere else
  await createSession(userId);
  return json({ ok: true });
});
