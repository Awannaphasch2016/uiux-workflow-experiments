import type { Ctx, DB, DateStr, QTotals, Quotation, Survey, User, WOItem, WorkOrder } from './types';
import { DomainError, MSG, Shortage, blocked, invalid, notFound } from './errors';
import { assertCan } from './permissions';
import { audit, mutating, nextNumber, nowIso, productById, scoped, todayOf, trim } from './core';
import { newId, randomToken } from './hash';
import { addDays, beYear } from './dates';
import { checkDate, checkMapLink, checkPhone, checkQty, checkText, dataUrlBytes } from './validation';
import { fmtQty } from './money';
import { activeWO, latestIssued, linkedWOs, quotationStatus } from './quotationCalc';
import { SurveyPhotoInput } from './surveys';
import { addMovement, allocateFifo, onHand, returnToLots, takeFromLots } from './stock';

export interface WOItemInput {
  id?: string;
  /** catalog product (LM) → name/unit from the product */
  productId?: string | null;
  /** free text */
  name?: string;
  unit?: string;
  qty: number;
  /** position note ≤ 200 */
  note?: string;
}
export interface WorkOrderInput {
  customerName: string;
  phone?: string;
  address: string;
  mapLink?: string;
  appointmentDate: DateStr;
  /** "HH:mm" */
  appointmentTime?: string | null;
  technicians?: string;
  /** at least 1; default: prefilled from the quotation Products part or the survey items */
  items?: WOItemInput[];
  method?: string;
  photos?: SurveyPhotoInput[];
  notes?: string;
}

export interface WorkOrderView {
  id: string;
  number: string;
  status: WorkOrder['status'];
  quotationId: string | null;
  quotationNumber: string | null;
  surveyId: string | null;
  customerName: string;
  phone: string;
  address: string;
  mapLink: string;
  appointmentDate: DateStr;
  appointmentTime: string | null;
  technicians: string;
  items: (WOItem & { archived: boolean })[];
  method: string;
  photos: { id: string; name: string; dataUrl: string }[];
  notes: string;
  /** Prices are never part of a WO. */
  completedAt: string | null;
  completionDate: DateStr | null;
  cancelReason: string;
  dnNumber: string | null;
  /** "ใบเสนอราคาแก้ไขเป็น R{n}" when the quotation was revised after the WO items were taken */
  revisionBanner: string | null;
  /** warnings such as "วันนัดผ่านมาแล้ว" */
  warnings: string[];
  /** "สินค้า {name} ถูกเก็บแล้ว" notices (DEC-56) */
  archivedNotices: string[];
  technicianLinkPath: string | null;
  technicianLinkExpiry: DateStr | null;
  canEdit: boolean;
  canComplete: boolean;
  canCancel: boolean;
  canReopen: boolean;
  canPrintDeliveryNote: boolean;
  canSyncFromQuotation: boolean;
  erased: boolean;
}

function toView(db: DB, viewer: User, w: WorkOrder): WorkOrderView {
  const q = w.quotationId ? db.quotations.find((x) => x.id === w.quotationId) : undefined;
  const rev = q ? latestIssued(q) : null;
  const admin = viewer.role === 'ADMIN';
  const scheduled = w.status === 'SCHEDULED';
  const stale = !!(rev && w.quotationRevision !== null && rev.revision !== w.quotationRevision);
  const items = w.items.map((i) => ({ ...i, archived: !!(i.productId && productById(db, i.productId)?.archived) }));
  return {
    id: w.id, number: w.number, status: w.status, quotationId: w.quotationId, quotationNumber: q?.number ?? null, surveyId: w.surveyId,
    customerName: w.customerName, phone: w.phone, address: w.address, mapLink: w.mapLink, appointmentDate: w.appointmentDate,
    appointmentTime: w.appointmentTime, technicians: w.technicians, items, method: w.method,
    photos: w.photos.map((p) => ({ ...p })), notes: w.notes, completedAt: w.completedAt, completionDate: w.completionDate,
    cancelReason: w.cancelReason, dnNumber: w.dnNumber,
    revisionBanner: stale && scheduled && rev ? `ใบเสนอราคาแก้ไขเป็น R${rev.revision}` : null,
    warnings: scheduled && w.appointmentDate < todayOf(db) ? ['วันนัดผ่านมาแล้ว'] : [],
    archivedNotices: items.filter((i) => i.archived).map((i) => `สินค้า ${i.name} ถูกเก็บแล้ว`),
    technicianLinkPath: admin && w.token ? `/w/${w.token}` : null,
    technicianLinkExpiry: admin ? w.tokenExpiryDate : null,
    canEdit: admin && scheduled && !w.erased, canComplete: admin && scheduled, canCancel: admin && scheduled,
    canReopen: admin && w.status === 'COMPLETED', canPrintDeliveryNote: admin && w.status !== 'CANCELLED',
    canSyncFromQuotation: admin && scheduled && stale, erased: w.erased,
  };
}

