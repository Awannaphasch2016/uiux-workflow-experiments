import type { AuditEntity, AuditEntry, Ctx, DB, DateStr } from './types';
import { assertCan } from './permissions';

export interface AuditFilter {
  from?: DateStr;
  to?: DateStr;
  userId?: string;
  entity?: AuditEntity;
  action?: string;
  /** 0-based page; 50 per page */
  page?: number;
}
/** Audit log (COM-04, Admin only, P18): filterable by date range, user, entity and action; newest first, 50 per page. Read-only. */
export function listAudit(db: DB, ctx: Ctx, f: AuditFilter = {}): { items: AuditEntry[]; total: number; page: number; pageSize: number } {
  assertCan(db, ctx, 'P18');
  const all = db.audit
    .filter((e) => (!f.from || e.date >= f.from) && (!f.to || e.date <= f.to))
    .filter((e) => !f.userId || e.userId === f.userId)
    .filter((e) => !f.entity || e.entity === f.entity)
    .filter((e) => !f.action || e.action === f.action)
    .sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : 0));
  // entries appended later with the same timestamp should come first
  const idx = new Map(db.audit.map((e, i) => [e.id, i] as const));
  all.sort((a, b) => (a.at === b.at ? (idx.get(b.id) as number) - (idx.get(a.id) as number) : 0));
  const page = f.page ?? 0;
  return { items: all.slice(page * 50, page * 50 + 50), total: all.length, page, pageSize: 50 };
}
