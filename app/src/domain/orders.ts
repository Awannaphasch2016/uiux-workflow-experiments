import type {
  Allocation, Ctx, DB, DateStr, Disposition, Order, OrderLine, OrderStatus, Return, ReturnLine, User, Warehouse,
} from './types';
import { blocked, forbidden, invalid, needsConfirm, notFound } from './errors';
import { assertCan, canSeeCost } from './permissions';
import { audit, mutating, nextNumber, nowIso, orderById, productById, scoped, todayOf, trim, userName } from './core';
import { newId } from './hash';
import { beYear, bangkokDate, diffDays } from './dates';
import { checkDate, checkMoney, checkQty, checkText } from './validation';
import { addMoney, mulPct, mulQty, subMoney, sumMoney } from './money';
import {
  addMovement, allocateFifo, allocsCost, onHand, returnToLots, shortageError, shortageMessage, takeFromLots,
} from './stock';
import type { Shortage } from './errors';

// ---------- calculations (STK-09) ----------
export interface OrderTotals {
  gross: number;
  fee: number;
  net: number;
  /** null = not confirmed yet or cost pending (STK-07.4) */
  cogs: number | null;
}
export function lineAmount(l: { qty: number; unitPrice: number }): number {
  return mulQty(l.qty, l.unitPrice);
}
export function computeOrder(db: DB, o: Order): OrderTotals {
  const gross = sumMoney(o.lines.map(lineAmount));
  const fee = mulPct(gross, o.feePct);
  const net = subMoney(gross, fee);
  let cogs: number | null = null;
  if (o.status !== 'DRAFT') {
    const costs = o.lines.map((l) => allocsCost(db, l.allocations));
    cogs = costs.some((c) => c === null) ? null : sumMoney(costs as number[]);
  }
  return { gross, fee, net, cogs };
}

// ---------- views ----------
export interface OrderLineView {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  unit: string;
  qty: number;
  unitPrice: number;
  amount: number;
  returnedQty: number;
  /** Admin only; null = cost pending */
  cost?: number | null;
}
export interface ReturnView {
  id: string;
  date: DateStr;
  lines: { lineId: string; productName: string; qty: number; disposition: Disposition }[];
  revenueReversed: number;
  feeReversed: number;
  reason: string;
  userName: string;
  /** Admin only */
  feeKept?: number;
  /** Admin only: true when Admin may still set the fee kept once (return recorded by Staff) */
  canSetFeeKept?: boolean;
  /** Admin only; null = cost pending */
  cogsReversed?: number | null;
}
export interface OrderView {
  id: string;
  warehouse: Warehouse;
  number: string | null;
  status: OrderStatus;
  channelId: string;
  channelName: string;
  feePct: number;
  externalRef: string;
  orderDate: DateStr;
  lines: OrderLineView[];
  itemsCount: number;
  gross: number;
  fee: number;
  net: number;
  voidReason: string;
  voidDate: DateStr | null;
  createdBy: string;
  createdByName: string;
  confirmedAt: string | null;
  returns: ReturnView[];
  /** Admin only. null = cost pending ("ต้นทุนไม่ครบ") */
  cogs?: number | null;
  /** Admin only: net − COGS of the sale itself */
  profit?: number | null;
  /** Admin only: profit including returns recorded so far (FX-RET: 12.00) */
  profitAfterReturns?: number | null;
  /** Admin only */
  costPending?: boolean;
}
export function returnCogs(db: DB, r: Return): number | null {
  const costs = r.lines.map((l) => (l.disposition === 'RESTOCK' ? allocsCost(db, l.restockAllocs) : 0));
  return costs.some((c) => c === null) ? null : sumMoney(costs as number[]);
}
export function toOrderView(db: DB, viewer: User, o: Order): OrderView {
  const t = computeOrder(db, o);
  const admin = canSeeCost(viewer);
  const returns = db.returns.filter((r) => r.orderId === o.id).sort((a, b) => (a.at < b.at ? -1 : 1));
  const v: OrderView = {
    id: o.id, warehouse: o.warehouse, number: o.number, status: o.status, channelId: o.channelId,
    channelName: o.channelName, feePct: o.feePct, externalRef: o.externalRef, orderDate: o.orderDate,
    lines: o.lines.map((l) => {
      const lv: OrderLineView = {
        id: l.id, productId: l.productId, productName: l.productName, sku: l.sku, unit: l.unit, qty: l.qty,
        unitPrice: l.unitPrice, amount: lineAmount(l), returnedQty: l.returnedQty,
      };
      if (admin) lv.cost = o.status === 'DRAFT' ? null : allocsCost(db, l.allocations);
      return lv;
    }),
    itemsCount: o.lines.length, gross: t.gross, fee: t.fee, net: t.net, voidReason: o.voidReason, voidDate: o.voidDate,
    createdBy: o.createdBy, createdByName: userName(db, o.createdBy), confirmedAt: o.confirmedAt,
    returns: returns.map((r) => {
      const rv: ReturnView = {
        id: r.id, date: r.date, revenueReversed: r.revenueReversed, feeReversed: r.feeReversed, reason: r.reason,
        userName: userName(db, r.userId),
        lines: r.lines.map((l) => ({
          lineId: l.lineId, productName: o.lines.find((x) => x.id === l.lineId)?.productName ?? '', qty: l.qty, disposition: l.disposition,
        })),
      };
      if (admin) {
        rv.feeKept = r.feeKept;
        rv.canSetFeeKept = !r.feeKeptLocked;
        rv.cogsReversed = returnCogs(db, r);
      }
      return rv;
    }),
  };
  if (admin) {
    v.cogs = t.cogs;
    v.costPending = o.status !== 'DRAFT' && t.cogs === null;
    v.profit = t.cogs === null ? null : subMoney(t.net, t.cogs);
    if (v.profit !== null && o.status !== 'DRAFT') {
      let p: number = v.profit;
      let ok = true;
      for (const r of returns) {
        const c = returnCogs(db, r);
        if (c === null) ok = false;
        else p = addMoney(p, subMoney(-subMoney(r.revenueReversed, r.feeReversed), -c));
      }
      v.profitAfterReturns = ok ? p : null;
    } else v.profitAfterReturns = null;
  }
  return v;
}

