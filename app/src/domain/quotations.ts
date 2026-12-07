import type {
  Ctx, Customer, CustomerType, DB, DateStr, IssuerSnapshot, Payment, QLine, QRevision, QTotals, Quotation, RefundNote, User, VatType, Warehouse,
} from './types';
import { DomainError, FieldError, blocked, invalid, needsConfirm } from './errors';
import { assertCan } from './permissions';
import { audit, mutating, nextNumber, nowIso, productById, scoped, todayOf, trim, userName } from './core';
import { newId, randomToken } from './hash';
import { beYear } from './dates';
import {
  ErrorCollector, MAX_LINE_AMOUNT_MSG, MAX_PAYMENT, MAX_PRICE, checkMoney, checkPhone, checkQty, checkText, isValidTaxId,
} from './validation';
import { fmtNum, mulQty, round2, subMoney } from './money';
import {
  QuotationStatus, activeWO, computeTotals, confirmedTotal, currentRevision, latestIssued, linkedWOs, overpaid, paymentsOf,
  qLineAmount, quotationStatus, refundDue, revisionLabel, validUntilOf,
} from './quotationCalc';

export type { QuotationStatus } from './quotationCalc';
export { computeTotals, qLineAmount, quotationStatus } from './quotationCalc';

// ---------- views ----------
export interface PaymentView {
  id: string;
  quotationId: string;
  source: Payment['source'];
  method: Payment['method'];
  claimedAmount: number;
  confirmedAmount: number | null;
  status: Payment['status'];
  reason: string;
  note: string;
  date: DateStr;
  submittedAt: string;
  decidedAt: string | null;
  decidedByName: string;
  /** slip / attachment (Admin views only) */
  file: { name: string; mime: string; size: number; dataUrl: string } | null;
  /** true when submitted before the quotation was cancelled */
  beforeCancel: boolean;
}
export interface QRevisionView extends Omit<QRevision, 'totals'> {
  totals: QTotals;
  label: string;
  isDraft: boolean;
}
export interface QuotationActions {
  edit: boolean;
  delete: boolean;
  issue: boolean;
  revise: boolean;
  discardDraftRevision: boolean;
  cancel: boolean;
  recordPayment: boolean;
  createWorkOrder: boolean;
  exportPdf: boolean;
  refundNote: boolean;
  regenerateToken: boolean;
  /** explanation when an action is offered-but-blocked (e.g. revise: "งานปิดแล้ว ต้องเปิดงานใหม่ก่อนแก้ไข") */
  blockedReasons: { revise?: string };
}
export interface QuotationView {
  id: string;
  warehouse: Warehouse;
  /** null for a never-issued draft */
  number: string | null;
  /** "number" or "number-R{n}" of the latest issued revision; "ร่าง" for a draft */
  displayNumber: string;
  status: QuotationStatus;
  vatType: VatType;
  /** latest issued revision number; null for a never-issued draft */
  revision: number | null;
  firstIssueDate: DateStr | null;
  revisionDate: DateStr | null;
  validUntil: DateStr | null;
  /** latest issued revision, or the draft when never issued */
  current: QRevisionView;
  /** the editable working copy (initial draft or draft revision), if any */
  draft: QRevisionView | null;
  revisions: { revision: number; label: string; revisionDate: DateStr | null; validUntil: DateStr | null; totals: QTotals; view: QRevisionView }[];
  customerLinkPath: string | null;
  confirmedTotal: number;
  balance: number;
  overpaid: number;
  /** "ชำระเกิน {amount}" */
  overpaidText: string | null;
  refundDue: number;
  /** "ต้องคืนเงิน {amount}" */
  refundText: string | null;
  refundNotes: RefundNote[];
  cancel: Quotation['cancel'];
  payments: PaymentView[];
  workOrder: { id: string; number: string; status: string } | null;
  surveyId: string | null;
  actions: QuotationActions;
  warnings: string[];
  createdByName: string;
}

export function toPaymentView(db: DB, q: Quotation, p: Payment): PaymentView {
  return {
    id: p.id, quotationId: p.quotationId, source: p.source, method: p.method, claimedAmount: p.claimedAmount,
    confirmedAmount: p.confirmedAmount, status: p.status, reason: p.reason, note: p.note, date: p.date,
    submittedAt: p.submittedAt, decidedAt: p.decidedAt, decidedByName: userName(db, p.decidedBy),
    file: p.file ? { name: p.file.name, mime: p.file.mime, size: p.file.size, dataUrl: p.file.dataUrl } : null,
    beforeCancel: !q.cancel || p.submittedAt <= q.cancel.at,
  };
}
function revView(rev: QRevision, q: Quotation, isDraft: boolean): QRevisionView {
  return { ...structuredClone(rev), totals: computeTotals(rev), label: revisionLabel(q, rev.revision), isDraft };
}

