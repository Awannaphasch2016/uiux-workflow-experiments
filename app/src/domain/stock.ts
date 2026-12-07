import type {
  AdjustReason, Adjustment, Allocation, Ctx, DB, DateStr, Lot, LotSource, Movement, MovementType, Product, User,
} from './types';
import { DomainError, Shortage, blocked, invalid } from './errors';
import { assertCan, canSeeCost } from './permissions';
import {
  audit, lotById, mutating, nextSeq, nowIso, productById, scoped, todayOf, userName,
} from './core';
import { newId } from './hash';
import { bangkokDate } from './dates';
import { checkDate, checkMoney, checkQty, checkText } from './validation';
import { fmtQty, round2, sumProducts } from './money';

// ---------- low-level (pure helpers over DB) ----------
export function lotsOf(db: DB, productId: string): Lot[] {
  return db.lots.filter((l) => l.productId === productId);
}
/** Quantity on hand = Σ lots' remaining (STK-03.4). */
export function onHand(db: DB, productId: string): number {
  let s = 0;
  for (const l of db.lots) if (l.productId === productId) s += l.qtyRemaining;
  return round2(s);
}
/** FIFO order (STK-08): received date asc, then creation order; lots with nothing remaining skipped. */
export function fifoLots(db: DB, productId: string): Lot[] {
  return lotsOf(db, productId)
    .filter((l) => l.qtyRemaining > 0)
    .sort((a, b) => (a.receivedDate < b.receivedDate ? -1 : a.receivedDate > b.receivedDate ? 1 : a.seq - b.seq));
}
/** Plans a FIFO allocation without mutating. Allocation qty is positive; `short` > 0 when stock is insufficient. */
export function allocateFifo(db: DB, productId: string, qty: number): { allocs: Allocation[]; short: number } {
  let left = qty;
  const allocs: Allocation[] = [];
  for (const lot of fifoLots(db, productId)) {
    if (left <= 0) break;
    const take = Math.min(left, lot.qtyRemaining);
    allocs.push({ lotId: lot.id, qty: round2(take) });
    left = round2(left - take);
  }
  return { allocs, short: left > 0 ? left : 0 };
}
/** Takes allocation quantities out of lots. */
export function takeFromLots(db: DB, allocs: Allocation[]): void {
  for (const a of allocs) {
    const lot = lotById(db, a.lotId);
    if (lot) lot.qtyRemaining = round2(lot.qtyRemaining - a.qty);
  }
}
/** Puts allocation quantities back into lots. */
export function returnToLots(db: DB, allocs: Allocation[]): void {
  for (const a of allocs) {
    const lot = lotById(db, a.lotId);
    if (lot) lot.qtyRemaining = round2(lot.qtyRemaining + a.qty);
  }
}
/** Cost of allocations at the lots' CURRENT unit cost (DEC-41); null if any lot is cost pending (STK-07.4). */
export function allocsCost(db: DB, allocs: Allocation[]): number | null {
  const pairs: Array<[number, number]> = [];
  for (const a of allocs) {
    const lot = lotById(db, a.lotId);
    if (!lot || lot.unitCost === null) return null;
    pairs.push([Math.abs(a.qty), lot.unitCost]);
  }
  return sumProducts(pairs);
}
/** Cost of a movement (positive). */
export const movementCost = (db: DB, mv: Movement): number | null => allocsCost(db, mv.allocations);

export interface NewMovement {
  type: MovementType;
  product: Product;
  qty: number;
  allocations: Allocation[];
  reference: string;
  refType: Movement['refType'];
  refId: string | null;
  userId: string;
}
export function addMovement(db: DB, m: NewMovement): Movement {
  const at = nowIso(db);
  const mv: Movement = {
    id: newId(), type: m.type, productId: m.product.id, warehouse: m.product.warehouse, qty: m.qty,
    allocations: m.allocations, reference: m.reference, refType: m.refType, refId: m.refId,
    userId: m.userId, at, date: bangkokDate(at),
  };
  db.movements.push(mv);
  return mv;
}
export function createLot(
  db: DB,
  p: { product: Product; qty: number; receivedDate: DateStr; unitCost: number | null; source: LotSource; note: string; userId: string },
): Lot {
  const lot: Lot = {
    id: newId(), productId: p.product.id, warehouse: p.product.warehouse, receivedDate: p.receivedDate,
    createdAt: nowIso(db), seq: nextSeq(db), qtyReceived: p.qty, qtyRemaining: p.qty, unitCost: p.unitCost,
    source: p.source, note: p.note, userId: p.userId,
  };
  db.lots.push(lot);
  return lot;
}
export const shortageMessage = (available: number, unit: string): string => `คงเหลือ ${fmtQty(available)} ${unit}`;