export interface OrderRow {
  id: string;
  /** null for drafts: show "ร่าง" */
  number: string | null;
  orderDate: DateStr;
  channelName: string;
  itemsCount: number;
  gross: number;
  status: OrderStatus;
  externalRef: string;
}
/** S-08 list: order date newest first, 50 per page; filters: date range, channel, status, search by SO number or reference. */
export function listOrders(
  db: DB, ctx: Ctx,
  opts: { from?: DateStr; to?: DateStr; channelId?: string; status?: OrderStatus; q?: string; offset?: number; limit?: number } = {},
): { items: OrderRow[]; total: number; hasMore: boolean } {
  assertCan(db, ctx, 'P6');
  const q = trim(opts.q).toLowerCase();
  const all = db.orders
    .filter((o) => o.warehouse === ctx.warehouse)
    .filter((o) => (!opts.from || o.orderDate >= opts.from) && (!opts.to || o.orderDate <= opts.to))
    .filter((o) => !opts.channelId || o.channelId === opts.channelId)
    .filter((o) => !opts.status || o.status === opts.status)
    .filter((o) => !q || (o.number ?? '').toLowerCase().includes(q) || o.externalRef.toLowerCase().includes(q))
    .sort((a, b) => (a.orderDate !== b.orderDate ? (a.orderDate < b.orderDate ? 1 : -1) : a.createdAt < b.createdAt ? 1 : -1));
  const offset = opts.offset ?? 0;
  const limit = opts.limit ?? 50;
  return {
    items: all.slice(offset, offset + limit).map((o) => ({
      id: o.id, number: o.number, orderDate: o.orderDate, channelName: o.channelName, itemsCount: o.lines.length,
      gross: computeOrder(db, o).gross, status: o.status, externalRef: o.externalRef,
    })),
    total: all.length,
    hasMore: offset + limit < all.length,
  };
}
/** One order (role-safe: Staff get no COGS/profit/cost). Outside own warehouses → NOT_FOUND. */
export function getOrder(db: DB, ctx: Ctx, id: string): OrderView {
  const user = assertCan(db, ctx, 'P6');
  return toOrderView(db, user, scoped(user, orderById(db, id)));
}