/** What Admin may do now (QTN-10 table, DEC-53, DEC-56). */
export function quotationActions(db: DB, q: Quotation): QuotationActions {
  const st = quotationStatus(db, q);
  const live = st === 'ISSUED' || st === 'DEPOSIT_PAID' || st === 'PAID' || st === 'EXPIRED';
  const wos = linkedWOs(db, q);
  const completed = wos.find((w) => w.status === 'COMPLETED');
  const rev = latestIssued(q);
  const blockedReasons: QuotationActions['blockedReasons'] = {};
  let revise = live && !q.draft;
  if (revise && completed) {
    revise = false;
    blockedReasons.revise = 'งานปิดแล้ว ต้องเปิดงานใหม่ก่อนแก้ไข';
  }
  const wo = activeWO(db, q);
  return {
    edit: !!q.draft && st !== 'CANCELLED', delete: st === 'DRAFT', issue: !!q.draft && st !== 'CANCELLED',
    revise, discardDraftRevision: live && !!q.draft && q.issued.length > 0,
    cancel: live, recordPayment: live, exportPdf: st !== 'DRAFT',
    createWorkOrder: q.warehouse === 'LM' && !wo && !!rev && (st === 'DEPOSIT_PAID' || st === 'PAID' || (st === 'ISSUED' && rev.deposit === 0)),
    refundNote: st === 'CANCELLED' && refundDue(db, q) > 0, regenerateToken: !!q.token && st !== 'CANCELLED',
    blockedReasons,
  };
}

export function toQuotationView(db: DB, q: Quotation): QuotationView {
  const st = quotationStatus(db, q);
  const rev = latestIssued(q);
  const cur = currentRevision(q);
  const payable = rev ? (rev.totals as QTotals).payable : computeTotals(cur).payable;
  const paid = confirmedTotal(db, q);
  const over = overpaid(db, q);
  const due = refundDue(db, q);
  const wo = activeWO(db, q);
  const warnings: string[] = [];
  for (const l of [...cur.products, ...(q.draft?.products ?? [])]) {
    const p = l.productId ? productById(db, l.productId) : undefined;
    if (p?.archived) warnings.push(`สินค้า ${p.name} ถูกเก็บแล้ว`);
  }
  return {
    id: q.id, warehouse: q.warehouse, number: q.number, displayNumber: rev ? revisionLabel(q, rev.revision) : 'ร่าง',
    status: st, vatType: q.vatType, revision: rev ? rev.revision : null, firstIssueDate: q.firstIssueDate,
    revisionDate: rev?.revisionDate ?? null, validUntil: rev?.validUntil ?? null,
    current: revView(cur, q, !rev),
    draft: q.draft ? revView(q.draft, q, true) : null,
    revisions: q.issued.map((r) => ({
      revision: r.revision, label: revisionLabel(q, r.revision), revisionDate: r.revisionDate, validUntil: r.validUntil,
      totals: r.totals as QTotals, view: revView(r, q, false),
    })),
    customerLinkPath: q.token ? `/q/${q.token}` : null,
    confirmedTotal: paid, balance: rev ? Math.max(0, subMoney(payable, paid)) : 0,
    overpaid: over, overpaidText: over > 0 ? `ชำระเกิน ${fmtNum(over)}` : null,
    refundDue: due, refundText: due > 0 ? `ต้องคืนเงิน ${fmtNum(due)}` : null,
    refundNotes: structuredClone(q.refundNotes), cancel: q.cancel,
    payments: paymentsOf(db, q).sort((a, b) => (a.submittedAt < b.submittedAt ? -1 : 1)).map((p) => toPaymentView(db, q, p)),
    workOrder: wo ? { id: wo.id, number: wo.number, status: wo.status } : null,
    surveyId: q.surveyId, actions: quotationActions(db, q), warnings, createdByName: userName(db, q.createdBy),
  };
}

