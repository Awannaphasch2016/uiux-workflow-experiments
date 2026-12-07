import { bangkokDate } from './dates';
import type { DB } from './types';
import { createEmptyDB } from './emptyDb';
import {
  adminCtx, channelId, ctxOf, fakeSlip, fxCatBS, fxCatLM, fxJob, fxMonth, fxQtBs, fxQtVat, fxSurvey1, withClock,
} from './fixtures';
import { createAndConfirmOrder, recordReturn, saveOrderDraft } from './orders';
import { receiveLot } from './stock';
import { uploadSlip } from './payments';

/** The demo "today" the seed is built around: 07/12/2569. */
export const SEED_TODAY = '2026-12-07';

/**
 * Demo database dated around 07/12/2569 (2026-12-07), built through the real domain actions with the test clock:
 *  accounts admin1 / staff_bs / staff_lm / staff_both (password demo1234, no forced change), COM-06 default settings with test
 *  issuer data, FX-CAT-BS (12 products with lots), FX-CAT-LM + FX-JOB (lots, quotation DEPOSIT_PAID, WO-LM-2569-0001 scheduled
 *  10/12/2569), FX-QT-VAT issued with a slip waiting for review, FX-QT-BS, FX-SURVEY-1 (DRAFT), FX-MONTH (November 2569 orders,
 *  return, write-off, cost-pending lot) and a few December orders (some today). The clock is left unset (real time).
 */
/** `today` (YYYY-MM-DD) pins the day of "today's" demo orders; default: the real Bangkok date if later than SEED_TODAY. */
export function createSeedDB(opts: { today?: string } = {}): DB {
  const db = createEmptyDB(null);
  const cat = fxCatBS(db);
  fxCatLM(db);
  fxMonth(db);
  fxJob(db);
  const vat = fxQtVat(db, { issueDate: '2026-12-01' });
  fxQtBs(db);
  withClock(db, '2026-12-05', '14:00', () => fxSurvey1(db));

  const admin = adminCtx(db, 'BS');
  const staff = ctxOf(db, 'staff_bs', 'BS');
  const shopee = channelId(db, 'Shopee');
  const lazada = channelId(db, 'Lazada');
  const direct = channelId(db, 'Direct');

  withClock(db, '2026-12-03', '11:20', () => {
    createAndConfirmOrder(db, staff, { channelId: shopee, externalRef: 'SP-2612030001', lines: [{ productId: cat['A-MR16-W'].id, qty: 4 }, { productId: cat['B-DL-9'].id, qty: 2 }] });
  });
  withClock(db, '2026-12-04', '15:45', () => {
    const o = createAndConfirmOrder(db, staff, { channelId: lazada, externalRef: 'LZ-88412', lines: [{ productId: cat['A-GU10-C'].id, qty: 3 }] });
    recordReturn(db, staff, { orderId: o.id, lines: [{ lineId: o.lines[0].id, qty: 1, disposition: 'RESTOCK' }], reason: 'ลูกค้าเปลี่ยนใจ' });
  });
  withClock(db, '2026-12-06', '09:30', () => {
    receiveLot(db, staff, { productId: cat['A-GU10-W'].id, qty: 10, note: 'รับของจากซัพพลายเออร์' }); // cost pending
    const q = db.quotations.find((x) => x.id === vat.id)!;
    uploadSlip(db, { token: q.token as string, file: fakeSlip('deposit'), amount: 10000, note: 'โอนมัดจำ' });
  });
  // "Today's" demo orders land on the real Bangkok date when it is later than SEED_TODAY, so Home and the day report are
  // never empty on the day someone opens the demo. Times are kept in the past for that day.
  const realToday = bangkokDate(Date.now());
  const day = opts.today ?? (realToday > SEED_TODAY ? realToday : SEED_TODAY);
  withClock(db, day, '10:05', () => {
    createAndConfirmOrder(db, staff, { channelId: shopee, externalRef: 'SP-2612070001', lines: [{ productId: cat['A-E27-W'].id, qty: 3 }] });
  });
  withClock(db, day, '11:40', () => {
    createAndConfirmOrder(db, admin, { channelId: direct, lines: [{ productId: cat['A-PNL-18'].id, qty: 1 }] });
  });
  withClock(db, day, '12:10', () => {
    saveOrderDraft(db, staff, { channelId: lazada, lines: [{ productId: cat['A-GU10-C'].id, qty: 2 }] });
  });
  db.clockOverride = null;
  return db;
}