// ---------- draft / confirm ----------
/**
 * Editor helper (STK-09.1, STK-06 sell context): adding a product already on the order adds `qty` to that line instead of
 * creating a new one. Returns a new array.
 */
export function addProductToLines(lines: OrderLineInput[], productId: string, qty = 1): OrderLineInput[] {
  const i = lines.findIndex((l) => l.productId === productId);
  if (i < 0) return [...lines, { productId, qty }];
  return lines.map((l, k) => (k === i ? { ...l, qty: Math.round((l.qty + qty) * 100) / 100 } : l));
}

export interface OrderLineInput {
  productId: string;
  qty: number;
  /** default: product list price */
  unitPrice?: number;
}
export interface OrderInput {
  /** existing draft id to update */
  id?: string;
  channelId: string;
  /** default: channel default fee % */
  feePct?: number;
  /** marketplace reference ≤ 40 */
  externalRef?: string;
  /** default today; never future; Staff ≤ 7 days back */
  orderDate?: DateStr;
  lines: OrderLineInput[];
  /** F-03: a repeated createAndConfirmOrder with the same key returns the first order */
  idempotencyKey?: string;
}
export interface ConfirmOptions {
  /** user accepted "ราคา 0 บาท ยืนยัน?" */
  confirmZeroPrice?: boolean;
}

function checkOrderDate(db: DB, user: User, date: DateStr): void {
  checkDate(date, 'orderDate', 'วันที่ออเดอร์');
  const t = todayOf(db);
  if (date > t) throw invalid('วันที่ต้องไม่เป็นอนาคต', 'orderDate');
  if (user.role === 'STAFF' && diffDays(t, date) > 7) throw invalid('ย้อนหลังได้ไม่เกิน 7 วัน', 'orderDate');
}

function applyInput(db: DB, user: User, wh: Warehouse, input: OrderInput, existing: Order | null): Omit<Order, 'id' | 'warehouse' | 'number' | 'status' | 'createdBy' | 'createdAt' | 'confirmedAt' | 'confirmedDate' | 'voidReason' | 'voidedAt' | 'voidDate' | 'voidedBy' | 'idempotencyKey'> {
  const enabled = db.settings.channels.filter((c) => c.enabled[wh]);
  if (!enabled.length) throw blocked('ยังไม่ได้เปิดช่องทางขายในคลังนี้');
  const ch = enabled.find((c) => c.id === input.channelId);
  if (!ch) throw invalid('กรุณาเลือกช่องทางขาย', 'channelId');
  const feePct = input.feePct === undefined ? ch.defaultFeePct : checkMoney(input.feePct, 'feePct', 'ค่าธรรมเนียม %', 100, 0);
  const externalRef = checkText(input.externalRef, 'externalRef', 'เลขอ้างอิง', { max: 40 });
  const orderDate = input.orderDate ?? todayOf(db);
  checkOrderDate(db, user, orderDate);
  if (input.lines.length > 100) throw invalid('สูงสุด 100 รายการต่อออเดอร์', 'lines');
  const lines: OrderLine[] = input.lines.map((li, i) => {
    const p = productById(db, li.productId);
    if (!p || p.warehouse !== wh) throw invalid('ไม่พบสินค้า', `lines[${i}].productId`);
    const had = existing?.lines.some((l) => l.productId === p.id);
    if (p.archived && !had) throw blocked(`สินค้า ${p.name} ถูกเก็บแล้ว`, `lines[${i}].productId`);
    const qty = checkQty(db, p.unit, li.qty, `lines[${i}].qty`);
    const unitPrice = checkMoney(li.unitPrice ?? p.listPrice, `lines[${i}].unitPrice`, 'ราคา');
    return {
      id: newId(), productId: p.id, productName: p.name, sku: p.sku, unit: p.unit, qty, unitPrice,
      allocations: [], returnedByLot: {}, returnedQty: 0,
    };
  });
  return { channelId: ch.id, channelName: ch.name, feePct, externalRef, orderDate, lines };
}