function buildItems(db: DB, items: WOItemInput[], existing: WorkOrder | null): WOItem[] {
  if (!items.length) throw invalid('ต้องมีรายการอย่างน้อย 1 รายการ', 'items');
  return items.map((it, i) => {
    const f = `items[${i}]`;
    const note = checkText(it.note, `${f}.note`, 'ตำแหน่ง', { max: 200 });
    if (it.productId) {
      const p = productById(db, it.productId);
      if (!p || p.warehouse !== 'LM') throw invalid('ไม่พบสินค้า', `${f}.productId`);
      const had = existing?.items.some((x) => x.productId === p.id);
      if (p.archived && !had) throw blocked(`สินค้า ${p.name} ถูกเก็บแล้ว`, `${f}.productId`);
      return { id: it.id ?? newId(), productId: p.id, name: p.name, unit: p.unit, qty: checkQty(db, p.unit, it.qty, `${f}.qty`), note };
    }
    const unit = it.unit ?? '';
    if (!db.settings.units.some((u) => u.name === unit)) throw invalid('กรุณาเลือกหน่วยจากรายการ', `${f}.unit`);
    return { id: it.id ?? newId(), productId: null, name: checkText(it.name, `${f}.name`, 'ชื่อรายการ', { min: 1, max: 120 }), unit, qty: checkQty(db, unit, it.qty, `${f}.qty`), note };
  });
}

function buildFields(db: DB, input: WorkOrderInput, items: WOItemInput[], existing: WorkOrder | null) {
  const customerName = checkText(input.customerName, 'customerName', 'ชื่อลูกค้า', { min: 1, max: 120 });
  const address = checkText(input.address, 'address', 'ที่อยู่หน้างาน', { min: 1, max: 300 });
  checkDate(input.appointmentDate, 'appointmentDate', 'วันนัด');
  const time = input.appointmentTime ? input.appointmentTime : null;
  if (time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) throw invalid('เวลาไม่ถูกต้อง', 'appointmentTime');
  const photosIn = input.photos ?? [];
  if (photosIn.length > 30) throw invalid('สูงสุด 30 รูป', 'photos');
  return {
    customerName, address, phone: checkPhone(input.phone, 'phone'), mapLink: checkMapLink(input.mapLink),
    appointmentDate: input.appointmentDate, appointmentTime: time,
    technicians: checkText(input.technicians, 'technicians', 'ชื่อช่าง', { max: 200 }),
    items: buildItems(db, items, existing),
    method: checkText(input.method, 'method', 'วิธีติดตั้ง', { max: 4000 }),
    photos: photosIn.map((p, i) => {
      if (dataUrlBytes(p.dataUrl) > 10 * 1024 * 1024) throw invalid('รูปต้องไม่เกิน 10 MB', `photos[${i}]`);
      return { id: p.id ?? newId(), name: p.name, dataUrl: p.dataUrl };
    }),
    notes: checkText(input.notes, 'notes', 'บันทึกทั่วไป', { max: 2000 }),
  };
}

/** Items prefilled from the quotation's latest issued Products part. */
export function itemsFromQuotation(q: Quotation): WOItemInput[] {
  const rev = latestIssued(q);
  return (rev?.products ?? []).map((l) => (l.productId
    ? { productId: l.productId, qty: l.qty }
    : { name: l.name, unit: l.unit, qty: l.qty }));
}

