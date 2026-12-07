/**
 * SRS §11.3 fixtures, built by calling the real domain actions with the test clock. Used by tests and by seed.ts.
 * Every builder leaves db.clockOverride as it found it.
 */
import type { Ctx, DB, Group, Product, Quotation, Survey, Warehouse, WorkOrder } from './types';
import { createGroup, createProduct } from './catalog';
import { adjustOut, receiveLot } from './stock';
import { createAndConfirmOrder, recordReturn } from './orders';
import { addQuotationLine, createQuotation, issueQuotation, updateQuotationDraft } from './quotations';
import { confirmPayment, recordPayment, uploadSlip } from './payments';
import { createSurvey } from './surveys';
import { createWorkOrderFromQuotation } from './workorders';
import { newId } from './hash';

/** Sets the test clock to a business date (Bangkok) and time; returns a restore function. */
export function setClock(db: DB, date: string, time = '10:00'): () => void {
  const prev = db.clockOverride;
  db.clockOverride = `${date}T${time}:00+07:00`;
  return () => {
    db.clockOverride = prev;
  };
}
export function withClock<T>(db: DB, date: string, time: string, fn: () => T): T {
  const restore = setClock(db, date, time);
  try {
    return fn();
  } finally {
    restore();
  }
}
export function ctxOf(db: DB, username: string, warehouse: Warehouse): Ctx {
  const user = db.users.find((u) => u.username === username);
  if (!user) throw new Error(`no user ${username}`);
  return { user, warehouse };
}
export const adminCtx = (db: DB, wh: Warehouse): Ctx => ctxOf(db, 'admin1', wh);

function ensureGroup(db: DB, wh: Warehouse, name: string): Group {
  let g = db.groups.find((x) => x.warehouse === wh && x.name.toLowerCase() === name.toLowerCase());
  if (!g) {
    const v = createGroup(db, adminCtx(db, wh), name);
    g = db.groups.find((x) => x.id === v.id) as Group;
  }
  return g;
}
export interface MakeProduct {
  wh: Warehouse;
  group: string;
  sku: string;
  name: string;
  unit?: string;
  price: number;
}
export function makeProduct(db: DB, p: MakeProduct): Product {
  const g = ensureGroup(db, p.wh, p.group);
  const v = createProduct(db, adminCtx(db, p.wh), { groupId: g.id, name: p.name, sku: p.sku, unit: p.unit ?? 'ชิ้น', listPrice: p.price });
  return db.products.find((x) => x.id === v.id) as Product;
}
export function productBySku(db: DB, wh: Warehouse, sku: string): Product {
  const p = db.products.find((x) => x.warehouse === wh && x.sku === sku);
  if (!p) throw new Error(`no product ${sku}`);
  return p;
}
const channelId = (db: DB, name: string): string => (db.settings.channels.find((c) => c.name === name) as { id: string }).id;
export { channelId };

