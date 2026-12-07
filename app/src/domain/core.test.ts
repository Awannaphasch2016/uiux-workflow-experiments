import { describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { createEmptyDB } from './emptyDb';
import { err } from './testutil';
import { adminCtx, channelId, ctxOf, fxCatBS, fxSale } from './fixtures';
import { addMoney, fmtBaht, fmtNum, fmtThb, mulPct, mulQty, round2, sumProducts } from './money';
import { addDays, beYear, bangkokDate, fmtDateBE, fmtDateTimeBE, parseDateBE, today } from './dates';
import { sha256Hex } from './hash';
import {
  changeOwnPassword, checkSession, createUser, deactivateUser, resetUserPassword, signIn, unlockUser, updateUser,
} from './auth';
import { can, assertCan } from './permissions';
import { createAndConfirmOrder, recordReturn } from './orders';
import { getMoneyReport } from './reports';
import { getProduct, getProductDetail, listProducts } from './catalog';
import { listSurveys } from './surveys';
import { listQuotations } from './quotations';
import { listAudit } from './audit';
import { getSettings, updateBusinessSettings, updateSystemSettings, deleteChannel, updateChannel, deleteUnit, listEnabledChannels } from './settings';
import type { PermId } from './permissions';

describe('money and dates', () => {
  it('half-up rounding and formats', () => {
    expect(round2(1.005)).toBe(1.01);
    expect(round2(2.675)).toBe(2.68);
    expect(round2(-1.005)).toBe(-1.01);
    expect(mulPct(3333.33, 7)).toBe(233.33);
    expect(mulPct(3333.33, 3)).toBe(100);
    expect(mulPct(100, 28.5)).toBe(28.5);
    expect(mulQty(2.5, 19.99)).toBe(49.98);
    expect(sumProducts([[5, 100], [5, 95]])).toBe(975);
    expect(addMoney(0.1, 0.2)).toBe(0.3);
    expect(fmtNum(31800)).toBe('31,800.00');
    expect(fmtBaht(31800)).toBe('฿31,800.00');
    expect(fmtBaht(-90)).toBe('-฿90.00');
    expect(fmtThb(1234.5)).toBe('1,234.50 ฿');
  });
  it('BE dates', () => {
    expect(fmtDateBE('2026-12-07')).toBe('07/12/2569');
    expect(parseDateBE('07/12/2569')).toBe('2026-12-07');
    expect(parseDateBE('31/02/2569')).toBeNull();
    expect(addDays('2026-12-01', 30)).toBe('2026-12-31');
    expect(beYear('2027-01-01')).toBe(2570);
    expect(bangkokDate(Date.parse('2026-11-30T17:30:00Z'))).toBe('2026-12-01');
    expect(fmtDateTimeBE('2026-11-30T17:30:00Z')).toBe('01/12/2569 00:30');
  });
  it('sha256 matches node crypto', () => {
    for (const s of ['', 'abc', 'สวัสดี', 'x'.repeat(1000)]) expect(sha256Hex(s)).toBe(createHash('sha256').update(s).digest('hex'));
  });
});

describe('AT-NFR-13 Bangkok day boundary', () => {
  it('(a) order on 30/11 23:50 is in November, return at 01/12 00:30 is in December', () => {
    const db = createEmptyDB('2026-11-30T23:50:00+07:00');
    const p = fxSale(db);
    const c = adminCtx(db, 'BS');
    const o = createAndConfirmOrder(db, c, { channelId: channelId(db, 'Direct'), lines: [{ productId: p.id, qty: 1, unitPrice: 100 }] });
    expect(o.orderDate).toBe('2026-11-30');
    db.clockOverride = '2026-11-30T17:30:00Z'; // 01/12 00:30 Bangkok
    expect(today(db)).toBe('2026-12-01');
    recordReturn(db, c, { orderId: o.id, lines: [{ lineId: o.lines[0].id, qty: 1, disposition: 'RESTOCK' }] });
    const nov = getMoneyReport(db, c, { kind: 'month', month: '2026-11' });
    const dec = getMoneyReport(db, c, { kind: 'month', month: '2026-12' });
    expect(nov.rows.map((r) => r.kind)).toEqual(['ORDER']);
    expect(dec.rows.map((r) => r.kind)).toEqual(['RETURN']);
  });
  it('(b) 00:10 on 01/01/2570 gets SO-BS-2570-000001', () => {
    const db = createEmptyDB('2026-12-31T10:00:00+07:00');
    const p = fxSale(db);
    const c = adminCtx(db, 'BS');
    createAndConfirmOrder(db, c, { channelId: channelId(db, 'Direct'), lines: [{ productId: p.id, qty: 1, unitPrice: 100 }] });
    db.clockOverride = '2027-01-01T00:10:00+07:00';
    const o = createAndConfirmOrder(db, c, { channelId: channelId(db, 'Direct'), lines: [{ productId: p.id, qty: 1, unitPrice: 100 }] });
    expect(o.number).toBe('SO-BS-2570-000001');
  });
});

describe('AT-COM-01 accounts and sign-in', () => {
  it('create, duplicate, must-change, lockout, unlock, reset, other sessions, last admin', () => {
    const db = createEmptyDB('2026-12-01T10:00:00+07:00');
    const admin = adminCtx(db, 'BS');
    const v = createUser(db, admin, { displayName: 'X', username: 'staff_x', role: 'STAFF', warehouses: ['BS'], temporaryPassword: 'temp1234' });
    expect(err(() => createUser(db, admin, { displayName: 'Y', username: 'Staff_X', role: 'STAFF', warehouses: ['BS'], temporaryPassword: 'temp1234' })).message).toBe('ชื่อผู้ใช้นี้ถูกใช้แล้ว');
    const r1 = signIn(db, 'staff_x', 'temp1234');
    expect(r1).toMatchObject({ ok: true, mustChangePassword: true });
    const x = ctxOf(db, 'staff_x', 'BS');
    expect(err(() => changeOwnPassword(db, x, 'temp1234', 'abcdefgh')).message).toBe('รหัสผ่านอย่างน้อย 8 ตัว มีตัวอักษรและตัวเลข');
    const sess = (r1 as { session: Parameters<typeof checkSession>[1] }).session;
    const { sessionEpoch } = changeOwnPassword(db, x, 'temp1234', 'newpass99');
    expect(checkSession(db, sess).status).toBe('INVALID'); // other session ended
    expect(checkSession(db, { ...sess, epoch: sessionEpoch }).status).toBe('OK');
    // lockout
    for (let i = 0; i < 4; i++) expect(signIn(db, 'staff_x', 'wrong')).toMatchObject({ ok: false, locked: false });
    expect(signIn(db, 'staff_x', 'wrong')).toMatchObject({ ok: false, locked: true, message: 'บัญชีถูกล็อกชั่วคราว 15 นาที' });
    expect(signIn(db, 'staff_x', 'newpass99')).toMatchObject({ ok: false, locked: true });
    unlockUser(db, admin, v.id);
    expect(signIn(db, 'staff_x', 'newpass99').ok).toBe(true);
    // lock expires by itself
    for (let i = 0; i < 5; i++) signIn(db, 'staff_x', 'wrong');
    db.clockOverride = '2026-12-01T10:16:00+07:00';
    expect(signIn(db, 'staff_x', 'newpass99').ok).toBe(true);
    // reset
    resetUserPassword(db, admin, v.id, 'reset1234');
    expect(signIn(db, 'staff_x', 'reset1234')).toMatchObject({ ok: true, mustChangePassword: true });
    // (e) remove BS from staff_both while in BS
    const both = ctxOf(db, 'staff_both', 'BS');
    const bothId = both.user.id;
    updateUser(db, admin, bothId, { warehouses: ['LM'] });
    const s = signIn(db, 'staff_both', 'demo1234') as { ok: true; session: Parameters<typeof checkSession>[1] };
    const chk = checkSession(db, { ...s.session, warehouse: 'BS' });
    expect(chk).toMatchObject({ status: 'OK', warehouse: 'LM', toast: 'สลับไปคลัง Luminos' });
    // (f) deactivate ends session
    const s2 = signIn(db, 'staff_x', 'reset1234') as { ok: true; session: Parameters<typeof checkSession>[1] };
    deactivateUser(db, admin, v.id);
    expect(checkSession(db, s2.session).status).toBe('INVALID');
    // (g) last admin
    expect(err(() => deactivateUser(db, admin, admin.user.id)).message).toBe('ต้องมีแอดมินอย่างน้อย 1 บัญชี');
    expect(err(() => updateUser(db, admin, admin.user.id, { role: 'STAFF', warehouses: ['BS'] })).message).toBe('ต้องมีแอดมินอย่างน้อย 1 บัญชี');
    // (h) 14-day sliding session
    const s3 = signIn(db, 'staff_lm', 'demo1234') as { ok: true; session: Parameters<typeof checkSession>[1] };
    db.clockOverride = '2026-12-14T10:00:00+07:00';
    const ok = checkSession(db, { ...s3.session, lastActiveAt: '2026-12-01T10:00:00+07:00' });
    expect(ok.status).toBe('OK');
    db.clockOverride = '2026-12-29T10:00:00+07:00';
    expect(checkSession(db, (ok as { session: Parameters<typeof checkSession>[1] }).session).status).toBe('EXPIRED');
  });
});

describe('permissions (§7) and scoping', () => {
  it('matrix: staff ✗ → 403, other-warehouse → 404, can()', () => {
    const db = createEmptyDB('2026-12-01T10:00:00+07:00');
    const cat = fxCatBS(db);
    const staffBs = ctxOf(db, 'staff_bs', 'BS');
    const staffLm = ctxOf(db, 'staff_lm', 'LM');
    for (const perm of ['P3', 'P5', 'P8', 'P10', 'P11', 'P13', 'P16', 'P18'] as PermId[]) {
      expect(err(() => assertCan(db, staffBs, perm)).code).toBe('FORBIDDEN');
      expect(can(staffBs.user, perm)).toBe(false);
    }
    for (const perm of ['P1', 'P2', 'P4', 'P6', 'P7', 'P9', 'P12'] as PermId[]) expect(can(staffBs.user, perm, 'BS')).toBe(true);
    expect(can(staffBs.user, 'P2', 'LM')).toBe(false);
    expect(can(ctxOf(db, 'admin1', 'BS').user, 'P18')).toBe(true);
    // staff_bs asks for LM data → 404 "ไม่พบข้อมูล"
    const wrong = { user: staffBs.user, warehouse: 'LM' as const };
    expect(err(() => listProducts(db, wrong)).message).toBe('ไม่พบข้อมูล');
    expect(err(() => getProduct(db, staffLm, cat['A-E27-W'].id)).code).toBe('NOT_FOUND');
    expect(err(() => listSurveys(db, staffBs)).code).toBe('NOT_FOUND');
    expect(err(() => listQuotations(db, staffBs)).message).toBe('คุณไม่มีสิทธิ์เข้าถึงหน้านี้');
    expect(err(() => listAudit(db, staffBs)).code).toBe('FORBIDDEN');
    // unknown / inactive user → 401
    const ghost = { user: { ...staffBs.user, id: 'nope' }, warehouse: 'BS' as const };
    expect(err(() => listProducts(db, ghost)).code).toBe('UNAUTHENTICATED');
  });
  it('staff product detail has no cost', () => {
    const db = createEmptyDB('2026-12-01T10:00:00+07:00');
    const cat = fxCatBS(db);
    const s = JSON.stringify(listProducts(db, ctxOf(db, 'staff_bs', 'BS')));
    expect(s).not.toMatch(/cost/i);
    
    expect(JSON.stringify(getProductDetail(db, ctxOf(db, 'staff_bs', 'BS'), cat['A-E27-W'].id))).not.toMatch(/cost/i);
    expect(JSON.stringify(getProductDetail(db, adminCtx(db, 'BS'), cat['A-E27-W'].id))).toMatch(/"unitCost":60/);
  });
});

describe('AT-COM-06 settings', () => {
  it('channels, units, tax id, logo, notice, recovery contact', () => {
    const db = createEmptyDB('2026-12-01T10:00:00+07:00');
    fxSale(db);
    const c = adminCtx(db, 'BS');
    const shopee = db.settings.channels.find((x) => x.name === 'Shopee')!;
    updateChannel(db, c, shopee.id, { name: 'Shopee', defaultFeePct: 29, enabled: { BS: true, LM: false } });
    expect(listEnabledChannels(db, c).find((x) => x.name === 'Shopee')?.defaultFeePct).toBe(29);
    createAndConfirmOrder(db, c, { channelId: shopee.id, lines: [{ productId: db.products[0].id, qty: 1 }] });
    expect(err(() => deleteChannel(db, c, shopee.id)).code).toBe('BLOCKED');
    expect(err(() => deleteUnit(db, c, 'ชิ้น')).code).toBe('BLOCKED');
    expect(err(() => updateBusinessSettings(db, c, 'BS', { taxId: '0105556000011' })).field).toBe('taxId');
    expect(updateBusinessSettings(db, c, 'BS', { taxId: '0105556000017' }).taxId).toBe('0105556000017');
    const big = `data:image/png;base64,${'A'.repeat(4 * 1024 * 1024)}`;
    expect(err(() => updateBusinessSettings(db, c, 'BS', { logoLight: big })).field).toBe('logoLight');
    expect(err(() => updateBusinessSettings(db, c, 'BS', { privacyNotice: 'x'.repeat(2001) })).field).toBe('privacyNotice');
    updateSystemSettings(db, c, { ownerRecoveryPhone: '0812345678', ownerRecoveryEmail: 'owner@example.com' });
    expect(db.audit.some((a) => a.entity === 'settings' && a.entityId === 'system')).toBe(true);
    expect(getSettings(db, ctxOf(db, 'staff_bs', 'BS')).channels.length).toBe(3);
    expect(err(() => updateSystemSettings(db, ctxOf(db, 'staff_bs', 'BS'), {})).code).toBe('FORBIDDEN');
  });
});
