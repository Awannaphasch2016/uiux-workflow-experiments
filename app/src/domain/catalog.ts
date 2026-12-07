import type { Ctx, DB, Group, MovementType, Product, Warehouse } from './types';
import { WAREHOUSE_NAME } from './types';
import { blocked, invalid } from './errors';
import { assertCan, userHasWarehouse } from './permissions';
import { audit, groupById, mutating, nowIso, productById, scoped, trim, userName } from './core';
import { newId } from './hash';
import { checkMoney, checkText, dataUrlBytes } from './validation';
import { fmtQty } from './money';
import { LotView, onHand, toLotView } from './stock';

// ---------- groups (STK-02) ----------
export interface GroupView {
  id: string;
  warehouse: Warehouse;
  type: Group['type'];
  name: string;
  /** products including archived ones */
  productCount: number;
}
function groupsOf(db: DB, wh: Warehouse): Group[] {
  return db.groups.filter((g) => g.warehouse === wh);
}
/** Groups (Brand for BS, Category for LM) of the current warehouse, A→Z. */
export function listGroups(db: DB, ctx: Ctx): GroupView[] {
  assertCan(db, ctx, 'P2');
  return groupsOf(db, ctx.warehouse)
    .map((g) => ({ ...g, productCount: db.products.filter((p) => p.groupId === g.id).length }))
    .sort((a, b) => a.name.localeCompare(b.name, 'th'));
}
function checkGroupName(db: DB, wh: Warehouse, raw: string, selfId: string | null): string {
  const name = checkText(raw, 'name', 'ชื่อกลุ่ม', { min: 1, max: 60 });
  if (groupsOf(db, wh).some((g) => g.id !== selfId && g.name.toLowerCase() === name.toLowerCase())) {
    throw invalid('ชื่อกลุ่มนี้มีอยู่แล้ว', 'name');
  }
  return name;
}
/** Create a group in the current warehouse (Admin, P3). Unique per warehouse, case-insensitive. */
export const createGroup = mutating((db: DB, ctx: Ctx, name: string): GroupView => {
  assertCan(db, ctx, 'P3');
  const g: Group = {
    id: newId(), warehouse: ctx.warehouse, type: ctx.warehouse === 'BS' ? 'BRAND' : 'CATEGORY',
    name: checkGroupName(db, ctx.warehouse, name, null),
  };
  db.groups.push(g);
  audit(db, ctx, 'group', g.id, 'create', null, { name: g.name }, g.warehouse);
  return { ...g, productCount: 0 };
});
export const renameGroup = mutating((db: DB, ctx: Ctx, id: string, name: string): GroupView => {
  const user = assertCan(db, ctx, 'P3');
  const g = scoped(user, groupById(db, id));
  const before = { name: g.name };
  g.name = checkGroupName(db, g.warehouse, name, g.id);
  audit(db, ctx, 'group', g.id, 'update', before, { name: g.name }, g.warehouse);
  return { ...g, productCount: db.products.filter((p) => p.groupId === g.id).length };
});
/** Delete an empty group; a group with products (archived included) is blocked. */
export const deleteGroup = mutating((db: DB, ctx: Ctx, id: string): void => {
  const user = assertCan(db, ctx, 'P3');
  const g = scoped(user, groupById(db, id));
  if (db.products.some((p) => p.groupId === g.id)) throw blocked('ย้ายสินค้าทั้งหมด (รวมที่เก็บแล้ว) ไปกลุ่มอื่นก่อน');
  db.groups = db.groups.filter((x) => x.id !== g.id);
  audit(db, ctx, 'group', g.id, 'delete', { name: g.name }, null, g.warehouse);
});