export function shortageError(shortages: Shortage[]): DomainError {
  return new DomainError(shortages.map((s) => s.message).join(', '), { code: 'INSUFFICIENT_STOCK', shortages });
}

const OUTBOUND: MovementType[] = ['SALE', 'ADJUST_OUT', 'JOB_OUT'];
/** True when anything was ever allocated out of this lot (even if later reversed). */
export function lotHasAllocations(db: DB, lotId: string): boolean {
  return db.movements.some((m) => OUTBOUND.includes(m.type) && m.allocations.some((a) => a.lotId === lotId));
}

// ---------- views ----------
export interface LotView {
  id: string;
  productId: string;
  productName: string;
  unit: string;
  receivedDate: DateStr;
  qtyReceived: number;
  qtyRemaining: number;
  source: LotSource;
  note: string;
  userName: string;
  /** Admin only. null = "รอต้นทุน". Absent for Staff (COM-02.4). */
  unitCost?: number | null;
  /** Admin only */
  costPending?: boolean;
}
export function toLotView(db: DB, viewer: User, lot: Lot): LotView {
  const p = productById(db, lot.productId);
  const v: LotView = {
    id: lot.id, productId: lot.productId, productName: p?.name ?? '', unit: p?.unit ?? '',
    receivedDate: lot.receivedDate, qtyReceived: lot.qtyReceived, qtyRemaining: lot.qtyRemaining,
    source: lot.source, note: lot.note, userName: userName(db, lot.userId),
  };
  if (canSeeCost(viewer)) {
    v.unitCost = lot.unitCost;
    v.costPending = lot.unitCost === null;
  }
  return v;
}

// ---------- STK-07 receive and lot corrections ----------
export interface ReceiveInput {
  productId: string;
  qty: number;
  /** default today, not in the future */
  receivedDate?: DateStr;
  note?: string;
  /** Admin only (ignored for Staff). 0.00–9,999,999.99 or null/undefined = cost pending */
  unitCost?: number | null;
}
/** Receive a lot (STK-07). Creates the lot + RECEIVE movement. Staff cannot set cost (field ignored). */
export const receiveLot = mutating((db: DB, ctx: Ctx, input: ReceiveInput): LotView => {
  const user = assertCan(db, ctx, 'P4');
  const product = scoped(user, productById(db, input.productId));
  assertCan(db, ctx, 'P4', product.warehouse);
  if (product.archived) throw blocked('กู้คืนสินค้าก่อน', 'productId');
  const qty = checkQty(db, product.unit, input.qty);
  const t = todayOf(db);
  const receivedDate = input.receivedDate ?? t;
  checkDate(receivedDate, 'receivedDate', 'วันที่รับ');
  if (receivedDate > t) throw invalid('วันที่รับต้องไม่เป็นอนาคต', 'receivedDate');
  const note = checkText(input.note, 'note', 'หมายเหตุ', { max: 200 });
  let unitCost: number | null = null;
  if (user.role === 'ADMIN' && input.unitCost !== undefined && input.unitCost !== null) {
    unitCost = checkMoney(input.unitCost, 'unitCost', 'ต้นทุนต่อหน่วย');
  }
  const lot = createLot(db, { product, qty, receivedDate, unitCost, source: 'RECEIVE', note, userId: user.id });
  addMovement(db, {
    type: 'RECEIVE', product, qty, allocations: [{ lotId: lot.id, qty }], reference: 'รับสินค้า',
    refType: 'LOT', refId: lot.id, userId: user.id,
  });
  audit(db, ctx, 'lot', lot.id, 'receive', null, {
    product: product.name, qty, receivedDate, ...(user.role === 'ADMIN' ? { unitCost } : {}),
  }, product.warehouse);
  return toLotView(db, user, lot);
});

/**
 * Enter or correct a lot's unit cost (STK-07.3, Admin, P5). A reason is required when the lot already has a
 * cost (a correction); entering a cost for a cost-pending lot needs none. Re-prices all allocations (DEC-41).
 */
export const setLotCost = mutating((db: DB, ctx: Ctx, lotId: string, unitCost: number, reason?: string): LotView => {
  const user = assertCan(db, ctx, 'P5');
  const lot = scoped(user, lotById(db, lotId));
  const cost = checkMoney(unitCost, 'unitCost', 'ต้นทุนต่อหน่วย');
  const r = checkText(reason, 'reason', 'เหตุผล', { max: 200 });
  if (lot.unitCost !== null && !r) throw invalid('กรุณากรอกเหตุผลการแก้ไขต้นทุน', 'reason');
  const before = { unitCost: lot.unitCost };
  lot.unitCost = cost;
  audit(db, ctx, 'lot', lot.id, 'cost', { ...before }, { unitCost: cost, ...(r ? { reason: r } : {}) }, lot.warehouse);
  return toLotView(db, user, lot);
});

