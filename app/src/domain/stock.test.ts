import { describe, expect, it } from 'vitest';
import { createEmptyDB } from './emptyDb';
import {
  adminCtx, channelId, ctxOf, fxCatBS, fxFifo, fxImportCsv, fxMonth, fxRet, fxSale, makeProduct, productBySku, withClock,
} from './fixtures';
import { createAndConfirmOrder, getOrder, recordReturn, saveOrderDraft, confirmOrder, setReturnFeeKept, voidOrder } from './orders';
import { DomainError } from './errors';
import { getMoneyReport, getQuantitySummary, getStockValue, getHomeTiles, exportReportCsv } from './reports';
import { adjustIn, adjustOut, correctLotQty, correctLotDate, listLotsAwaitingCost, receiveLot, setLotCost } from './stock';
import { commitImport, previewImport } from './import';
import { archiveProduct, restoreProduct, updateProduct, searchProducts, resolveScan, buildScanPayload, deleteGroup, createGroup, deleteProduct, createProduct } from './catalog';
import type { DB } from './types';

const err = (fn: () => unknown): DomainError => {
  try {
    fn();
  } catch (e) {
    if (e instanceof DomainError) return e;
    throw e;
  }
  throw new Error('expected DomainError');
};

describe('AT-STK-08 FIFO', () => {
  it('sell 10 → COGS 975.00; lot 1 → 0, lot 2 → 35', () => {
    const db = createEmptyDB('2026-12-01T10:00:00+07:00');
    const p = fxFifo(db);
    const c = adminCtx(db, 'BS');
    const o = createAndConfirmOrder(db, c, { channelId: channelId(db, 'Direct'), lines: [{ productId: p.id, qty: 10, unitPrice: 120 }] });
    expect(o.cogs).toBe(975);
    const lots = db.lots.filter((l) => l.productId === p.id).sort((a, b) => a.seq - b.seq);
    expect(lots.map((l) => l.qtyRemaining)).toEqual([0, 35]);
  });
});

