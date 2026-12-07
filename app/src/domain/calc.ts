// Pure business rules. No React, no storage: everything here is unit-tested.
import type { Lot, LotDraw, Quote, SaleItem, SaleOrder } from './types';

export const VAT_RATE = 0.07;
export const WHT_RATE = 0.03;

/** Round to satang to keep money sums stable. */
export const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

// ---------- Stock / FIFO (STK-07, STK-08) ----------

/** Lots that still hold stock, oldest received first (FIFO order). */
export function fifoOrder(lots: Lot[]): Lot[] {
  return lots
    .filter((l) => l.qtyLeft > 0)
    .sort((a, b) => a.receivedAt.localeCompare(b.receivedAt) || a.code.localeCompare(b.code));
}

export class InsufficientStockError extends Error {
  available: number;
  requested: number;
  constructor(available: number, requested: number) {
    super(`สต็อกไม่พอ: มี ${available} ต้องการ ${requested}`);
    this.available = available;
    this.requested = requested;
  }
}

/**
 * Allocate `qty` units across lots first-in-first-out.
 * Example from the requirements: lot1 has 5 @100, lot2 has 40 @95, sell 10 → 5×100 + 5×95 = 975.
 */
export function allocateFifo(lots: Lot[], qty: number): LotDraw[] {
  const ordered = fifoOrder(lots);
  const available = ordered.reduce((s, l) => s + l.qtyLeft, 0);
  if (qty > available) throw new InsufficientStockError(available, qty);
  const draws: LotDraw[] = [];
  let left = qty;
  for (const lot of ordered) {
    if (left <= 0) break;
    const take = Math.min(lot.qtyLeft, left);
    draws.push({ lotId: lot.id, lotCode: lot.code, qty: take, unitCost: lot.unitCost });
    left -= take;
  }
  return draws;
}

/** Apply draws to lots, returning new lot objects (immutable). */
export function applyDraws(lots: Lot[], draws: LotDraw[]): Lot[] {
  const byId = new Map(draws.map((d) => [d.lotId, d.qty]));
  return lots.map((l) => (byId.has(l.id) ? { ...l, qtyLeft: l.qtyLeft - (byId.get(l.id) ?? 0) } : l));
}

export const drawsCost = (draws: LotDraw[]) => r2(draws.reduce((s, d) => s + d.qty * d.unitCost, 0));

export const onHand = (lots: Lot[]) => lots.reduce((s, l) => s + l.qtyLeft, 0);

/** STK-11: stock value at cost. */
export const stockValue = (lots: Lot[]) => r2(lots.reduce((s, l) => s + l.qtyLeft * l.unitCost, 0));

// ---------- Sales (STK-09, STK-10) ----------

export interface SaleSummary {
  gross: number; // ราคาขาย
  fee: number; // ค่าธรรมเนียมแพลตฟอร์ม
  net: number; // รายรับสุทธิจริง
  cost: number; // ต้นทุนสินค้า (FIFO)
  profit: number; // กำไรสุทธิ
}

export const itemGross = (i: SaleItem) => r2(i.qty * i.unitPrice);
export const itemCost = (i: SaleItem) => drawsCost(i.draws);

/** Example: price 100, fee 28% → net 72, cost 65 → profit 7. */
export function summarizeSale(o: Pick<SaleOrder, 'items' | 'feePct'>): SaleSummary {
  const gross = r2(o.items.reduce((s, i) => s + itemGross(i), 0));
  const fee = r2((gross * o.feePct) / 100);
  const net = r2(gross - fee);
  const cost = r2(o.items.reduce((s, i) => s + itemCost(i), 0));
  return { gross, fee, net, cost, profit: r2(net - cost) };
}

export function summarizeSales(orders: SaleOrder[]): SaleSummary & { orders: number } {
  const z = { gross: 0, fee: 0, net: 0, cost: 0, profit: 0 };
  for (const o of orders) {
    const s = summarizeSale(o);
    z.gross += s.gross;
    z.fee += s.fee;
    z.net += s.net;
    z.cost += s.cost;
    z.profit += s.profit;
  }
  return {
    gross: r2(z.gross),
    fee: r2(z.fee),
    net: r2(z.net),
    cost: r2(z.cost),
    profit: r2(z.profit),
    orders: orders.length,
  };
}