/** FX-CAT-BS: 12 products, each with one lot of 20 units at half the list price received 01/10/2569 (2026-10-01). */
export function fxCatBS(db: DB): Record<string, Product> {
  const rows: [string, string, string, number][] = [
    ['Brand A', 'A-E27-W', 'E27 Warm 9W', 120], ['Brand A', 'A-E27-C', 'E27 Cool 9W', 120],
    ['Brand A', 'A-GU10-W', 'GU10 Warm 5W', 90], ['Brand A', 'A-GU10-C', 'GU10 Cool 5W', 90],
    ['Brand A', 'A-MR16-W', 'MR16 Warm 5W', 80], ['Brand A', 'A-PNL-18', 'Panel 18W', 350], ['Brand A', 'A-PNL-24', 'Panel 24W', 450],
    ['Brand B', 'B-ADP-E27', 'Socket E27 Adapter', 45], ['Brand B', 'B-TRK-12', 'Track Light 12W', 600],
    ['Brand B', 'B-TRK-20', 'Track Light 20W', 850], ['Brand B', 'B-DRV-60', 'Strip Driver 60W', 400], ['Brand B', 'B-DL-9', 'Downlight 9W', 150],
  ];
  const out: Record<string, Product> = {};
  withClock(db, '2026-10-01', '09:00', () => {
    for (const [g, sku, name, price] of rows) {
      const p = makeProduct(db, { wh: 'BS', group: g, sku, name, price });
      receiveLot(db, adminCtx(db, 'BS'), { productId: p.id, qty: 20, receivedDate: '2026-10-01', unitCost: price / 2 });
      out[sku] = p;
    }
  });
  return out;
}
/** FX-CAT-LM: 6 products, no lots. */
export function fxCatLM(db: DB): Record<string, Product> {
  const rows: [string, string, string, string, number][] = [
    ['LED strip', 'LM-LED-01', 'LED strip 24V', 'เมตร', 700], ['Controller', 'LM-CTL-01', 'Controller RGB', 'ตัว', 2000],
    ['Transformer', 'LM-TRF-01', 'Transformer 12V', 'ตัว', 1000], ['Accessory', 'LM-ALU-01', 'Aluminium profile', 'เมตร', 250],
    ['Accessory', 'LM-CLP-01', 'Clip', 'ชิ้น', 5], ['Accessory', 'LM-CON-01', 'Connector', 'ชิ้น', 20],
  ];
  const out: Record<string, Product> = {};
  withClock(db, '2026-10-01', '09:00', () => {
    for (const [g, sku, name, unit, price] of rows) out[sku] = makeProduct(db, { wh: 'LM', group: g, sku, name, unit, price });
  });
  return out;
}
/** FX-SALE: P-SALE "Test Bulb", list 100, one lot of 10 at 65.00 received 01/11/2569. */
export function fxSale(db: DB): Product {
  return withClock(db, '2026-11-01', '09:00', () => {
    const p = makeProduct(db, { wh: 'BS', group: 'Brand A', sku: 'P-SALE', name: 'Test Bulb', price: 100 });
    receiveLot(db, adminCtx(db, 'BS'), { productId: p.id, qty: 10, receivedDate: '2026-11-01', unitCost: 65 });
    return p;
  });
}
/** FX-FIFO: Lot 1: 5 @ 100.00 (01/10/2569); Lot 2: 40 @ 95.00 (05/10/2569). */
export function fxFifo(db: DB): Product {
  return withClock(db, '2026-10-05', '09:00', () => {
    const p = makeProduct(db, { wh: 'BS', group: 'Brand A', sku: 'P-FIFO', name: 'FIFO Bulb', price: 120 });
    const c = adminCtx(db, 'BS');
    receiveLot(db, c, { productId: p.id, qty: 5, receivedDate: '2026-10-01', unitCost: 100 });
    receiveLot(db, c, { productId: p.id, qty: 40, receivedDate: '2026-10-05', unitCost: 95 });
    return p;
  });
}
/** FX-RET: Lot A 1 @ 60 (01/10), Lot B 5 @ 65 (02/10); order of 2 @ 100 Shopee fee 28% confirmed 10/10/2569. Returns the order id. */
export function fxRet(db: DB, suffix = ''): { product: Product; orderId: string } {
  return withClock(db, '2026-10-10', '10:00', () => {
    const p = makeProduct(db, { wh: 'BS', group: 'Brand A', sku: `P-RET${suffix}`, name: `Return Bulb${suffix}`, price: 100 });
    const c = adminCtx(db, 'BS');
    receiveLot(db, c, { productId: p.id, qty: 1, receivedDate: '2026-10-01', unitCost: 60 });
    receiveLot(db, c, { productId: p.id, qty: 5, receivedDate: '2026-10-02', unitCost: 65 });
    const o = createAndConfirmOrder(db, c, { channelId: channelId(db, 'Shopee'), feePct: 28, lines: [{ productId: p.id, qty: 2, unitPrice: 100 }] });
    return { product: p, orderId: o.id };
  });
}
/** FX-MONTH (BS, November 2569). Returns product ids and order ids by label. */
export function fxMonth(db: DB): { P1: Product; P2: Product; P3: Product; orders: Record<'O1' | 'O2' | 'O3' | 'O4', string>; returnId: string } {
  const c = adminCtx(db, 'BS');
  const P1 = withClock(db, '2026-10-31', '09:00', () => {
    const p = makeProduct(db, { wh: 'BS', group: 'Brand A', sku: 'FX-P1', name: 'P1', price: 100 });
    receiveLot(db, c, { productId: p.id, qty: 10, receivedDate: '2026-10-31', unitCost: 60 });
    return p;
  });
  const P2 = withClock(db, '2026-10-31', '09:05', () => {
    const p = makeProduct(db, { wh: 'BS', group: 'Brand A', sku: 'FX-P2', name: 'P2', price: 350 });
    receiveLot(db, c, { productId: p.id, qty: 10, receivedDate: '2026-10-31', unitCost: 200 });
    return p;
  });
  const P3 = withClock(db, '2026-11-27', '09:00', () => {
    const p = makeProduct(db, { wh: 'BS', group: 'Brand A', sku: 'FX-P3', name: 'P3', price: 100 });
    receiveLot(db, c, { productId: p.id, qty: 5, receivedDate: '2026-11-27' });
    return p;
  });
  const ord = (date: string, ch: string, fee: number, p: Product, qty: number, price: number): string =>
    withClock(db, date, '11:00', () =>
      createAndConfirmOrder(db, c, { channelId: channelId(db, ch), feePct: fee, lines: [{ productId: p.id, qty, unitPrice: price }] }).id);
  const O1 = ord('2026-11-01', 'Shopee', 28.5, P1, 2, 100);
  const O2 = ord('2026-11-10', 'Lazada', 20, P2, 1, 350);
  const O3 = ord('2026-11-15', 'Direct', 0, P1, 1, 90);
  const returnId = withClock(db, '2026-11-20', '11:00', () => {
    recordReturn(db, c, { orderId: O1, lines: [{ lineId: db.orders.find((o) => o.id === O1)!.lines[0].id, qty: 1, disposition: 'RESTOCK' }] });
    return db.returns[db.returns.length - 1].id;
  });
  withClock(db, '2026-11-25', '11:00', () => adjustOut(db, c, { productId: P2.id, qty: 1, reasonCode: 'DAMAGED' }));
  const O4 = ord('2026-11-28', 'Direct', 0, P3, 1, 150);
  return { P1, P2, P3, orders: { O1, O2, O3, O4 }, returnId };
}

