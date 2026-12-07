import { describe, expect, it } from 'vitest';
import { createSeedDB, SEED_TODAY } from './seed';
import { adminCtx, ctxOf } from './fixtures';
import { getHomeTiles, getMoneyReport, getStockValue } from './reports';
import { signIn } from './auth';
import { listQuotations } from './quotations';
import { listWorkOrders } from './workorders';
import { listSurveys } from './surveys';
import { listOrders } from './orders';
import { listSlipsToVerify } from './payments';

describe('createSeedDB', () => {
  it('builds a lively, internally consistent demo database', () => {
    const db = createSeedDB({ today: SEED_TODAY });
    expect(db.clockOverride).toBeNull();
    for (const u of ['admin1', 'staff_bs', 'staff_lm', 'staff_both']) expect(signIn(db, u, 'demo1234').ok).toBe(true);
    // behave as if today is the seed date
    db.clockOverride = `${SEED_TODAY}T12:30:00+07:00`;
    const bs = adminCtx(db, 'BS');
    const lm = adminCtx(db, 'LM');
    const tiles = getHomeTiles(db, bs);
    expect(tiles).toMatchObject({ role: 'ADMIN', orders: 2 });
    expect(getHomeTiles(db, ctxOf(db, 'staff_bs', 'BS'))).toMatchObject({ role: 'STAFF', orders: 2 });
    expect(getMoneyReport(db, bs, { kind: 'month', month: '2026-11' }).totals.gross).toBe(690);
    expect(getStockValue(db, bs).total).toBeGreaterThan(2080);
    expect(listOrders(db, bs).items.length).toBeGreaterThan(8);
    expect(listSlipsToVerify(db, lm)).toHaveLength(1);
    expect(listQuotations(db, lm).items.map((q) => q.status).sort()).toEqual(['DEPOSIT_PAID', 'ISSUED']);
    expect(listWorkOrders(db, lm).items[0]).toMatchObject({ number: 'WO-LM-2569-0001', status: 'SCHEDULED' });
    expect(listSurveys(db, lm).items[0]).toMatchObject({ number: 'SV-LM-2569-0001', status: 'DRAFT' });
    expect(db.audit.length).toBeGreaterThan(50);
  });
});