describe('AT-STK-09 orders', () => {
  const setup = (): { db: DB; pid: string } => {
    const db = createEmptyDB('2026-11-28T10:00:00+07:00');
    const p = fxSale(db);
    return { db, pid: p.id };
  };
  it('(a) fee 28.00, net 72.00, COGS 65.00, profit 7.00, SO number; staff sees no profit', () => {
    const { db, pid } = setup();
    const c = adminCtx(db, 'BS');
    const o = createAndConfirmOrder(db, c, { channelId: channelId(db, 'Shopee'), feePct: 28, lines: [{ productId: pid, qty: 1, unitPrice: 100 }] });
    expect([o.gross, o.fee, o.net, o.cogs, o.profit]).toEqual([100, 28, 72, 65, 7]);
    expect(o.number).toBe('SO-BS-2569-000001');
    const staff = getOrder(db, ctxOf(db, 'staff_bs', 'BS'), o.id);
    expect(staff).not.toHaveProperty('cogs');
    expect(staff).not.toHaveProperty('profit');
    expect(JSON.stringify(staff)).not.toMatch(/cost|profit|cogs/i);
    expect(staff.net).toBe(72);
  });
  it('(b) insufficient stock: "คงเหลือ 9 ชิ้น", nothing saved', () => {
    const { db, pid } = setup();
    const c = adminCtx(db, 'BS');
    createAndConfirmOrder(db, c, { channelId: channelId(db, 'Direct'), lines: [{ productId: pid, qty: 1, unitPrice: 100 }] });
    const orders = db.orders.length;
    const e = err(() => createAndConfirmOrder(db, c, { channelId: channelId(db, 'Direct'), lines: [{ productId: pid, qty: 10, unitPrice: 100 }] }));
    expect(e.message).toContain('คงเหลือ 9 ชิ้น');
    expect(e.shortages?.[0].message).toBe('คงเหลือ 9 ชิ้น');
    expect(db.orders.length).toBe(orders);
    expect(db.lots[0].qtyRemaining).toBe(9);
  });
  it('(c) duplicate reference blocked, ok after void; (g) numbers have no gaps', () => {
    const { db, pid } = setup();
    const c = adminCtx(db, 'BS');
    const mk = (ref: string) => createAndConfirmOrder(db, c, { channelId: channelId(db, 'Shopee'), externalRef: ref, lines: [{ productId: pid, qty: 1, unitPrice: 100 }] });
    const first = mk('QT-BS-V-2569-0001');
    const e = err(() => mk('QT-BS-V-2569-0001'));
    expect(e.message).toBe(`เลขออเดอร์นี้บันทึกแล้วใน ${first.number}`);
    voidOrder(db, c, first.id, 'ผิดพลาด');
    const second = mk('QT-BS-V-2569-0001');
    expect(first.number).toBe('SO-BS-2569-000001');
    expect(second.number).toBe('SO-BS-2569-000002');
    // (h) DEC-55 references /1 and /2 both confirm
    mk('QT-BS-V-2569-0001/1');
    mk('QT-BS-V-2569-0001/2');
  });
  it('(d) double tap with the same idempotency key confirms once', () => {
    const { db, pid } = setup();
    const c = adminCtx(db, 'BS');
    const input = { channelId: channelId(db, 'Direct'), idempotencyKey: 'k1', lines: [{ productId: pid, qty: 1, unitPrice: 100 }] };
    const a = createAndConfirmOrder(db, c, input);
    const b = createAndConfirmOrder(db, c, input);
    expect(b.id).toBe(a.id);
    expect(db.orders.filter((o) => o.status === 'CONFIRMED')).toHaveLength(1);
    // confirming an already confirmed draft is idempotent too
    expect(confirmOrder(db, c, a.id).number).toBe(a.number);
  });
  it('(e) back-date limits and future date', () => {
    const { db, pid } = setup();
    const staff = ctxOf(db, 'staff_bs', 'BS');
    const base = { channelId: channelId(db, 'Direct'), lines: [{ productId: pid, qty: 1, unitPrice: 100 }] };
    expect(err(() => createAndConfirmOrder(db, staff, { ...base, orderDate: '2026-11-20' })).message).toBe('ย้อนหลังได้ไม่เกิน 7 วัน');
    expect(createAndConfirmOrder(db, staff, { ...base, orderDate: '2026-11-21' }).orderDate).toBe('2026-11-21');
    const admin = adminCtx(db, 'BS');
    const old = createAndConfirmOrder(db, admin, { ...base, orderDate: '2026-10-29' });
    expect(old.status).toBe('CONFIRMED'); // before the lot's received date (DEC-52)
    expect(err(() => createAndConfirmOrder(db, admin, { ...base, orderDate: '2026-11-29' })).field).toBe('orderDate');
  });
  it('(f) zero price needs confirmation', () => {
    const { db, pid } = setup();
    const c = adminCtx(db, 'BS');
    const input = { channelId: channelId(db, 'Direct'), lines: [{ productId: pid, qty: 1, unitPrice: 0 }] };
    expect(err(() => createAndConfirmOrder(db, c, input)).message).toBe('ราคา 0 บาท ยืนยัน?');
    expect(createAndConfirmOrder(db, c, input, { confirmZeroPrice: true }).status).toBe('CONFIRMED');
  });
  it('staff cannot touch other staff drafts', () => {
    const { db, pid } = setup();
    const d = saveOrderDraft(db, adminCtx(db, 'BS'), { channelId: channelId(db, 'Direct'), lines: [{ productId: pid, qty: 1 }] });
    expect(err(() => confirmOrder(db, ctxOf(db, 'staff_bs', 'BS'), d.id)).code).toBe('FORBIDDEN');
  });
});

