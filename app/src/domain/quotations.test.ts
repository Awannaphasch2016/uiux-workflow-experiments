import { describe, expect, it } from 'vitest';
import { createEmptyDB } from './emptyDb';
import { err } from './testutil';
import { adminCtx, fakeSlip, fxCatBS, fxCatLM, fxQtBs, fxQtVat, fxQtVatDp, productBySku, withClock } from './fixtures';
import {
  addQuotationLine, addRefundNote, cancelQuotation, createQuotation, discardDraftRevision, getQuotation, issueQuotation, listQuotations,
  regenerateQuotationToken, reviseQuotation, updateQuotationDraft, updateQuotationLine, validateForIssue,
} from './quotations';
import { confirmPayment, listSlipsToVerify, recordPayment, rejectPayment, reversePaymentDecision, uploadSlip } from './payments';
import { getCustomerLinkView } from './customerLink';
import { createWorkOrderFromQuotation, cancelWorkOrder } from './workorders';
import { updateBusinessSettings } from './settings';
import { getHomeTiles } from './reports';
import type { DB, Quotation } from './types';

const fresh = (clock = '2026-12-01T10:00:00+07:00'): DB => {
  const db = createEmptyDB(clock);
  fxCatLM(db);
  return db;
};
const lm = (db: DB) => adminCtx(db, 'LM');
const upload = (db: DB, q: Quotation, amount: number, file = fakeSlip()) => uploadSlip(db, { token: q.token as string, file, amount });
const slip = (db: DB, q: Quotation, amount: number) => {
  const r = upload(db, q, amount);
  if (!r.ok) throw new Error(r.message);
  return r.payment.id;
};
const get = (db: DB, q: Quotation) => getQuotation(db, lm(db), q.id);

describe('QTN-03 calculation (AT-QTN-01 / 03)', () => {
  it('AT-QTN-01 products 20,000 + VAT 1,400; installation 10,000 + 700; WHT 300; payable 31,800', () => {
    const db = fresh();
    const q = fxQtVat(db);
    const t = get(db, q).current.totals;
    expect(t).toEqual({ productsSubtotal: 20000, installationSubtotal: 10000, productsVat: 1400, installationVat: 700, wht: 300, payable: 31800 });
    expect(get(db, q).status).toBe('ISSUED');
    expect(q.number).toBe('QT-LM-V-2569-0001');
  });
  it('AT-QTN-03 (a)(b)(c)', () => {
    const db = fresh();
    const q = fxQtVat(db, { draft: true });
    const c = lm(db);
    expect(get(db, q).current.totals.payable).toBe(31800);
    expect(updateQuotationDraft(db, c, q.id, { vatType: 'NONVAT' }).current.totals.payable).toBe(29700);
    expect(updateQuotationDraft(db, c, q.id, { whtOn: false }).current.totals.payable).toBe(30000);
    // (b) customer type switches reset WHT
    expect(updateQuotationDraft(db, c, q.id, { customer: { type: 'INDIVIDUAL' } }).current.whtOn).toBe(false);
    expect(updateQuotationDraft(db, c, q.id, { customer: { type: 'JURISTIC' } }).current.whtOn).toBe(true);
    // (c) rounding with a 3,333.33 installation line
    const q2 = fxQtVat(db, { draft: true });
    const v = get(db, q2).current.installation[0];
    const t = updateQuotationLine(db, c, q2.id, 'installation', v.id, { unitPrice: 3333.33 }).current.totals;
    expect([t.installationVat, t.wht]).toEqual([233.33, 100]);
  });
  it('AT-QTN-04 snapshot lines; free text units come from the Units list', () => {
    const db = fresh();
    const c = lm(db);
    const q = fxQtVat(db, { draft: true });
    const p = productBySku(db, 'LM', 'LM-LED-01');
    const v = addQuotationLine(db, c, q.id, 'products', { productId: p.id, qty: 3 });
    const line = v.current.products.at(-1)!;
    expect([line.name, line.unitPrice, line.unit]).toEqual(['LED strip 24V', 700, 'เมตร']);
    p.listPrice = 999;
    p.name = 'Renamed';
    const after = get(db, q).current.products.at(-1)!;
    expect([after.name, after.unitPrice]).toEqual(['LED strip 24V', 700]);
    expect(err(() => addQuotationLine(db, c, q.id, 'products', { name: 'x', unit: 'กล่อง' })).field).toBe('unit');
    expect(err(() => addQuotationLine(db, c, q.id, 'products', { name: 'x', unit: 'ชิ้น', qty: 1.5 })).field).toBe('qty');
  });
});

