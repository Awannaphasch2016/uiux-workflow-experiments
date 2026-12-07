import type { Ctx, DB, Group, Product, Warehouse } from './types';
import { DomainError } from './errors';
import { assertCan } from './permissions';
import { audit, mutating, nowIso, todayOf } from './core';
import { newId } from './hash';
import { addMovement, createLot } from './stock';
import { checkMoney, checkQty, checkText } from './validation';

/** STK-13 template header. Only CSV (UTF-8) is implemented; XLSX is not supported in this client-only build. */
export const IMPORT_HEADER = ['group', 'name', 'sku', 'unit', 'price', 'quantity', 'unit_cost'] as const;
const MAX_ROWS = 2000;
const MAX_BYTES = 5 * 1024 * 1024;

/** CSV text of the downloadable template (UTF-8 BOM + header + one example row). */
export function importTemplateCsv(): string {
  return `﻿${IMPORT_HEADER.join(',')}\r\nBrand A,ตัวอย่างสินค้า,SKU-001,ชิ้น,100.00,10,50.00\r\n`;
}

/** Minimal RFC 4180 CSV parser (quotes, escaped quotes, CRLF/LF, BOM). Cells are trimmed. */
export function parseCsv(text: string): string[][] {
  const src = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let q = false;
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (q) {
      if (c === '"') {
        if (src[i + 1] === '"') {
          cell += '"';
          i++;
        } else q = false;
      } else cell += c;
    } else if (c === '"') q = true;
    else if (c === ',') {
      row.push(cell.trim());
      cell = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && src[i + 1] === '\n') i++;
      row.push(cell.trim());
      rows.push(row);
      row = [];
      cell = '';
    } else cell += c;
  }
  if (cell !== '' || row.length) {
    row.push(cell.trim());
    rows.push(row);
  }
  return rows.filter((r) => r.some((c) => c !== ''));
}

export interface ImportRow {
  /** data row number: row 1 is the first row after the header */
  row: number;
  group: string;
  name: string;
  sku: string;
  unit: string;
  price: number;
  quantity: number;
  unitCost: number | null;
  outcome: 'valid' | 'error' | 'exists';
  reason: string;
}
export interface ImportPreview {
  valid: number;
  error: number;
  exists: number;
  rows: ImportRow[];
  /** errors with row number and reason */
  errors: { row: number; reason: string }[];
}
const fileError = (reason: string): DomainError => new DomainError(`ไฟล์ไม่ถูกต้อง: ${reason}`, { code: 'VALIDATION' });

function parseNumber(s: string, label: string): number {
  const n = Number(s.replace(/,/g, ''));
  if (!Number.isFinite(n)) throw new DomainError(`${label}ไม่ใช่ตัวเลข`, { code: 'VALIDATION' });
  return n;
}

/** Validates an import file against §6 and counts outcomes (STK-13.3). Throws "ไฟล์ไม่ถูกต้อง: …" (F-05) for a bad file/header. */
export function previewImport(db: DB, ctx: Ctx, csvText: string): ImportPreview {
  assertCan(db, ctx, 'P3');
  if (csvText.length > MAX_BYTES) throw fileError('ไฟล์ใหญ่เกิน 5 MB');
  const table = parseCsv(csvText);
  if (!table.length) throw fileError('ไม่มีข้อมูล');
  const header = table[0].map((h) => h.toLowerCase());
  if (header.length !== IMPORT_HEADER.length || IMPORT_HEADER.some((h, i) => header[i] !== h)) {
    throw fileError(`หัวตารางต้องเป็น ${IMPORT_HEADER.join(',')}`);
  }
  const data = table.slice(1);
  if (data.length > MAX_ROWS) throw fileError('เกิน 2,000 แถว');
  const wh = ctx.warehouse;
  const skuCount = new Map<string, number>();
  for (const r of data) {
    const k = (r[2] ?? '').toLowerCase();
    if (k) skuCount.set(k, (skuCount.get(k) ?? 0) + 1);
  }
  const existing = new Set(db.products.filter((p) => p.warehouse === wh).map((p) => p.sku.toLowerCase()));
  const rows: ImportRow[] = data.map((r, i) => {
    const out: ImportRow = {
      row: i + 1, group: r[0] ?? '', name: r[1] ?? '', sku: r[2] ?? '', unit: r[3] || 'ชิ้น',
      price: 0, quantity: 0, unitCost: null, outcome: 'valid', reason: '',
    };
    try {
      out.group = checkText(r[0], 'group', 'กลุ่ม', { min: 1, max: 60 });
      out.name = checkText(r[1], 'name', 'ชื่อสินค้า', { min: 1, max: 120 });
      const sku = (r[2] ?? '').trim();
      if (!sku) throw new DomainError('ต้องระบุ SKU');
      if (sku.length > 50 || /\s/.test(sku)) throw new DomainError('SKU ยาว 1–50 ตัว ไม่มีช่องว่าง');
      if (!db.settings.units.some((u) => u.name === out.unit)) throw new DomainError(`ไม่พบหน่วย ${out.unit}`);
      out.price = (r[4] ?? '') === '' ? 0 : checkMoney(parseNumber(r[4], 'ราคา'), 'price', 'ราคา');
      out.quantity = (r[5] ?? '') === '' ? 0 : checkQty(db, out.unit, parseNumber(r[5], 'จำนวน'), 'quantity', true);
      if ((r[6] ?? '') !== '' && out.quantity > 0) out.unitCost = checkMoney(parseNumber(r[6], 'ต้นทุน'), 'unit_cost', 'ต้นทุน');
      else if ((r[6] ?? '') !== '') parseNumber(r[6], 'ต้นทุน');
      if ((skuCount.get(sku.toLowerCase()) ?? 0) > 1) throw new DomainError('SKU ซ้ำในไฟล์');
      if (existing.has(sku.toLowerCase())) {
        out.outcome = 'exists';
      }
    } catch (e) {
      if (!(e instanceof DomainError)) throw e;
      out.outcome = 'error';
      out.reason = e.message;
    }
    return out;
  });
  return {
    valid: rows.filter((r) => r.outcome === 'valid').length,
    error: rows.filter((r) => r.outcome === 'error').length,
    exists: rows.filter((r) => r.outcome === 'exists').length,
    rows,
    errors: rows.filter((r) => r.outcome === 'error').map((r) => ({ row: r.row, reason: r.reason })),
  };
}

