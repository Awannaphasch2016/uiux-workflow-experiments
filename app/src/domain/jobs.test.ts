import { describe, expect, it } from 'vitest';
import { createEmptyDB } from './emptyDb';
import { err } from './testutil';
import { adminCtx, ctxOf, fakeSlip, fxCatLM, fxJob, fxQtVat, fxQtVatDp, fxSurvey1, productBySku, withClock } from './fixtures';
import {
  convertSurveyToQuotation, createSurvey, deleteSurvey, getSurvey, saveSurvey, surveyTotals,
} from './surveys';
import {
  cancelWorkOrder, completeWorkOrder, completionPreview, createWorkOrderFromQuotation, createWorkOrderFromSurvey, getTechnicianLinkView,
  getWorkOrder, listWorkOrders, printDeliveryNote, regenerateWorkOrderToken, reopenWorkOrder, syncWorkOrderFromQuotation, updateWorkOrder,
} from './workorders';
import { addQuotationLine, getQuotation, issueQuotation, reviseQuotation, updateQuotationLine } from './quotations';
import { confirmPayment, reversePaymentDecision, uploadSlip } from './payments';
import { getMoneyReport } from './reports';
import { eraseCustomer, eraseRecord } from './pdpa';
import { getCustomerLinkView } from './customerLink';
import { listAudit } from './audit';
import { onHand } from './stock';
import type { DB } from './types';

const fresh = (clock = '2026-12-05T10:00:00+07:00'): DB => {
  const db = createEmptyDB(clock);
  fxCatLM(db);
  return db;
};
const lm = (db: DB) => adminCtx(db, 'LM');
const qty = (db: DB, sku: string): number => onHand(db, productBySku(db, 'LM', sku).id);
const wo = (db: DB, id: string) => db.workOrders.find((w) => w.id === id)!;

