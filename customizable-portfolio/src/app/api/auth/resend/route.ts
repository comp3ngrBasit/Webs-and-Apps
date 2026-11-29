import { HttpError, json, requireApiUser, route } from "@/lib/api";
import { issueToken } from "@/lib/auth/tokens";
import { sendVerificationEmail } from "@/lib/email";
import { rateLimit } from "@/lib/rate-limit";

export const POST = route(async () => {
  const user = await requireApiUser();
  if (user.emailVerified) return json({ ok: true, alreadyVerified: true });
  if (!rateLimit(`resend:${user.id}`, 3, 15 * 60e3).ok) throw new HttpError(429, "We just sent one. Check your inbox or try again in a few minutes.");
  const token = await issueToken(user.id, "EMAIL_VERIFICATION");
  await sendVerificationEmail(user.email, token);
  return json({ ok: true });
});