export interface QuotationRow {
  id: string;
  number: string | null;
  /** number-revision, or "ร่าง" */
  displayNumber: string;
  customerName: string;
  /** first issue date (null for drafts) */
  issueDate: DateStr | null;
  payable: number;
  status: QuotationStatus;
  refundDue: number;
  vatType: VatType;
  hasDraftRevision: boolean;
}
/** S-13 list (Admin): newest issue date first; filters status, VAT type, date range, search by number or customer. */
export function listQuotations(
  db: DB, ctx: Ctx,
  opts: { status?: QuotationStatus; vatType?: VatType; from?: DateStr; to?: DateStr; q?: string; offset?: number; limit?: number } = {},
): { items: QuotationRow[]; total: number; hasMore: boolean } {
  assertCan(db, ctx, 'P13');
  const needle = trim(opts.q).toLowerCase();
  const rows = db.quotations
    .filter((q) => q.warehouse === ctx.warehouse)
    .map((q) => ({ q, st: quotationStatus(db, q), cur: currentRevision(q) }))
    .filter((x) => !opts.status || x.st === opts.status)
    .filter((x) => !opts.vatType || x.q.vatType === opts.vatType)
    .filter((x) => {
      const d = x.q.firstIssueDate ?? x.q.createdAt.slice(0, 10);
      return (!opts.from || d >= opts.from) && (!opts.to || d <= opts.to);
    })
    .filter((x) => !needle || (x.q.number ?? '').toLowerCase().includes(needle) || x.cur.customer.name.toLowerCase().includes(needle))
    .sort((a, b) => {
      const da = a.q.firstIssueDate ?? a.q.createdAt;
      const db_ = b.q.firstIssueDate ?? b.q.createdAt;
      return da < db_ ? 1 : da > db_ ? -1 : 0;
    });
  const offset = opts.offset ?? 0;
  const limit = opts.limit ?? 50;
  return {
    items: rows.slice(offset, offset + limit).map(({ q, st, cur }) => {
      const rev = latestIssued(q);
      return {
        id: q.id, number: q.number, displayNumber: rev ? revisionLabel(q, rev.revision) : 'ร่าง', customerName: cur.customer.name,
        issueDate: q.firstIssueDate, payable: rev ? (rev.totals as QTotals).payable : computeTotals(cur).payable, status: st,
        refundDue: refundDue(db, q), vatType: q.vatType, hasDraftRevision: !!q.draft && q.issued.length > 0,
      };
    }),
    total: rows.length,
    hasMore: offset + limit < rows.length,
  };
}
/** One quotation (Admin). Outside own warehouses → NOT_FOUND. */
export function getQuotation(db: DB, ctx: Ctx, id: string): QuotationView {
  const user = assertCan(db, ctx, 'P13');
  return toQuotationView(db, scoped(user, db.quotations.find((q) => q.id === id)));
}

// ---------- create / edit ----------
const emptyCustomer = (): Customer => ({ name: '', type: null, taxId: '', address: '', phone: '', email: '' });
/** DEC-16: WHT switch default is ON for juristic persons, OFF for individuals. */
export const defaultWht = (t: CustomerType | null): boolean => t === 'JURISTIC';

export interface QuotationPatch {
  /** changeable only while the quotation was never issued (QTN-02); locked in revisions */
  vatType?: VatType;
  customer?: Partial<Customer>;
  whtOn?: boolean;
  deposit?: number;
  validityDays?: number;
  internalNote?: string;
}
export interface CreateQuotationInput extends QuotationPatch {
  vatType: VatType;
  surveyId?: string | null;
}
export function newDraftRevision(db: DB, wh: Warehouse, vatType: VatType, revision: number): QRevision {
  return {
    revision, vatType, customer: emptyCustomer(), products: [], installation: [], whtOn: false, deposit: 0,
    validityDays: db.settings.business[wh].defaultValidityDays, internalNote: '', revisionDate: null, validUntil: null,
    terms: null, issuer: null, issuedAt: null, totals: null,
  };
}

function applyPatch(rev: QRevision, patch: QuotationPatch, locked: boolean): void {
  if (patch.vatType !== undefined) {
    if (patch.vatType !== 'VAT' && patch.vatType !== 'NONVAT') throw invalid('ประเภทภาษีไม่ถูกต้อง', 'vatType');
    if (patch.vatType !== rev.vatType && locked) throw blocked('เปลี่ยนประเภทภาษีไม่ได้ ต้องสร้างใบเสนอราคาใหม่', 'vatType');
    rev.vatType = patch.vatType;
  }
  if (patch.customer) {
    const c = patch.customer;
    const prevType = rev.customer.type;
    if (c.name !== undefined) rev.customer.name = checkText(c.name, 'customer.name', 'ชื่อลูกค้า', { max: 120 });
    if (c.type !== undefined) {
      if (c.type !== null && c.type !== 'INDIVIDUAL' && c.type !== 'JURISTIC') throw invalid('ประเภทลูกค้าไม่ถูกต้อง', 'customer.type');
      rev.customer.type = c.type;
    }
    if (c.taxId !== undefined) rev.customer.taxId = trim(c.taxId);
    if (c.address !== undefined) rev.customer.address = checkText(c.address, 'customer.address', 'ที่อยู่', { max: 300 });
    if (c.phone !== undefined) rev.customer.phone = checkPhone(c.phone, 'customer.phone');
    if (c.email !== undefined) {
      const e = trim(c.email);
      if (e && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) throw invalid('รูปแบบอีเมลไม่ถูกต้อง', 'customer.email');
      rev.customer.email = e;
    }
    // DEC-16: changing the customer type while DRAFT resets the WHT switch to the new type's default
    if (c.type !== undefined && c.type !== prevType) rev.whtOn = defaultWht(rev.customer.type);
  }
  if (patch.whtOn !== undefined) rev.whtOn = !!patch.whtOn;
  if (patch.deposit !== undefined) rev.deposit = checkMoney(patch.deposit, 'deposit', 'มัดจำ', MAX_PAYMENT);
  if (patch.validityDays !== undefined) {
    if (!Number.isInteger(patch.validityDays) || patch.validityDays < 1 || patch.validityDays > 180) throw invalid('จำนวนวันที่มีผลต้องอยู่ระหว่าง 1–180', 'validityDays');
    rev.validityDays = patch.validityDays;
  }
  if (patch.internalNote !== undefined) rev.internalNote = checkText(patch.internalNote, 'internalNote', 'บันทึกภายใน', { max: 500 });
}