function newWO(db: DB, user: User, f: ReturnType<typeof buildFields>, link: { quotationId: string | null; surveyId: string | null; rev: number | null }): WorkOrder {
  const t = todayOf(db);
  return {
    id: newId(), warehouse: 'LM', number: `WO-LM-${beYear(t)}-${nextNumber(db, `WO:LM:${beYear(t)}`, 4)}`,
    quotationId: link.quotationId, surveyId: link.surveyId, quotationRevision: link.rev, ...f, status: 'SCHEDULED',
    token: randomToken(), revokedTokens: [], tokenExpiryDate: null, completedAt: null, completionDate: null, completedBy: null,
    cancelledAt: null, cancelReason: '', cancelledBy: null, revenueSnapshot: null, events: [], dnNumber: null,
    createdBy: user.id, createdAt: nowIso(db), updatedAt: nowIso(db), erased: false,
  };
}

/**
 * Create a WO from an LM quotation (SRV-04.1, DEC-53): quotation in DEPOSIT_PAID or PAID, or ISSUED with deposit 0.
 * One non-cancelled WO per quotation: else "มีใบงาน {WO} แล้ว". Items default to the quotation's Products part;
 * customer fields default from the quotation. Number WO-LM-{BE}-{4 digits}.
 */
export const createWorkOrderFromQuotation = mutating(
  (db: DB, ctx: Ctx, quotationId: string, input: Partial<WorkOrderInput> & { appointmentDate: DateStr }): WorkOrderView => {
    const user = assertCan(db, ctx, 'P16');
    const q = scoped(user, db.quotations.find((x) => x.id === quotationId));
    if (q.warehouse !== 'LM') throw blocked('สร้างใบงานได้เฉพาะใบเสนอราคา Luminos');
    const existing = activeWO(db, q);
    if (existing) throw blocked(`มีใบงาน ${existing.number} แล้ว`);
    const st = quotationStatus(db, q);
    const rev = latestIssued(q);
    if (!rev || !(st === 'DEPOSIT_PAID' || st === 'PAID' || (st === 'ISSUED' && rev.deposit === 0))) {
      throw blocked('สร้างใบงานได้เมื่อชำระมัดจำแล้ว (หรือไม่มีมัดจำ)');
    }
    const f = buildFields(db, {
      customerName: input.customerName ?? rev.customer.name, phone: input.phone ?? rev.customer.phone,
      address: input.address ?? rev.customer.address, mapLink: input.mapLink, appointmentDate: input.appointmentDate,
      appointmentTime: input.appointmentTime, technicians: input.technicians, method: input.method, photos: input.photos, notes: input.notes,
    }, input.items ?? itemsFromQuotation(q), null);
    const w = newWO(db, user, f, { quotationId: q.id, surveyId: null, rev: rev.revision });
    db.workOrders.push(w);
    audit(db, ctx, 'workOrder', w.id, 'create', null, { number: w.number, quotation: q.number, appointment: w.appointmentDate }, 'LM');
    return toView(db, user, w);
  },
);

/** Create a WO without quotation from a DRAFT survey (e.g. warranty). The survey becomes CONVERTED. Revenue will be 0. */
export const createWorkOrderFromSurvey = mutating(
  (db: DB, ctx: Ctx, surveyId: string, input: Partial<WorkOrderInput> & { appointmentDate: DateStr }): WorkOrderView => {
    const user = assertCan(db, ctx, 'P16');
    const s: Survey = scoped(user, db.surveys.find((x) => x.id === surveyId));
    if (s.status !== 'DRAFT') throw blocked('สร้างใบงานจากบันทึกที่ยังเป็นร่างเท่านั้น');
    const f = buildFields(db, {
      customerName: input.customerName ?? s.customerName, phone: input.phone ?? s.phone, address: input.address ?? s.address,
      mapLink: input.mapLink ?? s.mapLink, appointmentDate: input.appointmentDate, appointmentTime: input.appointmentTime,
      technicians: input.technicians, method: input.method, photos: input.photos ?? s.photos, notes: input.notes ?? s.notes,
    }, input.items ?? s.items.map((i) => (i.productId ? { productId: i.productId, qty: i.qty, note: i.note } : { name: i.name, unit: i.unit, qty: i.qty, note: i.note })), null);
    const w = newWO(db, user, f, { quotationId: null, surveyId: s.id, rev: null });
    db.workOrders.push(w);
    s.status = 'CONVERTED';
    s.workOrderId = w.id;
    audit(db, ctx, 'workOrder', w.id, 'create', null, { number: w.number, survey: s.number, appointment: w.appointmentDate }, 'LM');
    audit(db, ctx, 'survey', s.id, 'convert', { status: 'DRAFT' }, { status: 'CONVERTED', workOrder: w.number }, 'LM');
    return toView(db, user, w);
  },
);