describe('STK-09 example / AT-STK-16 void', () => {
  it('void restores stock and keeps number; day report nets to zero', () => {
    const db = createEmptyDB('2026-12-01T10:00:00+07:00');
    const p = fxSale(db);
    const c = adminCtx(db, 'BS');
    const o = createAndConfirmOrder(db, c, { channelId: channelId(db, 'Shopee'), feePct: 28, lines: [{ productId: p.id, qty: 2, unitPrice: 100 }] });
    expect(db.lots[0].qtyRemaining).toBe(8);
    expect(err(() => voidOrder(db, c, o.id, '  ')).field).toBe('reason');
    const v = voidOrder(db, c, o.id, 'บันทึกผิด');
    expect(v.status).toBe('VOIDED');
    expect(v.number).toBe(o.number);
    expect(db.lots[0].qtyRemaining).toBe(10);
    const rep = getMoneyReport(db, c, { kind: 'day', date: '2026-12-01' });
    expect(rep.rows.map((r) => [r.kind, r.gross, r.fee, r.net, r.cogs, r.profit])).toEqual([
      ['ORDER', 200, 56, 144, 130, 14], ['VOID', -200, -56, -144, -130, -14],
    ]);
    expect([rep.totals.gross, rep.totals.fee, rep.totals.net, rep.totals.cogs, rep.totals.profit]).toEqual([0, 0, 0, 0, 0]);
    expect([rep.totals.ordersCount, rep.totals.voidsCount]).toEqual([1, 1]);
    // (d) returned then void is blocked
    const o2 = createAndConfirmOrder(db, c, { channelId: channelId(db, 'Direct'), lines: [{ productId: p.id, qty: 1, unitPrice: 100 }] });
    recordReturn(db, c, { orderId: o2.id, lines: [{ lineId: o2.lines[0].id, qty: 1, disposition: 'RESTOCK' }] });
    expect(err(() => voidOrder(db, c, o2.id, 'x')).message).toBe('มีการคืนสินค้าแล้ว ใช้การคืนสินค้าแทน');
  });
});

describe('AT-STK-14 returns', () => {
  it('(a)(b)(c) restock, fee kept, nothing left', () => {
    const db = createEmptyDB('2026-12-01T10:00:00+07:00');
    const { orderId } = fxRet(db);
    const c = adminCtx(db, 'BS');
    const o0 = getOrder(db, c, orderId);
    expect([o0.gross, o0.fee, o0.net, o0.cogs, o0.profit]).toEqual([200, 56, 144, 125, 19]);
    const line = o0.lines[0].id;
    const o1 = recordReturn(db, c, { orderId, lines: [{ lineId: line, qty: 1, disposition: 'RESTOCK' }] });
    const r1 = o1.returns[0];
    expect([r1.revenueReversed, r1.feeReversed, r1.cogsReversed]).toEqual([100, 28, 65]);
    expect(o1.profitAfterReturns).toBe(12);
    const lotB = db.lots.find((l) => l.unitCost === 65)!;
    expect(lotB.qtyRemaining).toBe(5);
    const o2 = recordReturn(db, c, { orderId, lines: [{ lineId: line, qty: 1, disposition: 'RESTOCK' }], feeKept: 10 });
    expect(o2.returns[1].feeReversed).toBe(18);
    expect(o2.returns[1].cogsReversed).toBe(60);
    expect(db.lots.find((l) => l.unitCost === 60)!.qtyRemaining).toBe(1);
    expect(o1.returns[0].feeReversed + 18).toBeLessThanOrEqual(56);
    expect(err(() => recordReturn(db, c, { orderId, lines: [{ lineId: line, qty: 1, disposition: 'RESTOCK' }] })).code).toBe('BLOCKED');
  });
  it('(d) staff return has no fee kept; admin sets it once', () => {
    const db = createEmptyDB('2026-12-01T10:00:00+07:00');
    const { orderId } = fxRet(db);
    const staff = ctxOf(db, 'staff_bs', 'BS');
    const line = getOrder(db, staff, orderId).lines[0].id;
    const view = recordReturn(db, staff, { orderId, lines: [{ lineId: line, qty: 1, disposition: 'RESTOCK' }], feeKept: 99 });
    expect(view.returns[0].feeReversed).toBe(28);
    expect(view.returns[0]).not.toHaveProperty('feeKept');
    const admin = adminCtx(db, 'BS');
    const rid = db.returns[0].id;
    const after = setReturnFeeKept(db, admin, rid, 10);
    expect(after.returns[0].feeReversed).toBe(18);
    expect(db.returns[0].date).toBe('2026-12-01');
    expect(err(() => setReturnFeeKept(db, admin, rid, 5)).code).toBe('BLOCKED');
    expect(db.audit.some((a) => a.action === 'set-fee-kept')).toBe(true);
  });
  it('(e) write-off return keeps COGS and lots', () => {
    const db = createEmptyDB('2026-12-01T10:00:00+07:00');
    const { orderId } = fxRet(db);
    const c = adminCtx(db, 'BS');
    const line = getOrder(db, c, orderId).lines[0].id;
    const before = db.lots.map((l) => l.qtyRemaining);
    const o = recordReturn(db, c, { orderId, lines: [{ lineId: line, qty: 1, disposition: 'WRITE_OFF' }] });
    expect(db.lots.map((l) => l.qtyRemaining)).toEqual(before);
    const r = o.returns[0];
    expect([r.revenueReversed, r.feeReversed, r.cogsReversed]).toEqual([100, 28, 0]);
    expect(o.profitAfterReturns).toBe(-53);
  });
});