/** New DRAFT quotation in the current warehouse (QTN-13). Admin only. */
export const createQuotation = mutating((db: DB, ctx: Ctx, input: CreateQuotationInput): QuotationView => {
  assertCan(db, ctx, 'P13');
  const rev = newDraftRevision(db, ctx.warehouse, input.vatType, 0);
  const { vatType: _v, surveyId: _s, ...rest } = input;
  void _v; void _s;
  applyPatch(rev, { vatType: input.vatType, ...rest }, false);
  const q: Quotation = {
    id: newId(), warehouse: ctx.warehouse, number: null, vatType: rev.vatType, createdBy: ctx.user.id, createdAt: nowIso(db),
    updatedAt: nowIso(db), firstIssueDate: null, issued: [], draft: rev, token: null, revokedTokens: [], cancel: null,
    refundNotes: [], uploadAttempts: [], surveyId: input.surveyId ?? null, erased: false,
  };
  db.quotations.push(q);
  audit(db, ctx, 'quotation', q.id, 'create', null, { vatType: q.vatType, customer: rev.customer.name }, q.warehouse);
  return toQuotationView(db, q);
});

function workingDraft(db: DB, ctx: Ctx, id: string): { q: Quotation; draft: QRevision; user: User } {
  const user = assertCan(db, ctx, 'P13');
  const q = scoped(user, db.quotations.find((x) => x.id === id));
  assertCan(db, ctx, 'P13', q.warehouse);
  if (q.cancel) throw blocked('ใบเสนอราคานี้ถูกยกเลิกแล้ว');
  if (!q.draft) throw blocked('ไม่มีฉบับร่างให้แก้ไข ใช้ "แก้ไข (ปรับปรุง)" เพื่อสร้างฉบับร่างใหม่');
  return { q, draft: q.draft, user };
}
function snap(rev: QRevision): Record<string, unknown> {
  const t = computeTotals(rev);
  return { customer: { ...rev.customer }, vatType: rev.vatType, whtOn: rev.whtOn, deposit: rev.deposit, validityDays: rev.validityDays, internalNote: rev.internalNote, payable: t.payable };
}
/**
 * Edit header fields of the draft (customer, VAT type, WHT, deposit, validity, internal note). Totals recalculate at once.
 * Changing the customer type resets the WHT switch to that type's default (DEC-16).
 */
export const updateQuotationDraft = mutating((db: DB, ctx: Ctx, id: string, patch: QuotationPatch): QuotationView => {
  const { q, draft } = workingDraft(db, ctx, id);
  const before = snap(draft);
  applyPatch(draft, patch, q.issued.length > 0);
  if (q.issued.length === 0) q.vatType = draft.vatType;
  q.updatedAt = nowIso(db);
  audit(db, ctx, 'quotation', q.id, 'update', before, snap(draft), q.warehouse);
  return toQuotationView(db, q);
});