function woOf(db: DB, user: User, id: string): WorkOrder {
  return scoped(user, db.workOrders.find((x) => x.id === id));
}

/** Edit a WO while SCHEDULED (Admin). Items are never changed automatically after a quotation revision. */
export const updateWorkOrder = mutating((db: DB, ctx: Ctx, id: string, input: WorkOrderInput): WorkOrderView => {
  const user = assertCan(db, ctx, 'P16');
  const w = woOf(db, user, id);
  if (w.status !== 'SCHEDULED') throw blocked('แก้ไขได้เฉพาะใบงานที่ยังไม่ปิด');
  // omitted optional fields keep their current value
  const merged: WorkOrderInput = {
    ...input,
    phone: input.phone ?? w.phone, mapLink: input.mapLink ?? w.mapLink,
    appointmentTime: input.appointmentTime === undefined ? w.appointmentTime : input.appointmentTime,
    technicians: input.technicians ?? w.technicians, method: input.method ?? w.method, photos: input.photos ?? w.photos, notes: input.notes ?? w.notes,
  };
  const f = buildFields(db, merged, input.items ?? w.items, w);
  const before = { customer: w.customerName, appointment: w.appointmentDate, items: w.items.length };
  Object.assign(w, f);
  w.updatedAt = nowIso(db);
  audit(db, ctx, 'workOrder', w.id, 'update', before, { customer: w.customerName, appointment: w.appointmentDate, items: w.items.length }, 'LM');
  return toView(db, user, w);
});

/** "อัปเดตรายการจากใบเสนอราคา": replaces the WO items with the latest revision's Products-part lines (after UI confirmation). */
export const syncWorkOrderFromQuotation = mutating((db: DB, ctx: Ctx, id: string): WorkOrderView => {
  const user = assertCan(db, ctx, 'P16');
  const w = woOf(db, user, id);
  const q = w.quotationId ? db.quotations.find((x) => x.id === w.quotationId) : undefined;
  if (!q || w.status !== 'SCHEDULED') throw blocked('อัปเดตรายการไม่ได้');
  const rev = latestIssued(q) as NonNullable<ReturnType<typeof latestIssued>>;
  const before = { items: w.items.length };
  w.items = buildItems(db, itemsFromQuotation(q), null);
  w.quotationRevision = rev.revision;
  w.updatedAt = nowIso(db);
  audit(db, ctx, 'workOrder', w.id, 'sync-items', before, { items: w.items.length, revision: rev.revision }, 'LM');
  return toView(db, user, w);
});

function needs(w: WorkOrder): Map<string, { name: string; unit: string; qty: number }> {
  const m = new Map<string, { name: string; unit: string; qty: number }>();
  for (const i of w.items) {
    if (!i.productId) continue;
    const cur = m.get(i.productId) ?? { name: i.name, unit: i.unit, qty: 0 };
    cur.qty = Math.round((cur.qty + i.qty) * 100) / 100;
    m.set(i.productId, cur);
  }
  return m;
}
function shortagesOf(db: DB, w: WorkOrder): Shortage[] {
  const out: Shortage[] = [];
  for (const [pid, n] of needs(w)) {
    const avail = onHand(db, pid);
    if (n.qty > avail) {
      out.push({
        lineIndex: null, productId: pid, name: n.name, unit: n.unit, available: avail, required: n.qty,
        message: `${n.name} ขาด ${fmtQty(Math.round((n.qty - avail) * 100) / 100)} ${n.unit} (คงเหลือ ${fmtQty(avail)})`,
      });
    }
  }
  return out;
}
/** Dialog data before "ปิดงาน": stock shortages and the "ร่างแก้ไข R{n} จะถูกยกเลิก" warning. */
export function completionPreview(db: DB, ctx: Ctx, id: string): { shortages: Shortage[]; draftRevisionWarning: string | null } {
  const user = assertCan(db, ctx, 'P16');
  const w = woOf(db, user, id);
  const q = w.quotationId ? db.quotations.find((x) => x.id === w.quotationId) : undefined;
  return {
    shortages: shortagesOf(db, w),
    draftRevisionWarning: q?.draft && q.issued.length > 0 ? `ร่างแก้ไข R${q.draft.revision} จะถูกยกเลิก` : null,
  };
}