describe('AT-SRV-01/02/03 surveys', () => {
  it('SRV-01: numbering, validation, photo cap, delete rules, autosave audit', () => {
    const db = fresh();
    const staff = ctxOf(db, 'staff_lm', 'LM');
    const led = productBySku(db, 'LM', 'LM-LED-01');
    const s = createSurvey(db, staff, { customerName: 'คุณทดสอบ', phone: '081-234-5678', address: '99 ถ.ทดสอบ', items: [{ productId: led.id, qty: 5 }] });
    expect(s.number).toBe('SV-LM-2569-0001');
    expect(s.phone).toBe('0812345678');
    expect(err(() => createSurvey(db, staff, { customerName: 'x', address: 'y', mapLink: 'abc' })).field).toBe('mapLink');
    expect(err(() => createSurvey(db, staff, { customerName: 'x', address: 'y', phone: '12345' })).field).toBe('phone');
    expect(err(() => createSurvey(db, staff, { customerName: '', address: 'y' })).field).toBe('customerName');
    const photos = Array.from({ length: 31 }, (_, i) => ({ name: `p${i}`, dataUrl: 'data:image/jpeg;base64,AAAA' }));
    expect(err(() => createSurvey(db, staff, { customerName: 'x', address: 'y', photos })).message).toBe('สูงสุด 30 รูปต่อบันทึก');
    // autosave is not audited, manual save is
    const n = db.audit.length;
    saveSurvey(db, staff, s.id, { customerName: 'คุณทดสอบ2', address: 'a', items: [] }, { autosave: true });
    expect(db.audit.length).toBe(n);
    saveSurvey(db, staff, s.id, { customerName: 'คุณทดสอบ3', address: 'a', items: [] });
    expect(db.audit.length).toBe(n + 1);
    // delete rules: staff cannot delete admin's draft; creator can
    const adminSurvey = createSurvey(db, lm(db), { customerName: 'A', address: 'a' });
    expect(err(() => deleteSurvey(db, staff, adminSurvey.id)).code).toBe('FORBIDDEN');
    deleteSurvey(db, lm(db), adminSurvey.id);
    deleteSurvey(db, staff, s.id);
    expect(db.surveys).toHaveLength(0);
    // staff_bs cannot reach surveys at all
    expect(err(() => createSurvey(db, ctxOf(db, 'staff_bs', 'BS'), { customerName: 'x', address: 'y' })).code).toBe('NOT_FOUND');
  });
  it('SRV-02 totals per product/category, tags', () => {
    const db = fresh();
    const s = fxSurvey1(db);
    const v = getSurvey(db, lm(db), s.id);
    expect(v.totals.byProduct.map((t) => t.label)).toEqual(['LED strip 24V 20 เมตร', 'Controller RGB 2 ตัว', 'หม้อแปลง 12V 2 ตัว']);
    expect(v.totals.byCategory.map((t) => t.label)).toEqual(['LED strip 20 เมตร', 'Controller 2 ตัว', 'Transformer 2 ตัว']);
    expect(v.photos.every((p) => p.itemIds.length >= 1)).toBe(true);
    expect(v.items.find((i) => i.name === 'LED strip 24V' && i.qty === 10)!.photoIds).toHaveLength(2);
    // units are never mixed
    const mixed = surveyTotals(db, { items: [
      { id: '1', productId: null, name: 'สาย', categoryId: null, qty: 2, unit: 'เมตร', note: '' },
      { id: '2', productId: null, name: 'สาย', categoryId: null, qty: 3, unit: 'ม้วน', note: '' },
    ] });
    expect(mixed.byProduct.map((t) => t.label)).toEqual(['สาย 2 เมตร', 'สาย 3 ม้วน']);
  });
  it('SRV-03 convert → draft quotation with flagged lines; staff then read-only', () => {
    const db = fresh();
    const s = fxSurvey1(db);
    const c = lm(db);
    const q = convertSurveyToQuotation(db, c, s.id, { vatType: 'VAT' });
    const names = q.current.products.map((l) => [l.name, l.qty, l.unitPrice, l.needsPrice]);
    expect(names).toEqual([['LED strip 24V', 20, 700, false], ['Controller RGB', 2, 2000, false], ['หม้อแปลง 12V', 2, 0, true]]);
    expect(q.current.installation.map((l) => [l.name, l.unitPrice, l.needsPrice])).toEqual([['ค่าติดตั้ง', 0, true]]);
    expect(q.current.customer).toMatchObject({ name: 'คุณทดสอบ', type: 'INDIVIDUAL', phone: '0812345678' });
    expect(err(() => issueQuotation(db, c, q.id)).fields?.filter((f) => f.message === 'ต้องใส่ราคา')).toHaveLength(2);
    const tr = q.current.products[2];
    expect(err(() => updateQuotationLine(db, c, q.id, 'products', tr.id, { unitPrice: 0 })).message).toBe('ให้ฟรี?');
    updateQuotationLine(db, c, q.id, 'products', tr.id, { unitPrice: 1000 });
    updateQuotationLine(db, c, q.id, 'installation', q.current.installation[0].id, { unitPrice: 5000 });
    expect(issueQuotation(db, c, q.id).status).toBe('ISSUED');
    const staff = ctxOf(db, 'staff_lm', 'LM');
    expect(getSurvey(db, staff, s.id)).toMatchObject({ status: 'CONVERTED', canEdit: false, canDelete: false });
    expect(err(() => saveSurvey(db, staff, s.id, { customerName: 'x', address: 'y' })).code).toBe('BLOCKED');
    expect(saveSurvey(db, c, s.id, { customerName: 'ignored', address: 'ignored', notes: 'หมายเหตุใหม่' }).customerName).toBe('คุณทดสอบ');
    expect(err(() => convertSurveyToQuotation(db, c, s.id, { vatType: 'VAT' })).message).toBe('มีใบเสนอราคาจากบันทึกนี้แล้ว สร้างใหม่?');
    convertSurveyToQuotation(db, c, s.id, { vatType: 'NONVAT', confirmAgain: true });
    expect(db.quotations).toHaveLength(2);
  });
});