export type QuotationPart = 'products' | 'installation';
export interface QLineInput {
  /** catalog line (Products part only); name, unit, price default from the product (snapshot) */
  productId?: string;
  /** free text: name + unit (from the Units list) */
  name?: string;
  unit?: string;
  qty?: number;
  unitPrice?: number;
  discount?: number;
}
export interface QLinePatch {
  name?: string;
  unit?: string;
  qty?: number;
  unitPrice?: number;
  discount?: number;
}
const MAX_LINES = 200;
function checkLineFields(db: DB, l: QLine, patch: QLinePatch, confirmFree: boolean): void {
  if (patch.name !== undefined) l.name = checkText(patch.name, 'name', 'ชื่อรายการ', { min: 1, max: 120 });
  if (patch.unit !== undefined && l.kind === 'FREE') {
    if (!db.settings.units.some((u) => u.name === patch.unit)) throw invalid('กรุณาเลือกหน่วยจากรายการ', 'unit');
    l.unit = patch.unit;
  }
  if (patch.qty !== undefined || patch.unit !== undefined) l.qty = checkQty(db, l.unit, patch.qty ?? l.qty, 'qty');
  if (patch.unitPrice !== undefined) {
    const price = checkMoney(patch.unitPrice, 'unitPrice', 'ราคา');
    if (price === 0 && l.needsPrice && !confirmFree) throw needsConfirm('ให้ฟรี?', 'unitPrice');
    l.unitPrice = price;
    l.needsPrice = false;
  }
  if (patch.discount !== undefined) {
    if (typeof patch.discount !== 'number' || !Number.isFinite(patch.discount) || patch.discount < 0) throw invalid('ส่วนลดต้องไม่ติดลบ', 'discount');
    l.discount = round2(patch.discount);
  }
}
/** Add a line to the Products or Installation part (catalog data is snapshotted into the line; QTN-04). */
export const addQuotationLine = mutating((db: DB, ctx: Ctx, id: string, part: QuotationPart, input: QLineInput): QuotationView => {
  const { q, draft } = workingDraft(db, ctx, id);
  if (draft[part].length >= MAX_LINES) throw invalid('สูงสุด 200 รายการต่อส่วน', 'lines');
  let line: QLine;
  if (input.productId) {
    if (part !== 'products') throw invalid('ส่วนค่าติดตั้งใช้ได้เฉพาะรายการพิมพ์เอง', 'productId');
    const p = productById(db, input.productId);
    if (!p || p.warehouse !== q.warehouse) throw invalid('ไม่พบสินค้า', 'productId');
    if (p.archived) throw blocked(`สินค้า ${p.name} ถูกเก็บแล้ว`, 'productId');
    line = {
      id: newId(), kind: 'CATALOG', productId: p.id, name: p.name, sku: p.sku, unit: p.unit, qty: 1, unitPrice: p.listPrice,
      discount: 0, image: p.image, needsPrice: false,
    };
  } else {
    line = { id: newId(), kind: 'FREE', productId: null, name: '', sku: null, unit: db.settings.units[0]?.name ?? 'ชิ้น', qty: 1, unitPrice: 0, discount: 0, image: null, needsPrice: false };
    line.name = checkText(input.name, 'name', 'ชื่อรายการ', { min: 1, max: 120 });
    if (input.unit !== undefined) {
      if (!db.settings.units.some((u) => u.name === input.unit)) throw invalid('กรุณาเลือกหน่วยจากรายการ', 'unit');
      line.unit = input.unit;
    }
  }
  const { name: _n, unit: _u, productId: _p, ...rest } = input;
  void _n; void _u; void _p;
  checkLineFields(db, line, input.productId ? { ...rest, name: undefined } : rest, true);
  const before = snap(draft);
  draft[part].push(line);
  q.updatedAt = nowIso(db);
  audit(db, ctx, 'quotation', q.id, 'add-line', before, snap(draft), q.warehouse);
  return toQuotationView(db, q);
});
/**
 * Edit a line. Setting a flagged ("ต้องใส่ราคา") line's price clears the flag; a price of 0 needs `confirmFree`
 * otherwise throws CONFIRM "ให้ฟรี?" (SRV-03).
 */
export const updateQuotationLine = mutating(
  (db: DB, ctx: Ctx, id: string, part: QuotationPart, lineId: string, patch: QLinePatch, opts: { confirmFree?: boolean } = {}): QuotationView => {
    const { q, draft } = workingDraft(db, ctx, id);
    const l = draft[part].find((x) => x.id === lineId);
    if (!l) throw invalid('ไม่พบรายการ', 'lineId');
    const before = snap(draft);
    checkLineFields(db, l, patch, !!opts.confirmFree);
    q.updatedAt = nowIso(db);
    audit(db, ctx, 'quotation', q.id, 'update-line', before, snap(draft), q.warehouse);
    return toQuotationView(db, q);
  },
);
export const removeQuotationLine = mutating((db: DB, ctx: Ctx, id: string, part: QuotationPart, lineId: string): QuotationView => {
  const { q, draft } = workingDraft(db, ctx, id);
  const before = snap(draft);
  draft[part] = draft[part].filter((x) => x.id !== lineId);
  q.updatedAt = nowIso(db);
  audit(db, ctx, 'quotation', q.id, 'remove-line', before, snap(draft), q.warehouse);
  return toQuotationView(db, q);
});
/** Delete a never-issued DRAFT quotation (Admin). */
export const deleteQuotationDraft = mutating((db: DB, ctx: Ctx, id: string): void => {
  const user = assertCan(db, ctx, 'P13');
  const q = scoped(user, db.quotations.find((x) => x.id === id));
  if (q.issued.length > 0) throw blocked('ใบเสนอราคาที่ออกแล้วลบไม่ได้ ใช้การยกเลิก');
  db.quotations = db.quotations.filter((x) => x.id !== q.id);
  for (const s of db.surveys) s.quotationIds = s.quotationIds.filter((x) => x !== q.id);
  audit(db, ctx, 'quotation', q.id, 'delete', { customer: q.draft?.customer.name ?? '' }, null, q.warehouse);
});