// ---------- products (STK-03) ----------
export interface ProductView {
  id: string;
  warehouse: Warehouse;
  groupId: string;
  groupName: string;
  name: string;
  sku: string;
  unit: string;
  listPrice: number;
  image: string | null;
  archived: boolean;
  onHand: number;
  /** true when the product has any movement (unit locked, cannot be deleted) */
  hasMovements: boolean;
}
export function toProductView(db: DB, p: Product): ProductView {
  return {
    id: p.id, warehouse: p.warehouse, groupId: p.groupId, groupName: groupById(db, p.groupId)?.name ?? '',
    name: p.name, sku: p.sku, unit: p.unit, listPrice: p.listPrice, image: p.image, archived: p.archived,
    onHand: onHand(db, p.id), hasMovements: db.movements.some((m) => m.productId === p.id),
  };
}
export interface ProductInput {
  groupId: string;
  name: string;
  sku: string;
  unit: string;
  listPrice: number;
  image?: string | null;
}
function checkProductInput(db: DB, wh: Warehouse, input: ProductInput, selfId: string | null): Omit<Product, 'id' | 'warehouse' | 'archived' | 'createdAt'> {
  const g = groupById(db, input.groupId);
  if (!g || g.warehouse !== wh) throw invalid('กรุณาเลือกกลุ่ม', 'groupId');
  const name = checkText(input.name, 'name', 'ชื่อสินค้า', { min: 1, max: 120 });
  const sku = trim(input.sku);
  if (!sku) throw invalid('กรุณากรอก SKU', 'sku');
  if (sku.length > 50 || /\s/.test(sku) || /[\u0000-\u001f\u007f]/.test(sku)) throw invalid('SKU ยาว 1–50 ตัว ไม่มีช่องว่าง', 'sku');
  if (db.products.some((p) => p.id !== selfId && p.warehouse === wh && p.sku.toLowerCase() === sku.toLowerCase())) {
    throw invalid('SKU นี้มีอยู่แล้ว', 'sku');
  }
  if (!db.settings.units.some((u) => u.name === input.unit)) throw invalid('กรุณาเลือกหน่วย', 'unit');
  const listPrice = checkMoney(input.listPrice, 'listPrice', 'ราคา');
  const image = input.image ?? null;
  if (image && dataUrlBytes(image) > 5 * 1024 * 1024) throw invalid('รูปสินค้าต้องไม่เกิน 5 MB', 'image');
  return { groupId: g.id, name, sku, unit: input.unit, listPrice, image };
}
/** Create a product in the current warehouse (Admin, P3). */
export const createProduct = mutating((db: DB, ctx: Ctx, input: ProductInput): ProductView => {
  assertCan(db, ctx, 'P3');
  const v = checkProductInput(db, ctx.warehouse, input, null);
  const p: Product = { id: newId(), warehouse: ctx.warehouse, archived: false, createdAt: nowIso(db), ...v };
  db.products.push(p);
  audit(db, ctx, 'product', p.id, 'create', null, { name: p.name, sku: p.sku, unit: p.unit, listPrice: p.listPrice, groupId: p.groupId }, p.warehouse);
  return toProductView(db, p);
});
/** Edit a product (Admin). The unit can change only while the product has no movements. */
export const updateProduct = mutating((db: DB, ctx: Ctx, id: string, input: ProductInput): ProductView => {
  const user = assertCan(db, ctx, 'P3');
  const p = scoped(user, productById(db, id));
  const v = checkProductInput(db, p.warehouse, input, p.id);
  if (v.unit !== p.unit && db.movements.some((m) => m.productId === p.id)) {
    throw blocked('เปลี่ยนหน่วยไม่ได้ เพราะสินค้ามีความเคลื่อนไหวแล้ว', 'unit');
  }
  const before = { name: p.name, sku: p.sku, unit: p.unit, listPrice: p.listPrice, groupId: p.groupId, image: p.image ? '[image]' : null };
  Object.assign(p, v);
  audit(db, ctx, 'product', p.id, 'update', before, { name: p.name, sku: p.sku, unit: p.unit, listPrice: p.listPrice, groupId: p.groupId, image: p.image ? '[image]' : null }, p.warehouse);
  return toProductView(db, p);
});
/**
 * Archive (reversible). With stock on hand it still archives; `warning` is "ยังมีสต็อก {qty}" for the UI to
 * show (the stock still counts in stock value).
 */
