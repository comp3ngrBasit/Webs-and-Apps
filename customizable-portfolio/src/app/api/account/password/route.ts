import { and, eq, ne } from "drizzle-orm";
import { z } from "zod";
import { cookies } from "next/headers";
import { db } from "@/db";
import { sessions, users } from "@/db/schema";
import { HttpError, json, parseBody, requireApiUser, route } from "@/lib/api";
import { hashToken } from "@/lib/auth/crypto";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { SESSION_COOKIE } from "@/lib/auth/session";
import { password } from "@/lib/validation";

export const POST = route(async (req) => {
  const user = await requireApiUser();
  const data = await parseBody(req, z.object({ currentPassword: z.string().min(1, "Enter your current password"), newPassword: password }));
  const [row] = await db.select({ hash: users.passwordHash }).from(users).where(eq(users.id, user.id));
  if (!(await verifyPassword(data.currentPassword, row.hash)))
    throw new HttpError(403, "Current password is incorrect", { currentPassword: "Current password is incorrect" });
  await db.update(users).set({ passwordHash: await hashPassword(data.newPassword) }).where(eq(users.id, user.id));
  // Sign out other devices, keep this one.
  const token = (await cookies()).get(SESSION_COOKIE)?.value ?? "";
  await db.delete(sessions).where(and(eq(sessions.userId, user.id), ne(sessions.tokenHash, hashToken(token))));
  return json({ ok: true });
});