// ---------- issue (QTN-13, QTN-12.3) ----------
/** Pure validation of a draft for issue; returns field errors (each shown next to its field). */
export function validateForIssue(db: DB, wh: Warehouse, rev: QRevision): FieldError[] {
  const ec = new ErrorCollector();
  const b = db.settings.business[wh];
  if (!b.issuerName.trim() || !b.address.trim() || !b.phone.trim() || !isValidTaxId(b.taxId)) {
    ec.add('issuer', 'กรุณาตั้งค่าข้อมูลผู้ออกเอกสาร');
  }
  if (rev.products.length + rev.installation.length === 0) ec.add('lines', 'ต้องมีรายการอย่างน้อย 1 รายการ');
  const parts: QuotationPart[] = ['products', 'installation'];
  for (const part of parts) {
    rev[part].forEach((l, i) => {
      const f = `${part}[${i}]`;
      if (l.needsPrice) ec.add(`${f}.unitPrice`, 'ต้องใส่ราคา');
      const gross = mulQty(l.qty, l.unitPrice);
      if (l.discount > gross) ec.add(`${f}.discount`, 'ส่วนลดเกินยอดของรายการ (จำนวน × ราคา)');
      if (subMoney(gross, l.discount) > MAX_PRICE) ec.add(`${f}.amount`, MAX_LINE_AMOUNT_MSG);
    });
  }
  const c = rev.customer;
  if (!c.name.trim()) ec.add('customer.name', 'กรุณากรอกชื่อลูกค้า');
  if (!c.type) ec.add('customer.type', 'กรุณาเลือกประเภทลูกค้า');
  if (c.type === 'JURISTIC' && rev.vatType === 'VAT') {
    if (!c.taxId) ec.add('customer.taxId', 'กรุณากรอกเลขประจำตัวผู้เสียภาษี 13 หลัก');
    else if (!isValidTaxId(c.taxId)) ec.add('customer.taxId', 'เลขประจำตัวผู้เสียภาษีไม่ถูกต้อง');
  } else if (c.taxId && !isValidTaxId(c.taxId)) ec.add('customer.taxId', 'เลขประจำตัวผู้เสียภาษีไม่ถูกต้อง');
  const t = computeTotals(rev);
  if (t.payable <= 0) ec.add('payable', 'ยอดที่ต้องชำระต้องมากกว่า 0');
  if (rev.deposit > 0 && rev.deposit >= t.payable) ec.add('deposit', 'มัดจำต้องน้อยกว่ายอดที่ต้องชำระ');
  return ec.errors;
}
function issuerSnapshot(db: DB, wh: Warehouse): IssuerSnapshot {
  const b = db.settings.business[wh];
  return { name: b.issuerName, taxId: b.taxId, address: b.address, phone: b.phone, logoLight: b.logoLight, logoDark: b.logoDark, bankText: b.bankText };
}
/**
 * Issue the draft: first issue (assigns number QT-{BIZ}-{V|N}-{BE}-{4 digits}, creates the customer link, status ISSUED)
 * or issue the draft revision R{n} (same number and link, "ปรับปรุงครั้งที่ {n}"). Runs the QTN-13 checks; on failure throws
 * a DomainError whose `fields` lists every field error.
 */