describe('AT-STK-10 / 11 FX-MONTH', () => {
  const build = (): { db: DB; m: ReturnType<typeof fxMonth> } => {
    const db = createEmptyDB('2026-11-30T10:00:00+07:00');
    return { db, m: fxMonth(db) };
  };
  const period = { kind: 'month', month: '2026-11' } as const;
  it('(a) totals match the oracle table', () => {
    const { db } = build();
    const rep = getMoneyReport(db, adminCtx(db, 'BS'), period);
    const t = rep.totals;
    expect([t.gross, t.fee, t.net, t.cogs, t.writeOff, t.profit]).toEqual([690, 98.5, 591.5, 320, 200, -78.5]);
    expect([t.excludedRevenue, t.excludedCount]).toEqual([150, 1]);
    expect(t.excludedText).toBe('รายได้ที่ไม่รวมในกำไร 150.00 (1 รายการ)');
    expect(t.notIncludedText).toBe('ไม่รวม 1 รายการที่ต้นทุนไม่ครบ');
    expect([t.ordersCount, t.voidsCount]).toEqual([4, 0]);
    const byKind = rep.rows.map((r) => [r.kind, r.gross, r.fee, r.net, r.cogs, r.writeOff, r.profit]);
    expect(byKind).toEqual([
      ['ORDER', 200, 57, 143, 120, 0, 23], ['ORDER', 350, 70, 280, 200, 0, 80], ['ORDER', 90, 0, 90, 60, 0, 30],
      ['RETURN', -100, -28.5, -71.5, -60, 0, -11.5], ['WRITE_OFF', 0, 0, 0, 0, 200, -200], ['ORDER', 150, 0, 150, null, 0, null],
    ]);
    // (c) the day report for 20/11 shows the R1 negative row
    const day = getMoneyReport(db, adminCtx(db, 'BS'), { kind: 'day', date: '2026-11-20' });
    expect(day.rows.map((r) => r.kind)).toEqual(['RETURN']);
  });
  it('(b) void O3 adds a negative row on 30/11; totals', () => {
    const { db, m } = build();
    const c = adminCtx(db, 'BS');
    voidOrder(db, c, m.orders.O3, 'ผิดพลาด');
    const rep = getMoneyReport(db, c, period);
    const v = rep.rows.find((r) => r.kind === 'VOID')!;
    expect([v.date, v.gross, v.fee, v.net, v.cogs, v.profit]).toEqual(['2026-11-30', -90, 0, -90, -60, -30]);
    const t = rep.totals;
    expect([t.gross, t.fee, t.net, t.cogs, t.writeOff, t.profit, t.ordersCount, t.voidsCount]).toEqual([600, 98.5, 501.5, 260, 200, -108.5, 4, 1]);
    // (e) staff quantity summary
    const q = getQuantitySummary(db, ctxOf(db, 'staff_bs', 'BS'), period);
    expect([q.ordersCount, q.voidsCount]).toEqual([4, 1]);
    expect(q.units.map((u) => [u.name, u.qty])).toEqual([['P1', 1], ['P2', 1], ['P3', 1]]);
    expect(JSON.stringify(q)).not.toMatch(/"(gross|fee|net|profit|cogs|cost|writeOff)\w*":/i);
    expect(err(() => getMoneyReport(db, ctxOf(db, 'staff_bs', 'BS'), period)).code).toBe('FORBIDDEN');
    // (f) a later void changes only the later period
    withClock(db, '2026-12-05', '10:00', () => voidOrder(db, c, m.orders.O2, 'ผิดพลาด'));
    expect(getMoneyReport(db, c, period).totals).toEqual(t);
    const dec = getMoneyReport(db, c, { kind: 'month', month: '2026-12' });
    expect([dec.totals.ordersCount, dec.totals.voidsCount, dec.rows.length]).toEqual([0, 1, 1]);
    const r = dec.rows[0];
    expect([r.gross, r.fee, r.net, r.cogs, r.profit]).toEqual([-350, -70, -280, -200, -80]);
  });
  it('(d) CSV has a BOM, Thai text and totals row', () => {
    const { db } = build();
    const csv = exportReportCsv(db, adminCtx(db, 'BS'), period);
    expect(csv.charCodeAt(0)).toBe(0xfeff);
    expect(csv).toContain('ออเดอร์');
    expect(csv).toContain('รวม,,,690.00,98.50,591.50,320.00,200.00,-78.50');
  });
  it('AT-STK-11 stock value 2,080.00 with pending P3 lot', () => {
    const { db } = build();
    const sv = getStockValue(db, adminCtx(db, 'BS'));
    expect(sv.total).toBe(2080);
    expect([sv.pending.lotCount, sv.pending.qty]).toEqual([1, 4]);
    expect(sv.pending.message).toBe('ยังไม่มีต้นทุน: 1 ล็อต, 4 หน่วย');
    expect(sv.byGroup).toEqual([{ groupId: db.groups[0].id, groupName: 'Brand A', value: 2080 }]);
    expect(err(() => getStockValue(db, ctxOf(db, 'staff_bs', 'BS'))).code).toBe('FORBIDDEN');
  });
  it('AT-COM-05 home tiles on 28/11', () => {
    const { db } = build();
    db.clockOverride = '2026-11-28T18:00:00+07:00';
    const a = getHomeTiles(db, adminCtx(db, 'BS'));
    expect(a).toMatchObject({ role: 'ADMIN', orders: 1, gross: 150, netProfit: null, excludedText: 'รายได้ที่ไม่รวมในกำไร 150.00 (1 รายการ)', lotsAwaitingCost: 1 });
    const s = getHomeTiles(db, ctxOf(db, 'staff_bs', 'BS'));
    expect(s).toMatchObject({ role: 'STAFF', orders: 1, unitsSold: 1 });
    expect(s).not.toHaveProperty('gross');
    expect(s.quickActions.newSurvey).toBe(false);
  });
  it('AT-STK-07 (a)(b)(c)(d)', () => {
    const { db } = build();
    db.clockOverride = '2026-11-30T10:00:00+07:00';
    const c = adminCtx(db, 'BS');
    // (c) L1 60 → 70 needs a reason; report COGS +20
    const l1 = db.lots.find((l) => l.unitCost === 60)!;
    expect(err(() => setLotCost(db, c, l1.id, 70)).field).toBe('reason');
    setLotCost(db, c, l1.id, 70, 'ใส่ราคาผิด');
    const t = getMoneyReport(db, c, period).totals;
    expect([t.cogs, t.profit]).toEqual([340, -98.5]);
    const au = db.audit.find((a) => a.action === 'cost')!;
    expect(au.before).toEqual({ unitCost: 60 });
    expect(au.after).toMatchObject({ unitCost: 70 });
    // (a)/(b) receive by staff without cost → listed; admin sets cost → leaves list
    const p = productBySku(db, 'BS', 'FX-P1');
    const staff = ctxOf(db, 'staff_bs', 'BS');
    const lv = receiveLot(db, staff, { productId: p.id, qty: 10, unitCost: 99 });
    expect(lv).not.toHaveProperty('unitCost');
    expect(listLotsAwaitingCost(db, c).map((x) => x.id)).toContain(lv.id);
    setLotCost(db, c, lv.id, 50);
    expect(listLotsAwaitingCost(db, c).map((x) => x.id)).not.toContain(lv.id);
    // (d) quantity correction
    const up = correctLotQty(db, c, l1.id, 12, 'นับเพิ่ม');
    expect(up.qtyReceived).toBe(12);
    expect(db.movements.at(-1)).toMatchObject({ type: 'LOT_CORRECTION', qty: 2 });
    expect(err(() => correctLotQty(db, c, l1.id, 1, 'x')).message).toBe('ไม่สามารถลดต่ำกว่าจำนวนที่ใช้ไปแล้ว (2)');
    expect(err(() => correctLotDate(db, c, l1.id, '2026-10-01')).message).toBe('ล็อตถูกใช้แล้ว แก้วันที่ไม่ได้');
    expect(correctLotDate(db, c, lv.id, '2026-11-02').receivedDate).toBe('2026-11-02');
    // staff cannot correct
    expect(err(() => setLotCost(db, staff, l1.id, 1, 'x')).code).toBe('FORBIDDEN');
  });
});

