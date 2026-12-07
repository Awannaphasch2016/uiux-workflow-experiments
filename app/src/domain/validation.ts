import type { DB } from './types';
import { DomainError, invalid } from './errors';
import type { FieldError } from './errors';
import { fmtNum } from './money';

export const MAX_PRICE = 9999999.99;
export const MAX_PAYMENT = 99999999.99;
export const MAX_QTY = 99999;
export const MAX_LINE_AMOUNT_MSG = 'ยอดต่อรายการเกิน 9,999,999.99';

/** Phones: spaces/dashes removed, "+66" → "0" (COM-07.4, §6.1). */
export function normalizePhone(raw: string): string {
  let s = raw.replace(/[\s-]/g, '');
  if (s.startsWith('+66')) s = `0${s.slice(3)}`;
  return s;
}
/** Returns the normalised phone ('' when empty and optional) or throws a field error. */
export function checkPhone(raw: string | undefined | null, field: string, required = false): string {
  const t = (raw ?? '').trim();
  if (!t) {
    if (required) throw invalid('กรุณากรอกเบอร์โทร', field);
    return '';
  }
  const s = normalizePhone(t);
  if (!/^\d{9,10}$/.test(s)) throw invalid('เบอร์โทรต้องเป็นตัวเลข 9–10 หลัก', field);
  return s;
}

/** Thai 13-digit national/tax ID with checksum. */
export function isValidTaxId(id: string): boolean {
  if (!/^\d{13}$/.test(id)) return false;
  let sum = 0;
  for (let i = 0; i < 12; i++) sum += Number(id[i]) * (13 - i);
  return (11 - (sum % 11)) % 10 === Number(id[12]);
}

export function isHttpUrl(s: string): boolean {
  try {
    const u = new URL(s);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}
export function checkMapLink(raw: string | undefined | null, field = 'mapLink'): string {
  const t = (raw ?? '').trim();
  if (!t) return '';
  if (t.length > 500) throw invalid('ลิงก์แผนที่ต้องไม่เกิน 500 ตัวอักษร', field);
  if (!isHttpUrl(t)) throw invalid('ลิงก์แผนที่ต้องขึ้นต้นด้วย http หรือ https', field);
  return t;
}

export function checkText(
  raw: string | undefined | null,
  field: string,
  label: string,
  opts: { min?: number; max: number; required?: boolean },
): string {
  const t = (raw ?? '').trim();
  const required = opts.required ?? (opts.min ?? 0) > 0;
  if (!t) {
    if (required) throw invalid(`กรุณากรอก${label}`, field);
    return '';
  }
  if (opts.min && t.length < opts.min) throw invalid(`${label}ต้องมีอย่างน้อย ${opts.min} ตัวอักษร`, field);
  if (t.length > opts.max) throw invalid(`${label}ต้องไม่เกิน ${opts.max} ตัวอักษร`, field);
  return t;
}

export function checkMoney(v: unknown, field: string, label: string, max = MAX_PRICE, min = 0): number {
  if (typeof v !== 'number' || !Number.isFinite(v)) throw invalid(`กรุณากรอก${label}`, field);
  if (Math.round(v * 100) / 100 !== v && Math.abs(Math.round(v * 100) - v * 100) > 1e-6) {
    throw invalid(`${label}ทศนิยมไม่เกิน 2 ตำแหน่ง`, field);
  }
  const r = Math.round(v * 100) / 100;
  if (r < min || r > max) throw invalid(`${label}ต้องอยู่ระหว่าง ${fmtNum(min)} ถึง ${fmtNum(max)}`, field);
  return r;
}

/** §6.3 quantity rules: > 0 and ≤ 99,999; decimals (≤ 2 places) only if the unit allows them. */
export function checkQty(db: DB, unitName: string, v: unknown, field = 'qty', allowZero = false): number {
  if (typeof v !== 'number' || !Number.isFinite(v)) throw invalid('กรุณากรอกจำนวน', field);
  const unit = db.settings.units.find((u) => u.name === unitName);
  if (allowZero ? v < 0 : v <= 0) throw invalid('จำนวนต้องมากกว่า 0', field);
  if (v > MAX_QTY) throw invalid('จำนวนต้องไม่เกิน 99,999', field);
  const scaled = Math.round(v * 100);
  if (Math.abs(scaled - v * 100) > 1e-6) throw invalid('จำนวนทศนิยมไม่เกิน 2 ตำแหน่ง', field);
  if (!unit?.decimals && !Number.isInteger(v)) throw invalid('หน่วยนี้ใช้จำนวนเต็มเท่านั้น', field);
  return scaled / 100;
}

export function checkDate(s: string | undefined | null, field: string, label = 'วันที่'): string {
  if (!s || !/^\d{4}-\d{2}-\d{2}$/.test(s) || Number.isNaN(Date.parse(`${s}T00:00:00Z`))) {
    throw invalid(`${label}ไม่ถูกต้อง`, field);
  }
  return s;
}

/** Collects several field errors and throws one DomainError (message = first message). */
export class ErrorCollector {
  errors: FieldError[] = [];
  add(field: string, message: string): void {
    this.errors.push({ field, message });
  }
  /** Runs fn and records a thrown DomainError instead of propagating it. */
  try(fn: () => void): void {
    try {
      fn();
    } catch (e) {
      if (e instanceof DomainError) this.add(e.field ?? '', e.message);
      else throw e;
    }
  }
  throwIfAny(): void {
    if (this.errors.length) {
      throw new DomainError(this.errors[0].message, {
        code: 'VALIDATION',
        field: this.errors[0].field,
        fields: this.errors,
      });
    }
  }
}

/** Estimated byte size of a data URL payload. */
export function dataUrlBytes(url: string): number {
  const i = url.indexOf(',');
  const b64 = i >= 0 ? url.slice(i + 1) : url;
  return Math.floor((b64.length * 3) / 4);
}