export const issueQuotation = mutating((db: DB, ctx: Ctx, id: string): QuotationView => {
  const { q, draft } = workingDraft(db, ctx, id);
  const errors = validateForIssue(db, q.warehouse, draft);
  if (errors.length) throw new DomainError(errors[0].message, { code: 'VALIDATION', field: errors[0].field, fields: errors });
  const t = todayOf(db);
  const first = q.issued.length === 0;
  if (first) {
    q.number = `QT-${q.warehouse}-${q.vatType === 'VAT' ? 'V' : 'N'}-${beYear(t)}-${nextNumber(db, `QT:${q.warehouse}:${q.vatType === 'VAT' ? 'V' : 'N'}:${beYear(t)}`, 4)}`;
    q.firstIssueDate = t;
    q.token = randomToken();
  }
  draft.revision = q.issued.length;
  draft.revisionDate = t;
  draft.validUntil = validUntilOf(t, draft.validityDays);
  draft.terms = db.settings.business[q.warehouse].terms.trim() || null;
  draft.issuer = issuerSnapshot(db, q.warehouse);
  draft.issuedAt = nowIso(db);
  draft.totals = computeTotals(draft);
  q.issued.push(draft);
  q.draft = null;
  q.updatedAt = nowIso(db);
  audit(db, ctx, 'quotation', q.id, first ? 'issue' : 'issue-revision', { status: first ? 'DRAFT' : 'REVISION_DRAFT' },
    { number: q.number, revision: draft.revision, payable: draft.totals.payable, validUntil: draft.validUntil }, q.warehouse);
  return toQuotationView(db, q);
});

/**
 * Create the draft revision R{n+1} (QTN-12.2). Allowed in ISSUED/DEPOSIT_PAID/PAID/EXPIRED; blocked when the linked WO is
 * COMPLETED ("งานปิดแล้ว ต้องเปิดงานใหม่ก่อนแก้ไข"). Only one draft revision at a time. VAT type stays locked.
 */
export const reviseQuotation = mutating((db: DB, ctx: Ctx, id: string): QuotationView => {
  const user = assertCan(db, ctx, 'P13');
  const q = scoped(user, db.quotations.find((x) => x.id === id));
  const st = quotationStatus(db, q);
  if (st === 'DRAFT' || st === 'CANCELLED') throw blocked('แก้ไขได้เฉพาะใบเสนอราคาที่ออกแล้วและยังไม่ถูกยกเลิก');
  if (linkedWOs(db, q).some((w) => w.status === 'COMPLETED')) throw blocked('งานปิดแล้ว ต้องเปิดงานใหม่ก่อนแก้ไข');
  if (q.draft) throw blocked('มีฉบับร่างแก้ไขอยู่แล้ว');
  const src = latestIssued(q) as QRevision;
  q.draft = {
    ...structuredClone(src), revision: src.revision + 1, revisionDate: null, validUntil: null, terms: null, issuer: null, issuedAt: null, totals: null,
  };
  q.updatedAt = nowIso(db);
  audit(db, ctx, 'quotation', q.id, 'revise', null, { revision: q.draft.revision }, q.warehouse);
  return toQuotationView(db, q);
});
/** Discard the open draft revision; its R number is reused by the next draft. */
export const discardDraftRevision = mutating((db: DB, ctx: Ctx, id: string): QuotationView => {
  const user = assertCan(db, ctx, 'P13');
  const q = scoped(user, db.quotations.find((x) => x.id === id));
  if (!q.draft || q.issued.length === 0) throw blocked('ไม่มีฉบับร่างแก้ไข');
  const rev = q.draft.revision;
  q.draft = null;
  audit(db, ctx, 'quotation', q.id, 'discard-revision', { revision: rev }, null, q.warehouse);
  return toQuotationView(db, q);
});

