import type { Ctx, DB, DateStr, Order, Warehouse } from './types';
import { assertCan } from './permissions';
import { groupById, productById, todayOf } from './core';
import { fmtDateBE, monthRange } from './dates';
import { addMoney, fmtNum, fmtQty, round2, subMoney, sumMoney } from './money';
import { allocsCost, movementCost } from './stock';
import type { LotView } from './stock';
import { toLotView } from './stock';
import { computeOrder, returnCogs } from './orders';

// ---------- STK-10 daily / monthly report ----------
export type ReportPeriod = { kind: 'day'; date: DateStr } | { kind: 'month'; month: string };
export type ReportRowKind = 'ORDER' | 'RETURN' | 'VOID' | 'WRITE_OFF' | 'JOB' | 'JOB_REOPEN';

export interface ReportRow {
  kind: ReportRowKind;
  /** business date the row is placed on */
  date: DateStr;
  /** SO number, WO number or product name (write-off) */
  ref: string;
  /** id of the order / return / adjustment / work order for drill-down */
  refId: string;
  at: string;
  gross: number;
  fee: number;
  net: number;
  /** COGS (negative on return/void/reopen rows); null = cost pending ("ต้นทุนไม่ครบ", shown as "—") */
  cogs: number | null;
  /** write-off value (WRITE_OFF rows); null = cost pending */
  writeOff: number | null;
  /** net − cogs − writeOff; null when cost pending */
  profit: number | null;
  costPending: boolean;
  /** JOB / JOB_REOPEN rows (negative on reopen) */
  jobProductRevenue?: number;
  jobInstallRevenue?: number;
}
export interface ReportTotals {
  gross: number;
  fee: number;
  net: number;
  /** Σ over rows with complete cost */
  cogs: number;
  writeOff: number;
  /** Σ row profits with complete cost; null ("—") when every row is cost pending */
  profit: number | null;
  /** net revenue of cost-pending rows ("รายได้ที่ไม่รวมในกำไร") */
  excludedRevenue: number;
  excludedCount: number;
  /** "รายได้ที่ไม่รวมในกำไร {amount} ({n} รายการ)" or null */
  excludedText: string | null;
  /** "ไม่รวม {n} รายการที่ต้นทุนไม่ครบ" or null (STK-07.4) */
  notIncludedText: string | null;
  /** DEC-51: confirmed orders whose order date is in the period (voided later included) */
  ordersCount: number;
  /** DEC-51: voids recorded in the period */
  voidsCount: number;
  /** LM: job totals (SRV-06) */
  job: { productRevenue: number; installRevenue: number; cogs: number; profit: number };
}
export interface MoneyReport {
  warehouse: Warehouse;
  period: ReportPeriod;
  from: DateStr;
  to: DateStr;
  rows: ReportRow[];
  totals: ReportTotals;
}

export function periodRange(db: DB, p: ReportPeriod): { from: DateStr; to: DateStr } {
  if (p.kind === 'day') return { from: p.date, to: p.date };
  void db;
  return monthRange(p.month);
}
const inRange = (d: string, r: { from: string; to: string }): boolean => d >= r.from && d <= r.to;

function negate(n: number | null): number | null {
  return n === null ? null : n === 0 ? 0 : -n;
}