function assertDraftOwner(user: User, o: Order): void {
  if (o.createdBy !== user.id && user.role !== 'ADMIN') throw forbidden(); // P8
}

/**
 * Save an order as DRAFT (create, or update when `input.id` is given). No stock effect.
 * Staff edit their own drafts; Admin any (P7/P8).
 */
export const saveOrderDraft = mutating((db: DB, ctx: Ctx, input: OrderInput): OrderView => {
  const user = assertCan(db, ctx, 'P7');
  let existing: Order | null = null;
  if (input.id) {
    existing = scoped(user, orderById(db, input.id));
    assertCan(db, ctx, 'P7', existing.warehouse);
    if (existing.status !== 'DRAFT') throw blocked('ออเดอร์ที่ยืนยันแล้วแก้ไขไม่ได้ ใช้การยกเลิกหรือคืนสินค้า');
    assertDraftOwner(user, existing);
  }
  const wh = existing?.warehouse ?? ctx.warehouse;
  const v = applyInput(db, user, wh, input, existing);
  if (existing) {
    Object.assign(existing, v);
    audit(db, ctx, 'order', existing.id, 'update-draft', null, { lines: v.lines.length, orderDate: v.orderDate, channel: v.channelName }, wh);
    return toOrderView(db, user, existing);
  }
  const o: Order = {
    id: newId(), warehouse: wh, number: null, status: 'DRAFT', createdBy: user.id, createdAt: nowIso(db),
    confirmedAt: null, confirmedDate: null, voidReason: '', voidedAt: null, voidDate: null, voidedBy: null,
    idempotencyKey: null, ...v,
  };
  db.orders.push(o);
  audit(db, ctx, 'order', o.id, 'create-draft', null, { lines: o.lines.length, orderDate: o.orderDate, channel: o.channelName }, wh);
  return toOrderView(db, user, o);
});

/** Delete a DRAFT (Staff own, Admin any). */
export const deleteOrderDraft = mutating((db: DB, ctx: Ctx, id: string): void => {
  const user = assertCan(db, ctx, 'P7');
  const o = scoped(user, orderById(db, id));
  if (o.status !== 'DRAFT') throw blocked('ลบได้เฉพาะออเดอร์ร่าง');
  assertDraftOwner(user, o);
  db.orders = db.orders.filter((x) => x.id !== id);
  audit(db, ctx, 'order', id, 'delete-draft', { lines: o.lines.length }, null, o.warehouse);
});