export const archiveProduct = mutating((db: DB, ctx: Ctx, id: string): { product: ProductView; warning: string | null } => {
  const user = assertCan(db, ctx, 'P3');
  const p = scoped(user, productById(db, id));
  const qty = onHand(db, p.id);
  p.archived = true;
  audit(db, ctx, 'product', p.id, 'archive', { archived: false }, { archived: true }, p.warehouse);
  return { product: toProductView(db, p), warning: qty > 0 ? `ยังมีสต็อก ${fmtQty(qty)}` : null };
});
/** "กู้คืน": makes an archived product active again. */
export const restoreProduct = mutating((db: DB, ctx: Ctx, id: string): ProductView => {
  const user = assertCan(db, ctx, 'P3');
  const p = scoped(user, productById(db, id));
  p.archived = false;
  audit(db, ctx, 'product', p.id, 'restore', { archived: true }, { archived: false }, p.warehouse);
  return toProductView(db, p);
});
/** Delete a product that has no movements. */
export const deleteProduct = mutating((db: DB, ctx: Ctx, id: string): void => {
  const user = assertCan(db, ctx, 'P3');
  const p = scoped(user, productById(db, id));
  if (db.movements.some((m) => m.productId === p.id) || db.lots.some((l) => l.productId === p.id)) {
    throw blocked('สินค้าที่มีความเคลื่อนไหวลบไม่ได้ ใช้การเก็บแทน');
  }
  db.products = db.products.filter((x) => x.id !== p.id);
  audit(db, ctx, 'product', p.id, 'delete', { name: p.name, sku: p.sku }, null, p.warehouse);
});

export interface ProductPage {
  items: ProductView[];
  total: number;
  hasMore: boolean;
}
const collator = new Intl.Collator('th');
/** S-04 list: current warehouse, name A→Z, 50 per page ("โหลดเพิ่ม" = next offset). Archived hidden unless Admin asks. */
export function listProducts(
  db: DB, ctx: Ctx,
  opts: { groupId?: string | null; q?: string; offset?: number; limit?: number; includeArchived?: boolean } = {},
): ProductPage {
  const user = assertCan(db, ctx, 'P2');
  const limit = opts.limit ?? 50;
  const offset = opts.offset ?? 0;
  const q = trim(opts.q).toLowerCase();
  const all = db.products
    .filter((p) => p.warehouse === ctx.warehouse)
    .filter((p) => (opts.includeArchived && user.role === 'ADMIN' ? true : !p.archived))
    .filter((p) => !opts.groupId || p.groupId === opts.groupId)
    .filter((p) => !q || matchesQuery(db, p, q))
    .sort((a, b) => collator.compare(a.name, b.name));
  const items = all.slice(offset, offset + limit).map((p) => toProductView(db, p));
  return { items, total: all.length, hasMore: offset + limit < all.length };
}

export interface MovementView {
  id: string;
  date: string;
  at: string;
  type: MovementType;
  qty: number;
  reference: string;
  userName: string;
}
export interface ProductDetail {
  product: ProductView;
  /** lots with remaining quantity (cost fields only for Admin) */
  lots: LotView[];
  /** last 50 movements, newest first */
  movements: MovementView[];
}
/** Product page (STK-03.2). Outside the user's warehouses → NOT_FOUND. */
export function getProductDetail(db: DB, ctx: Ctx, id: string): ProductDetail {
  const user = assertCan(db, ctx, 'P2');
  const p = scoped(user, productById(db, id));
  const lots = db.lots
    .filter((l) => l.productId === p.id && l.qtyRemaining > 0)
    .sort((a, b) => (a.receivedDate < b.receivedDate ? -1 : a.receivedDate > b.receivedDate ? 1 : a.seq - b.seq))
    .map((l) => toLotView(db, user, l));
  const movements = db.movements
    .filter((m) => m.productId === p.id)
    .sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : 0))
    .slice(0, 50)
    .map((m) => ({ id: m.id, date: m.date, at: m.at, type: m.type, qty: m.qty, reference: m.reference, userName: userName(db, m.userId) }));
  return { product: toProductView(db, p), lots, movements };
}
/** Read one product (scoped). */
export function getProduct(db: DB, ctx: Ctx, id: string): ProductView {
  const user = assertCan(db, ctx, 'P2');
  return toProductView(db, scoped(user, productById(db, id)));
}

// ---------- search & scan (STK-04, STK-05, STK-06) ----------
function matchesQuery(db: DB, p: Product, q: string): boolean {
  return (
    p.name.toLowerCase().includes(q) ||
    p.sku.toLowerCase().includes(q) ||
    (groupById(db, p.groupId)?.name.toLowerCase().includes(q) ?? false)
  );
}
/** QR payload: NSTK:{warehouse}:{product id} */
export const buildScanPayload = (wh: Warehouse, productId: string): string => `NSTK:${wh}:${productId}`;
export function parseScanPayload(raw: string): { warehouse: Warehouse; productId: string } | null {
  const m = /^NSTK:(BS|LM):([0-9a-fA-F-]{8,})$/.exec(raw.trim());
  return m ? { warehouse: m[1] as Warehouse, productId: m[2] } : null;
}

