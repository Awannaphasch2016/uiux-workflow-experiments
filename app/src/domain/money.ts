/**
 * Money helpers. Money is stored as JS numbers with 2 decimals, but every calculation is done on
 * integers (satang / scaled BigInt) and rounded half-up to 2 decimals at every step (SRS §6.1, QTN-03).
 */

/** Round half-up (away from zero for negatives) to 2 decimals. */
export function round2(n: number): number {
  if (!Number.isFinite(n)) return n;
  const sign = n < 0 ? -1 : 1;
  const a = Math.abs(n);
  const s = String(a);
  let r: number;
  if (s.includes('e') || a >= 1e13) r = Math.round(a * 100 + 1e-9) / 100;
  else r = Number(`${Math.round(Number(`${s}e2`))}e-2`);
  return sign * r + 0;
}

export function toSatang(n: number): number {
  return Math.round(round2(n) * 100);
}
export function fromSatang(s: number): number {
  return s / 100 + 0;
}

function divRoundHalfUp(num: bigint, den: bigint): bigint {
  const neg = num < 0n;
  const a = neg ? -num : num;
  const q = (a * 2n + den) / (den * 2n);
  return neg ? -q : q;
}

/** qty × price rounded half-up to 2 decimals (exact, BigInt based). qty may have up to 2 decimals. */
export function mulQty(qty: number, price: number): number {
  const q = BigInt(Math.round(qty * 100));
  const p = BigInt(toSatang(price));
  return fromSatang(Number(divRoundHalfUp(q * p, 100n)));
}

/** amount × pct / 100 rounded half-up (pct has up to 2 decimals, e.g. 28.50 or 7). */
export function mulPct(amount: number, pct: number): number {
  const a = BigInt(toSatang(amount));
  const p = BigInt(Math.round(pct * 100));
  return fromSatang(Number(divRoundHalfUp(a * p, 10000n)));
}

/** Σ qty_i × price_i, rounded half-up once at the end (STK-08 cost of a movement). */
export function sumProducts(pairs: ReadonlyArray<readonly [number, number]>): number {
  let acc = 0n; // units of 1/10000 THB
  for (const [q, p] of pairs) acc += BigInt(Math.round(q * 100)) * BigInt(toSatang(p));
  return fromSatang(Number(divRoundHalfUp(acc, 100n)));
}

/** Exact sum of money values. */
export function sumMoney(values: ReadonlyArray<number>): number {
  let s = 0;
  for (const v of values) s += toSatang(v);
  return fromSatang(s);
}
export const addMoney = (a: number, b: number): number => fromSatang(toSatang(a) + toSatang(b));
export const subMoney = (a: number, b: number): number => fromSatang(toSatang(a) - toSatang(b));

/** "31,800.00" */
export function fmtNum(n: number): string {
  return round2(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
/** "฿31,800.00" (negative: "-฿90.00") */
export function fmtBaht(n: number): string {
  return n < 0 ? `-฿${fmtNum(-n)}` : `฿${fmtNum(n)}`;
}
/** "1,234.50 ฿" (SRS §6.1 app display) */
export function fmtThb(n: number): string {
  return `${fmtNum(n)} ฿`;
}
/** Quantity: up to 2 decimals, no trailing zeros, thousands separators. */
export function fmtQty(n: number): string {
  return n.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}