describe('AT-SRV-04 work orders', () => {
  it('(a)(b)(c) one WO per quotation, validation, technician view without prices', () => {
    const db = fresh();
    const { quotation, workOrder } = fxJob(db);
    const c = lm(db);
    expect(workOrder.number).toBe('WO-LM-2569-0001');
    expect(err(() => createWorkOrderFromQuotation(db, c, quotation.id, { appointmentDate: '2026-12-12' })).message).toBe(`มีใบงาน ${workOrder.number} แล้ว`);
    const v = getWorkOrder(db, c, workOrder.id);
    expect(JSON.stringify(v)).not.toMatch(/price|ราคา|unitPrice/i);
    expect(err(() => updateWorkOrder(db, c, workOrder.id, { customerName: 'x', address: '', appointmentDate: '2026-12-10' })).field).toBe('address');
    const past = updateWorkOrder(db, c, workOrder.id, { customerName: 'คุณงาน', address: 'a', appointmentDate: '2026-12-01' });
    expect(past.warnings).toEqual(['วันนัดผ่านมาแล้ว']);
    const view = getTechnicianLinkView(db, db.workOrders[0].token!);
    expect(view).toMatchObject({ state: 'VIEW', status: 'SCHEDULED', callHref: 'tel:0899999999', noindex: true });
    const json = JSON.stringify(view);
    expect(json).not.toMatch(/ช่าง เอ|price|unitPrice|cost/i); // no technician names, no prices
    expect(err(() => getWorkOrder(db, ctxOf(db, 'staff_bs', 'BS'), workOrder.id)).code).toBe('NOT_FOUND');
    expect(getWorkOrder(db, ctxOf(db, 'staff_lm', 'LM'), workOrder.id).canEdit).toBe(false);
    expect(listWorkOrders(db, ctxOf(db, 'staff_lm', 'LM')).items).toHaveLength(1);
  });
  it('(e) revision banner and sync; (f) cancel → link message, no DN, new WO allowed', () => {
    const db = fresh();
    const { quotation, workOrder } = fxJob(db);
    const c = lm(db);
    reviseQuotation(db, c, quotation.id);
    const ctlLine = getQuotation(db, c, quotation.id).draft!.products[1];
    updateQuotationLine(db, c, quotation.id, 'products', ctlLine.id, { qty: 3 });
    issueQuotation(db, c, quotation.id);
    expect(getWorkOrder(db, c, workOrder.id).revisionBanner).toBe('ใบเสนอราคาแก้ไขเป็น R1');
    expect(getWorkOrder(db, c, workOrder.id).items.find((i) => i.name === 'Controller RGB')!.qty).toBe(2); // never automatic
    const synced = syncWorkOrderFromQuotation(db, c, workOrder.id);
    expect(synced.items.find((i) => i.name === 'Controller RGB')!.qty).toBe(3);
    expect(synced.revisionBanner).toBeNull();
    // (f)
    printDeliveryNote(db, c, workOrder.id);
    cancelWorkOrder(db, c, workOrder.id, 'ลูกค้าเลื่อน');
    expect(getTechnicianLinkView(db, db.workOrders[0].token!)).toMatchObject({ state: 'VIEW', cancelledMessage: 'ใบงานนี้ถูกยกเลิก' });
    expect(err(() => printDeliveryNote(db, c, workOrder.id)).code).toBe('BLOCKED');
    expect(db.workOrders[0].dnNumber).toBe('DN-LM-2569-0001'); // printed DN keeps its number
    const again = createWorkOrderFromQuotation(db, c, quotation.id, { appointmentDate: '2026-12-12' });
    expect(again.number).toBe('WO-LM-2569-0002');
  });
  it('(g) link expiry 30 days after completion, reopen revives it', () => {
    const db = fresh();
    const { workOrder } = fxJob(db);
    const c = lm(db);
    completeWorkOrder(db, c, workOrder.id);
    const token = db.workOrders[0].token!;
    withClock(db, '2027-01-04', '10:00', () => expect(getTechnicianLinkView(db, token).state).toBe('VIEW'));
    db.clockOverride = '2027-01-05T10:00:00+07:00';
    expect(getTechnicianLinkView(db, token)).toEqual({ state: 'NOT_FOUND', message: 'ไม่พบเอกสาร หรือ ลิงก์หมดอายุ' });
    reopenWorkOrder(db, c, workOrder.id, 'แก้ไขงาน');
    expect(getTechnicianLinkView(db, token).state).toBe('VIEW');
  });
  it('(h) WO from a survey has no quotation and revenue 0', () => {
    const db = fresh();
    const s = fxSurvey1(db);
    const c = lm(db);
    // stock for the items
    const w = createWorkOrderFromSurvey(db, c, s.id, { appointmentDate: '2026-12-08' });
    expect(w.quotationId).toBeNull();
    expect(getSurvey(db, c, s.id).status).toBe('CONVERTED');
    expect(w.items.map((i) => i.name)).toContain('หม้อแปลง 12V');
  });
  it('(i) reversing the deposit payment keeps the WO and warns; token regeneration', () => {
    const db = fresh();
    const { quotation, workOrder } = fxJob(db);
    const c = lm(db);
    const pay = db.payments.find((p) => p.quotationId === quotation.id)!;
    const r = reversePaymentDecision(db, c, pay.id, 'ผิดพลาด');
    expect(r.quotation.status).toBe('ISSUED');
    expect(r.warning).toBe(`มีใบงาน ${workOrder.number} แล้ว`);
    expect(getWorkOrder(db, c, workOrder.id).status).toBe('SCHEDULED');
    const old = db.workOrders[0].token!;
    regenerateWorkOrderToken(db, c, workOrder.id);
    expect(getTechnicianLinkView(db, old).state).toBe('NOT_FOUND');
    expect(getTechnicianLinkView(db, db.workOrders[0].token!).state).toBe('VIEW');
  });
  it('(k) completing discards an open draft revision and blocks Revise', () => {
    const db = fresh();
    const { quotation, workOrder } = fxJob(db);
    const c = lm(db);
    reviseQuotation(db, c, quotation.id);
    expect(completionPreview(db, c, workOrder.id).draftRevisionWarning).toBe('ร่างแก้ไข R1 จะถูกยกเลิก');
    completeWorkOrder(db, c, workOrder.id);
    const q = getQuotation(db, c, quotation.id);
    expect(q.draft).toBeNull();
    expect(q.actions.blockedReasons.revise).toBe('งานปิดแล้ว ต้องเปิดงานใหม่ก่อนแก้ไข');
    expect(err(() => reviseQuotation(db, c, quotation.id)).message).toBe('งานปิดแล้ว ต้องเปิดงานใหม่ก่อนแก้ไข');
  });
});