/**
 * Correct a lot's received quantity up or down with a reason (STK-07.5, Admin, P5).
 * Creates a LOT_CORRECTION movement for the difference.
 */
export const correctLotQty = mutating((db: DB, ctx: Ctx, lotId: string, newQtyReceived: number, reason: string): LotView => {
  const user = assertCan(db, ctx, 'P5');
  const lot = scoped(user, lotById(db, lotId));
  const product = productById(db, lot.productId) as Product;
  const r = checkText(reason, 'reason', 'เหตุผล', { min: 1, max: 200 });
  const q = checkQty(db, product.unit, newQtyReceived, 'qty');
  const consumed = round2(lot.qtyReceived - lot.qtyRemaining);
  if (q < consumed) throw invalid(`ไม่สามารถลดต่ำกว่าจำนวนที่ใช้ไปแล้ว (${fmtQty(consumed)})`, 'qty');
  const diff = round2(q - lot.qtyReceived);
  if (diff === 0) return toLotView(db, user, lot);
  const before = { qtyReceived: lot.qtyReceived, qtyRemaining: lot.qtyRemaining };
  lot.qtyReceived = q;
  lot.qtyRemaining = round2(lot.qtyRemaining + diff);
  addMovement(db, {
    type: 'LOT_CORRECTION', product, qty: diff, allocations: [{ lotId: lot.id, qty: diff }],
    reference: `แก้ไขจำนวนล็อต: ${r}`, refType: 'LOT', refId: lot.id, userId: user.id,
  });
  audit(db, ctx, 'lot', lot.id, 'qty-correction', before, { qtyReceived: lot.qtyReceived, qtyRemaining: lot.qtyRemaining, reason: r }, lot.warehouse);
  return toLotView(db, user, lot);
});

/** Correct a lot's received date only while nothing was allocated from it (STK-07.6, Admin, P5). */
export const correctLotDate = mutating((db: DB, ctx: Ctx, lotId: string, receivedDate: DateStr): LotView => {
  const user = assertCan(db, ctx, 'P5');
  const lot = scoped(user, lotById(db, lotId));
  checkDate(receivedDate, 'receivedDate', 'วันที่รับ');
  if (receivedDate > todayOf(db)) throw invalid('วันที่รับต้องไม่เป็นอนาคต', 'receivedDate');
  if (lotHasAllocations(db, lot.id)) throw blocked('ล็อตถูกใช้แล้ว แก้วันที่ไม่ได้', 'receivedDate');
  const before = { receivedDate: lot.receivedDate };
  lot.receivedDate = receivedDate;
  audit(db, ctx, 'lot', lot.id, 'date-correction', before, { receivedDate }, lot.warehouse);
  return toLotView(db, user, lot);
});

/** "ล็อตที่รอใส่ต้นทุน": cost-pending lots of the current warehouse, oldest first (Admin only, S-07). */
export function listLotsAwaitingCost(db: DB, ctx: Ctx): LotView[] {
  const user = assertCan(db, ctx, 'P5');
  return db.lots
    .filter((l) => l.warehouse === ctx.warehouse && l.unitCost === null)
    .sort((a, b) => (a.receivedDate < b.receivedDate ? -1 : a.receivedDate > b.receivedDate ? 1 : a.seq - b.seq))
    .map((l) => toLotView(db, user, l));
}

