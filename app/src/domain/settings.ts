import type { BusinessSettings, Channel, Ctx, DB, Settings, Unit, Warehouse } from './types';

import { DomainError, invalid } from './errors';
import { assertCan } from './permissions';
import { audit, mutating } from './core';
import { checkMoney, checkText, dataUrlBytes, isValidTaxId } from './validation';
import { newId } from './hash';

export const DEFAULT_PRIVACY_NOTICE =
  'ข้อมูลของท่านใช้เพื่อจัดทำใบเสนอราคาและงานติดตั้ง หากต้องการติดต่อ โปรดใช้เบอร์โทรของร้านที่ระบุในเอกสาร ' +
  'ข้อมูลถูกเก็บไว้อย่างน้อย 5 ปี และลบได้ตามคำขอเมื่อกฎหมายอนุญาต ข้อมูลที่ลบจะหายจากข้อมูลสำรองภายใน 30 วัน';

export function defaultBusiness(): BusinessSettings {
  return {
    issuerName: '', taxId: '', address: '', phone: '', logoLight: null, logoDark: null,
    bankText: '', terms: '', defaultValidityDays: 30, privacyNotice: DEFAULT_PRIVACY_NOTICE,
  };
}

/** COM-06 defaults. Issuer data is left empty (the seed/test kits fill in test values). */
export function defaultSettings(): Settings {
  return {
    business: { BS: defaultBusiness(), LM: defaultBusiness() },
    system: { ownerRecoveryPhone: '', ownerRecoveryEmail: '' },
    channels: [
      { id: newId(), name: 'Shopee', defaultFeePct: 28.5, enabled: { BS: true, LM: false } },
      { id: newId(), name: 'Lazada', defaultFeePct: 0, enabled: { BS: true, LM: false } },
      { id: newId(), name: 'Direct', defaultFeePct: 0, enabled: { BS: true, LM: true } },
    ],
    units: [
      { name: 'ชิ้น', decimals: false }, { name: 'ตัว', decimals: false },
      { name: 'ชุด', decimals: false }, { name: 'ม้วน', decimals: false },
      { name: 'เมตร', decimals: true },
    ],
  };
}

// ---------- reads ----------
/** Settings for display. Staff get the whole object minus nothing sensitive (no cost data lives here). */
export function getSettings(db: DB, ctx: Ctx): Settings {
  assertCan(db, ctx, 'P2');
  return structuredClone(db.settings);
}
/** Channels switched on for a warehouse (for new orders). */
export function listEnabledChannels(db: DB, ctx: Ctx, warehouse: Warehouse = ctx.warehouse): Channel[] {
  assertCan(db, ctx, 'P2', warehouse);
  return db.settings.channels.filter((c) => c.enabled[warehouse]);
}
export const listUnits = (db: DB): Unit[] => db.settings.units.map((u) => ({ ...u }));

// ---------- business settings ----------
export interface BusinessSettingsPatch {
  issuerName?: string;
  taxId?: string;
  address?: string;
  phone?: string;
  logoLight?: string | null;
  logoDark?: string | null;
  bankText?: string;
  terms?: string;
  defaultValidityDays?: number;
  privacyNotice?: string;
}
const MAX_LOGO_BYTES = 2 * 1024 * 1024;