describe('AT-QTN-13 issue checks and AT-QTN-02 numbering', () => {
  it('each failing check carries its field message', () => {
    const db = fresh();
    const c = lm(db);
    const empty = createQuotation(db, c, { vatType: 'VAT', customer: { name: 'ก', type: 'INDIVIDUAL' } });
    expect(err(() => issueQuotation(db, c, empty.id)).field).toBe('lines');
    const q = fxQtVat(db, { draft: true });
    const draft = () => db.quotations.find((x) => x.id === q.id)!.draft!;
    // tax id removed
    updateQuotationDraft(db, c, q.id, { customer: { taxId: '' } });
    expect(validateForIssue(db, 'LM', draft()).map((e) => e.field)).toContain('customer.taxId');
    updateQuotationDraft(db, c, q.id, { customer: { taxId: '0105556000017' } });
    // discount 10,000.01 on Item A (2 × 5,000)
    const a = get(db, q).current.products[0];
    updateQuotationLine(db, c, q.id, 'products', a.id, { discount: 10000.01 });
    expect(err(() => issueQuotation(db, c, q.id)).fields?.map((e) => e.field)).toContain('products[0].discount');
    updateQuotationLine(db, c, q.id, 'products', a.id, { discount: 500 });
    // deposit at 31,800.00
    updateQuotationDraft(db, c, q.id, { deposit: 31800 });
    expect(err(() => issueQuotation(db, c, q.id)).field).toBe('deposit');
    updateQuotationDraft(db, c, q.id, { deposit: 10000 });
    // line amount > 9,999,999.99
    const big = addQuotationLine(db, c, q.id, 'products', { name: 'big', unit: 'ชิ้น', qty: 2, unitPrice: 9999999.99 });
    expect(err(() => issueQuotation(db, c, q.id)).fields?.map((e) => e.message)).toContain('ยอดต่อรายการเกิน 9,999,999.99');
    const bigLine = big.current.products.at(-1)!;
    updateQuotationLine(db, c, q.id, 'products', bigLine.id, { qty: 1 }); // 9,999,999.99 is allowed
    // flagged line
    const flagged = addQuotationLine(db, c, q.id, 'products', { name: 'flag', unit: 'ชิ้น' });
    const flaggedLine = db.quotations.find((x) => x.id === q.id)!.draft!.products.at(-1)!;
    flaggedLine.needsPrice = true;
    expect(err(() => issueQuotation(db, c, q.id)).fields?.map((e) => e.message)).toContain('ต้องใส่ราคา');
    expect(err(() => updateQuotationLine(db, c, q.id, 'products', flaggedLine.id, { unitPrice: 0 })).message).toBe('ให้ฟรี?');
    updateQuotationLine(db, c, q.id, 'products', flaggedLine.id, { unitPrice: 0 }, { confirmFree: true });
    void flagged;
    // remove the extra lines → valid
    db.quotations.find((x) => x.id === q.id)!.draft!.products = draft().products.slice(0, 2);
    // issuer data cleared → blocked
    const saved = { ...db.settings.business.LM };
    updateBusinessSettings(db, c, 'LM', { issuerName: '', address: '', phone: '' });
    expect(err(() => issueQuotation(db, c, q.id)).message).toBe('กรุณาตั้งค่าข้อมูลผู้ออกเอกสาร');
    updateBusinessSettings(db, c, 'LM', { issuerName: saved.issuerName, address: saved.address, phone: saved.phone });
    const issued = issueQuotation(db, c, q.id);
    expect(issued.validUntil).toBe('2026-12-31');
    withClock(db, '2026-12-31', '23:59', () => expect(get(db, q).status).toBe('ISSUED'));
    withClock(db, '2027-01-01', '00:00', () => expect(get(db, q).status).toBe('EXPIRED'));
  });
  it('AT-QTN-02 numbering never reused, yearly reset', () => {
    const db = fresh();
    const c = lm(db);
    const a = fxQtVat(db);
    const b = fxQtVat(db);
    const n = fxQtVat(db, { nonVat: true });
    expect([a.number, b.number, n.number]).toEqual(['QT-LM-V-2569-0001', 'QT-LM-V-2569-0002', 'QT-LM-N-2569-0001']);
    cancelQuotation(db, c, b.id, 'ยกเลิก');
    expect(fxQtVat(db).number).toBe('QT-LM-V-2569-0003');
    db.clockOverride = '2027-01-02T10:00:00+07:00';
    expect(fxQtVat(db).number).toBe('QT-LM-V-2570-0001');
    const rows = listQuotations(db, c, { status: 'CANCELLED' });
    expect(rows.items).toHaveLength(1);
  });
});

