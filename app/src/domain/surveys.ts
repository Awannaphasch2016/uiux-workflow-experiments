import type { Ctx, DB, DateStr, QLine, Quotation, Survey, SurveyItem, SurveyPhoto, User, VatType } from './types';
import { blocked, forbidden, invalid, needsConfirm } from './errors';
import { assertCan } from './permissions';
import { audit, groupById, mutating, nextNumber, nowIso, productById, scoped, todayOf, trim, userName } from './core';
import { newId } from './hash';
import { beYear } from './dates';
import { checkMapLink, checkPhone, checkQty, checkText, dataUrlBytes } from './validation';
import { round2 } from './money';
import { fmtQty } from './money';
import { newDraftRevision } from './quotations';
import { toQuotationView } from './quotations';
import type { QuotationView } from './quotations';

export interface SurveyPhotoInput {
  /** client-generated id (use newId()) so that tags can reference it */
  id?: string;
  name: string;
  /** data URL (JPEG ≤ 1 MB after on-device resize) */
  dataUrl: string;
}
export interface SurveyItemInput {
  id?: string;
  /** catalog product (LM) or null/undefined for free text */
  productId?: string | null;
  /** free text: name required */
  name?: string;
  /** free text: LM category (group) id */
  categoryId?: string | null;
  qty: number;
  /** free text: unit from the Units list (catalog: product unit) */
  unit?: string;
  note?: string;
}
export interface SurveyInput {
  customerName: string;
  phone?: string;
  address: string;
  mapLink?: string;
  visitDate?: DateStr;
  photos?: SurveyPhotoInput[];
  items?: SurveyItemInput[];
  /** photo ↔ item tags */
  tags?: { photoId: string; itemId: string }[];
  notes?: string;
}

export interface SurveyTotalLine {
  key: string;
  name: string;
  unit: string;
  qty: number;
  /** e.g. "LED strip 24V 20 เมตร" */
  label: string;
}
export interface SurveyTotals {
  byProduct: SurveyTotalLine[];
  byCategory: SurveyTotalLine[];
}
export interface SurveyView {
  id: string;
  warehouse: 'LM';
  number: string;
  customerName: string;
  phone: string;
  address: string;
  mapLink: string;
  visitDate: DateStr;
  photos: (SurveyPhoto & { itemIds: string[] })[];
  items: (SurveyItem & { categoryName: string; photoIds: string[]; archived: boolean })[];
  notes: string;
  status: Survey['status'];
  createdBy: string;
  createdByName: string;
  updatedAt: string;
  totals: SurveyTotals;
  quotationIds: string[];
  workOrderId: string | null;
  /** may the viewer edit all fields / only notes+photos / delete */
  canEdit: boolean;
  canEditNotesAndPhotos: boolean;
  canDelete: boolean;
  canConvert: boolean;
  erased: boolean;
}

/** Totals per product and per category with units, e.g. "LED strip 24V 20 เมตร". Different units are never added together. */
export function surveyTotals(db: DB, s: Pick<Survey, 'items'>): SurveyTotals {
  const prod = new Map<string, SurveyTotalLine>();
  const cat = new Map<string, SurveyTotalLine>();
  const bump = (m: Map<string, SurveyTotalLine>, key: string, name: string, unit: string, qty: number): void => {
    const k = `${key}\u0000${unit}`;
    const cur = m.get(k);
    const q = round2((cur?.qty ?? 0) + qty);
    m.set(k, { key, name, unit, qty: q, label: `${name} ${fmtQty(q)} ${unit}` });
  };
  for (const it of s.items) {
    bump(prod, it.productId ?? `free:${it.name.toLowerCase()}`, it.name, it.unit, it.qty);
    const cname = groupById(db, it.categoryId)?.name ?? 'ไม่ระบุหมวด';
    bump(cat, it.categoryId ?? 'none', cname, it.unit, it.qty);
  }
  return { byProduct: [...prod.values()], byCategory: [...cat.values()] };
}