export type ScanResult =
  | { ok: true; product: ProductView }
  | {
      ok: false;
      code: 'UNKNOWN' | 'OTHER_WAREHOUSE' | 'ARCHIVED';
      /** "ไม่พบสินค้าจาก QR นี้" | "สินค้านี้อยู่คลัง {name}" | "สินค้านี้ถูกเก็บแล้ว" */
      message: string;
      /** OTHER_WAREHOUSE: the warehouse to offer a switch to */
      switchTo?: Warehouse;
      product?: ProductView;
    };
/**
 * Resolves a scanned/pasted NSTK payload for the current user (STK-06, F-02).
 * Unknown code or a warehouse the user cannot access → UNKNOWN (no warehouse named).
 * Product in the user's other assigned warehouse → OTHER_WAREHOUSE with a switch target.
 * Archived → ARCHIVED "สินค้านี้ถูกเก็บแล้ว" (no line is added).
 */
export function resolveScan(db: DB, ctx: Ctx, payload: string): ScanResult {
  const user = assertCan(db, ctx, 'P2');
  const unknown: ScanResult = { ok: false, code: 'UNKNOWN', message: 'ไม่พบสินค้าจาก QR นี้' };
  const parsed = parseScanPayload(payload);
  if (!parsed) return unknown;
  const p = productById(db, parsed.productId);
  if (!p || p.warehouse !== parsed.warehouse || !userHasWarehouse(user, p.warehouse)) return unknown;
  if (p.warehouse !== ctx.warehouse) {
    return { ok: false, code: 'OTHER_WAREHOUSE', message: `สินค้านี้อยู่คลัง ${WAREHOUSE_NAME[p.warehouse]}`, switchTo: p.warehouse };
  }
  if (p.archived) return { ok: false, code: 'ARCHIVED', message: 'สินค้านี้ถูกเก็บแล้ว', product: toProductView(db, p) };
  return { ok: true, product: toProductView(db, p) };
}

export interface SearchResult {
  items: ProductView[];
  /** set when the query was an NSTK payload */
  scan?: ScanResult;
  /** "ไม่พบสินค้า" when nothing matches */
  emptyMessage: string | null;
}
/**
 * Free-text search on name, SKU and group name in the current warehouse; case-insensitive substring;
 * archived excluded. A query starting with "NSTK:" is treated as a scanner payload (STK-04).
 */
export function searchProducts(db: DB, ctx: Ctx, query: string, limit = 50): SearchResult {
  const user = assertCan(db, ctx, 'P2');
  void user;
  const q = trim(query);
  if (/^NSTK:/i.test(q)) {
    const scan = resolveScan(db, ctx, q);
    return { items: scan.ok ? [scan.product] : [], scan, emptyMessage: scan.ok ? null : scan.message };
  }
  if (!q) return { items: [], emptyMessage: null };
  const lq = q.toLowerCase();
  const items = db.products
    .filter((p) => p.warehouse === ctx.warehouse && !p.archived && matchesQuery(db, p, lq))
    .sort((a, b) => collator.compare(a.name, b.name))
    .slice(0, limit)
    .map((p) => toProductView(db, p));
  return { items, emptyMessage: items.length ? null : 'ไม่พบสินค้า' };
}

/** STK-05.2: which A4 label slots (3 × 8 = 24 per page) are filled: left→right, top→bottom from startPosition (1–24). */
export function planLabels(copies: number, startPosition: number): { pages: boolean[][]; pageCount: number } {
  if (!Number.isInteger(copies) || copies < 1 || copies > 240) throw invalid('จำนวนสำเนา 1–240', 'copies');
  if (!Number.isInteger(startPosition) || startPosition < 1 || startPosition > 24) throw invalid('ตำแหน่งเริ่มต้น 1–24', 'startPosition');
  const pages: boolean[][] = [];
  let slot = startPosition - 1;
  for (let i = 0; i < copies; i++) {
    const pg = Math.floor(slot / 24);
    while (pages.length <= pg) pages.push(new Array<boolean>(24).fill(false));
    pages[pg][slot % 24] = true;
    slot++;
  }
  return { pages, pageCount: pages.length };
}