/** COM-06 per-business settings (Admin, P18). Audited. Tax ID checksum, logo ≤ 2 MB, text limits. */
export const updateBusinessSettings = mutating(
  (db: DB, ctx: Ctx, warehouse: Warehouse, patch: BusinessSettingsPatch): BusinessSettings => {
    assertCan(db, ctx, 'P18');
    const cur = db.settings.business[warehouse];
    const next: BusinessSettings = { ...cur };
    if (patch.issuerName !== undefined) next.issuerName = checkText(patch.issuerName, 'issuerName', 'ชื่อผู้ออกเอกสาร', { max: 120 });
    if (patch.taxId !== undefined) {
      const t = patch.taxId.trim();
      if (t && !isValidTaxId(t)) throw invalid('เลขประจำตัวผู้เสียภาษี 13 หลักไม่ถูกต้อง', 'taxId');
      next.taxId = t;
    }
    if (patch.address !== undefined) next.address = checkText(patch.address, 'address', 'ที่อยู่', { max: 300 });
    if (patch.phone !== undefined) next.phone = checkText(patch.phone, 'phone', 'เบอร์โทร', { max: 30 });
    for (const k of ['logoLight', 'logoDark'] as const) {
      const v = patch[k];
      if (v !== undefined) {
        if (v !== null && !v.startsWith('data:image/png')) throw invalid('โลโก้ต้องเป็นไฟล์ PNG', k);
        if (v !== null && dataUrlBytes(v) > MAX_LOGO_BYTES) throw invalid('โลโก้ต้องไม่เกิน 2 MB', k);
        next[k] = v;
      }
    }
    if (patch.bankText !== undefined) next.bankText = checkText(patch.bankText, 'bankText', 'ข้อมูลโอนเงิน', { max: 500 });
    if (patch.terms !== undefined) next.terms = checkText(patch.terms, 'terms', 'เงื่อนไข', { max: 2000 });
    if (patch.privacyNotice !== undefined) next.privacyNotice = checkText(patch.privacyNotice, 'privacyNotice', 'ประกาศความเป็นส่วนตัว', { max: 2000 });
    if (patch.defaultValidityDays !== undefined) {
      const d = patch.defaultValidityDays;
      if (!Number.isInteger(d) || d < 1 || d > 180) throw invalid('จำนวนวันต้องอยู่ระหว่าง 1–180', 'defaultValidityDays');
      next.defaultValidityDays = d;
    }
    const redact = (b: BusinessSettings): Record<string, unknown> => ({
      ...b, logoLight: b.logoLight ? '[image]' : null, logoDark: b.logoDark ? '[image]' : null,
    });
    audit(db, ctx, 'settings', `business:${warehouse}`, 'update', redact(cur), redact(next), warehouse);
    db.settings.business[warehouse] = next;
    return next;
  },
);

/** Owner recovery phone/email (COM-01.7). Admin only, audited. */
export const updateSystemSettings = mutating(
  (db: DB, ctx: Ctx, patch: { ownerRecoveryPhone?: string; ownerRecoveryEmail?: string }): Settings['system'] => {
    assertCan(db, ctx, 'P18');
    const cur = db.settings.system;
    const next = { ...cur };
    if (patch.ownerRecoveryPhone !== undefined) next.ownerRecoveryPhone = checkText(patch.ownerRecoveryPhone, 'ownerRecoveryPhone', 'เบอร์โทร', { max: 30 });
    if (patch.ownerRecoveryEmail !== undefined) {
      const e = checkText(patch.ownerRecoveryEmail, 'ownerRecoveryEmail', 'อีเมล', { max: 120 });
      if (e && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) throw invalid('รูปแบบอีเมลไม่ถูกต้อง', 'ownerRecoveryEmail');
      next.ownerRecoveryEmail = e;
    }
    audit(db, ctx, 'settings', 'system', 'update', { ...cur }, { ...next });
    db.settings.system = next;
    return next;
  },
);