export function toSurveyView(db: DB, viewer: User, s: Survey): SurveyView {
  const admin = viewer.role === 'ADMIN';
  const draft = s.status === 'DRAFT';
  return {
    id: s.id, warehouse: 'LM', number: s.number, customerName: s.customerName, phone: s.phone, address: s.address,
    mapLink: s.mapLink, visitDate: s.visitDate,
    photos: s.photos.map((p) => ({ ...p, itemIds: s.tags.filter((t) => t.photoId === p.id).map((t) => t.itemId) })),
    items: s.items.map((i) => ({
      ...i, categoryName: groupById(db, i.categoryId)?.name ?? '', photoIds: s.tags.filter((t) => t.itemId === i.id).map((t) => t.photoId),
      archived: !!(i.productId && productById(db, i.productId)?.archived),
    })),
    notes: s.notes, status: s.status, createdBy: s.createdBy, createdByName: userName(db, s.createdBy), updatedAt: s.updatedAt,
    totals: surveyTotals(db, s), quotationIds: [...s.quotationIds], workOrderId: s.workOrderId,
    canEdit: draft && !s.erased, canEditNotesAndPhotos: (draft || admin) && !s.erased,
    canDelete: draft && (admin || s.createdBy === viewer.id), canConvert: admin && !s.erased, erased: s.erased,
  };
}

function buildFields(db: DB, input: SurveyInput, existing: Survey | null): Omit<Survey, 'id' | 'warehouse' | 'number' | 'status' | 'createdBy' | 'createdAt' | 'updatedAt' | 'quotationIds' | 'workOrderId' | 'erased'> {
  const customerName = checkText(input.customerName, 'customerName', 'ชื่อลูกค้า', { min: 1, max: 120 });
  const address = checkText(input.address, 'address', 'ที่อยู่หน้างาน', { min: 1, max: 300 });
  const phone = checkPhone(input.phone, 'phone');
  const mapLink = checkMapLink(input.mapLink);
  const visitDate = input.visitDate ?? todayOf(db);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(visitDate)) throw invalid('วันที่ไม่ถูกต้อง', 'visitDate');
  if (visitDate > todayOf(db)) throw invalid('วันที่เข้าหน้างานต้องไม่เป็นอนาคต', 'visitDate');
  const photosIn = input.photos ?? [];
  if (photosIn.length > 30) throw invalid('สูงสุด 30 รูปต่อบันทึก', 'photos');
  const photos: SurveyPhoto[] = photosIn.map((p, i) => {
    if (dataUrlBytes(p.dataUrl) > 10 * 1024 * 1024) throw invalid('รูปต้องไม่เกิน 10 MB', `photos[${i}]`);
    return { id: p.id ?? newId(), name: p.name, dataUrl: p.dataUrl };
  });
  const items: SurveyItem[] = (input.items ?? []).map((it, i) => {
    const f = `items[${i}]`;
    const note = checkText(it.note, `${f}.note`, 'ตำแหน่ง', { max: 200 });
    if (it.productId) {
      const p = productById(db, it.productId);
      if (!p || p.warehouse !== 'LM') throw invalid('ไม่พบสินค้า', `${f}.productId`);
      const had = existing?.items.some((x) => x.productId === p.id);
      if (p.archived && !had) throw blocked(`สินค้า ${p.name} ถูกเก็บแล้ว`, `${f}.productId`);
      return { id: it.id ?? newId(), productId: p.id, name: p.name, categoryId: p.groupId, qty: checkQty(db, p.unit, it.qty, `${f}.qty`), unit: p.unit, note };
    }
    const name = checkText(it.name, `${f}.name`, 'ชื่อรายการ', { min: 1, max: 120 });
    const unit = it.unit ?? '';
    if (!db.settings.units.some((u) => u.name === unit)) throw invalid('กรุณาเลือกหน่วยจากรายการ', `${f}.unit`);
    const g = groupById(db, it.categoryId ?? null);
    if (!g || g.warehouse !== 'LM') throw invalid('กรุณาเลือกหมวด', `${f}.categoryId`);
    return { id: it.id ?? newId(), productId: null, name, categoryId: g.id, qty: checkQty(db, unit, it.qty, `${f}.qty`), unit, note };
  });
  const tags = (input.tags ?? []).filter((t, i, a) => a.findIndex((x) => x.photoId === t.photoId && x.itemId === t.itemId) === i);
  for (const t of tags) {
    if (!photos.some((p) => p.id === t.photoId) || !items.some((x) => x.id === t.itemId)) throw invalid('แท็กรูปไม่ถูกต้อง', 'tags');
  }
  const notes = checkText(input.notes, 'notes', 'บันทึกทั่วไป', { max: 2000 });
  return { customerName, phone, address, mapLink, visitDate, photos, items, tags, notes };
}

function assertSurveyActor(db: DB, ctx: Ctx): User {
  const user = assertCan(db, ctx, 'P15');
  assertCan(db, ctx, 'P15', 'LM');
  return user;
}