/** Builds the report rows for a warehouse (no permission check; internal). */
export function buildReport(db: DB, warehouse: Warehouse, period: ReportPeriod): MoneyReport {
  const range = periodRange(db, period);
  const rows: ReportRow[] = [];
  let ordersCount = 0;
  let voidsCount = 0;

  const orderRow = (o: Order, kind: 'ORDER' | 'VOID'): ReportRow => {
    const t = computeOrder(db, o);
    const sign = kind === 'ORDER' ? 1 : -1;
    const cogs = kind === 'ORDER' ? t.cogs : negate(t.cogs);
    const pending = cogs === null;
    return {
      kind, date: kind === 'ORDER' ? o.orderDate : (o.voidDate as string), ref: o.number as string, refId: o.id,
      at: kind === 'ORDER' ? (o.confirmedAt as string) : (o.voidedAt as string),
      gross: sign * t.gross + 0, fee: sign * t.fee + 0, net: sign * t.net + 0, cogs, writeOff: 0,
      profit: pending ? null : subMoney(sign * t.net, cogs as number), costPending: pending,
    };
  };

  for (const o of db.orders) {
    if (o.warehouse !== warehouse || o.status === 'DRAFT') continue;
    if (inRange(o.orderDate, range)) {
      ordersCount++;
      rows.push(orderRow(o, 'ORDER'));
    }
    if (o.status === 'VOIDED' && o.voidDate && inRange(o.voidDate, range)) {
      voidsCount++;
      rows.push(orderRow(o, 'VOID'));
    }
  }
  for (const r of db.returns) {
    if (r.warehouse !== warehouse || !inRange(r.date, range)) continue;
    const o = db.orders.find((x) => x.id === r.orderId);
    if (!o) continue;
    const c = returnCogs(db, r);
    const gross = -r.revenueReversed;
    const fee = -r.feeReversed;
    const net = subMoney(gross, fee);
    const cogs = negate(c);
    rows.push({
      kind: 'RETURN', date: r.date, ref: o.number as string, refId: r.id, at: r.at, gross, fee: fee + 0, net, cogs, writeOff: 0,
      profit: cogs === null ? null : subMoney(net, cogs), costPending: cogs === null,
    });
  }
  for (const a of db.adjustments) {
    if (a.warehouse !== warehouse || a.direction !== 'OUT' || !inRange(a.date, range)) continue;
    const mv = db.movements.find((m) => m.id === a.movementId);
    const value = mv ? movementCost(db, mv) : null;
    rows.push({
      kind: 'WRITE_OFF', date: a.date, ref: productById(db, a.productId)?.name ?? '', refId: a.id, at: a.at,
      gross: 0, fee: 0, net: 0, cogs: 0, writeOff: value, profit: value === null ? null : -value + 0, costPending: value === null,
    });
  }
  for (const wo of db.workOrders) {
    if (wo.warehouse !== warehouse) continue;
    for (const ev of wo.events) {
      if (!inRange(ev.date, range)) continue;
      const mvs = ev.movementIds.map((id) => db.movements.find((m) => m.id === id)).filter((m) => !!m);
      const costs = mvs.map((m) => (m ? movementCost(db, m) : 0));
      const raw = costs.some((c) => c === null) ? null : sumMoney(costs as number[]);
      const sign = ev.kind === 'COMPLETE' ? 1 : -1;
      const cogs = raw === null ? null : sign * raw + 0;
      const gross = sign * addMoney(ev.productRevenue, ev.installRevenue) + 0;
      rows.push({
        kind: ev.kind === 'COMPLETE' ? 'JOB' : 'JOB_REOPEN', date: ev.date, ref: wo.number, refId: wo.id, at: ev.at,
        gross, fee: 0, net: gross, cogs, writeOff: 0, profit: cogs === null ? null : subMoney(gross, cogs), costPending: cogs === null,
        jobProductRevenue: sign * ev.productRevenue + 0, jobInstallRevenue: sign * ev.installRevenue + 0,
      });
    }
  }
  rows.sort((a, b) => (a.date !== b.date ? (a.date < b.date ? -1 : 1) : a.at < b.at ? -1 : a.at > b.at ? 1 : 0));

  const complete = rows.filter((r) => !r.costPending);
  const excluded = rows.filter((r) => r.costPending);
  const excludedRevenue = sumMoney(excluded.map((r) => r.net));
  const jobRows = rows.filter((r) => r.kind === 'JOB' || r.kind === 'JOB_REOPEN');
  const jobComplete = jobRows.filter((r) => !r.costPending);
  const totals: ReportTotals = {
    gross: sumMoney(rows.map((r) => r.gross)),
    fee: sumMoney(rows.map((r) => r.fee)),
    net: sumMoney(rows.map((r) => r.net)),
    cogs: sumMoney(complete.map((r) => r.cogs ?? 0)),
    writeOff: sumMoney(complete.map((r) => r.writeOff ?? 0)),
    profit: rows.length > 0 && complete.length === 0 ? null : sumMoney(complete.map((r) => r.profit ?? 0)),
    excludedRevenue,
    excludedCount: excluded.length,
    excludedText: excluded.length ? `รายได้ที่ไม่รวมในกำไร ${fmtNum(excludedRevenue)} (${excluded.length} รายการ)` : null,
    notIncludedText: excluded.length ? `ไม่รวม ${excluded.length} รายการที่ต้นทุนไม่ครบ` : null,
    ordersCount,
    voidsCount,
    job: {
      productRevenue: sumMoney(jobRows.map((r) => r.jobProductRevenue ?? 0)),
      installRevenue: sumMoney(jobRows.map((r) => r.jobInstallRevenue ?? 0)),
      cogs: sumMoney(jobComplete.map((r) => r.cogs ?? 0)),
      profit: sumMoney(jobComplete.map((r) => r.profit ?? 0)),
    },
  };
  return { warehouse, period, from: range.from, to: range.to, rows, totals };
}