export interface QtVatOptions {
  /** business date of issue (default: db's current today) */
  issueDate?: string;
  deposit?: number;
  nonVat?: boolean;
  /** leave as DRAFT */
  draft?: boolean;
  phone?: string;
}
/** FX-QT-VAT (LM): juristic customer, WHT on, deposit 10,000, validity 30, products A (2 × 5,000 − 500) and B (10,500), installation 10,000. */
export function fxQtVat(db: DB, o: QtVatOptions = {}): Quotation {
  const c = adminCtx(db, 'LM');
  const run = (): Quotation => {
    const v = createQuotation(db, c, {
      vatType: o.nonVat ? 'NONVAT' : 'VAT',
      customer: { name: 'บริษัท ตัวอย่าง จำกัด', type: 'JURISTIC', taxId: '0105556000017', phone: o.phone ?? '021234567', address: '1 ถ.ทดสอบ กรุงเทพฯ' },
      deposit: o.deposit ?? 10000, validityDays: 30,
    });
    addQuotationLine(db, c, v.id, 'products', { name: 'Item A', unit: 'ชิ้น', qty: 2, unitPrice: 5000, discount: 500 });
    addQuotationLine(db, c, v.id, 'products', { name: 'Item B', unit: 'ชิ้น', qty: 1, unitPrice: 10500 });
    addQuotationLine(db, c, v.id, 'installation', { name: 'ค่าติดตั้ง', unit: 'ชุด', qty: 1, unitPrice: 10000 });
    if (!o.draft) issueQuotation(db, c, v.id);
    return db.quotations.find((q) => q.id === v.id) as Quotation;
  };
  return o.issueDate ? withClock(db, o.issueDate, '10:00', run) : run();
}
/** FX-QT-VAT-DP: FX-QT-VAT issued 01/12/2569 plus an Admin cash payment of 10,000 → DEPOSIT_PAID. */
export function fxQtVatDp(db: DB, phone?: string): Quotation {
  const q = fxQtVat(db, { issueDate: '2026-12-01', phone });
  withClock(db, '2026-12-01', '10:30', () => recordPayment(db, adminCtx(db, 'LM'), q.id, { method: 'CASH', amount: 10000, date: '2026-12-01' }));
  return db.quotations.find((x) => x.id === q.id) as Quotation;
}
/** FX-QT-BS (BS, VAT; needs FX-CAT-BS): individual "คุณบีเอส", Panel 18W 2 × 350, deposit 300 confirmed 01/12/2569 → DEPOSIT_PAID. */
export function fxQtBs(db: DB): Quotation {
  const c = adminCtx(db, 'BS');
  return withClock(db, '2026-12-01', '10:00', () => {
    const p = productBySku(db, 'BS', 'A-PNL-18');
    const v = createQuotation(db, c, { vatType: 'VAT', customer: { name: 'คุณบีเอส', type: 'INDIVIDUAL', phone: '0811111111', address: '9 ถ.ตัวอย่าง กรุงเทพฯ' }, deposit: 300 });
    addQuotationLine(db, c, v.id, 'products', { productId: p.id, qty: 2, unitPrice: 350 });
    issueQuotation(db, c, v.id);
    recordPayment(db, c, v.id, { method: 'CASH', amount: 300, date: '2026-12-01' });
    return db.quotations.find((q) => q.id === v.id) as Quotation;
  });
}