/**
 * Create a survey (first server save, SRV-01): requires customer name and address; assigns SV-LM-{BE}-{4 digits}; status DRAFT.
 * Admin or Staff with LM. Pass `{ id }` in photo/item inputs (use newId()) when tags must reference them.
 */
export const createSurvey = mutating((db: DB, ctx: Ctx, input: SurveyInput): SurveyView => {
  const user = assertSurveyActor(db, ctx);
  const f = buildFields(db, input, null);
  const t = todayOf(db);
  const s: Survey = {
    id: newId(), warehouse: 'LM', number: `SV-LM-${beYear(t)}-${nextNumber(db, `SV:LM:${beYear(t)}`, 4)}`, status: 'DRAFT',
    createdBy: user.id, createdAt: nowIso(db), updatedAt: nowIso(db), quotationIds: [], workOrderId: null, erased: false, ...f,
  };
  db.surveys.push(s);
  audit(db, ctx, 'survey', s.id, 'create', null, { number: s.number, customer: s.customerName, items: s.items.length, photos: s.photos.length }, 'LM');
  return toSurveyView(db, user, s);
});

/**
 * Save the whole survey document. `autosave: true` (30 s autosave) writes no audit entry; a manual Save is audited.
 * DRAFT: Admin or LM Staff. CONVERTED: Admin only and only notes, photos and tags change (SRV-01).
 */
export const saveSurvey = mutating((db: DB, ctx: Ctx, id: string, input: SurveyInput, opts: { autosave?: boolean } = {}): SurveyView => {
  const user = assertSurveyActor(db, ctx);
  const s = scoped(user, db.surveys.find((x) => x.id === id));
  if (s.erased) throw blocked('ข้อมูลถูกลบตามคำขอแล้ว');
  // omitted (undefined) fields keep their current value; photos/items/tags are replaced only when provided
  const base: SurveyInput = {
    customerName: s.customerName, address: s.address, phone: s.phone, mapLink: s.mapLink, visitDate: s.visitDate, photos: s.photos, tags: s.tags, notes: s.notes,
    items: s.items.map((i) => ({ id: i.id, productId: i.productId, name: i.name, categoryId: i.categoryId, qty: i.qty, unit: i.unit, note: i.note })),
  };
  const merged = { ...base, ...Object.fromEntries(Object.entries(input).filter(([, v]) => v !== undefined)) } as SurveyInput;
  const f = buildFields(db, merged, s);
  const before = { customer: s.customerName, address: s.address, phone: s.phone, notes: s.notes, items: s.items.length, photos: s.photos.length };
  if (s.status === 'CONVERTED') {
    if (user.role !== 'ADMIN') throw blocked('บันทึกนี้แปลงเป็นใบเสนอราคาแล้ว แก้ไขไม่ได้');
    s.notes = f.notes;
    s.photos = f.photos;
    s.tags = f.tags.filter((t) => s.items.some((i) => i.id === t.itemId));
  } else Object.assign(s, f);
  s.updatedAt = nowIso(db);
  if (!opts.autosave) {
    audit(db, ctx, 'survey', s.id, 'save', before, { customer: s.customerName, address: s.address, phone: s.phone, notes: s.notes, items: s.items.length, photos: s.photos.length }, 'LM');
  }
  return toSurveyView(db, user, s);
});

/** Delete a DRAFT survey (its creator or Admin). CONVERTED surveys cannot be deleted. */
export const deleteSurvey = mutating((db: DB, ctx: Ctx, id: string): void => {
  const user = assertSurveyActor(db, ctx);
  const s = scoped(user, db.surveys.find((x) => x.id === id));
  if (s.status !== 'DRAFT') throw blocked('บันทึกที่แปลงแล้วลบไม่ได้');
  if (user.role !== 'ADMIN' && s.createdBy !== user.id) throw forbidden();
  db.surveys = db.surveys.filter((x) => x.id !== id);
  audit(db, ctx, 'survey', s.id, 'delete', { number: s.number, customer: s.customerName }, null, 'LM');
});

