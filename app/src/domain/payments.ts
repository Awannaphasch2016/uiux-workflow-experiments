import type { Ctx, DB, DateStr, Payment, PaymentFile, PaymentMethod, QTotals, Quotation, Warehouse } from './types';
import { MSG, blocked, invalid } from './errors';
import { assertCan } from './permissions';
import { audit, mutating, nowIso, nowMs, scoped, todayOf } from './core';
import { newId, sha256Hex } from './hash';
import { MAX_PAYMENT, checkMoney, checkText, dataUrlBytes } from './validation';
import {
  QuotationStatus, activeWO, confirmedTotal, latestIssued, quotationStatus,
} from './quotationCalc';
import { PaymentView, QuotationView, toPaymentView, toQuotationView } from './quotations';

const SLIP_TYPES = ['image/jpeg', 'image/png', 'image/heic', 'image/heif', 'application/pdf'];
const MAX_SLIP_BYTES = 10 * 1024 * 1024;
export const SLIP_FILE_MESSAGE = 'ไฟล์ต้องเป็น JPG, PNG, HEIC หรือ PDF ไม่เกิน 10 MB';
export const SLIP_CLOSED_MESSAGE = 'ไม่สามารถส่งสลิปได้ สถานะใบเสนอราคาเปลี่ยนแล้ว';
export const SLIP_RECEIVED_MESSAGE = 'ได้รับสลิปแล้ว รอร้านตรวจสอบ';

export interface UploadedFile {
  name: string;
  mime: string;
  size: number;
  /** data URL of the (resized) file */
  dataUrl: string;
}
/** On-device check (type JPG/PNG/HEIC/PDF, ≤ 10 MB). Returns an error message or null. Not counted as an attempt. */
export function validateSlipFile(f: Pick<UploadedFile, 'mime' | 'size' | 'name'>): string | null {
  const mime = f.mime.toLowerCase();
  const okExt = /\.(jpe?g|png|heic|heif|pdf)$/i.test(f.name);
  if (!(SLIP_TYPES.includes(mime) || (!mime && okExt)) || f.size > MAX_SLIP_BYTES) return SLIP_FILE_MESSAGE;
  return null;
}

export type SlipResult =
  | { ok: true; payment: PaymentView; message: string }
  | { ok: false; code: 'FILE_INVALID' | 'RATE_LIMIT' | 'CLOSED' | 'DUPLICATE' | 'CAP' | 'AMOUNT_INVALID' | 'NOT_FOUND'; message: string };

const WINDOW_MS = 10 * 60 * 1000;
/**
 * Customer slip upload through the link token (QTN-06, DEC-59, F-18). Anonymous (actor "customer link").
 * Returns a result object instead of throwing, because attempts must be recorded even when refused:
 *  1. file type/size → FILE_INVALID (device-side check; NOT counted)
 *  2. unknown token → NOT_FOUND (neutral page); revoked token counts as an attempt and gives CLOSED (F-18)
 *  3. > 5 attempts per 10 minutes per link → RATE_LIMIT "ส่งบ่อยเกินไป กรุณารอ 10 นาที" (every attempt counts)
 *  4. state PAID/EXPIRED/CANCELLED or revoked → CLOSED (F-18)
 *  5. amount 0.01–99,999,999.99, note ≤ 200
 *  6. same file hash as a SUBMITTED/CONFIRMED slip → DUPLICATE "สลิปนี้ถูกส่งแล้ว"
 *  7. 10 SUBMITTED/CONFIRMED slips → CAP "ส่งสลิปได้สูงสุด 10 ใบ กรุณาติดต่อร้าน"
 */