describe('AT-NFR-13b expiry at the Bangkok day boundary', () => {
  it('ISSUED at 23:59, EXPIRED from 00:00 Asia/Bangkok (17:00 UTC)', () => {
    const db = fresh('2026-10-31T10:00:00+07:00');
    const q = fxQtVat(db);
    expect(get(db, q).validUntil).toBe('2026-11-30');
    db.clockOverride = '2026-11-30T23:59:00+07:00';
    expect(get(db, q).status).toBe('ISSUED');
    db.clockOverride = '2026-11-30T17:00:00Z';
    expect(get(db, q).status).toBe('EXPIRED');
  });
});

describe('customer link (QTN-05, DEC-40)', () => {
  it('read model hides internal data; revoked == unknown; expired; cancelled', () => {
    const db = fresh();
    const c = lm(db);
    const q = fxQtVat(db, { draft: true });
    updateQuotationDraft(db, c, q.id, { internalNote: 'ลับมาก', customer: { email: 'secret@example.com' } });
    withClock(db, '2026-12-01', '10:00', () => issueQuotation(db, c, q.id));
    const qq = db.quotations.find((x) => x.id === q.id)!;
    const v = getCustomerLinkView(db, qq.token!);
    expect(v.state).toBe('ACTIVE');
    const json = JSON.stringify(v);
    expect(json).not.toMatch(/ลับมาก|secret@example\.com|internalNote|unitCost|cost/i);
    expect(v).toMatchObject({ canUpload: true, canDownloadPdf: true, pdfFileName: 'QT-LM-V-2569-0001.pdf', noindex: true });
    // regenerate
    const old = qq.token!;
    regenerateQuotationToken(db, c, q.id);
    expect(getCustomerLinkView(db, old)).toEqual(getCustomerLinkView(db, 'random-unknown-token'));
    expect(getCustomerLinkView(db, old)).toEqual({ state: 'NOT_FOUND', message: 'ไม่พบเอกสาร หรือ ลิงก์หมดอายุ' });
    const fresh1 = db.quotations.find((x) => x.id === q.id)!;
    expect(getCustomerLinkView(db, fresh1.token!).state).toBe('ACTIVE');
    // expired
    db.clockOverride = '2027-01-01T10:00:00+07:00';
    expect(getCustomerLinkView(db, fresh1.token!)).toMatchObject({ state: 'EXPIRED', banner: 'ใบเสนอราคาหมดอายุ กรุณาติดต่อร้าน', canUpload: false });
    // cancelled
    cancelQuotation(db, c, q.id, 'ลูกค้ายกเลิก');
    expect(getCustomerLinkView(db, fresh1.token!)).toEqual({
      state: 'CANCELLED', message: 'ใบเสนอราคานี้ถูกยกเลิก กรุณาติดต่อร้าน', issuerName: 'บริษัท ลูมินอส จำกัด', issuerPhone: '053334444',
    });
  });
});