// ---------- STK-15 adjustments ----------
const REASONS: AdjustReason[] = ['COUNT_CORRECTION', 'DAMAGED', 'LOST', 'OTHER'];
export const ADJUST_REASON_LABEL: Record<AdjustReason, string> = {
  COUNT_CORRECTION: 'แก้ไขยอดนับ', DAMAGED: 'ชำรุดเสียหาย', LOST: 'สูญหาย', OTHER: 'อื่นๆ',
};
export interface AdjustOutInput {
  productId: string;
  qty: number;
  reasonCode: AdjustReason;
  /** required when reasonCode = 'OTHER' */
  reasonText?: string;
  /** default today, never in the future, no back-date limit */
  date?: DateStr;
}
export interface AdjustInInput extends AdjustOutInput {
  /** required unless costPending is true */
  unitCost?: number | null;
  /** "รอต้นทุน" ticked */
  costPending?: boolean;
}
function adjustCommon(db: DB, ctx: Ctx, input: AdjustOutInput) {
  const user = assertCan(db, ctx, 'P10');
  const product = scoped(user, productById(db, input.productId));
  assertCan(db, ctx, 'P10', product.warehouse);
  if (!REASONS.includes(input.reasonCode)) throw invalid('กรุณาเลือกเหตุผล', 'reasonCode');
  const reasonText = checkText(input.reasonText, 'reasonText', 'รายละเอียด', { max: 200, required: input.reasonCode === 'OTHER' });
  const qty = checkQty(db, product.unit, input.qty);
  const t = todayOf(db);
  const date = input.date ?? t;
  checkDate(date, 'date', 'วันที่ปรับ');
  if (date > t) throw invalid('วันที่ปรับต้องไม่เป็นอนาคต', 'date');
  return { user, product, reasonText, qty, date };
}
/** Adjust out (write-off). FIFO allocated; blocked if stock would go negative; allowed on archived products (DEC-56). */
export const adjustOut = mutating((db: DB, ctx: Ctx, input: AdjustOutInput): Adjustment => {
  const { user, product, reasonText, qty, date } = adjustCommon(db, ctx, input);
  const { allocs, short } = allocateFifo(db, product.id, qty);
  if (short > 0) {
    const avail = onHand(db, product.id);
    throw shortageError([{
      lineIndex: null, productId: product.id, name: product.name, unit: product.unit, available: avail, required: qty,
      message: shortageMessage(avail, product.unit),
    }]);
  }
  takeFromLots(db, allocs);
  const mv = addMovement(db, {
    type: 'ADJUST_OUT', product, qty: -qty, allocations: allocs.map((a) => ({ lotId: a.lotId, qty: -a.qty })),
    reference: 'ปรับสต็อกออก', refType: 'ADJUSTMENT', refId: null, userId: user.id,
  });
  const adj: Adjustment = {
    id: newId(), warehouse: product.warehouse, productId: product.id, direction: 'OUT', qty, reasonCode: input.reasonCode,
    reasonText, unitCost: null, userId: user.id, at: nowIso(db), date, movementId: mv.id, lotId: null,
  };
  mv.refId = adj.id;
  db.adjustments.push(adj);
  audit(db, ctx, 'adjustment', adj.id, 'adjust-out', null, { product: product.name, qty, reason: input.reasonCode, date }, product.warehouse);
  return adj;
});
/** Adjust in: creates a lot dated on the adjustment date. Blocked on archived products ("กู้คืนสินค้าก่อน"). */
export const adjustIn = mutating((db: DB, ctx: Ctx, input: AdjustInInput): Adjustment => {
  const { user, product, reasonText, qty, date } = adjustCommon(db, ctx, input);
  if (product.archived) throw blocked('กู้คืนสินค้าก่อน', 'productId');
  let unitCost: number | null = null;
  if (!input.costPending) {
    if (input.unitCost === undefined || input.unitCost === null) throw invalid('กรุณากรอกต้นทุน หรือเลือก "รอต้นทุน"', 'unitCost');
    unitCost = checkMoney(input.unitCost, 'unitCost', 'ต้นทุนต่อหน่วย');
  }
  const lot = createLot(db, { product, qty, receivedDate: date, unitCost, source: 'ADJUST_IN', note: reasonText, userId: user.id });
  const mv = addMovement(db, {
    type: 'ADJUST_IN', product, qty, allocations: [{ lotId: lot.id, qty }], reference: 'ปรับสต็อกเข้า',
    refType: 'ADJUSTMENT', refId: null, userId: user.id,
  });
  const adj: Adjustment = {
    id: newId(), warehouse: product.warehouse, productId: product.id, direction: 'IN', qty, reasonCode: input.reasonCode,
    reasonText, unitCost, userId: user.id, at: nowIso(db), date, movementId: mv.id, lotId: lot.id,
  };
  mv.refId = adj.id;
  db.adjustments.push(adj);
  audit(db, ctx, 'adjustment', adj.id, 'adjust-in', null, { product: product.name, qty, reason: input.reasonCode, unitCost, date }, product.warehouse);
  return adj;
});

export interface AdjustmentView extends Adjustment {
  productName: string;
  unit: string;
  userName: string;
  /** write-off value for OUT (null = cost pending) */
  value: number | null;
}
/** Adjustments of the current warehouse, newest first (Admin, P10). */
export function listAdjustments(db: DB, ctx: Ctx, opts: { productId?: string; from?: DateStr; to?: DateStr } = {}): AdjustmentView[] {
  assertCan(db, ctx, 'P10');
  return db.adjustments
    .filter((a) => a.warehouse === ctx.warehouse && (!opts.productId || a.productId === opts.productId)
      && (!opts.from || a.date >= opts.from) && (!opts.to || a.date <= opts.to))
    .sort((a, b) => (a.at < b.at ? 1 : -1))
    .map((a) => {
      const mv = db.movements.find((m) => m.id === a.movementId);
      const p = productById(db, a.productId);
      return {
        ...a, productName: p?.name ?? '', unit: p?.unit ?? '', userName: userName(db, a.userId),
        value: a.direction === 'OUT' && mv ? movementCost(db, mv) : null,
      };
    });
}