describe('AT-STK-13 import', () => {
  it('preview 7/3/1, commit, result CSV; wrong header; decimals rule', () => {
    const db = createEmptyDB('2026-12-01T10:00:00+07:00');
    fxCatBS(db);
    const c = adminCtx(db, 'BS');
    const pv = previewImport(db, c, fxImportCsv());
    expect([pv.valid, pv.error, pv.exists]).toEqual([7, 3, 1]);
    const res = commitImport(db, c, fxImportCsv());
    expect(res.imported).toBe(7);
    expect([res.openingLots, res.costPendingLots]).toEqual([5, 2]);
    const brandC = db.groups.find((g) => g.name === 'Brand C')!;
    expect(db.products.filter((p) => p.groupId === brandC.id)).toHaveLength(7);
    const lines = res.resultCsv.trim().split('\r\n');
    expect(lines.slice(1).map((l) => l.split(',')[0] + ':' + l.split(',')[1])).toEqual(['8:error: กรุณากรอกชื่อสินค้า', '9:error: SKU ซ้ำในไฟล์', '10:error: SKU ซ้ำในไฟล์', '11:exists']);
    // wrong header: F-05 and nothing imported
    const before = db.products.length;
    expect(err(() => commitImport(db, c, 'a,b,c\r\n1,2,3')).message).toMatch(/^ไฟล์ไม่ถูกต้อง:/);
    expect(db.products.length).toBe(before);
    // decimals
    const two = 'group,name,sku,unit,price,quantity,unit_cost\r\nBrand C,Cable,CAB-1,เมตร,10,2.5,\r\nBrand C,Lamp,LMP-1,ชิ้น,10,2.5,\r\n';
    const p2 = previewImport(db, c, two);
    expect([p2.rows[0].outcome, p2.rows[1].outcome]).toEqual(['valid', 'error']);
  });
});

