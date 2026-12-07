import type { DB, DateStr, QLine, QTotals, Quotation } from './types';
import { MSG } from './errors';
import { fmtDateBE } from './dates';
import {
  QuotationStatus, confirmedTotal, latestIssued, paymentsOf, qLineAmount, quotationStatus, revisionLabel,
} from './quotationCalc';

/** Customer link state (QTN-05.5, DEC-40). */
export type CustomerLinkView =
  | { state: 'NOT_FOUND'; message: string }
  | { state: 'CANCELLED'; message: string; issuerName: string; issuerPhone: string }
  | CustomerQuotationView;

export interface CustomerLineView {
  name: string;
  unit: string;
  qty: number;
  unitPrice: number;
  discount: number;
  amount: number;
  /** catalog line image snapshot (DEC-50) */
  image: string | null;
}
export interface CustomerSlipView {
  amount: number;
  at: string;
  /** SUBMITTED | CONFIRMED | REJECTED */
  status: string;
  /** Thai status text; REJECTED → "ไม่ผ่านการตรวจ: {reason}"; Admin entry → "ร้านบันทึกการชำระ" */
  statusText: string;
}
export interface CustomerQuotationView {
  state: 'ACTIVE' | 'EXPIRED';
  /** "ใบเสนอราคาหมดอายุ กรุณาติดต่อร้าน" for EXPIRED */
  banner: string | null;
  status: QuotationStatus;
  number: string;
  revision: number;
  /** "number" or "number-R{n}" */
  label: string;
  /** "ปรับปรุงครั้งที่ {n} เมื่อ {date}" when revision > 0 */
  revisionNotice: string | null;
  revisionDate: DateStr | null;
  firstIssueDate: DateStr | null;
  validUntil: DateStr | null;
  vatType: 'VAT' | 'NONVAT';
  issuer: { name: string; taxId: string; address: string; phone: string; logoLight: string | null; logoDark: string | null };
  /** customer block (never email) */
  customer: { name: string; address: string; phone: string; taxId: string };
  products: CustomerLineView[];
  installation: CustomerLineView[];
  totals: QTotals;
  whtOn: boolean;
  deposit: number;
  terms: string | null;
  bankText: string;
  confirmedTotal: number;
  balance: number;
  slips: CustomerSlipView[];
  /** upload control only while ISSUED or DEPOSIT_PAID */
  canUpload: boolean;
  /** "ดาวน์โหลด PDF" is offered (not on CANCELLED) */
  canDownloadPdf: boolean;
  pdfFileName: string;
  /** path of the link itself (the QR on the page encodes the full URL) */
  linkPath: string;
  privacyNotice: string;
  noindex: true;
}

const lineView = (l: QLine, amount: number): CustomerLineView => ({
  name: l.name, unit: l.unit, qty: l.qty, unitPrice: l.unitPrice, discount: l.discount, amount, image: l.image,
});

/**
 * Anonymous read model of S-15 for a token. Never exposes cost, internal note, email, other quotations or slip images.
 * Unknown/revoked token → NOT_FOUND "ไม่พบเอกสาร หรือ ลิงก์หมดอายุ" (identical for both).
 */
export function getCustomerLinkView(db: DB, token: string): CustomerLinkView {
  const t = (token ?? '').trim();
  const q: Quotation | undefined = t ? db.quotations.find((x) => x.token === t) : undefined;
  if (!q) return { state: 'NOT_FOUND', message: MSG.neutralLink };
  const rev = latestIssued(q);
  if (!rev) return { state: 'NOT_FOUND', message: MSG.neutralLink };
  const st = quotationStatus(db, q);
  const iss = rev.issuer ?? { name: '', taxId: '', address: '', phone: '', logoLight: null, logoDark: null, bankText: '' };
  if (st === 'CANCELLED') {
    return { state: 'CANCELLED', message: 'ใบเสนอราคานี้ถูกยกเลิก กรุณาติดต่อร้าน', issuerName: iss.name, issuerPhone: iss.phone };
  }
  const totals = rev.totals as QTotals;
  const paid = confirmedTotal(db, q);
  const amountOf = (l: QLine): number => qLineAmount(l);
  const slips: CustomerSlipView[] = paymentsOf(db, q)
    .filter((p) => p.status !== 'VOIDED')
    .sort((a, b) => (a.submittedAt < b.submittedAt ? -1 : 1))
    .map((p) => ({
      amount: p.status === 'CONFIRMED' ? (p.confirmedAmount ?? p.claimedAmount) : p.claimedAmount,
      at: p.submittedAt,
      status: p.status,
      statusText:
        p.status === 'REJECTED' ? `ไม่ผ่านการตรวจ: ${p.reason}`
        : p.status === 'CONFIRMED' ? (p.source === 'ADMIN' ? 'ร้านบันทึกการชำระ' : 'ยืนยันแล้ว')
        : 'รอร้านตรวจสอบ',
    }));
  const label = revisionLabel(q, rev.revision);
  return {
    state: st === 'EXPIRED' ? 'EXPIRED' : 'ACTIVE',
    banner: st === 'EXPIRED' ? 'ใบเสนอราคาหมดอายุ กรุณาติดต่อร้าน' : null,
    status: st, number: q.number as string, revision: rev.revision, label,
    revisionNotice: rev.revision > 0 ? `ปรับปรุงครั้งที่ ${rev.revision} เมื่อ ${fmtDateBE(rev.revisionDate)}` : null,
    revisionDate: rev.revisionDate, firstIssueDate: q.firstIssueDate, validUntil: rev.validUntil, vatType: rev.vatType,
    issuer: { name: iss.name, taxId: iss.taxId, address: iss.address, phone: iss.phone, logoLight: iss.logoLight, logoDark: iss.logoDark },
    customer: { name: rev.customer.name, address: rev.customer.address, phone: rev.customer.phone, taxId: rev.customer.taxId },
    products: rev.products.map((l) => lineView(l, amountOf(l))),
    installation: rev.installation.map((l) => lineView(l, amountOf(l))),
    totals, whtOn: rev.whtOn, deposit: rev.deposit, terms: rev.terms, bankText: iss.bankText, confirmedTotal: paid,
    balance: Math.max(0, Math.round((totals.payable - paid) * 100) / 100), slips,
    canUpload: st === 'ISSUED' || st === 'DEPOSIT_PAID', canDownloadPdf: true, pdfFileName: `${label}.pdf`,
    linkPath: `/q/${t}`, privacyNotice: db.settings.business[q.warehouse].privacyNotice, noindex: true,
  };
}