/** Survey list S-16 (current warehouse): visit date newest first; filters status and search by SV number or customer. */
export function listSurveys(
  db: DB, ctx: Ctx, opts: { status?: Survey['status']; q?: string; offset?: number; limit?: number } = {},
): { items: { id: string; number: string; customerName: string; visitDate: DateStr; status: Survey['status'] }[]; total: number; hasMore: boolean } {
  assertCan(db, ctx, 'P15');
  const q = trim(opts.q).toLowerCase();
  const all = db.surveys
    .filter((s) => s.warehouse === ctx.warehouse && (!opts.status || s.status === opts.status))
    .filter((s) => !q || s.number.toLowerCase().includes(q) || s.customerName.toLowerCase().includes(q))
    .sort((a, b) => (a.visitDate !== b.visitDate ? (a.visitDate < b.visitDate ? 1 : -1) : a.createdAt < b.createdAt ? 1 : -1));
  const offset = opts.offset ?? 0;
  const limit = opts.limit ?? 50;
  return {
    items: all.slice(offset, offset + limit).map((s) => ({ id: s.id, number: s.number, customerName: s.customerName, visitDate: s.visitDate, status: s.status })),
    total: all.length, hasMore: offset + limit < all.length,
  };
}
export function getSurvey(db: DB, ctx: Ctx, id: string): SurveyView {
  const user = assertCan(db, ctx, 'P15');
  return toSurveyView(db, user, scoped(user, db.surveys.find((x) => x.id === id)));
}

/**
 * Convert to a DRAFT LM quotation (SRV-03, Admin): catalog items aggregated per product (current list price, image);
 * one flagged ("ต้องใส่ราคา") line per free-text item at 0; one flagged installation line "ค่าติดตั้ง" at 0;
 * customer copied as INDIVIDUAL. Converting again needs `confirmAgain` (else CONFIRM "มีใบเสนอราคาจากบันทึกนี้แล้ว สร้างใหม่?").
 */
export const convertSurveyToQuotation = mutating(
  (db: DB, ctx: Ctx, id: string, opts: { vatType: VatType; confirmAgain?: boolean }): QuotationView => {
    const user = assertCan(db, ctx, 'P16');
    const s = scoped(user, db.surveys.find((x) => x.id === id));
    if (s.erased) throw blocked('ข้อมูลถูกลบตามคำขอแล้ว');
    if (s.quotationIds.length > 0 && !opts.confirmAgain) throw needsConfirm('มีใบเสนอราคาจากบันทึกนี้แล้ว สร้างใหม่?');
    if (opts.vatType !== 'VAT' && opts.vatType !== 'NONVAT') throw invalid('กรุณาเลือกประเภทภาษี', 'vatType');
    const rev = newDraftRevision(db, 'LM', opts.vatType, 0);
    rev.customer = { name: s.customerName, type: 'INDIVIDUAL', taxId: '', address: s.address, phone: s.phone, email: '' };
    rev.whtOn = false;
    const byProduct = new Map<string, QLine>();
    for (const it of s.items) {
      if (it.productId) {
        const p = productById(db, it.productId);
        if (!p) continue;
        const ex = byProduct.get(p.id);
        if (ex) ex.qty = round2(ex.qty + it.qty);
        else byProduct.set(p.id, { id: newId(), kind: 'CATALOG', productId: p.id, name: p.name, sku: p.sku, unit: p.unit, qty: it.qty, unitPrice: p.listPrice, discount: 0, image: p.image, needsPrice: false });
      } else {
        rev.products.push({ id: newId(), kind: 'FREE', productId: null, name: it.name, sku: null, unit: it.unit, qty: it.qty, unitPrice: 0, discount: 0, image: null, needsPrice: true });
      }
    }
    rev.products = [...byProduct.values(), ...rev.products];
    const unit = db.settings.units.find((u) => u.name === 'ชุด')?.name ?? db.settings.units[0].name;
    rev.installation.push({ id: newId(), kind: 'FREE', productId: null, name: 'ค่าติดตั้ง', sku: null, unit, qty: 1, unitPrice: 0, discount: 0, image: null, needsPrice: true });
    const q: Quotation = {
      id: newId(), warehouse: 'LM', number: null, vatType: opts.vatType, createdBy: user.id, createdAt: nowIso(db), updatedAt: nowIso(db),
      firstIssueDate: null, issued: [], draft: rev, token: null, revokedTokens: [], cancel: null, refundNotes: [], uploadAttempts: [],
      surveyId: s.id, erased: false,
    };
    db.quotations.push(q);
    s.quotationIds.push(q.id);
    s.status = 'CONVERTED';
    s.updatedAt = nowIso(db);
    audit(db, ctx, 'survey', s.id, 'convert', { status: 'DRAFT' }, { status: 'CONVERTED', quotation: q.id }, 'LM');
    audit(db, ctx, 'quotation', q.id, 'create', null, { vatType: q.vatType, fromSurvey: s.number }, 'LM');
    return toQuotationView(db, q);
  },
);