function confirmInternal(db: DB, ctx: Ctx, user: User, o: Order, opts: ConfirmOptions): void {
  const wh = o.warehouse;
  if (!o.lines.length) throw invalid('ต้องมีสินค้าอย่างน้อย 1 รายการ', 'lines');
  checkOrderDate(db, user, o.orderDate);
  const ch = db.settings.channels.find((c) => c.id === o.channelId);
  if (!ch || !ch.enabled[wh]) throw invalid('ช่องทางนี้ปิดใช้งานแล้ว', 'channelId');
  o.lines.forEach((l, i) => {
    if (l.unitPrice === 0 && !opts.confirmZeroPrice) throw needsConfirm('ราคา 0 บาท ยืนยัน?', `lines[${i}].unitPrice`);
  });
  for (const l of o.lines) {
    const p = productById(db, l.productId);
    if (!p) throw notFound();
    if (p.archived) throw blocked(`สินค้า ${p.name} ถูกเก็บแล้ว ลบรายการหรือกู้คืนสินค้าก่อน`);
  }
  if (o.externalRef) {
    const dup = db.orders.find(
      (x) => x.id !== o.id && x.status === 'CONFIRMED' && x.warehouse === wh && x.channelId === o.channelId && x.externalRef === o.externalRef,
    );
    if (dup) throw blocked(`เลขออเดอร์นี้บันทึกแล้วใน ${dup.number}`, 'externalRef');
  }
  // stock check per product (several lines of one product share the stock)
  const need = new Map<string, number>();
  for (const l of o.lines) need.set(l.productId, (need.get(l.productId) ?? 0) + l.qty);
  const shortages: Shortage[] = [];
  o.lines.forEach((l, i) => {
    const required = need.get(l.productId) as number;
    const avail = onHand(db, l.productId);
    if (required > avail) {
      shortages.push({
        lineIndex: i, productId: l.productId, name: l.productName, unit: l.unit, available: avail, required,
        message: shortageMessage(avail, l.unit),
      });
    }
  });
  if (shortages.length) throw shortageError(shortages);
  // number + allocate
  const t = todayOf(db);
  const number = `SO-${wh}-${beYear(t)}-${nextNumber(db, `SO:${wh}:${beYear(t)}`, 6)}`;
  for (const l of o.lines) {
    const p = productById(db, l.productId) as NonNullable<ReturnType<typeof productById>>;
    const { allocs } = allocateFifo(db, l.productId, l.qty);
    takeFromLots(db, allocs);
    l.allocations = allocs;
    addMovement(db, {
      type: 'SALE', product: p, qty: -l.qty, allocations: allocs.map((a) => ({ lotId: a.lotId, qty: -a.qty })),
      reference: number, refType: 'ORDER', refId: o.id, userId: user.id,
    });
  }
  o.number = number;
  o.status = 'CONFIRMED';
  o.confirmedAt = nowIso(db);
  o.confirmedDate = t;
  const tot = computeOrder(db, o);
  audit(db, ctx, 'order', o.id, 'confirm', { status: 'DRAFT' }, { status: 'CONFIRMED', number, gross: tot.gross, fee: tot.fee, net: tot.net }, wh);
}

/**
 * Confirm a draft (STK-09): checks stock ("คงเหลือ {n} {unit}"), allocates FIFO, creates SALE movements,
 * assigns SO-{BIZ}-{BE}-{6 digits}. Idempotent: confirming an already CONFIRMED order returns it unchanged (F-03).
 */
export const confirmOrder = mutating((db: DB, ctx: Ctx, id: string, opts: ConfirmOptions = {}): OrderView => {
  const user = assertCan(db, ctx, 'P7');
  const o = scoped(user, orderById(db, id));
  assertCan(db, ctx, 'P7', o.warehouse);
  if (o.status === 'CONFIRMED') return toOrderView(db, user, o);
  if (o.status === 'VOIDED') throw blocked('ออเดอร์นี้ถูกยกเลิกแล้ว');
  assertDraftOwner(user, o);
  confirmInternal(db, ctx, user, o, opts);
  return toOrderView(db, user, o);
});

/**
 * Save + confirm in one transaction (nothing is saved when it fails, e.g. insufficient stock).
 * With `idempotencyKey`, a repeat returns the first order (double tap, F-03).
 */
export const createAndConfirmOrder = mutating((db: DB, ctx: Ctx, input: OrderInput, opts: ConfirmOptions = {}): OrderView => {
  const user = assertCan(db, ctx, 'P7');
  if (input.idempotencyKey && db.idempotency[input.idempotencyKey]) {
    const prev = orderById(db, db.idempotency[input.idempotencyKey]);
    if (prev) return toOrderView(db, user, prev);
  }
  const draft = saveOrderDraft(db, ctx, input);
  const o = orderById(db, draft.id) as Order;
  confirmInternal(db, ctx, user, o, opts);
  if (input.idempotencyKey) {
    o.idempotencyKey = input.idempotencyKey;
    db.idempotency[input.idempotencyKey] = o.id;
  }
  return toOrderView(db, user, o);
});

