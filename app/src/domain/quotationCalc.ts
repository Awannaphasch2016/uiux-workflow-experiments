import type { DB, DateStr, Payment, QLine, QRevision, QTotals, Quotation, VatType, WorkOrder } from './types';
import { addDays, today as todayOf } from './dates';
import { addMoney, mulPct, mulQty, subMoney, sumMoney } from './money';

export type QuotationStatus = 'DRAFT' | 'ISSUED' | 'DEPOSIT_PAID' | 'PAID' | 'EXPIRED' | 'CANCELLED';
export const VAT_RATE = 7;
export const WHT_RATE = 3;

/** line amount = qty × unit price − line discount (rounded half-up at each step). */
export function qLineAmount(l: Pick<QLine, 'qty' | 'unitPrice' | 'discount'>): number {
  return subMoney(mulQty(l.qty, l.unitPrice), l.discount);
}
/** QTN-03 calculation. */
export function computeTotals(rev: Pick<QRevision, 'products' | 'installation' | 'whtOn'> & { vatType: VatType }): QTotals {
  const productsSubtotal = sumMoney(rev.products.map(qLineAmount));
  const installationSubtotal = sumMoney(rev.installation.map(qLineAmount));
  const vat = rev.vatType === 'VAT';
  const productsVat = vat ? mulPct(productsSubtotal, VAT_RATE) : 0;
  const installationVat = vat ? mulPct(installationSubtotal, VAT_RATE) : 0;
  const wht = rev.whtOn ? mulPct(installationSubtotal, WHT_RATE) : 0;
  const payable = subMoney(addMoney(addMoney(productsSubtotal, productsVat), addMoney(installationSubtotal, installationVat)), wht);
  return { productsSubtotal, installationSubtotal, productsVat, installationVat, wht, payable };
}

export const latestIssued = (q: Quotation): QRevision | null => (q.issued.length ? q.issued[q.issued.length - 1] : null);
/** The revision being displayed: latest issued, or the draft when never issued. */
export const currentRevision = (q: Quotation): QRevision => (latestIssued(q) ?? (q.draft as QRevision));
export const revisionLabel = (q: Quotation, rev: number): string =>
  `${q.number ?? ''}${rev > 0 ? `-R${rev}` : ''}`;
export function validUntilOf(issueDate: DateStr, validityDays: number): DateStr {
  return addDays(issueDate, validityDays);
}

export const linkedWOs = (db: DB, q: Quotation): WorkOrder[] => db.workOrders.filter((w) => w.quotationId === q.id);
export const activeWO = (db: DB, q: Quotation): WorkOrder | undefined => linkedWOs(db, q).find((w) => w.status !== 'CANCELLED');

/** Σ confirmed amounts (QTN-10). */
export function confirmedTotal(db: DB, q: Quotation): number {
  return sumMoney(db.payments.filter((p) => p.quotationId === q.id && p.status === 'CONFIRMED').map((p) => p.confirmedAmount ?? 0));
}

/**
 * Status derivation (QTN-10.1), evaluated on every read — a missed nightly job changes nothing.
 * EXPIRED only for ISSUED quotations without a non-cancelled WO once today > valid-until (DEC-53).
 */
export function quotationStatus(db: DB, q: Quotation): QuotationStatus {
  if (q.cancel) return 'CANCELLED';
  const rev = latestIssued(q);
  if (!rev) return 'DRAFT';
  const paid = confirmedTotal(db, q);
  const payable = (rev.totals as QTotals).payable;
  if (paid >= payable) return 'PAID';
  if (rev.deposit > 0 && paid >= rev.deposit) return 'DEPOSIT_PAID';
  if (rev.validUntil && todayOf(db) > rev.validUntil && !activeWO(db, q)) return 'EXPIRED';
  return 'ISSUED';
}

export const paymentsOf = (db: DB, q: Quotation): Payment[] => db.payments.filter((p) => p.quotationId === q.id);

/** Refund still due after cancellation: confirmed payments − Σ non-voided refund notes (DEC-54). 0 when not cancelled. */
export function refundDue(db: DB, q: Quotation): number {
  if (!q.cancel) return 0;
  const notes = sumMoney(q.refundNotes.filter((n) => !n.voided).map((n) => n.amount));
  return Math.max(0, subMoney(confirmedTotal(db, q), notes));
}
/** Confirmed payments above the amount payable (QTN-10.5). */
export function overpaid(db: DB, q: Quotation): number {
  const rev = latestIssued(q);
  if (!rev || q.cancel) return 0;
  return Math.max(0, subMoney(confirmedTotal(db, q), (rev.totals as QTotals).payable));
}