export const uploadSlip = mutating(
  (db: DB, input: { token: string; file: UploadedFile; amount: number; note?: string }): SlipResult => {
    const fileErr = validateSlipFile(input.file);
    if (fileErr) return { ok: false, code: 'FILE_INVALID', message: fileErr };
    const token = (input.token ?? '').trim();
    let q = token ? db.quotations.find((x) => x.token === token) : undefined;
    const revoked = !q && token ? db.quotations.find((x) => x.revokedTokens.includes(token)) : undefined;
    q = q ?? revoked;
    if (!q) return { ok: false, code: 'NOT_FOUND', message: MSG.neutralLink };
    const now = nowMs(db);
    q.uploadAttempts = q.uploadAttempts.filter((t) => now - Date.parse(t) < WINDOW_MS);
    const tooMany = q.uploadAttempts.length >= 5;
    q.uploadAttempts.push(nowIso(db));
    if (tooMany) return { ok: false, code: 'RATE_LIMIT', message: 'ส่งบ่อยเกินไป กรุณารอ 10 นาที' };
    const st = quotationStatus(db, q);
    if (revoked || (st !== 'ISSUED' && st !== 'DEPOSIT_PAID')) return { ok: false, code: 'CLOSED', message: SLIP_CLOSED_MESSAGE };
    let amount: number;
    let note: string;
    try {
      amount = checkMoney(input.amount, 'amount', 'จำนวนเงิน', MAX_PAYMENT, 0.01);
      note = checkText(input.note, 'note', 'หมายเหตุ', { max: 200 });
    } catch (e) {
      return { ok: false, code: 'AMOUNT_INVALID', message: e instanceof Error ? e.message : 'ข้อมูลไม่ถูกต้อง' };
    }
    const hash = sha256Hex(input.file.dataUrl);
    const live = db.payments.filter((p) => p.quotationId === q!.id && (p.status === 'SUBMITTED' || p.status === 'CONFIRMED'));
    if (live.some((p) => p.fileHash === hash)) return { ok: false, code: 'DUPLICATE', message: 'สลิปนี้ถูกส่งแล้ว' };
    if (live.length >= 10) return { ok: false, code: 'CAP', message: 'ส่งสลิปได้สูงสุด 10 ใบ กรุณาติดต่อร้าน' };
    const file: PaymentFile = { name: input.file.name, mime: input.file.mime, size: input.file.size || dataUrlBytes(input.file.dataUrl), dataUrl: input.file.dataUrl, hash };
    const p: Payment = {
      id: newId(), quotationId: q.id, warehouse: q.warehouse, source: 'SLIP', method: null, file, fileHash: hash,
      claimedAmount: amount, confirmedAmount: null, status: 'SUBMITTED', reason: '', note, date: todayOf(db),
      submittedAt: nowIso(db), decidedAt: null, decidedBy: null,
    };
    db.payments.push(p);
    audit(db, 'customer link', 'payment', p.id, 'upload-slip', null, { quotation: q.number, amount }, q.warehouse);
    return { ok: true, payment: toPaymentView(db, q, p), message: SLIP_RECEIVED_MESSAGE };
  },
);

// ---------- Admin ----------
function paymentAndQuotation(db: DB, ctx: Ctx, paymentId: string): { p: Payment; q: Quotation } {
  const user = assertCan(db, ctx, 'P13');
  const p = scoped(user, db.payments.find((x) => x.id === paymentId));
  const q = db.quotations.find((x) => x.id === p.quotationId) as Quotation;
  return { p, q };
}
/** DEC-45: decisions allowed in ISSUED/DEPOSIT_PAID/PAID/EXPIRED; in CANCELLED only for slips submitted before cancelling. */
function assertDecidable(db: DB, q: Quotation, p: Payment): void {
  const st = quotationStatus(db, q);
  if (st === 'CANCELLED') {
    if (!q.cancel || p.submittedAt > q.cancel.at) throw blocked('ตัดสินสลิปที่ส่งหลังยกเลิกไม่ได้');
  } else if (st === 'DRAFT') throw blocked('ใบเสนอราคายังไม่ได้ออก');
}
export interface PaymentActionResult {
  payment: PaymentView;
  quotation: QuotationView;
  /** e.g. "มีใบงาน {WO} แล้ว" after reversing a payment below the deposit */
  warning: string | null;
}
const result = (db: DB, q: Quotation, p: Payment, warning: string | null = null): PaymentActionResult =>
  ({ payment: toPaymentView(db, q, p), quotation: toQuotationView(db, q), warning });