/** Void a confirmed order (STK-16, Admin): REVERSAL movements, reason required, number kept. */
export const voidOrder = mutating((db: DB, ctx: Ctx, id: string, reason: string): OrderView => {
  const user = assertCan(db, ctx, 'P8');
  const o = scoped(user, orderById(db, id));
  if (o.status !== 'CONFIRMED') throw blocked('ยกเลิกได้เฉพาะออเดอร์ที่ยืนยันแล้ว');
  const r = checkText(reason, 'reason', 'เหตุผล', { min: 1, max: 200 });
  if (db.returns.some((x) => x.orderId === o.id)) throw blocked('มีการคืนสินค้าแล้ว ใช้การคืนสินค้าแทน');
  for (const l of o.lines) {
    const p = productById(db, l.productId) as NonNullable<ReturnType<typeof productById>>;
    returnToLots(db, l.allocations);
    addMovement(db, {
      type: 'REVERSAL', product: p, qty: l.qty, allocations: l.allocations.map((a) => ({ ...a })),
      reference: `ยกเลิก ${o.number}`, refType: 'ORDER', refId: o.id, userId: user.id,
    });
  }
  o.status = 'VOIDED';
  o.voidReason = r;
  o.voidedAt = nowIso(db);
  o.voidDate = bangkokDate(o.voidedAt);
  o.voidedBy = user.id;
  audit(db, ctx, 'order', o.id, 'void', { status: 'CONFIRMED' }, { status: 'VOIDED', reason: r }, o.warehouse);
  return toOrderView(db, user, o);
});

// ---------- returns (STK-14) ----------
export interface ReturnInput {
  orderId: string;
  lines: { lineId: string; qty: number; disposition: Disposition }[];
  /** Admin only (ignored for Staff = 0). 0 … fee on the returned amount */
  feeKept?: number;
  reason?: string;
}
function otherFeeReversed(db: DB, orderId: string, exceptReturnId: string | null): number {
  return sumMoney(db.returns.filter((r) => r.orderId === orderId && r.id !== exceptReturnId).map((r) => r.feeReversed));
}
/**
 * Record a return on a CONFIRMED order. Restock puts units back into their source lots (most recently
 * allocated first) and reverses their cost; write-off keeps the cost as COGS. Revenue and fee are reversed;
 * total fee reversed never exceeds the order fee. Dated today (cannot be back-dated).
 */
