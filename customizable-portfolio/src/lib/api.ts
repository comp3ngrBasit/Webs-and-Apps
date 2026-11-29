import "server-only";
import { NextResponse, type NextRequest } from "next/server";
import { ZodError, type ZodTypeAny, type z } from "zod";
import { getCurrentUser, type SessionUser } from "./auth/session";

export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
    public fieldErrors?: Record<string, string>,
  ) {
    super(message);
  }
}

export const json = (data: unknown, status = 200) => NextResponse.json(data, { status });

type Ctx<P> = { params: Promise<P> };
type Handler<P> = (req: NextRequest, ctx: Ctx<P>) => Promise<Response>;

/** Same-origin check for state-changing requests (defence in depth on top of SameSite cookies). */
function assertSameOrigin(req: NextRequest) {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return;
  const origin = req.headers.get("origin");
  if (!origin) return; // non-browser clients; the session cookie is still required
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  try {
    if (new URL(origin).host !== host) throw new HttpError(403, "Cross-site request blocked");
  } catch (e) {
    if (e instanceof HttpError) throw e;
    throw new HttpError(403, "Cross-site request blocked");
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type NextHandler = (req: NextRequest, ctx: { params: Promise<any> }) => Promise<Response>;

export function route<P = Record<string, string>>(handler: Handler<P>): NextHandler {
  return async (req, ctx) => {
    try {
      assertSameOrigin(req);
      return await handler(req, ctx);
    } catch (e) {
      if (e instanceof HttpError) return json({ error: e.message, fieldErrors: e.fieldErrors }, e.status);
      if (e instanceof ZodError) return json({ error: "Check the highlighted fields", fieldErrors: flatten(e) }, 422);
      console.error(`[api] ${req.method} ${req.nextUrl.pathname}`, e);
      return json({ error: "Something went wrong on our side. Try again in a moment." }, 500);
    }
  };
}

export async function requireApiUser(): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) throw new HttpError(401, "Sign in to continue");
  return user;
}

function flatten(e: ZodError) {
  const out: Record<string, string> = {};
  for (const issue of e.issues) {
    const key = issue.path.join(".") || "_";
    out[key] ??= issue.message;
  }
  return out;
}

export async function parseBody<S extends ZodTypeAny>(req: NextRequest, schema: S): Promise<z.output<S>> {
  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    throw new HttpError(400, "Request body must be JSON");
  }
  const res = schema.safeParse(raw);
  if (!res.success) throw new HttpError(422, "Check the highlighted fields", flatten(res.error));
  return res.data;
}

export const notFound = (what = "Item") => new HttpError(404, `${what} not found`);