// ---------- channels ----------
export interface ChannelInput {
  name: string;
  defaultFeePct: number;
  enabled: Record<Warehouse, boolean>;
}
function checkChannel(db: DB, input: ChannelInput, selfId: string | null): ChannelInput {
  const name = checkText(input.name, 'name', 'ชื่อช่องทาง', { min: 1, max: 30 });
  if (db.settings.channels.some((c) => c.id !== selfId && c.name.toLowerCase() === name.toLowerCase())) {
    throw invalid('ชื่อช่องทางนี้มีอยู่แล้ว', 'name');
  }
  const fee = checkMoney(input.defaultFeePct, 'defaultFeePct', 'ค่าธรรมเนียม %', 100, 0);
  return { name, defaultFeePct: fee, enabled: { BS: !!input.enabled.BS, LM: !!input.enabled.LM } };
}
/** Create a channel (Admin). */
export const addChannel = mutating((db: DB, ctx: Ctx, input: ChannelInput): Channel => {
  assertCan(db, ctx, 'P18');
  const v = checkChannel(db, input, null);
  const ch: Channel = { id: newId(), ...v };
  db.settings.channels.push(ch);
  audit(db, ctx, 'channel', ch.id, 'create', null, { ...ch });
  return ch;
});
/** Edit name, default fee % and per-warehouse on/off. Applies to new orders only. */
export const updateChannel = mutating((db: DB, ctx: Ctx, id: string, input: ChannelInput): Channel => {
  assertCan(db, ctx, 'P18');
  const ch = db.settings.channels.find((c) => c.id === id);
  if (!ch) throw new DomainError('ไม่พบข้อมูล', { code: 'NOT_FOUND' });
  const before = { ...ch, enabled: { ...ch.enabled } };
  Object.assign(ch, checkChannel(db, input, id));
  audit(db, ctx, 'channel', id, 'update', before, { ...ch, enabled: { ...ch.enabled } });
  return ch;
});
/** Delete only if never used by an order. */
export const deleteChannel = mutating((db: DB, ctx: Ctx, id: string): void => {
  assertCan(db, ctx, 'P18');
  const ch = db.settings.channels.find((c) => c.id === id);
  if (!ch) throw new DomainError('ไม่พบข้อมูล', { code: 'NOT_FOUND' });
  if (db.orders.some((o) => o.channelId === id)) throw new DomainError('ช่องทางนี้ถูกใช้แล้ว ลบไม่ได้ ให้ปิดใช้งานแทน', { code: 'BLOCKED' });
  db.settings.channels = db.settings.channels.filter((c) => c.id !== id);
  audit(db, ctx, 'channel', id, 'delete', { ...ch }, null);
});

// ---------- units ----------
function unitUsed(db: DB, name: string): boolean {
  return (
    db.products.some((p) => p.unit === name) ||
    db.quotations.some((q) => [...q.issued, ...(q.draft ? [q.draft] : [])].some((r) => [...r.products, ...r.installation].some((l) => l.unit === name))) ||
    db.surveys.some((s) => s.items.some((i) => i.unit === name)) ||
    db.workOrders.some((w) => w.items.some((i) => i.unit === name))
  );
}
/** Create a unit (1–20 chars, unique). */
export const addUnit = mutating((db: DB, ctx: Ctx, input: Unit): Unit => {
  assertCan(db, ctx, 'P18');
  const name = checkText(input.name, 'name', 'ชื่อหน่วย', { min: 1, max: 20 });
  if (db.settings.units.some((u) => u.name.toLowerCase() === name.toLowerCase())) throw invalid('ชื่อหน่วยนี้มีอยู่แล้ว', 'name');
  const u: Unit = { name, decimals: !!input.decimals };
  db.settings.units.push(u);
  audit(db, ctx, 'unit', name, 'create', null, { ...u });
  return u;
});
/** Change the decimals flag; fixed once a product uses the unit. */
export const setUnitDecimals = mutating((db: DB, ctx: Ctx, name: string, decimals: boolean): Unit => {
  assertCan(db, ctx, 'P18');
  const u = db.settings.units.find((x) => x.name === name);
  if (!u) throw new DomainError('ไม่พบข้อมูล', { code: 'NOT_FOUND' });
  if (u.decimals !== decimals && db.products.some((p) => p.unit === name)) {
    throw new DomainError('หน่วยนี้ถูกใช้กับสินค้าแล้ว เปลี่ยนการใช้ทศนิยมไม่ได้', { code: 'BLOCKED' });
  }
  const before = { ...u };
  u.decimals = decimals;
  audit(db, ctx, 'unit', name, 'update', before, { ...u });
  return u;
});
/** Delete only if never used. */
export const deleteUnit = mutating((db: DB, ctx: Ctx, name: string): void => {
  assertCan(db, ctx, 'P18');
  const u = db.settings.units.find((x) => x.name === name);
  if (!u) throw new DomainError('ไม่พบข้อมูล', { code: 'NOT_FOUND' });
  if (unitUsed(db, name)) throw new DomainError('หน่วยนี้ถูกใช้แล้ว ลบไม่ได้', { code: 'BLOCKED' });
  db.settings.units = db.settings.units.filter((x) => x.name !== name);
  audit(db, ctx, 'unit', name, 'delete', { ...u }, null);
});

