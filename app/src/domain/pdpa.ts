import type { Ctx, DB, Quotation, Survey, User, WorkOrder } from './types';
import { DomainError, MSG } from './errors';
import { assertCan } from './permissions';
import { audit, mutating, scoped, todayOf, trim } from './core';
import { addYears, bangkokDate } from './dates';
import { normalizePhone } from './validation';
import { latestIssued } from './quotationCalc';

export type ErasableKind = 'quotation' | 'survey' | 'workOrder';
const ERASED = MSG.erased;
const PERSONAL_KEY = /(^|\.)(customer|customerName|name|phone|address|mapLink|email|taxId)$/;

function fiveYearsAgo(db: DB): string {
  return addYears(todayOf(db), -5);
}
function quotationBlock(db: DB, q: Quotation): string | null {
  const cut = fiveYearsAgo(db);
  const paid = db.payments.some((p) => p.quotationId === q.id && p.status === 'CONFIRMED' && bangkokDate(p.decidedAt ?? p.submittedAt) > cut);
  if (paid) return 'มีการชำระเงินที่ยืนยันแล้วภายใน 5 ปี';
  if (db.workOrders.some((w) => w.quotationId === q.id && w.completionDate && w.completionDate > cut)) return 'ใบงานปิดแล้วภายใน 5 ปี';
  return null;
}
function woBlock(db: DB, w: WorkOrder): string | null {
  if (w.completionDate && w.completionDate > fiveYearsAgo(db)) return 'ใบงานปิดแล้วภายใน 5 ปี';
  const q = w.quotationId ? db.quotations.find((x) => x.id === w.quotationId) : undefined;
  if (q && quotationBlock(db, q)) return 'เชื่อมกับใบเสนอราคาที่ต้องเก็บไว้';
  return null;
}
function surveyBlock(db: DB, s: Survey): string | null {
  for (const qid of s.quotationIds) {
    const q = db.quotations.find((x) => x.id === qid);
    if (q && quotationBlock(db, q)) return 'เชื่อมกับใบเสนอราคาที่ต้องเก็บไว้';
  }
  const w = s.workOrderId ? db.workOrders.find((x) => x.id === s.workOrderId) : undefined;
  if (w && woBlock(db, w)) return 'เชื่อมกับใบงานที่ต้องเก็บไว้';
  return null;
}
/** Retention block reason (COM-07.2, accounting records 5 years) or null when the record may be erased. */
export function retentionBlock(db: DB, kind: ErasableKind, id: string): string | null {
  if (kind === 'quotation') {
    const q = db.quotations.find((x) => x.id === id);
    return q ? quotationBlock(db, q) : null;
  }
  if (kind === 'workOrder') {
    const w = db.workOrders.find((x) => x.id === id);
    return w ? woBlock(db, w) : null;
  }
  const s = db.surveys.find((x) => x.id === id);
  return s ? surveyBlock(db, s) : null;
}

function redactAudit(db: DB, ids: Set<string>): void {
  for (const e of db.audit) {
    if (!ids.has(e.entityId)) continue;
    for (const side of [e.before, e.after]) {
      if (!side) continue;
      for (const k of Object.keys(side)) {
        if (PERSONAL_KEY.test(k) && side[k] !== null && side[k] !== undefined && side[k] !== '') side[k] = ERASED;
      }
    }
  }
}