describe('AT-QTN-06 slip upload limits (DEC-59)', () => {
  it('attempts, duplicates, caps, F-18', () => {
    const db = fresh('2026-12-01T10:00:00+07:00');
    const c = lm(db);
    const q = fxQtVat(db, { issueDate: '2026-12-01' });
    const at = (time: string) => (db.clockOverride = `2026-12-01T${time}:00+07:00`);
    at('10:00');
    const f1 = fakeSlip();
    expect(upload(db, q, 10000, f1).ok).toBe(true); // attempt 1
    expect(listSlipsToVerify(db, c)).toHaveLength(1);
    expect(getHomeTiles(db, c)).toMatchObject({ slipsToVerify: 1 });
    expect(upload(db, q, 10000, f1)).toMatchObject({ ok: false, message: 'สลิปนี้ถูกส่งแล้ว' }); // attempt 2
    const big = { ...fakeSlip(), size: 12 * 1024 * 1024 };
    expect(upload(db, q, 10000, big)).toMatchObject({ ok: false, code: 'FILE_INVALID', message: 'ไฟล์ต้องเป็น JPG, PNG, HEIC หรือ PDF ไม่เกิน 10 MB' });
    for (let i = 0; i < 3; i++) expect(upload(db, q, 100).ok).toBe(true); // attempts 3-5 (big file did not count)
    at('10:05');
    expect(upload(db, q, 100)).toMatchObject({ ok: false, code: 'RATE_LIMIT', message: 'ส่งบ่อยเกินไป กรุณารอ 10 นาที' });
    at('10:20');
    for (let i = 0; i < 5; i++) expect(upload(db, q, 100).ok).toBe(true);
    at('10:31');
    expect(upload(db, q, 100).ok).toBe(true);
    expect(db.payments.filter((p) => p.status === 'SUBMITTED')).toHaveLength(10);
    expect(upload(db, q, 100)).toMatchObject({ ok: false, code: 'CAP', message: 'ส่งสลิปได้สูงสุด 10 ใบ กรุณาติดต่อร้าน' });
    // reject one → its file may be uploaded again
    const first = db.payments[0];
    rejectPayment(db, c, first.id, 'ภาพไม่ชัด');
    at('10:45');
    expect(upload(db, q, 10000, f1).ok).toBe(true);
    // (g) cancel with the page open, then a slip → F-18, nothing stored
    cancelQuotation(db, c, q.id, 'ยกเลิก');
    at('11:30');
    const n = db.payments.length;
    expect(upload(db, q, 100)).toMatchObject({ ok: false, code: 'CLOSED', message: 'ไม่สามารถส่งสลิปได้ สถานะใบเสนอราคาเปลี่ยนแล้ว' });
    expect(db.payments.length).toBe(n);
  });
  it('a slip sent after the token was revoked gets F-18', () => {
    const db = fresh();
    const q = fxQtVat(db);
    const old = q.token!;
    regenerateQuotationToken(db, lm(db), q.id);
    expect(uploadSlip(db, { token: old, file: fakeSlip(), amount: 10 })).toMatchObject({ ok: false, code: 'CLOSED' });
    expect(uploadSlip(db, { token: 'unknown', file: fakeSlip(), amount: 10 })).toMatchObject({ ok: false, code: 'NOT_FOUND' });
  });
});