/**
 * Complete a SCHEDULED WO ("ปิดงาน", SRV-06) in one transaction: JOB_OUT per catalog item (FIFO), revenue snapshot of the
 * quotation's latest issued revision (pre-VAT subtotals), discards an open draft revision. Insufficient stock → nothing changes,
 * INSUFFICIENT_STOCK with `shortages`.
 */
export const completeWorkOrder = mutating((db: DB, ctx: Ctx, id: string): WorkOrderView => {
  const user = assertCan(db, ctx, 'P16');
  const w = woOf(db, user, id);
  if (w.status !== 'SCHEDULED') throw blocked('ปิดงานได้เฉพาะใบงานที่ยังไม่ปิด');
  const shortages = shortagesOf(db, w);
  if (shortages.length) throw new DomainError(shortages.map((s) => s.message).join(', '), { code: 'INSUFFICIENT_STOCK', shortages });
  const movementIds: string[] = [];
  for (const it of w.items) {
    if (!it.productId) continue;
    const p = productById(db, it.productId);
    if (!p) throw notFound();
    const { allocs } = allocateFifo(db, p.id, it.qty);
    takeFromLots(db, allocs);
    movementIds.push(addMovement(db, {
      type: 'JOB_OUT', product: p, qty: -it.qty, allocations: allocs.map((a) => ({ lotId: a.lotId, qty: -a.qty })),
      reference: w.number, refType: 'WORK_ORDER', refId: w.id, userId: user.id,
    }).id);
  }
  const q = w.quotationId ? db.quotations.find((x) => x.id === w.quotationId) : undefined;
  const rev = q ? latestIssued(q) : null;
  const totals = rev?.totals as QTotals | null | undefined;
  const productRevenue = totals?.productsSubtotal ?? 0;
  const installRevenue = totals?.installationSubtotal ?? 0;
  const t = todayOf(db);
  w.status = 'COMPLETED';
  w.completedAt = nowIso(db);
  w.completionDate = t;
  w.completedBy = user.id;
  w.tokenExpiryDate = addDays(t, 30);
  w.revenueSnapshot = { productRevenue, installRevenue, date: t };
  w.events.push({ kind: 'COMPLETE', at: w.completedAt, date: t, productRevenue, installRevenue, movementIds });
  w.updatedAt = w.completedAt;
  let discarded: number | null = null;
  if (q && q.draft && q.issued.length > 0) {
    discarded = q.draft.revision;
    q.draft = null;
    audit(db, ctx, 'quotation', q.id, 'discard-revision', { revision: discarded }, null, 'LM');
  }
  audit(db, ctx, 'workOrder', w.id, 'complete', { status: 'SCHEDULED' }, { status: 'COMPLETED', productRevenue, installRevenue }, 'LM');
  return toView(db, user, w);
});

/** Cancel a SCHEDULED WO (reason required). Frees the quotation for a new WO. Link stays valid 30 days. */
export const cancelWorkOrder = mutating((db: DB, ctx: Ctx, id: string, reason: string): WorkOrderView => {
  const user = assertCan(db, ctx, 'P16');
  const w = woOf(db, user, id);
  if (w.status !== 'SCHEDULED') throw blocked('ยกเลิกได้เฉพาะใบงานที่ยังไม่ปิด');
  const r = checkText(reason, 'reason', 'เหตุผล', { min: 1, max: 200 });
  w.status = 'CANCELLED';
  w.cancelReason = r;
  w.cancelledAt = nowIso(db);
  w.cancelledBy = user.id;
  w.tokenExpiryDate = addDays(todayOf(db), 30);
  w.updatedAt = w.cancelledAt;
  audit(db, ctx, 'workOrder', w.id, 'cancel', { status: 'SCHEDULED' }, { status: 'CANCELLED', reason: r }, 'LM');
  return toView(db, user, w);
});

/**
 * Reopen a COMPLETED WO (Admin, reason required, SRV-07): REVERSAL movements return each JOB_OUT allocation to its lot;
 * the revenue snapshot is reversed by negative report rows dated today; WO returns to SCHEDULED; technician link valid again.
 */
