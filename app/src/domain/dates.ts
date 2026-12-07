import type { DB } from './types';

/**
 * Business dates are 'YYYY-MM-DD' strings in Asia/Bangkok (UTC+7, no DST). Instants are ISO strings (UTC).
 * Display is Buddhist Era: DD/MM/YYYY (e.g. 07/12/2569).
 */
const BKK_MS = 7 * 3600 * 1000;
const DAY_MS = 86400000;

export const THAI_MONTHS = [
  'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
  'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม',
];

/** Current instant (ms) honouring the test clock (db.clockOverride). */
export function nowMs(db: DB): number {
  if (db.clockOverride) {
    const t = Date.parse(db.clockOverride);
    if (!Number.isNaN(t)) return t;
  }
  return Date.now();
}
export const nowIso = (db: DB): string => new Date(nowMs(db)).toISOString();

/** Bangkok calendar date of an instant (ms or ISO). */
export function bangkokDate(instant: number | string): string {
  const ms = typeof instant === 'number' ? instant : Date.parse(instant);
  return new Date(ms + BKK_MS).toISOString().slice(0, 10);
}
/** "HH:mm" Bangkok time of an instant. */
export function bangkokTime(instant: number | string): string {
  const ms = typeof instant === 'number' ? instant : Date.parse(instant);
  return new Date(ms + BKK_MS).toISOString().slice(11, 16);
}
/** Today's business date (Asia/Bangkok), honouring clockOverride. */
export const today = (db: DB): string => bangkokDate(nowMs(db));

export function isValidDate(s: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const t = Date.parse(`${s}T00:00:00Z`);
  return !Number.isNaN(t) && new Date(t).toISOString().slice(0, 10) === s;
}
const utc = (s: string): number => Date.parse(`${s}T00:00:00Z`);
export function addDays(date: string, n: number): string {
  return new Date(utc(date) + n * DAY_MS).toISOString().slice(0, 10);
}
/** a − b in whole days. */
export const diffDays = (a: string, b: string): number => Math.round((utc(a) - utc(b)) / DAY_MS);
export function addYears(date: string, n: number): string {
  const d = new Date(utc(date));
  const day = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCFullYear(d.getUTCFullYear() + n);
  const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
  d.setUTCDate(Math.min(day, last));
  return d.toISOString().slice(0, 10);
}
export const monthOf = (date: string): string => date.slice(0, 7);
export const beYear = (date: string): number => Number(date.slice(0, 4)) + 543;
export const yearOf = (date: string): number => Number(date.slice(0, 4));

/** '2026-12-07' → '07/12/2569' */
export function fmtDateBE(date: string | null | undefined): string {
  if (!date) return '';
  const [y, m, d] = date.slice(0, 10).split('-');
  return `${d}/${m}/${Number(y) + 543}`;
}
/** ISO instant → '07/12/2569 10:00' (Bangkok, 24h) */
export function fmtDateTimeBE(iso: string | null | undefined): string {
  if (!iso) return '';
  return `${fmtDateBE(bangkokDate(iso))} ${bangkokTime(iso)}`;
}
/** '2026-11' → 'พฤศจิกายน 2569' */
export function fmtMonthBE(month: string): string {
  const [y, m] = month.split('-');
  return `${THAI_MONTHS[Number(m) - 1]} ${Number(y) + 543}`;
}
/** '07/12/2569' (BE) → '2026-12-07', or null when invalid. */
export function parseDateBE(s: string): string | null {
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s.trim());
  if (!m) return null;
  const iso = `${Number(m[3]) - 543}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
  return isValidDate(iso) ? iso : null;
}
/** BE year + month number → 'YYYY-MM' (Gregorian). */
export const monthKeyFromBE = (be: number, month: number): string =>
  `${be - 543}-${String(month).padStart(2, '0')}`;
export function monthRange(month: string): { from: string; to: string } {
  const from = `${month}-01`;
  const [y, m] = month.split('-').map(Number);
  const to = new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10);
  return { from, to };
}
