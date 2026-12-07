import { describe, expect, it } from 'vitest';
import {
  allocateFifo,
  applyDraws,
  drawsCost,
  groupSurveyItems,
  InsufficientStockError,
  lotCode,
  quoteDocNo,
  quoteTotals,
  stockValue,
  summarizeSale,
} from './calc';
import type { Lot } from './types';

const lot = (id: string, receivedAt: string, qtyLeft: number, unitCost: number): Lot => ({
  id,
  productId: 'p',
  code: id,
  receivedAt,
  qtyIn: qtyLeft,
  qtyLeft,
  unitCost,
});

describe('FIFO (STK-08)', () => {
  it('matches the requirements example: 5×100 + 5×95 = 975', () => {
    const lots = [lot('L2', '2024-12-05', 40, 95), lot('L1', '2024-12-02', 5, 100)];
    const draws = allocateFifo(lots, 10);
    expect(draws.map((d) => [d.lotId, d.qty])).toEqual([
      ['L1', 5],
      ['L2', 5],
    ]);
    expect(drawsCost(draws)).toBe(975);
    const after = applyDraws(lots, draws);
    expect(after.find((l) => l.id === 'L1')!.qtyLeft).toBe(0);
    expect(after.find((l) => l.id === 'L2')!.qtyLeft).toBe(35);
  });

  it('skips empty lots and refuses to oversell', () => {
    const lots = [lot('A', '2024-01-01', 0, 10), lot('B', '2024-02-01', 3, 12)];
    expect(allocateFifo(lots, 2)).toEqual([{ lotId: 'B', lotCode: 'B', qty: 2, unitCost: 12 }]);
    expect(() => allocateFifo(lots, 4)).toThrow(InsufficientStockError);
  });

  it('values stock at cost (STK-11)', () => {
    expect(stockValue([lot('A', 'x', 28, 32), lot('B', 'y', 100, 30.5)])).toBe(3946);
  });
});

describe('sale profit (STK-09/10)', () => {
  it('price 100, fee 28%, cost 65 → net 72, profit 7', () => {
    const s = summarizeSale({
      feePct: 28,
      items: [{ productId: 'p', qty: 1, unitPrice: 100, draws: [{ lotId: 'l', lotCode: 'l', qty: 1, unitCost: 65 }] }],
    });
    expect(s).toEqual({ gross: 100, fee: 28, net: 72, cost: 65, profit: 7 });
  });
});

describe('quotation totals (QTN-03)', () => {
  it('VAT doc example → 31,800', () => {
    const t = quoteTotals({
      vat: true,
      withholding: true,
      items: [{ id: '1', name: 'x', qty: 1, unit: 'ชิ้น', unitPrice: 20000, discountPct: 0 }],
      services: [{ id: 's', name: 'ติดตั้ง', amount: 10000 }],
    });
    expect(t.goodsVat).toBe(1400);
    expect(t.serviceVat).toBe(700);
    expect(t.wht).toBe(300);
    expect(t.grand).toBe(31800);
  });

  it('non-VAT doc: no VAT, WHT still only on service', () => {
    const t = quoteTotals({
      vat: false,
      withholding: true,
      items: [{ id: '1', name: 'x', qty: 2, unit: 'ชิ้น', unitPrice: 1000, discountPct: 10 }],
      services: [{ id: 's', name: 'ติดตั้ง', amount: 1000 }],
    });
    expect(t.goods).toBe(1800);
    expect(t.vatTotal).toBe(0);
    expect(t.grand).toBe(1800 + 1000 - 30);
  });
});

describe('numbers', () => {
  it('formats document numbers', () => {
    const d = new Date(2026, 11, 7);
    expect(quoteDocNo(true, 12, d)).toBe('QT-V-2569-0012');
    expect(quoteDocNo(false, 34, d)).toBe('QT-N-2569-0034');
    expect(lotCode(1, d)).toBe('LOT-2612-01');
  });

  it('groups survey items by product (SRV-02)', () => {
    const g = groupSurveyItems([
      { productId: 'strip', name: 'ไฟเส้น', unit: 'ม้วน', qty: 2 },
      { productId: 'strip', name: 'ไฟเส้น', unit: 'ม้วน', qty: 2 },
      { name: 'Controller', unit: 'ตัว', qty: 2 },
    ]);
    expect(g.map((x) => [x.name, x.qty, x.lines.length])).toEqual([
      ['ไฟเส้น', 4, 2],
      ['Controller', 2, 1],
    ]);
  });
});

describe('seed', () => {
  it('quote totals match the Figma list (P2-01)', async () => {
    const { createSeed } = await import('./seed');
    const totals = Object.fromEntries(createSeed().quotes.map((q) => [q.docNo, quoteTotals(q).grand]));
    expect(totals).toEqual({
      'QT-V-2569-0012': 31800,
      'QT-V-2569-0011': 58240,
      'QT-N-2569-0034': 8900,
      'QT-N-2569-0033': 14350,
    });
  });
});