export const reopenWorkOrder = mutating((db: DB, ctx: Ctx, id: string, reason: string): WorkOrderView => {
  const user = assertCan(db, ctx, 'P16');
  const w = woOf(db, user, id);
  if (w.status !== 'COMPLETED') throw blocked('เปิดงานใหม่ได้เฉพาะใบงานที่ปิดแล้ว');
  const r = checkText(reason, 'reason', 'เหตุผล', { min: 1, max: 200 });
  const ev = [...w.events].reverse().find((e) => e.kind === 'COMPLETE');
  const movementIds: string[] = [];
  for (const mid of ev?.movementIds ?? []) {
    const mv = db.movements.find((m) => m.id === mid);
    if (!mv) continue;
    const allocs = mv.allocations.map((a) => ({ lotId: a.lotId, qty: Math.abs(a.qty) }));
    returnToLots(db, allocs);
    movementIds.push(addMovement(db, {
      type: 'REVERSAL', product: productById(db, mv.productId) as NonNullable<ReturnType<typeof productById>>, qty: Math.abs(mv.qty),
      allocations: allocs, reference: `เปิดงานใหม่ ${w.number}`, refType: 'WORK_ORDER', refId: w.id, userId: user.id,
    }).id);
  }
  const t = todayOf(db);
  w.events.push({ kind: 'REOPEN', at: nowIso(db), date: t, productRevenue: ev?.productRevenue ?? 0, installRevenue: ev?.installRevenue ?? 0, movementIds });
  w.status = 'SCHEDULED';
  w.completedAt = null;
  w.completionDate = null;
  w.completedBy = null;
  w.revenueSnapshot = null;
  w.tokenExpiryDate = null;
  w.updatedAt = nowIso(db);
  audit(db, ctx, 'workOrder', w.id, 'reopen', { status: 'COMPLETED' }, { status: 'SCHEDULED', reason: r }, 'LM');
  return toView(db, user, w);
});

/** Revoke the technician link and create a new one. */
export const regenerateWorkOrderToken = mutating((db: DB, ctx: Ctx, id: string): WorkOrderView => {
  const user = assertCan(db, ctx, 'P16');
  const w = woOf(db, user, id);
  if (w.token) w.revokedTokens.push(w.token);
  w.token = randomToken();
  audit(db, ctx, 'workOrder', w.id, 'regenerate-token', null, { number: w.number }, 'LM');
  return toView(db, user, w);
});

export interface DeliveryNoteView {
  dnNumber: string;
  workOrderNumber: string;
  date: DateStr;
  customerName: string;
  phone: string;
  address: string;
  /** no prices */
  items: { name: string; qty: number; unit: string }[];
  issuer: { name: string; address: string; phone: string; logoLight: string | null };
  signatureLines: ['ผู้ส่งของ', 'ผู้รับของ'];
}
/** Print the delivery note (SRV-05): assigns DN-LM-{BE}-{4 digits} (mirrors the WO number) on first print; blocked for CANCELLED WOs. */
export const printDeliveryNote = mutating((db: DB, ctx: Ctx, id: string): DeliveryNoteView => {
  const user = assertCan(db, ctx, 'P16');
  const w = woOf(db, user, id);
  if (w.status === 'CANCELLED') throw blocked('ใบงานถูกยกเลิก พิมพ์ใบส่งของไม่ได้');
  if (!w.dnNumber) {
    w.dnNumber = `DN-${w.number.slice(3)}`;
    audit(db, ctx, 'workOrder', w.id, 'print-dn', null, { dnNumber: w.dnNumber }, 'LM');
  }
  const b = db.settings.business.LM;
  return {
    dnNumber: w.dnNumber, workOrderNumber: w.number, date: todayOf(db), customerName: w.customerName, phone: w.phone, address: w.address,
    items: w.items.map((i) => ({ name: i.name, qty: i.qty, unit: i.unit })),
    issuer: { name: b.issuerName, address: b.address, phone: b.phone, logoLight: b.logoLight }, signatureLines: ['ผู้ส่งของ', 'ผู้รับของ'],
  };
});