describe('AT-SRV-05 DN and AT-SRV-06 completion', () => {
  it('DN has the WO number part, no prices, two signature lines', () => {
    const db = fresh();
    const { workOrder } = fxJob(db);
    const dn = printDeliveryNote(db, lm(db), workOrder.id);
    expect(dn.dnNumber).toBe('DN-LM-2569-0001');
    expect(dn.signatureLines).toHaveLength(2);
    expect(JSON.stringify(dn)).not.toMatch(/price/i);
  });
  it('(a)-(d) insufficient stock, complete, reopen, complete again', () => {
    const db = fresh();
    const { workOrder } = fxJob(db);
    const c = lm(db);
    const led = db.workOrders[0].items.find((i) => i.name === 'LED strip 24V')!;
    const base = { customerName: 'คุณงาน', address: '5 ถ.งาน', appointmentDate: '2026-12-10' };
    updateWorkOrder(db, c, workOrder.id, { ...base, items: [{ id: led.id, productId: led.productId, qty: 60 }, ...db.workOrders[0].items.slice(1).map((i) => ({ id: i.id, productId: i.productId, qty: i.qty }))] });
    const e = err(() => completeWorkOrder(db, c, workOrder.id));
    expect(e.code).toBe('INSUFFICIENT_STOCK');
    expect(e.shortages?.[0]).toMatchObject({ name: 'LED strip 24V', available: 50, required: 60 });
    expect(e.message).toContain('ขาด 10 เมตร');
    expect(wo(db, workOrder.id).status).toBe('SCHEDULED');
    expect(qty(db, 'LM-LED-01')).toBe(50);
    updateWorkOrder(db, c, workOrder.id, { ...base, items: [{ id: led.id, productId: led.productId, qty: 20 }, ...db.workOrders[0].items.slice(1).map((i) => ({ id: i.id, productId: i.productId, qty: i.qty }))] });
    // (b)
    completeWorkOrder(db, c, workOrder.id);
    expect([qty(db, 'LM-LED-01'), qty(db, 'LM-CTL-01'), qty(db, 'LM-TRF-01')]).toEqual([30, 3, 3]);
    const dec = { kind: 'month', month: '2026-12' } as const;
    const rep = getMoneyReport(db, c, { kind: 'day', date: '2026-12-05' });
    expect(rep.rows[0]).toMatchObject({ kind: 'JOB', jobProductRevenue: 20000, jobInstallRevenue: 10000, cogs: 12000, profit: 18000 });
    expect(rep.totals.job).toEqual({ productRevenue: 20000, installRevenue: 10000, cogs: 12000, profit: 18000 });
    expect(rep.totals.net).toBe(30000);
    // (c) reopen
    reopenWorkOrder(db, c, workOrder.id, 'ต้องแก้ไข');
    expect([qty(db, 'LM-LED-01'), qty(db, 'LM-CTL-01'), qty(db, 'LM-TRF-01')]).toEqual([50, 5, 5]);
    const after = getMoneyReport(db, c, { kind: 'day', date: '2026-12-05' });
    expect(after.rows.map((r) => [r.kind, r.jobProductRevenue, r.jobInstallRevenue, r.cogs, r.profit])).toEqual([
      ['JOB', 20000, 10000, 12000, 18000], ['JOB_REOPEN', -20000, -10000, -12000, -18000],
    ]);
    expect(getMoneyReport(db, c, dec).totals.job.profit).toBe(0);
    // (d) complete again
    completeWorkOrder(db, c, workOrder.id);
    expect(getMoneyReport(db, c, dec).totals.job.profit).toBe(18000);
    expect(getMoneyReport(db, c, dec).rows.filter((r) => r.kind === 'JOB')).toHaveLength(2);
    expect(wo(db, workOrder.id).revenueSnapshot).toMatchObject({ productRevenue: 20000, installRevenue: 10000 });
  });
});