function doErase(db: DB, ctx: Ctx, kind: ErasableKind, id: string): { number: string; fields: string[] } {
  const ids = new Set<string>([id]);
  let number = '';
  let fields: string[] = [];
  let warehouse: 'BS' | 'LM' = ctx.warehouse;
  if (kind === 'quotation') {
    const q = db.quotations.find((x) => x.id === id) as Quotation;
    number = q.number ?? '(ร่าง)';
    warehouse = q.warehouse;
    for (const rev of [...q.issued, ...(q.draft ? [q.draft] : [])]) {
      rev.customer.name = ERASED;
      rev.customer.phone = ERASED;
      rev.customer.address = ERASED;
      rev.customer.email = ERASED;
      rev.customer.taxId = ERASED;
    }
    if (q.token) q.revokedTokens.push(q.token);
    q.token = null;
    for (const p of db.payments.filter((x) => x.quotationId === q.id)) {
      ids.add(p.id);
      p.file = null;
      p.fileHash = null;
    }
    q.erased = true;
    fields = ['customer.name', 'customer.phone', 'customer.address', 'customer.email', 'customer.taxId', 'slips', 'customerLink'];
  } else if (kind === 'survey') {
    const s = db.surveys.find((x) => x.id === id) as Survey;
    number = s.number;
    warehouse = s.warehouse;
    s.customerName = ERASED;
    s.phone = ERASED;
    s.address = ERASED;
    s.mapLink = ERASED;
    s.photos = [];
    s.tags = [];
    s.erased = true;
    fields = ['customerName', 'phone', 'address', 'mapLink', 'photos'];
  } else {
    const w = db.workOrders.find((x) => x.id === id) as WorkOrder;
    number = w.number;
    warehouse = w.warehouse;
    w.customerName = ERASED;
    w.phone = ERASED;
    w.address = ERASED;
    w.mapLink = ERASED;
    w.photos = [];
    if (w.token) w.revokedTokens.push(w.token);
    w.token = null;
    w.erased = true;
    fields = ['customerName', 'phone', 'address', 'mapLink', 'photos', 'technicianLink'];
  }
  redactAudit(db, ids);
  // the erasure entry lists the field names only, never the values
  audit(db, ctx, 'erasure', id, 'erase', null, { kind, record: number, erasedFields: fields }, warehouse);
  return { number, fields };
}

/** Erase personal data of one quotation, survey or WO (Admin, P18). Blocked → "ต้องเก็บไว้ตามระยะเวลาทางบัญชี". */
export const eraseRecord = mutating((db: DB, ctx: Ctx, input: { kind: ErasableKind; id: string }): { erasedFields: string[] } => {
  const user: User = assertCan(db, ctx, 'P18');
  const rec = input.kind === 'quotation' ? db.quotations.find((x) => x.id === input.id)
    : input.kind === 'survey' ? db.surveys.find((x) => x.id === input.id)
    : db.workOrders.find((x) => x.id === input.id);
  scoped(user, rec);
  if (retentionBlock(db, input.kind, input.id)) throw new DomainError(MSG.retention, { code: 'BLOCKED' });
  return { erasedFields: doErase(db, ctx, input.kind, input.id).fields };
});

export interface CustomerEraseResult {
  erased: { kind: ErasableKind; id: string; number: string }[];
  blocked: { kind: ErasableKind; id: string; number: string; reason: string }[];
}
/**
 * Customer-wide erasure (COM-07.2/.4): matches quotations, surveys and WOs by normalised phone ("+66"→"0", no spaces/dashes) or
 * exact trimmed name. Erases every record that is not retention-blocked and lists the blocked ones with their reason.
 */
export const eraseCustomer = mutating((db: DB, ctx: Ctx, match: { phone?: string; name?: string }): CustomerEraseResult => {
  assertCan(db, ctx, 'P18');
  const phone = match.phone ? normalizePhone(match.phone) : '';
  const name = trim(match.name);
  if (!phone && !name) throw new DomainError('กรุณาระบุเบอร์โทรหรือชื่อ', { code: 'VALIDATION' });
  const hit = (p: string, n: string): boolean => (!!phone && normalizePhone(p) === phone) || (!!name && trim(n) === name);
  const out: CustomerEraseResult = { erased: [], blocked: [] };
  const targets: { kind: ErasableKind; id: string; number: string }[] = [];
  for (const q of db.quotations) {
    if (q.erased) continue;
    const c = (latestIssued(q) ?? q.draft)?.customer;
    if (c && hit(c.phone, c.name)) targets.push({ kind: 'quotation', id: q.id, number: q.number ?? '(ร่าง)' });
  }
  for (const s of db.surveys) if (!s.erased && hit(s.phone, s.customerName)) targets.push({ kind: 'survey', id: s.id, number: s.number });
  for (const w of db.workOrders) if (!w.erased && hit(w.phone, w.customerName)) targets.push({ kind: 'workOrder', id: w.id, number: w.number });
  // decide blocks first so that erasing one record does not change another's decision
  const decisions = targets.map((t) => ({ t, reason: retentionBlock(db, t.kind, t.id) }));
  for (const { t, reason } of decisions) {
    if (reason) out.blocked.push({ ...t, reason });
    else {
      doErase(db, ctx, t.kind, t.id);
      out.erased.push(t);
    }
  }
  return out;
});
