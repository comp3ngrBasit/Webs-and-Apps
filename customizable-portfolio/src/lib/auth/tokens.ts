import "server-only";
import { and, eq, gt, isNull } from "drizzle-orm";
import { db } from "@/db";
import { authTokens } from "@/db/schema";
import { hashToken, newToken } from "./crypto";

type Kind = "EMAIL_VERIFICATION" | "PASSWORD_RESET";
const TTL: Record<Kind, number> = { EMAIL_VERIFICATION: 48 * 36e5, PASSWORD_RESET: 36e5 };

export async function issueToken(userId: string, type: Kind) {
  // Invalidate previous unused tokens of the same type.
  await db.delete(authTokens).where(and(eq(authTokens.userId, userId), eq(authTokens.type, type)));
  const token = newToken();
  await db.insert(authTokens).values({
    tokenHash: hashToken(token),
    userId,
    type,
    expiresAt: new Date(Date.now() + TTL[type]),
  });
  return token;
}

/** Marks a token used and returns its user id, or null if invalid/expired/used. */
export async function consumeToken(token: string, type: Kind): Promise<string | null> {
  const [row] = await db
    .update(authTokens)
    .set({ usedAt: new Date() })
    .where(
      and(
        eq(authTokens.tokenHash, hashToken(token)),
        eq(authTokens.type, type),
        isNull(authTokens.usedAt),
        gt(authTokens.expiresAt, new Date()),
      ),
    )
    .returning({ userId: authTokens.userId });
  return row?.userId ?? null;
}