describe('AT-QTN-10 lifecycle / AT-QTN-11 payments', () => {
  it('(a) confirm 10,000 → DEPOSIT_PAID, 21,800 → PAID (upload closed), overpay text', () => {
    const db = fresh();
    const c = lm(db);
    const q = fxQtVat(db);
    confirmPayment(db, c, slip(db, q, 10000));
    expect(get(db, q).status).toBe('DEPOSIT_PAID');
    confirmPayment(db, c, slip(db, q, 21800));
    const v = get(db, q);
    expect(v.status).toBe('PAID');
    expect(getCustomerLinkView(db, q.token!)).toMatchObject({ canUpload: false });
    const r = recordPayment(db, c, q.id, { method: 'CASH', amount: 500 });
    expect(r.quotation.overpaidText).toBe('ชำระเกิน 500.00');
  });
  it('(b) expiry evaluated on read; payment statuses never expire; payment on EXPIRED → DEPOSIT_PAID', () => {
    const db = fresh();
    const c = lm(db);
    const q = fxQtVat(db);
    db.clockOverride = '2027-01-02T10:00:00+07:00';
    expect(get(db, q).status).toBe('EXPIRED');
    recordPayment(db, c, q.id, { method: 'TRANSFER', amount: 10000 });
    expect(get(db, q).status).toBe('DEPOSIT_PAID');
    db.clockOverride = '2027-03-01T10:00:00+07:00';
    expect(get(db, q).status).toBe('DEPOSIT_PAID');
  });
  it('(c) cancel blocked by WO; refund due; refund notes', () => {
    const db = fresh();
    const c = lm(db);
    const q = fxQtVat(db);
    const pending = slip(db, q, 2000); // SUBMITTED before cancelling
    recordPayment(db, c, q.id, { method: 'CASH', amount: 10000 });
    const wo = createWorkOrderFromQuotation(db, c, q.id, { appointmentDate: '2026-12-10' });
    expect(err(() => cancelQuotation(db, c, q.id, 'x')).message).toBe(`ยกเลิกใบงาน ${wo.number} ก่อน`);
    cancelWorkOrder(db, c, wo.id, 'ยกเลิกงาน');
    expect(cancelQuotation(db, c, q.id, 'ยกเลิก').refundText).toBe('ต้องคืนเงิน 10,000.00');
    expect(err(() => recordPayment(db, c, q.id, { method: 'CASH', amount: 1 })).code).toBe('BLOCKED');
    expect(confirmPayment(db, c, pending, 2000).quotation.refundText).toBe('ต้องคืนเงิน 12,000.00');
    expect(addRefundNote(db, c, q.id, { amount: 5000, text: 'โอนคืนบางส่วน' }).refundText).toBe('ต้องคืนเงิน 7,000.00');
    expect(err(() => addRefundNote(db, c, q.id, { amount: 7000.01, text: 'x' })).field).toBe('amount');
    expect(addRefundNote(db, c, q.id, { amount: 7000, text: 'โอนคืนครบ' }).refundText).toBeNull();
  });
  it('(d) BS quotation offers no Create WO; LM deposit 0 offers it, deposit > 0 without payment does not', () => {
    const db = fresh();
    fxCatBS(db);
    expect(getQuotation(db, adminCtx(db, 'BS'), fxQtBs(db).id)).toMatchObject({ status: 'DEPOSIT_PAID', actions: { createWorkOrder: false } });
    const a = fxQtVat(db, { deposit: 0 });
    expect(get(db, a).actions.createWorkOrder).toBe(true);
    const b = fxQtVat(db);
    expect(get(db, b).actions.createWorkOrder).toBe(false);
    expect(err(() => createWorkOrderFromQuotation(db, lm(db), b.id, { appointmentDate: '2026-12-10' })).code).toBe('BLOCKED');
    // (j) with a WO the ISSUED quotation never expires
    createWorkOrderFromQuotation(db, lm(db), a.id, { appointmentDate: '2026-12-10' });
    db.clockOverride = '2027-01-05T10:00:00+07:00';
    expect(get(db, a).status).toBe('ISSUED');
  });
  it('AT-QTN-11 confirm with a different amount, reverse, reject, record, reverse entry', () => {
    const db = fresh();
    const c = lm(db);
    const q = fxQtVat(db);
    const id = slip(db, q, 10000);
    expect(confirmPayment(db, c, id, 9500).quotation.status).toBe('ISSUED');
    expect(err(() => reversePaymentDecision(db, c, id, '')).field).toBe('reason');
    expect(reversePaymentDecision(db, c, id, 'ผิดยอด').payment.status).toBe('SUBMITTED');
    expect(db.audit.some((a) => a.action === 'reverse')).toBe(true);
    rejectPayment(db, c, id, 'ไม่ตรงบัญชี');
    expect(getCustomerLinkView(db, q.token!)).toMatchObject({ slips: [{ statusText: 'ไม่ผ่านการตรวจ: ไม่ตรงบัญชี' }] });
    expect(reversePaymentDecision(db, c, id, 'ตรวจใหม่').payment.status).toBe('SUBMITTED');
    const rec = recordPayment(db, c, q.id, { method: 'CASH', amount: 10000 });
    expect(rec.payment.status).toBe('CONFIRMED');
    expect(rec.quotation.status).toBe('DEPOSIT_PAID');
    expect(getCustomerLinkView(db, q.token!)).toMatchObject({ slips: expect.arrayContaining([expect.objectContaining({ statusText: 'ร้านบันทึกการชำระ' })]) });
    const rev = reversePaymentDecision(db, c, rec.payment.id, 'บันทึกผิด');
    expect(rev.payment.status).toBe('VOIDED');
    expect(rev.quotation.status).toBe('ISSUED');
  });
});