// ---------- cancel & refunds (QTN-10, DEC-54) ----------
/** Dialog text for cancelling: "มียอดชำระ {amount} ต้องคืนเงินนอกระบบ" or null when nothing was paid. */
export function describeCancel(db: DB, ctx: Ctx, id: string): string | null {
  const user = assertCan(db, ctx, 'P13');
  const q = scoped(user, db.quotations.find((x) => x.id === id));
  const paid = confirmedTotal(db, q);
  return paid > 0 ? `มียอดชำระ ${fmtNum(paid)} ต้องคืนเงินนอกระบบ` : null;
}
/** Cancel (reason required). Blocked while a WO is SCHEDULED/COMPLETED: "ยกเลิกใบงาน {WO} ก่อน" (DEC-32). */
export const cancelQuotation = mutating((db: DB, ctx: Ctx, id: string, reason: string): QuotationView => {
  const user = assertCan(db, ctx, 'P13');
  const q = scoped(user, db.quotations.find((x) => x.id === id));
  const st = quotationStatus(db, q);
  if (st === 'DRAFT') throw blocked('ใบเสนอราคาร่างให้ลบแทนการยกเลิก');
  if (st === 'CANCELLED') throw blocked('ใบเสนอราคานี้ถูกยกเลิกแล้ว');
  const wo = linkedWOs(db, q).find((w) => w.status === 'SCHEDULED' || w.status === 'COMPLETED');
  if (wo) throw blocked(`ยกเลิกใบงาน ${wo.number} ก่อน`);
  const r = checkText(reason, 'reason', 'เหตุผล', { min: 1, max: 200 });
  q.cancel = { at: nowIso(db), date: todayOf(db), reason: r, by: user.id };
  q.updatedAt = q.cancel.at;
  audit(db, ctx, 'quotation', q.id, 'cancel', { status: st }, { status: 'CANCELLED', reason: r, confirmedPaid: confirmedTotal(db, q) }, q.warehouse);
  return toQuotationView(db, q);
});
/** Refund note on a CANCELLED quotation: amount 0.01 … refund still due, text 1–200, date not in the future. Immutable. */
export const addRefundNote = mutating((db: DB, ctx: Ctx, id: string, input: { date?: DateStr; amount: number; text: string }): QuotationView => {
  const user = assertCan(db, ctx, 'P13');
  const q = scoped(user, db.quotations.find((x) => x.id === id));
  if (!q.cancel) throw blocked('บันทึกการคืนเงินได้เฉพาะใบเสนอราคาที่ยกเลิกแล้ว');
  const due = refundDue(db, q);
  const amount = checkMoney(input.amount, 'amount', 'จำนวนเงิน', Math.max(due, 0.01), 0.01);
  if (amount > due) throw invalid(`จำนวนเงินต้องไม่เกินยอดที่ต้องคืน ${fmtNum(due)}`, 'amount');
  const text = checkText(input.text, 'text', 'ข้อความ', { min: 1, max: 200 });
  const date = input.date ?? todayOf(db);
  if (date > todayOf(db)) throw invalid('วันที่ต้องไม่เป็นอนาคต', 'date');
  const note: RefundNote = { id: newId(), date, amount, text, voided: false, createdBy: user.id, createdAt: nowIso(db) };
  q.refundNotes.push(note);
  audit(db, ctx, 'refundNote', note.id, 'create', null, { quotation: q.number, amount, text, date }, q.warehouse);
  return toQuotationView(db, q);
});
/** Admin may void a refund note (audited). */
export const voidRefundNote = mutating((db: DB, ctx: Ctx, id: string, noteId: string): QuotationView => {
  const user = assertCan(db, ctx, 'P13');
  const q = scoped(user, db.quotations.find((x) => x.id === id));
  const n = q.refundNotes.find((x) => x.id === noteId);
  if (!n || n.voided) throw invalid('ไม่พบบันทึกการคืนเงิน', 'noteId');
  n.voided = true;
  audit(db, ctx, 'refundNote', n.id, 'void', { voided: false }, { voided: true }, q.warehouse);
  return toQuotationView(db, q);
});

/** Revoke the old customer link and create a new one (QTN-05.6). */
export const regenerateQuotationToken = mutating((db: DB, ctx: Ctx, id: string): QuotationView => {
  const user = assertCan(db, ctx, 'P13');
  const q = scoped(user, db.quotations.find((x) => x.id === id));
  if (!q.token) throw blocked('ใบเสนอราคานี้ยังไม่มีลิงก์');
  q.revokedTokens.push(q.token);
  q.token = randomToken();
  audit(db, ctx, 'quotation', q.id, 'regenerate-token', null, { number: q.number }, q.warehouse);
  return toQuotationView(db, q);
});

// ---------- DEC-46 / DEC-55: Bank Studio quotation sale helper ----------
/**
 * Suggested Direct order for delivering a BS quotation (DEC-46/55): one line per catalog product at the pre-VAT net unit price
 * (line amount ÷ qty, rounded half-up to 2 decimals), reference "{QT number}/{n}" with n = next unused index.
 */
export function suggestBsSaleOrder(db: DB, ctx: Ctx, id: string): { externalRef: string; lines: { productId: string; qty: number; unitPrice: number }[] } {
  const user = assertCan(db, ctx, 'P13');
  const q = scoped(user, db.quotations.find((x) => x.id === id));
  if (q.warehouse !== 'BS' || !latestIssued(q)) throw blocked('ใช้ได้เฉพาะใบเสนอราคา Bank Studio ที่ออกแล้ว');
  const rev = latestIssued(q) as QRevision;
  let n = 1;
  while (db.orders.some((o) => o.status === 'CONFIRMED' && o.warehouse === 'BS' && o.externalRef === `${q.number}/${n}`)) n++;
  return {
    externalRef: `${q.number}/${n}`,
    lines: rev.products.filter((l) => l.productId).map((l) => ({ productId: l.productId as string, qty: l.qty, unitPrice: round2(qLineAmount(l) / l.qty) })),
  };
}

