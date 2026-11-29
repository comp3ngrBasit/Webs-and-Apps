import { mkdirSync } from "fs";
import path from "path";
import { PGlite } from "@electric-sql/pglite";
import { drizzle as drizzlePg, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { drizzle as drizzleLite } from "drizzle-orm/pglite";
import { migrate as migratePg } from "drizzle-orm/node-postgres/migrator";
import { migrate as migrateLite } from "drizzle-orm/pglite/migrator";
import { Pool } from "pg";
import * as schema from "./schema";

export type DB = NodePgDatabase<typeof schema>;

/**
 * DATABASE_URL="postgresql://…"     → a real PostgreSQL server (production).
 * DATABASE_URL="pglite:./.data/db"  → embedded PostgreSQL (PGlite) stored in a local folder,
 *                                      so the app runs on a laptop with nothing else installed.
 */
export function isEmbedded(url = process.env.DATABASE_URL) {
  return !url || url.startsWith("pglite:");
}

export function connect() {
  const url = process.env.DATABASE_URL;
  const migrationsFolder = path.resolve(process.cwd(), "drizzle");
  if (isEmbedded(url)) {
    const dir = path.resolve(process.cwd(), (url ?? "").slice("pglite:".length) || "./.data/db");
    mkdirSync(dir, { recursive: true });
    const client = new PGlite(dir);
    const db = drizzleLite(client, { schema });
    return {
      db: db as unknown as DB,
      kind: "pglite" as const,
      migrate: () => migrateLite(db, { migrationsFolder }),
      close: () => client.close(),
    };
  }
  const pool = new Pool({
    connectionString: url,
    max: Number(process.env.DATABASE_POOL_SIZE ?? 10),
    ssl: process.env.DATABASE_SSL === "true" ? { rejectUnauthorized: false } : undefined,
  });
  const db = drizzlePg(pool, { schema });
  return { db, kind: "pg" as const, migrate: () => migratePg(db, { migrationsFolder }), close: () => pool.end() };
}
