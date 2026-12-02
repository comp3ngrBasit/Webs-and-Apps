import { connect, type DB } from "./connect";
import * as schema from "./schema";

const g = globalThis as unknown as { fcConn?: ReturnType<typeof connect> };

/**
 * The connection opens on first use, not at import time. This matters for the embedded
 * PGlite database: `next build` imports server modules in several worker processes at once,
 * and opening the same database folder from all of them fails (notably on Windows).
 */
function conn() {
  g.fcConn ??= connect();
  return g.fcConn;
}

export const db: DB = new Proxy({} as DB, {
  get(_target, prop) {
    const real = conn().db as unknown as Record<string | symbol, unknown>;
    const value = real[prop];
    return typeof value === "function" ? (value as (...a: unknown[]) => unknown).bind(real) : value;
  },
});

export { schema };