/** Money report for the current warehouse (Admin only, P11). Staff → FORBIDDEN; use getQuantitySummary. */
export function getMoneyReport(db: DB, ctx: Ctx, period: ReportPeriod): MoneyReport {
  assertCan(db, ctx, 'P11');
  return buildReport(db, ctx.warehouse, period);
}

// ---------- CSV ----------
const KIND_LABEL: Record<ReportRowKind, string> = {
  ORDER: 'ออเดอร์', RETURN: 'คืนสินค้า', VOID: 'ยกเลิกออเดอร์', WRITE_OFF: 'ตัดจำหน่ายสต็อก', JOB: 'ปิดงาน', JOB_REOPEN: 'เปิดงานใหม่',
};
export const REPORT_KIND_LABEL = KIND_LABEL;
const csvCell = (v: string): string => (/[",\n\r]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
const num = (n: number | null): string => (n === null ? '—' : n.toFixed(2));
/** CSV text (UTF-8 BOM first) with one row per order/job/return/void/write-off plus a totals row (STK-10.6). */
export function reportToCsv(rep: MoneyReport): string {
  const head = ['วันที่', 'ประเภท', 'เลขที่', 'ยอดขาย', 'ค่าธรรมเนียม', 'รายได้สุทธิ', 'ต้นทุนขาย', 'ตัดจำหน่าย', 'กำไร', 'หมายเหตุ'];
  const lines = [head.map(csvCell).join(',')];
  for (const r of rep.rows) {
    lines.push([
      fmtDateBE(r.date), KIND_LABEL[r.kind], r.ref, num(r.gross), num(r.fee), num(r.net), num(r.cogs), num(r.writeOff), num(r.profit),
      r.costPending ? 'ต้นทุนไม่ครบ' : '',
    ].map(csvCell).join(','));
  }
  const t = rep.totals;
  lines.push(['รวม', '', '', num(t.gross), num(t.fee), num(t.net), num(t.cogs), num(t.writeOff), num(t.profit), t.excludedText ?? ''].map(csvCell).join(','));
  return `﻿${lines.join('\r\n')}\r\n`;
}
/** CSV export of the money report (Admin, P11). */
export function exportReportCsv(db: DB, ctx: Ctx, period: ReportPeriod): string {
  return reportToCsv(getMoneyReport(db, ctx, period));
}

// ---------- staff quantity summary (STK-10.7) ----------
export interface QuantitySummary {
  warehouse: Warehouse;
  period: ReportPeriod;
  ordersCount: number;
  voidsCount: number;
  /** units sold per product, net of returns and voids recorded in the period (no money fields) */
  units: { productId: string; name: string; sku: string; unit: string; qty: number }[];
  totalUnits: number;
}
export function buildQuantitySummary(db: DB, warehouse: Warehouse, period: ReportPeriod): QuantitySummary {
  const range = periodRange(db, period);
  const qty = new Map<string, number>();
  const add = (pid: string, q: number): void => void qty.set(pid, round2((qty.get(pid) ?? 0) + q));
  let ordersCount = 0;
  let voidsCount = 0;
  for (const o of db.orders) {
    if (o.warehouse !== warehouse || o.status === 'DRAFT') continue;
    if (inRange(o.orderDate, range)) {
      ordersCount++;
      for (const l of o.lines) add(l.productId, l.qty);
    }
    if (o.status === 'VOIDED' && o.voidDate && inRange(o.voidDate, range)) {
      voidsCount++;
      for (const l of o.lines) add(l.productId, -l.qty);
    }
  }
  for (const r of db.returns) {
    if (r.warehouse === warehouse && inRange(r.date, range)) for (const l of r.lines) add(l.productId, -l.qty);
  }
  const units = [...qty.entries()]
    .filter(([, q]) => q !== 0)
    .map(([pid, q]) => {
      const p = productById(db, pid);
      return { productId: pid, name: p?.name ?? '', sku: p?.sku ?? '', unit: p?.unit ?? '', qty: q };
    })
    .sort((a, b) => a.name.localeCompare(b.name, 'th'));
  return { warehouse, period, ordersCount, voidsCount, units, totalUnits: round2(units.reduce((s, u) => s + u.qty, 0)) };
}
/** Quantity-only summary (Admin and Staff, P12). Contains no money fields. */
export function getQuantitySummary(db: DB, ctx: Ctx, period: ReportPeriod): QuantitySummary {
  assertCan(db, ctx, 'P12');
  return buildQuantitySummary(db, ctx.warehouse, period);
}

// ---------- STK-11 stock value ----------
export interface StockValue {
  warehouse: Warehouse;
  total: number;
  byGroup: { groupId: string; groupName: string; value: number }[];
  pending: { lotCount: number; qty: number; message: string | null; lots: LotView[] };
}
/** Stock value = Σ remaining × unit cost, per group and total (archived products included); cost-pending lots listed apart. Admin only. */
export function getStockValue(db: DB, ctx: Ctx): StockValue {
  const user = assertCan(db, ctx, 'P11');
  const byGroup = new Map<string, number>();
  const pendingLots = [];
  const parts: number[] = [];
  for (const l of db.lots) {
    if (l.warehouse !== ctx.warehouse || l.qtyRemaining <= 0) continue;
    if (l.unitCost === null) {
      pendingLots.push(l);
      continue;
    }
    const p = productById(db, l.productId);
    const v = allocsCost(db, [{ lotId: l.id, qty: l.qtyRemaining }]) as number;
    parts.push(v);
    const gid = p?.groupId ?? '';
    byGroup.set(gid, addMoney(byGroup.get(gid) ?? 0, v));
  }
  const qty = round2(pendingLots.reduce((s, l) => s + l.qtyRemaining, 0));
  return {
    warehouse: ctx.warehouse,
    total: sumMoney(parts),
    byGroup: [...byGroup.entries()]
      .map(([gid, value]) => ({ groupId: gid, groupName: groupById(db, gid)?.name ?? '', value }))
      .sort((a, b) => a.groupName.localeCompare(b.groupName, 'th')),
    pending: {
      lotCount: pendingLots.length, qty,
      message: pendingLots.length ? `ยังไม่มีต้นทุน: ${pendingLots.length} ล็อต, ${fmtQty(qty)} หน่วย` : null,
      lots: pendingLots.map((l) => toLotView(db, user, l)),
    },
  };
}

// ---------- COM-05 home ----------
export interface AdminTiles {
  role: 'ADMIN';
  date: DateStr;
  orders: number;
  gross: number;
  /** null = "—" */
  netProfit: number | null;
  /** "รายได้ที่ไม่รวมในกำไร {amount} ({n} รายการ)" when any row today is cost pending */
  excludedText: string | null;
  slipsToVerify: number;
  lotsAwaitingCost: number;
  /** LM only */
  workOrdersToday: number | null;
}
export interface StaffTiles {
  role: 'STAFF';
  date: DateStr;
  orders: number;
  /** units sold today net of returns and voids; no money figures */
  unitsSold: number;
}
export type HomeTiles = (AdminTiles | StaffTiles) & {
  quickActions: { scan: boolean; receive: boolean; newQuotation: boolean; newSurvey: boolean };
};
/** Home (COM-05): quick actions + today's tiles for the current warehouse; Staff get counts only. */
export function getHomeTiles(db: DB, ctx: Ctx): HomeTiles {
  const user = assertCan(db, ctx, 'P2');
  const date = todayOf(db);
  const wh = ctx.warehouse;
  const quickActions = {
    scan: true, receive: true, newQuotation: user.role === 'ADMIN', newSurvey: wh === 'LM',
  };
  if (user.role === 'ADMIN') {
    const rep = buildReport(db, wh, { kind: 'day', date });
    return {
      role: 'ADMIN', date, orders: rep.totals.ordersCount, gross: rep.totals.gross, netProfit: rep.totals.profit,
      excludedText: rep.totals.excludedText,
      slipsToVerify: db.payments.filter((p) => p.warehouse === wh && p.status === 'SUBMITTED').length,
      lotsAwaitingCost: db.lots.filter((l) => l.warehouse === wh && l.unitCost === null).length,
      workOrdersToday: wh === 'LM' ? db.workOrders.filter((w) => w.status === 'SCHEDULED' && w.appointmentDate === date).length : null,
      quickActions,
    };
  }
  const q = buildQuantitySummary(db, wh, { kind: 'day', date });
  return { role: 'STAFF', date, orders: q.ordersCount, unitsSold: q.totalUnits, quickActions };
}

