import type {
  AuditEntity, AuditEntry, Ctx, DB, Group, Lot, Order, Product, User, Warehouse,
} from './types';
import { WAREHOUSE_NAME } from './types';
import { bangkokDate, nowIso, nowMs, today as todayOf } from './dates';
import { newId } from './hash';
import { assertRecordAccess } from './permissions';
import { notFound } from './errors';

export { nowIso, nowMs, todayOf };

let depth = 0;
/**
 * Makes an action atomic: runs it on a deep clone of the DB and only commits (copies the clone back
 * into `db`) when it did not throw. Nested calls run directly on the outer clone.
 * Every exported mutating action is wrapped with this.
 */
export function mutating<A extends unknown[], R>(
  fn: (db: DB, ...args: A) => R,
): (db: DB, ...args: A) => R {
  return (db: DB, ...args: A): R => {
    if (depth > 0) return fn(db, ...args);
    const draft = structuredClone(db);
    depth++;
    try {
      const result = fn(draft, ...args);
      Object.assign(db, draft);
      return result;
    } finally {
      depth--;
    }
  };
}

export type Actor = Ctx | 'system' | 'customer link';

export function nextSeq(db: DB): number {
  db.seq += 1;
  return db.seq;
}

/** Next document number part for a counter key, e.g. ("SO:BS:2569", 6) → "000001". */
export function nextNumber(db: DB, key: string, digits: number): string {
  const n = (db.counters[key] ?? 0) + 1;
  db.counters[key] = n;
  return String(n).padStart(digits, '0');
}

function flatten(obj: Record<string, unknown>, prefix = '', out: Record<string, unknown> = {}): Record<string, unknown> {
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) flatten(v as Record<string, unknown>, key, out);
    else out[key] = v;
  }
  return out;
}

/** Keeps only the fields that differ (nested plain objects are flattened as "a.b"). */
export function diffFields(
  before: Record<string, unknown> | null,
  after: Record<string, unknown> | null,
): { before: Record<string, unknown> | null; after: Record<string, unknown> | null } {
  if (!before || !after) {
    return { before: before ? flatten(before) : null, after: after ? flatten(after) : null };
  }
  const b = flatten(before);
  const a = flatten(after);
  const ob: Record<string, unknown> = {};
  const oa: Record<string, unknown> = {};
  for (const k of new Set([...Object.keys(b), ...Object.keys(a)])) {
    if (JSON.stringify(b[k]) !== JSON.stringify(a[k])) {
      if (k in b) ob[k] = b[k];
      if (k in a) oa[k] = a[k];
    }
  }
  return { before: ob, after: oa };
}

/** Appends an audit entry (COM-04). */
export function audit(
  db: DB,
  actor: Actor,
  entity: AuditEntity,
  entityId: string,
  action: string,
  before: Record<string, unknown> | null,
  after: Record<string, unknown> | null,
  warehouse: Warehouse | null = null,
): AuditEntry {
  const at = nowIso(db);
  const d = diffFields(before, after);
  const entry: AuditEntry = {
    id: newId(),
    at,
    date: bangkokDate(at),
    userId: typeof actor === 'string' ? null : actor.user.id,
    userName: typeof actor === 'string' ? actor : (db.users.find((u) => u.id === actor.user.id)?.displayName ?? actor.user.displayName),
    entity,
    entityId,
    action,
    before: d.before,
    after: d.after,
    warehouse,
  };
  db.audit.push(entry);
  return entry;
}

// ---------- finders ----------
export const userById = (db: DB, id: string | null | undefined): User | undefined =>
  id ? db.users.find((u) => u.id === id) : undefined;
export const userName = (db: DB, id: string | null | undefined): string =>
  userById(db, id)?.displayName ?? (id ? '—' : '');
export const productById = (db: DB, id: string): Product | undefined => db.products.find((p) => p.id === id);
export const lotById = (db: DB, id: string): Lot | undefined => db.lots.find((l) => l.id === id);
export const groupById = (db: DB, id: string | null): Group | undefined =>
  id ? db.groups.find((g) => g.id === id) : undefined;
export const orderById = (db: DB, id: string): Order | undefined => db.orders.find((o) => o.id === id);
export const unitOf = (db: DB, name: string): { name: string; decimals: boolean } | undefined =>
  db.settings.units.find((u) => u.name === name);
export const whName = (w: Warehouse): string => WAREHOUSE_NAME[w];

/** Record lookup with warehouse scoping: missing or outside the user's warehouses → NOT_FOUND. */
export function scoped<T extends { warehouse: Warehouse }>(user: User, rec: T | undefined): T {
  if (!rec) throw notFound();
  assertRecordAccess(user, rec.warehouse);
  return rec;
}

export const trim = (s: unknown): string => (typeof s === 'string' ? s.trim() : '');

/** Builds a Ctx from the DB (fresh user object). Throws NOT_FOUND-ish errors via callers. */
export function makeCtx(db: DB, userId: string, warehouse: Warehouse): Ctx {
  const user = db.users.find((u) => u.id === userId);
  if (!user) throw notFound();
  return { user, warehouse };
}
