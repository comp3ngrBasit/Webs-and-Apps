import { connect } from "./connect";
import * as schema from "./schema";

const g = globalThis as unknown as { fcConn?: ReturnType<typeof connect> };
// Reuse one connection across hot reloads in development.
const conn = g.fcConn ?? connect();
if (process.env.NODE_ENV !== "production") g.fcConn = conn;

export const db = conn.db;
export { schema };
