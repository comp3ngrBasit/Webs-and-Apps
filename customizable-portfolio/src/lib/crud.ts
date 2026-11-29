import "server-only";
import { and, asc, eq, inArray, max } from "drizzle-orm";
import type { PgColumn, PgTable } from "drizzle-orm/pg-core";
import type { ZodTypeAny } from "zod";
import { db } from "@/db";
import { json, notFound, parseBody, requireApiUser, route } from "./api";
import { reorderSchema } from "./validation";

type OwnedTable = PgTable & { id: PgColumn; userId: PgColumn; position: PgColumn };

/**
 * Builds owner-scoped REST handlers for a simple per-user collection.
 * Every query is filtered by the signed-in user's id, so one user can never read or
 * modify another user's rows even when guessing ids.
 */
/* eslint-disable @typescript-eslint/no-explicit-any */
export function ownedCollection(tableArg: PgTable, schema: ZodTypeAny, label: string) {
  const table = tableArg as any;
  const t = tableArg as unknown as OwnedTable;

  const list = route(async () => {
    const user = await requireApiUser();
    const rows = await db.select().from(table).where(eq(t.userId, user.id)).orderBy(asc(t.position));
    return json({ items: rows });
  });

  const create = route(async (req) => {
    const user = await requireApiUser();
    const data = (await parseBody(req, schema)) as Record<string, unknown>;
    const [{ value }] = (await db.select({ value: max(t.position) }).from(table).where(eq(t.userId, user.id))) as { value: number | null }[];
    const [row] = (await db
      .insert(table)
      .values({ ...data, userId: user.id, position: (value ?? -1) + 1 })
      .returning()) as unknown[];
    return json({ item: row }, 201);
  });

  const update = route<{ id: string }>(async (req, { params }) => {
    const user = await requireApiUser();
    const { id } = await params;
    const data = (await parseBody(req, schema)) as Record<string, unknown>;
    const [row] = (await db
      .update(table)
      .set(data)
      .where(and(eq(t.id, id), eq(t.userId, user.id)))
      .returning()) as unknown[];
    if (!row) throw notFound(label);
    return json({ item: row });
  });

  const remove = route<{ id: string }>(async (_req, { params }) => {
    const user = await requireApiUser();
    const { id } = await params;
    const rows = await db
      .delete(table)
      .where(and(eq(t.id, id), eq(t.userId, user.id)))
      .returning({ id: t.id });
    if (!rows.length) throw notFound(label);
    return json({ ok: true });
  });

  const reorder = route(async (req) => {
    const user = await requireApiUser();
    const { ids } = await parseBody(req, reorderSchema);
    await reorderOwned(table, user.id, ids);
    return json({ ok: true });
  });

  return { list, create, update, remove, reorder };
}

export async function reorderOwned(table: PgTable, userId: string, ids: string[]) {
  const t = table as unknown as OwnedTable;
  if (!ids.length) return;
  await db.transaction(async (tx) => {
    const owned = await tx
      .select({ id: t.id })
      .from(table)
      .where(and(eq(t.userId, userId), inArray(t.id, ids)));
    const ownedIds = new Set(owned.map((r) => r.id as string));
    let pos = 0;
    for (const id of ids) {
      if (!ownedIds.has(id)) continue;
      await tx.update(table).set({ position: pos++ } as never).where(and(eq(t.id, id), eq(t.userId, userId)));
    }
  });
}