describe('AT-STK-15 adjustments, AT-STK-02/03/04', () => {
  it('adjust out/in rules', () => {
    const db = createEmptyDB('2026-12-01T10:00:00+07:00');
    const cat = fxCatBS(db);
    const c = adminCtx(db, 'BS');
    const a = adjustOut(db, c, { productId: cat['A-PNL-18'].id, qty: 2, reasonCode: 'DAMAGED', date: '2026-11-30' });
    const rep = getMoneyReport(db, c, { kind: 'day', date: '2026-11-30' });
    expect(rep.rows[0]).toMatchObject({ kind: 'WRITE_OFF', writeOff: 350, profit: -350 });
    expect(a.direction).toBe('OUT');
    expect(err(() => adjustOut(db, c, { productId: cat['A-PNL-18'].id, qty: 21, reasonCode: 'LOST' })).message).toBe('คงเหลือ 18 ชิ้น');
    expect(err(() => adjustIn(db, c, { productId: cat['A-PNL-24'].id, qty: 3, reasonCode: 'COUNT_CORRECTION' })).field).toBe('unitCost');
    adjustIn(db, c, { productId: cat['A-PNL-24'].id, qty: 3, reasonCode: 'COUNT_CORRECTION', unitCost: 150 });
    expect(db.lots.at(-1)).toMatchObject({ qtyRemaining: 3, receivedDate: '2026-12-01', source: 'ADJUST_IN', unitCost: 150 });
    expect(err(() => adjustOut(db, c, { productId: cat['A-PNL-24'].id, qty: 1, reasonCode: 'OTHER' })).field).toBe('reasonText');
    expect(err(() => adjustIn(db, c, { productId: cat['A-PNL-24'].id, qty: 1, reasonCode: 'LOST', unitCost: 1, date: '2026-12-02' })).field).toBe('date');
    archiveProduct(db, c, cat['A-PNL-24'].id);
    expect(err(() => adjustIn(db, c, { productId: cat['A-PNL-24'].id, qty: 1, reasonCode: 'LOST', costPending: true })).message).toBe('กู้คืนสินค้าก่อน');
    adjustOut(db, c, { productId: cat['A-PNL-24'].id, qty: 1, reasonCode: 'LOST' });
    expect(err(() => adjustOut(db, ctxOf(db, 'staff_bs', 'BS'), { productId: cat['A-PNL-24'].id, qty: 1, reasonCode: 'LOST' })).code).toBe('FORBIDDEN');
  });
  it('groups, archive, search, scan', () => {
    const db = createEmptyDB('2026-12-01T10:00:00+07:00');
    const cat = fxCatBS(db);
    const c = adminCtx(db, 'BS');
    createGroup(db, c, 'Brand C');
    expect(err(() => createGroup(db, c, 'brand c')).message).toBe('ชื่อกลุ่มนี้มีอยู่แล้ว');
    const brandA = db.groups.find((g) => g.name === 'Brand A')!;
    const brandB = db.groups.find((g) => g.name === 'Brand B')!;
    expect(err(() => deleteGroup(db, c, brandA.id)).message).toBe('ย้ายสินค้าทั้งหมด (รวมที่เก็บแล้ว) ไปกลุ่มอื่นก่อน');
    // search
    const r = searchProducts(db, c, 'E27');
    expect(r.items.map((p) => p.name).sort()).toEqual(['E27 Cool 9W', 'E27 Warm 9W', 'Socket E27 Adapter']);
    expect(r.items.find((p) => p.name === 'Socket E27 Adapter')?.groupName).toBe('Brand B');
    expect(searchProducts(db, c, 'zzz').emptyMessage).toBe('ไม่พบสินค้า');
    expect(searchProducts(db, c, 'brand b').items).toHaveLength(5);
    const e27 = cat['A-E27-W'];
    const viaScan = searchProducts(db, c, buildScanPayload('BS', e27.id));
    expect(viaScan.items[0].id).toBe(e27.id);
    // F-02
    makeProduct(db, { wh: 'LM', group: 'LED strip', sku: 'X-LM', name: 'LM thing', price: 1 });
    const lmProduct = productBySku(db, 'LM', 'X-LM');
    const staffBs = ctxOf(db, 'staff_bs', 'BS');
    expect(resolveScan(db, staffBs, buildScanPayload('LM', lmProduct.id))).toMatchObject({ ok: false, message: 'ไม่พบสินค้าจาก QR นี้' });
    expect(resolveScan(db, ctxOf(db, 'staff_both', 'BS'), buildScanPayload('LM', lmProduct.id))).toMatchObject({ ok: false, message: 'สินค้านี้อยู่คลัง Luminos', switchTo: 'LM' });
    // archive: hidden but counted in stock value, draft order confirm blocked, restore
    const pnl = cat['A-PNL-18'];
    const draft = saveOrderDraft(db, c, { channelId: channelId(db, 'Direct'), lines: [{ productId: pnl.id, qty: 1 }] });
    const arch = archiveProduct(db, c, pnl.id);
    expect(arch.warning).toBe('ยังมีสต็อก 20');
    expect(searchProducts(db, c, 'Panel 18W').items).toHaveLength(0);
    expect(resolveScan(db, c, buildScanPayload('BS', pnl.id))).toMatchObject({ ok: false, message: 'สินค้านี้ถูกเก็บแล้ว' });
    expect(err(() => confirmOrder(db, c, draft.id)).message).toBe('สินค้า Panel 18W ถูกเก็บแล้ว ลบรายการหรือกู้คืนสินค้าก่อน');
    expect(getStockValue(db, c).total).toBeGreaterThan(0);
    expect(err(() => deleteProduct(db, c, pnl.id)).code).toBe('BLOCKED');
    restoreProduct(db, c, pnl.id);
    expect(searchProducts(db, c, 'Panel 18W').items).toHaveLength(1);
    // move all Brand A products to Brand B, then Brand A can be deleted
    for (const p of db.products.filter((x) => x.groupId === brandA.id)) {
      updateProduct(db, c, p.id, { groupId: brandB.id, name: p.name, sku: p.sku, unit: p.unit, listPrice: p.listPrice });
    }
    deleteGroup(db, c, brandA.id);
    expect(db.groups.some((g) => g.id === brandA.id)).toBe(false);
    const newP = createProduct(db, c, { groupId: brandB.id, name: 'Temp', sku: 'TMP', unit: 'ชิ้น', listPrice: 1 });
    deleteProduct(db, c, newP.id);
    expect(db.products.some((p) => p.id === newP.id)).toBe(false);
  });
});