describe('AT-COM-07 PDPA erasure and AT-COM-04 audit', () => {
  it('(b) erase an EXPIRED quotation without payments', () => {
    const db = fresh('2026-12-01T10:00:00+07:00');
    const q = fxQtVat(db, { issueDate: '2026-12-01' });
    const c = lm(db);
    const before = getQuotation(db, c, q.id).current.totals;
    db.clockOverride = '2027-01-05T10:00:00+07:00';
    const token = db.quotations[0].token!;
    const r = eraseRecord(db, c, { kind: 'quotation', id: q.id });
    expect(r.erasedFields).toContain('customer.name');
    const v = getQuotation(db, c, q.id);
    expect(v.current.customer).toMatchObject({ name: 'ลบตามคำขอ', phone: 'ลบตามคำขอ', address: 'ลบตามคำขอ', email: 'ลบตามคำขอ', taxId: 'ลบตามคำขอ' });
    expect(v.current.totals).toEqual(before);
    expect(getCustomerLinkView(db, token).state).toBe('NOT_FOUND');
    const create = db.audit.find((a) => a.entity === 'quotation' && a.action === 'create')!;
    expect(JSON.stringify(create.after)).toContain('ลบตามคำขอ');
    expect(JSON.stringify(create.after)).not.toContain('บริษัท ตัวอย่าง');
    const entry = db.audit.find((a) => a.entity === 'erasure')!;
    expect(JSON.stringify(entry)).not.toContain('บริษัท ตัวอย่าง');
    expect(JSON.stringify(entry.after)).toContain('customer.name');
  });
  it('(c)(d)(e) retention blocks', () => {
    const db = fresh('2026-12-01T10:00:00+07:00');
    const job = fxJob(db);
    const dp = fxQtVatDp(db, '0812345678');
    const survey = fxSurvey1(db);
    const c = lm(db);
    db.clockOverride = '2027-01-05T10:00:00+07:00';
    expect(err(() => eraseRecord(db, c, { kind: 'quotation', id: job.quotation.id })).message).toBe('ต้องเก็บไว้ตามระยะเวลาทางบัญชี');
    expect(err(() => eraseRecord(db, c, { kind: 'workOrder', id: job.workOrder.id })).message).toBe('ต้องเก็บไว้ตามระยะเวลาทางบัญชี');
    const res = eraseCustomer(db, c, { phone: '081-234-5678' });
    expect(res.erased.map((e) => e.kind)).toEqual(['survey']);
    expect(res.blocked).toHaveLength(1);
    expect(res.blocked[0]).toMatchObject({ kind: 'quotation', id: dp.id, reason: 'มีการชำระเงินที่ยืนยันแล้วภายใน 5 ปี' });
    expect(db.surveys.find((s) => s.id === survey.id)).toMatchObject({ customerName: 'ลบตามคำขอ', photos: [], erased: true });
    // after completion the WO is still refused
    completeWorkOrder(db, c, job.workOrder.id);
    expect(err(() => eraseRecord(db, c, { kind: 'workOrder', id: job.workOrder.id })).code).toBe('BLOCKED');
  });
  it('audit log: filters, newest first, no mutation API; entries carry user and before/after', () => {
    const db = fresh('2026-12-01T10:00:00+07:00');
    const q = fxQtVat(db, { issueDate: '2026-12-01' });
    const c = lm(db);
    const all = listAudit(db, c);
    expect(all.items[0].at >= all.items.at(-1)!.at).toBe(true);
    expect(all.items.every((e) => e.userName.length > 0)).toBe(true);
    const issue = listAudit(db, c, { entity: 'quotation', action: 'issue' });
    expect(issue.total).toBe(1);
    expect(issue.items[0].entityId).toBe(q.id);
    expect(issue.items[0].before).toEqual({ status: 'DRAFT' });
    uploadSlip(db, { token: db.quotations[0].token!, file: fakeSlip(), amount: 5 });
    confirmPayment(db, c, db.payments[0].id);
    expect(listAudit(db, c, { userId: c.user.id, entity: 'payment' }).items.map((e) => e.action)).toContain('confirm');
    expect(db.audit.some((e) => e.userName === 'customer link')).toBe(true);
    void addQuotationLine;
  });
});