let slipCounter = 0;
/** A unique fake slip file. */
export function fakeSlip(label = 'slip'): { name: string; mime: string; size: number; dataUrl: string } {
  slipCounter += 1;
  // A real (renderable) SVG image; the counter keeps each file's content unique for the duplicate-slip hash check.
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="420"><rect width="300" height="420" fill="#fbf8f2"/><rect x="0" y="0" width="300" height="64" fill="#3d6047"/><text x="150" y="40" font-size="20" fill="#fff" text-anchor="middle" font-family="sans-serif">โอนเงินสำเร็จ</text><text x="24" y="120" font-size="14" fill="#474c57" font-family="sans-serif">สลิปตัวอย่าง (${label})</text><text x="24" y="150" font-size="12" fill="#6c695f" font-family="monospace">REF ${String(slipCounter).padStart(6, '0')}</text><line x1="24" y1="180" x2="276" y2="180" stroke="#dcd3c2"/><text x="24" y="390" font-size="11" fill="#6c695f" font-family="sans-serif">ข้อมูลทดสอบ ไม่ใช่สลิปจริง</text></svg>`;
  const dataUrl = `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  // Declared as PNG so it passes the slip type check (seed shortcut); the data URL itself is SVG and renders in <img>.
  return { name: `${label}-${slipCounter}.png`, mime: 'image/png', size: dataUrl.length, dataUrl };
}

/** FX-JOB (LM; needs FX-CAT-LM): lots, quotation issued 01/12/2569 with a confirmed 15,000 slip (DEPOSIT_PAID), WO-LM-2569-0001 SCHEDULED for 10/12/2569 09:00. */
export function fxJob(db: DB): { quotation: Quotation; workOrder: WorkOrder } {
  const c = adminCtx(db, 'LM');
  withClock(db, '2026-11-01', '09:00', () => {
    receiveLot(db, c, { productId: productBySku(db, 'LM', 'LM-LED-01').id, qty: 50, receivedDate: '2026-11-01', unitCost: 400 });
    receiveLot(db, c, { productId: productBySku(db, 'LM', 'LM-CTL-01').id, qty: 5, receivedDate: '2026-11-01', unitCost: 1500 });
    receiveLot(db, c, { productId: productBySku(db, 'LM', 'LM-TRF-01').id, qty: 5, receivedDate: '2026-11-01', unitCost: 500 });
  });
  return withClock(db, '2026-12-01', '10:00', () => {
    const v = createQuotation(db, c, {
      vatType: 'VAT', customer: { name: 'คุณงาน', type: 'INDIVIDUAL', phone: '0899999999', address: '5 ถ.งาน เชียงใหม่' }, deposit: 15000,
    });
    updateQuotationDraft(db, c, v.id, { whtOn: false });
    addQuotationLine(db, c, v.id, 'products', { productId: productBySku(db, 'LM', 'LM-LED-01').id, qty: 20, unitPrice: 700 });
    addQuotationLine(db, c, v.id, 'products', { productId: productBySku(db, 'LM', 'LM-CTL-01').id, qty: 2, unitPrice: 2000 });
    addQuotationLine(db, c, v.id, 'products', { productId: productBySku(db, 'LM', 'LM-TRF-01').id, qty: 2, unitPrice: 1000 });
    addQuotationLine(db, c, v.id, 'installation', { name: 'ค่าติดตั้ง', unit: 'ชุด', qty: 1, unitPrice: 10000 });
    issueQuotation(db, c, v.id);
    const q = db.quotations.find((x) => x.id === v.id) as Quotation;
    const r = uploadSlip(db, { token: q.token as string, file: fakeSlip('job'), amount: 15000 });
    if (!r.ok) throw new Error(r.message);
    confirmPayment(db, c, r.payment.id);
    const wo = createWorkOrderFromQuotation(db, c, q.id, {
      appointmentDate: '2026-12-10', appointmentTime: '09:00', technicians: 'ช่าง เอ', method: 'เดินรางอลูมิเนียมใต้ฝ้า',
    });
    return { quotation: q, workOrder: db.workOrders.find((w) => w.id === wo.id) as WorkOrder };
  });
}