/** Record a payment received outside the link (DEC-43): method, amount, date (not future), optional file. CONFIRMED immediately. */
export const recordPayment = mutating(
  (db: DB, ctx: Ctx, quotationId: string, input: { method: PaymentMethod; amount: number; date?: DateStr; file?: UploadedFile | null; note?: string }): PaymentActionResult => {
    const user = assertCan(db, ctx, 'P13');
    const q = scoped(user, db.quotations.find((x) => x.id === quotationId));
    const st = quotationStatus(db, q);
    if (st === 'DRAFT' || st === 'CANCELLED') throw blocked('บันทึกการชำระไม่ได้ในสถานะนี้');
    if (!['TRANSFER', 'CASH', 'OTHER'].includes(input.method)) throw invalid('กรุณาเลือกวิธีชำระ', 'method');
    const amount = checkMoney(input.amount, 'amount', 'จำนวนเงิน', MAX_PAYMENT, 0.01);
    const date = input.date ?? todayOf(db);
    if (date > todayOf(db)) throw invalid('วันที่ต้องไม่เป็นอนาคต', 'date');
    const note = checkText(input.note, 'note', 'หมายเหตุ', { max: 200 });
    let file: PaymentFile | null = null;
    if (input.file) {
      const err = validateSlipFile(input.file);
      if (err) throw invalid(err, 'file');
      const hash = sha256Hex(input.file.dataUrl);
      file = { name: input.file.name, mime: input.file.mime, size: input.file.size, dataUrl: input.file.dataUrl, hash };
    }
    const p: Payment = {
      id: newId(), quotationId: q.id, warehouse: q.warehouse, source: 'ADMIN', method: input.method, file, fileHash: file?.hash ?? null,
      claimedAmount: amount, confirmedAmount: amount, status: 'CONFIRMED', reason: '', note, date, submittedAt: nowIso(db),
      decidedAt: nowIso(db), decidedBy: user.id,
    };
    db.payments.push(p);
    audit(db, ctx, 'payment', p.id, 'record', null, { quotation: q.number, method: input.method, amount, date }, q.warehouse);
    return result(db, q, p);
  },
);

/** Confirm a SUBMITTED slip, optionally correcting the amount (0.01–99,999,999.99). Status is recalculated (derived). */
export const confirmPayment = mutating((db: DB, ctx: Ctx, paymentId: string, amount?: number): PaymentActionResult => {
  const user = assertCan(db, ctx, 'P13');
  const { p, q } = paymentAndQuotation(db, ctx, paymentId);
  if (p.status !== 'SUBMITTED') throw blocked('สลิปนี้ตัดสินแล้ว');
  assertDecidable(db, q, p);
  const amt = checkMoney(amount ?? p.claimedAmount, 'amount', 'จำนวนเงิน', MAX_PAYMENT, 0.01);
  const before = { status: p.status, amount: p.claimedAmount };
  p.status = 'CONFIRMED';
  p.confirmedAmount = amt;
  p.decidedAt = nowIso(db);
  p.decidedBy = user.id;
  p.reason = '';
  audit(db, ctx, 'payment', p.id, 'confirm', before, { status: 'CONFIRMED', amount: amt }, q.warehouse);
  return result(db, q, p);
});
/** Reject a SUBMITTED slip; reason required (≤ 200). The customer sees "ไม่ผ่านการตรวจ: {reason}". */
export const rejectPayment = mutating((db: DB, ctx: Ctx, paymentId: string, reason: string): PaymentActionResult => {
  const user = assertCan(db, ctx, 'P13');
  const { p, q } = paymentAndQuotation(db, ctx, paymentId);
  if (p.status !== 'SUBMITTED') throw blocked('สลิปนี้ตัดสินแล้ว');
  assertDecidable(db, q, p);
  const r = checkText(reason, 'reason', 'เหตุผล', { min: 1, max: 200 });
  p.status = 'REJECTED';
  p.reason = r;
  p.decidedAt = nowIso(db);
  p.decidedBy = user.id;
  audit(db, ctx, 'payment', p.id, 'reject', { status: 'SUBMITTED' }, { status: 'REJECTED', reason: r }, q.warehouse);
  return result(db, q, p);
});
/**
 * Reverse a confirm or reject with a reason (QTN-11.6): a slip returns to SUBMITTED, an Admin entry becomes VOIDED.
 * If the quotation has a SCHEDULED/COMPLETED WO and now sits below its deposit, `warning` = "มีใบงาน {WO} แล้ว" (WO unaffected).
 */