// ---------- Quotations (QTN-03) ----------

export interface QuoteTotals {
  goods: number; // ค่าสินค้า (after line discounts)
  goodsVat: number;
  goodsTotal: number;
  service: number; // ค่าติดตั้ง before VAT
  serviceVat: number;
  wht: number; // หัก ณ ที่จ่าย 3% of service before VAT
  serviceTotal: number; // service + VAT − WHT
  vatTotal: number;
  grand: number; // ยอดที่ลูกค้าชำระจริง
}

export const lineAmount = (qty: number, unitPrice: number, discountPct = 0) =>
  r2(qty * unitPrice * (1 - discountPct / 100));

/**
 * Example from the requirements (VAT doc): goods 20,000 + VAT 1,400; install 10,000 + VAT 700,
 * WHT 3% of 10,000 = −300 → customer pays 31,800.
 */
export function quoteTotals(q: Pick<Quote, 'items' | 'services' | 'vat' | 'withholding'>): QuoteTotals {
  const goods = r2(q.items.reduce((s, i) => s + lineAmount(i.qty, i.unitPrice, i.discountPct), 0));
  const service = r2(q.services.reduce((s, x) => s + x.amount, 0));
  const goodsVat = q.vat ? r2(goods * VAT_RATE) : 0;
  const serviceVat = q.vat ? r2(service * VAT_RATE) : 0;
  const wht = q.withholding ? r2(service * WHT_RATE) : 0;
  const goodsTotal = r2(goods + goodsVat);
  const serviceTotal = r2(service + serviceVat - wht);
  return {
    goods,
    goodsVat,
    goodsTotal,
    service,
    serviceVat,
    wht,
    serviceTotal,
    vatTotal: r2(goodsVat + serviceVat),
    grand: r2(goodsTotal + serviceTotal),
  };
}

// ---------- Document numbers ----------

/** Thai Buddhist-era year, e.g. 2026 → 2569. */
export const beYear = (d: Date) => d.getFullYear() + 543;

const pad = (n: number, w: number) => String(n).padStart(w, '0');

export const quoteDocNo = (vat: boolean, seq: number, d = new Date()) =>
  `QT-${vat ? 'V' : 'N'}-${beYear(d)}-${pad(seq, 4)}`;
export const surveyDocNo = (seq: number, d = new Date()) => `SV-${beYear(d)}-${pad(seq, 3)}`;
export const jobDocNo = (seq: number, d = new Date()) => `JB-${beYear(d)}-${pad(seq, 3)}`;
export const saleDocNo = (seq: number) => `SO-${pad(seq, 5)}`;
/** LOT-YYMM-NN using the Gregorian 2-digit year, as in the design (LOT-2412-01). */
export const lotCode = (seq: number, d = new Date()) =>
  `LOT-${pad(d.getFullYear() % 100, 2)}${pad(d.getMonth() + 1, 2)}-${pad(seq, 2)}`;
export const lotKey = (d = new Date()) => `${pad(d.getFullYear() % 100, 2)}${pad(d.getMonth() + 1, 2)}`;

// ---------- Survey → quote (SRV-02, SRV-03) ----------

/** Group survey lines by product/name and sum quantities. */
export function groupSurveyItems<T extends { productId?: string; name: string; unit: string; qty: number }>(
  items: T[],
): { key: string; productId?: string; name: string; unit: string; qty: number; lines: T[] }[] {
  const map = new Map<string, { key: string; productId?: string; name: string; unit: string; qty: number; lines: T[] }>();
  for (const it of items) {
    const key = it.productId ?? `name:${it.name.trim()}`;
    const g = map.get(key) ?? { key, productId: it.productId, name: it.name, unit: it.unit, qty: 0, lines: [] };
    g.qty += it.qty;
    g.lines.push(it);
    map.set(key, g);
  }
  return [...map.values()];
}