const q = (s: string): string => (/[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
/** Result CSV: every row that was not imported, with its row number and "error: {reason}" or "exists". */
export function importResultCsv(preview: ImportPreview): string {
  const lines = ['row,outcome,group,name,sku'];
  for (const r of preview.rows) {
    if (r.outcome === 'valid') continue;
    lines.push([String(r.row), r.outcome === 'exists' ? 'exists' : `error: ${r.reason}`, r.group, r.name, r.sku].map(q).join(','));
  }
  return `﻿${lines.join('\r\n')}\r\n`;
}

export interface ImportResult {
  imported: number;
  openingLots: number;
  costPendingLots: number;
  groupsCreated: number;
  preview: ImportPreview;
  resultCsv: string;
}
/** Commit ("นำเข้า {n} รายการที่ถูกต้อง"): imports the valid rows in one transaction; quantity > 0 creates an OPENING lot dated today. */
export const commitImport = mutating((db: DB, ctx: Ctx, csvText: string): ImportResult => {
  const user = assertCan(db, ctx, 'P3');
  const preview = previewImport(db, ctx, csvText);
  const wh: Warehouse = ctx.warehouse;
  const t = todayOf(db);
  let openingLots = 0;
  let costPendingLots = 0;
  let groupsCreated = 0;
  for (const r of preview.rows) {
    if (r.outcome !== 'valid') continue;
    let g: Group | undefined = db.groups.find((x) => x.warehouse === wh && x.name.toLowerCase() === r.group.toLowerCase());
    if (!g) {
      g = { id: newId(), warehouse: wh, type: wh === 'BS' ? 'BRAND' : 'CATEGORY', name: r.group };
      db.groups.push(g);
      groupsCreated++;
    }
    const p: Product = {
      id: newId(), warehouse: wh, groupId: g.id, name: r.name, sku: r.sku, unit: r.unit, listPrice: r.price,
      image: null, archived: false, createdAt: nowIso(db),
    };
    db.products.push(p);
    if (r.quantity > 0) {
      const lot = createLot(db, { product: p, qty: r.quantity, receivedDate: t, unitCost: r.unitCost, source: 'OPENING', note: 'นำเข้าไฟล์', userId: user.id });
      addMovement(db, { type: 'OPENING', product: p, qty: r.quantity, allocations: [{ lotId: lot.id, qty: r.quantity }], reference: 'นำเข้าไฟล์', refType: 'IMPORT', refId: null, userId: user.id });
      openingLots++;
      if (r.unitCost === null) costPendingLots++;
    }
  }
  audit(db, ctx, 'import', newId(), 'import', null, { imported: preview.valid, openingLots, skippedExists: preview.exists, errors: preview.error }, wh);
  return { imported: preview.valid, openingLots, costPendingLots, groupsCreated, preview, resultCsv: importResultCsv(preview) };
});