export const reversePaymentDecision = mutating((db: DB, ctx: Ctx, paymentId: string, reason: string): PaymentActionResult => {
  const user = assertCan(db, ctx, 'P13');
  const { p, q } = paymentAndQuotation(db, ctx, paymentId);
  if (p.status !== 'CONFIRMED' && p.status !== 'REJECTED') throw blocked('ย้อนการตัดสินได้เฉพาะสลิปที่ยืนยันหรือปฏิเสธแล้ว');
  const r = checkText(reason, 'reason', 'เหตุผล', { min: 1, max: 200 });
  const before = { status: p.status, amount: p.confirmedAmount };
  if (p.source === 'ADMIN') p.status = 'VOIDED';
  else {
    p.status = 'SUBMITTED';
    p.confirmedAmount = null;
  }
  p.reason = p.source === 'ADMIN' ? r : '';
  p.decidedAt = nowIso(db);
  p.decidedBy = user.id;
  audit(db, ctx, 'payment', p.id, 'reverse', before, { status: p.status, reason: r }, q.warehouse);
  let warning: string | null = null;
  const wo = activeWO(db, q);
  const rev = latestIssued(q);
  if (wo && rev && !q.cancel && confirmedTotal(db, q) < rev.deposit) warning = `มีใบงาน ${wo.number} แล้ว`;
  return result(db, q, p, warning);
});

export interface SlipRow {
  paymentId: string;
  quotationId: string;
  quotationNumber: string;
  customerName: string;
  claimedAmount: number;
  submittedAt: string;
}
/** "สลิปรอตรวจ" (S-14): SUBMITTED slips of the current warehouse, oldest first. Also the Home badge count. */
export function listSlipsToVerify(db: DB, ctx: Ctx): SlipRow[] {
  assertCan(db, ctx, 'P13');
  return db.payments
    .filter((p) => p.warehouse === ctx.warehouse && p.status === 'SUBMITTED')
    .sort((a, b) => (a.submittedAt < b.submittedAt ? -1 : 1))
    .map((p) => {
      const q = db.quotations.find((x) => x.id === p.quotationId) as Quotation;
      const rev = latestIssued(q);
      return {
        paymentId: p.id, quotationId: q.id, quotationNumber: q.number ?? '', customerName: (rev ?? q.draft)?.customer.name ?? '',
        claimedAmount: p.claimedAmount, submittedAt: p.submittedAt,
      };
    });
}
export interface PaymentReview {
  payment: PaymentView;
  quotationNumber: string;
  payable: number;
  confirmedTotal: number;
  balance: number;
  /** quotation status */
  status: QuotationStatus;
  warehouse: Warehouse;
}
/** Review screen data for a slip (image, claimed amount, quotation total, confirmed so far, balance). */
export function getPaymentReview(db: DB, ctx: Ctx, paymentId: string): PaymentReview {
  const { p, q } = paymentAndQuotation(db, ctx, paymentId);
  const rev = latestIssued(q);
  const payable = rev ? (rev.totals as QTotals).payable : 0;
  const paid = confirmedTotal(db, q);
  return {
    payment: toPaymentView(db, q, p), quotationNumber: q.number ?? '', payable, confirmedTotal: paid,
    balance: Math.max(0, Math.round((payable - paid) * 100) / 100), status: quotationStatus(db, q), warehouse: q.warehouse,
  };
}