describe('AT-QTN-12 revisions', () => {
  it('(a)(b)(c)(d)', () => {
    const db = fresh();
    const c = lm(db);
    const q = fxQtVatDp(db);
    db.clockOverride = '2026-12-05T10:00:00+07:00';
    expect(get(db, q).actions.revise).toBe(true);
    const draft = reviseQuotation(db, c, q.id);
    expect(draft.draft!.revision).toBe(1);
    expect(draft.actions.revise).toBe(false);
    expect(get(db, q).current.revision).toBe(0); // S-15 still shows the issued revision
    expect(err(() => reviseQuotation(db, c, q.id)).code).toBe('BLOCKED');
    expect(err(() => updateQuotationDraft(db, c, q.id, { vatType: 'NONVAT' })).code).toBe('BLOCKED');
    const inst = draft.draft!.installation[0];
    updateQuotationLine(db, c, q.id, 'installation', inst.id, { unitPrice: 12000 });
    updateQuotationDraft(db, c, q.id, { deposit: 33880 });
    expect(err(() => issueQuotation(db, c, q.id)).field).toBe('deposit');
    updateQuotationDraft(db, c, q.id, { deposit: 10000 });
    const v = issueQuotation(db, c, q.id);
    expect(v.current.totals).toMatchObject({ productsSubtotal: 20000, productsVat: 1400, installationSubtotal: 12000, installationVat: 840, wht: 360, payable: 33880 });
    expect([v.status, v.revisionDate, v.validUntil, v.firstIssueDate, v.displayNumber]).toEqual(['DEPOSIT_PAID', '2026-12-05', '2027-01-04', '2026-12-01', 'QT-LM-V-2569-0001-R1']);
    expect(v.revisions.map((r) => r.revision)).toEqual([0, 1]);
    expect(getCustomerLinkView(db, q.token!)).toMatchObject({ revisionNotice: 'ปรับปรุงครั้งที่ 1 เมื่อ 05/12/2569', pdfFileName: 'QT-LM-V-2569-0001-R1.pdf' });
    // (b) draft R2, discard, next draft is R2 again
    expect(reviseQuotation(db, c, q.id).draft!.revision).toBe(2);
    expect(discardDraftRevision(db, c, q.id).actions.revise).toBe(true);
    expect(reviseQuotation(db, c, q.id).draft!.revision).toBe(2);
  });
  it('(e) EXPIRED quotation: revise and issue → ISSUED with new validity', () => {
    const db = fresh();
    const c = lm(db);
    const q = fxQtVat(db, { issueDate: '2026-11-01' });
    db.clockOverride = '2026-12-05T10:00:00+07:00';
    expect(get(db, q).status).toBe('EXPIRED');
    reviseQuotation(db, c, q.id);
    const v = issueQuotation(db, c, q.id);
    expect([v.status, v.revisionDate, v.validUntil, v.firstIssueDate]).toEqual(['ISSUED', '2026-12-05', '2027-01-04', '2026-11-01']);
  });
});