/** Tiny placeholder "photo" (SVG data URL). */
export function placeholderPhoto(label: string, color = '#d9cfbd'): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="240"><rect width="320" height="240" fill="${color}"/><text x="160" y="128" font-size="22" fill="#1b2130" text-anchor="middle" font-family="sans-serif">${label}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
/** FX-SURVEY-1 (LM; needs FX-CAT-LM): DRAFT, customer คุณทดสอบ, 5 items, 6 tagged photos, note. Created by `by` (default staff_lm). */
export function fxSurvey1(db: DB, by = 'staff_lm'): Survey {
  const c = ctxOf(db, by, 'LM');
  const led = productBySku(db, 'LM', 'LM-LED-01');
  const ctl = productBySku(db, 'LM', 'LM-CTL-01');
  const trf = db.groups.find((g) => g.warehouse === 'LM' && g.name === 'Transformer') as Group;
  const ids = Array.from({ length: 5 }, () => newId());
  const photos = Array.from({ length: 6 }, (_, i) => ({ id: newId(), name: `site-${i + 1}.svg`, dataUrl: placeholderPhoto(`รูปหน้างาน ${i + 1}`) }));
  const v = createSurvey(db, c, {
    customerName: 'คุณทดสอบ', phone: '081-234-5678', address: '99 ถ.ทดสอบ เชียงราย',
    items: [
      { id: ids[0], productId: led.id, qty: 5, note: 'ห้องนั่งเล่น' }, { id: ids[1], productId: led.id, qty: 10, note: 'ห้องครัว' },
      { id: ids[2], productId: led.id, qty: 5, note: 'ห้องนอน' }, { id: ids[3], productId: ctl.id, qty: 2 },
      { id: ids[4], name: 'หม้อแปลง 12V', categoryId: trf.id, unit: 'ตัว', qty: 2 },
    ],
    photos,
    tags: [
      { photoId: photos[0].id, itemId: ids[0] }, { photoId: photos[1].id, itemId: ids[1] }, { photoId: photos[2].id, itemId: ids[2] },
      { photoId: photos[3].id, itemId: ids[3] }, { photoId: photos[4].id, itemId: ids[4] }, { photoId: photos[5].id, itemId: ids[1] },
      { photoId: photos[5].id, itemId: ids[4] },
    ],
    notes: 'เดินสายใต้ฝ้า ใช้ไฟจากเบรกเกอร์ห้องครัว',
  });
  return db.surveys.find((s) => s.id === v.id) as Survey;
}

/** FX-IMPORT CSV text (11 data rows, needs FX-CAT-BS). */
export function fxImportCsv(): string {
  const rows = [
    'group,name,sku,unit,price,quantity,unit_cost',
    'Brand C,Import Lamp 1,IMP-01,ชิ้น,100.00,10,50.00', 'Brand C,Import Lamp 2,IMP-02,ชิ้น,100.00,10,50.00', 'Brand C,Import Lamp 3,IMP-03,ชิ้น,100.00,10,50.00',
    'Brand C,Import Lamp 4,IMP-04,ชิ้น,100.00,10,', 'Brand C,Import Lamp 5,IMP-05,ชิ้น,100.00,10,',
    'Brand C,Import Lamp 6,IMP-06,ชิ้น,100.00,0,', 'Brand C,Import Lamp 7,IMP-07,ชิ้น,100.00,0,',
    'Brand C,,IMP-08,ชิ้น,100.00,0,', 'Brand C,Dup Lamp A,DUP-1,ชิ้น,100.00,0,', 'Brand C,Dup Lamp B,DUP-1,ชิ้น,100.00,0,',
    'Brand A,E27 Warm copy,A-E27-W,ชิ้น,100.00,0,',
  ];
  return `﻿${rows.join('\r\n')}\r\n`;
}