export const recordReturn = mutating((db: DB, ctx: Ctx, input: ReturnInput): OrderView => {
  const user = assertCan(db, ctx, 'P9');
  const o = scoped(user, orderById(db, input.orderId));
  assertCan(db, ctx, 'P9', o.warehouse);
  if (o.status !== 'CONFIRMED') throw blocked('คืนสินค้าได้เฉพาะออเดอร์ที่ยืนยันแล้ว');
  if (!input.lines.length) throw invalid('กรุณาเลือกสินค้าที่คืน', 'lines');
  const seen = new Set<string>();
  const retLines: ReturnLine[] = [];
  let revenue = 0;
  for (const [i, li] of input.lines.entries()) {
    const line = o.lines.find((l) => l.id === li.lineId);
    if (!line || seen.has(li.lineId)) throw invalid('รายการไม่ถูกต้อง', `lines[${i}].lineId`);
    seen.add(li.lineId);
    const remaining = Math.round((line.qty - line.returnedQty) * 100) / 100;
    if (remaining <= 0) throw blocked('ไม่มีสินค้าเหลือให้คืน', `lines[${i}].qty`);
    const qty = checkQty(db, line.unit, li.qty, `lines[${i}].qty`);
    if (qty > remaining) throw invalid(`คืนได้ไม่เกิน ${remaining} ${line.unit}`, `lines[${i}].qty`);
    if (li.disposition !== 'RESTOCK' && li.disposition !== 'WRITE_OFF') throw invalid('กรุณาเลือกวิธีจัดการ', `lines[${i}].disposition`);
    retLines.push({ lineId: line.id, productId: line.productId, qty, disposition: li.disposition, unitPrice: line.unitPrice, restockAllocs: [] });
    revenue = addMoney(revenue, mulQty(qty, line.unitPrice));
  }
  const reason = checkText(input.reason, 'reason', 'เหตุผล', { max: 200 });
  const feeBase = mulPct(revenue, o.feePct);
  let feeKept = 0;
  if (user.role === 'ADMIN' && input.feeKept) feeKept = checkMoney(input.feeKept, 'feeKept', 'ค่าธรรมเนียมที่แพลตฟอร์มเก็บ', feeBase, 0);
  const orderFee = computeOrder(db, o).fee;
  const cap = Math.max(0, subMoney(orderFee, otherFeeReversed(db, o.id, null)));
  const feeReversed = Math.min(Math.max(subMoney(feeBase, feeKept), 0), cap);
  const ret: Return = {
    id: newId(), orderId: o.id, warehouse: o.warehouse, lines: retLines, revenueReversed: revenue, feeBase, feeKept,
    feeReversed, feeKeptLocked: user.role === 'ADMIN', reason, userId: user.id, at: nowIso(db), date: todayOf(db),
  };
  for (const rl of retLines) {
    const line = o.lines.find((l) => l.id === rl.lineId) as OrderLine;
    // take capacity from the most recently allocated lots first
    let left = rl.qty;
    const taken: Allocation[] = [];
    for (const a of [...line.allocations].reverse()) {
      if (left <= 0) break;
      const cap2 = Math.round((a.qty - (line.returnedByLot[a.lotId] ?? 0)) * 100) / 100;
      const take = Math.min(left, cap2);
      if (take > 0) {
        taken.push({ lotId: a.lotId, qty: take });
        line.returnedByLot[a.lotId] = Math.round(((line.returnedByLot[a.lotId] ?? 0) + take) * 100) / 100;
        left = Math.round((left - take) * 100) / 100;
      }
    }
    line.returnedQty = Math.round((line.returnedQty + rl.qty) * 100) / 100;
    if (rl.disposition === 'RESTOCK') {
      rl.restockAllocs = taken;
      returnToLots(db, taken);
      addMovement(db, {
        type: 'RETURN_IN', product: productById(db, rl.productId) as NonNullable<ReturnType<typeof productById>>,
        qty: rl.qty, allocations: taken.map((a) => ({ ...a })), reference: `คืนสินค้า ${o.number}`,
        refType: 'RETURN', refId: ret.id, userId: user.id,
      });
    }
  }
  db.returns.push(ret);
  audit(db, ctx, 'return', ret.id, 'return', null, {
    order: o.number, revenueReversed: revenue, feeReversed, ...(user.role === 'ADMIN' ? { feeKept } : {}),
    lines: retLines.map((l) => `${l.qty} ${l.disposition}`).join(', '),
  }, o.warehouse);
  return toOrderView(db, user, o);
});

/** Admin sets the fee kept, once, on a return recorded by Staff. Stays dated on the return's date. Audited. */
export const setReturnFeeKept = mutating((db: DB, ctx: Ctx, returnId: string, feeKept: number): OrderView => {
  const user = assertCan(db, ctx, 'P9');
  if (user.role !== 'ADMIN') throw forbidden();
  const r = db.returns.find((x) => x.id === returnId);
  const o = scoped(user, r ? orderById(db, r.orderId) : undefined);
  const ret = r as Return;
  if (ret.feeKeptLocked) throw blocked('ตั้งค่าธรรมเนียมที่แพลตฟอร์มเก็บได้ครั้งเดียว');
  const kept = checkMoney(feeKept, 'feeKept', 'ค่าธรรมเนียมที่แพลตฟอร์มเก็บ', ret.feeBase, 0);
  const cap = Math.max(0, subMoney(computeOrder(db, o).fee, otherFeeReversed(db, o.id, ret.id)));
  const before = { feeKept: ret.feeKept, feeReversed: ret.feeReversed };
  ret.feeKept = kept;
  ret.feeReversed = Math.min(Math.max(subMoney(ret.feeBase, kept), 0), cap);
  ret.feeKeptLocked = true;
  audit(db, ctx, 'return', ret.id, 'set-fee-kept', before, { feeKept: ret.feeKept, feeReversed: ret.feeReversed }, o.warehouse);
  return toOrderView(db, user, o);
});