export interface WorkOrderRow {
  id: string;
  number: string;
  customerName: string;
  appointmentDate: DateStr;
  appointmentTime: string | null;
  status: WorkOrder['status'];
}
/** S-17 list (Admin; Staff with LM read-only): appointment ascending, SCHEDULED first; filters status and date range. */
export function listWorkOrders(
  db: DB, ctx: Ctx, opts: { status?: WorkOrder['status']; from?: DateStr; to?: DateStr; offset?: number; limit?: number } = {},
): { items: WorkOrderRow[]; total: number; hasMore: boolean } {
  assertCan(db, ctx, 'P17');
  const rank = (s: WorkOrder['status']): number => (s === 'SCHEDULED' ? 0 : 1);
  const all = db.workOrders
    .filter((w) => w.warehouse === ctx.warehouse && (!opts.status || w.status === opts.status))
    .filter((w) => (!opts.from || w.appointmentDate >= opts.from) && (!opts.to || w.appointmentDate <= opts.to))
    .sort((a, b) => rank(a.status) - rank(b.status) || (a.appointmentDate < b.appointmentDate ? -1 : a.appointmentDate > b.appointmentDate ? 1 : 0)
      || (a.appointmentTime ?? '').localeCompare(b.appointmentTime ?? ''));
  const offset = opts.offset ?? 0;
  const limit = opts.limit ?? 50;
  return {
    items: all.slice(offset, offset + limit).map((w) => ({
      id: w.id, number: w.number, customerName: w.customerName, appointmentDate: w.appointmentDate, appointmentTime: w.appointmentTime, status: w.status,
    })),
    total: all.length, hasMore: offset + limit < all.length,
  };
}
/** One WO (no prices anywhere). Admin, or Staff with LM. */
export function getWorkOrder(db: DB, ctx: Ctx, id: string): WorkOrderView {
  const user = assertCan(db, ctx, 'P17');
  return toView(db, user, woOf(db, user, id));
}
/** WOs linked to a quotation (for the quotation screen). */
export function workOrdersOfQuotation(db: DB, ctx: Ctx, quotationId: string): WorkOrderRow[] {
  const user = assertCan(db, ctx, 'P13');
  const q = scoped(user, db.quotations.find((x) => x.id === quotationId));
  return linkedWOs(db, q).map((w) => ({ id: w.id, number: w.number, customerName: w.customerName, appointmentDate: w.appointmentDate, appointmentTime: w.appointmentTime, status: w.status }));
}

// ---------- technician link (S-18) ----------
export type TechnicianLinkView =
  | { state: 'NOT_FOUND'; message: string }
  | {
      state: 'VIEW';
      status: WorkOrder['status'];
      /** "ใบงานนี้ถูกยกเลิก" for CANCELLED */
      cancelledMessage: string | null;
      number: string;
      customer: { name: string; phone: string };
      /** href for the "โทรหาลูกค้า" button */
      callHref: string | null;
      address: string;
      mapLink: string;
      appointmentDate: DateStr;
      appointmentTime: string | null;
      items: { name: string; qty: number; unit: string; note: string }[];
      method: string;
      photos: { id: string; name: string; dataUrl: string }[];
      notes: string;
      issuer: { name: string; logoLight: string | null; logoDark: string | null };
      privacyNotice: string;
      noindex: true;
    };
/**
 * Anonymous read model of S-18. Contains no prices and no technician names. Valid until 30 days after completion/cancel;
 * revoked/unknown/expired token → neutral NOT_FOUND.
 */
export function getTechnicianLinkView(db: DB, token: string): TechnicianLinkView {
  const t = trim(token);
  const w = t ? db.workOrders.find((x) => x.token === t) : undefined;
  const neutral: TechnicianLinkView = { state: 'NOT_FOUND', message: MSG.neutralLink };
  if (!w || w.erased) return neutral;
  if (w.tokenExpiryDate && todayOf(db) > w.tokenExpiryDate) return neutral;
  const b = db.settings.business.LM;
  return {
    state: 'VIEW', status: w.status, cancelledMessage: w.status === 'CANCELLED' ? 'ใบงานนี้ถูกยกเลิก' : null, number: w.number,
    customer: { name: w.customerName, phone: w.phone }, callHref: w.phone ? `tel:${w.phone}` : null, address: w.address, mapLink: w.mapLink,
    appointmentDate: w.appointmentDate, appointmentTime: w.appointmentTime,
    items: w.items.map((i) => ({ name: i.name, qty: i.qty, unit: i.unit, note: i.note })), method: w.method,
    photos: w.photos.map((p) => ({ ...p })), notes: w.notes,
    issuer: { name: b.issuerName, logoLight: b.logoLight, logoDark: b.logoDark }, privacyNotice: b.privacyNotice, noindex: true,
  };
}
