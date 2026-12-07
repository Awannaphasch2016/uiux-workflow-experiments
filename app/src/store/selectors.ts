// Read helpers over AppState. Keep them pure; components call them inside useAppState.
import { onHand, stockValue, summarizeSales } from '../domain/calc';
import type { AppState, Product, WarehouseId } from '../domain/types';

export const currentUser = (s: AppState) => s.users.find((u) => u.id === s.sessionUserId);
/** STK-12: only owner/admin sees cost, profit and stock value. */
export const canSeeCost = (s: AppState) => currentUser(s)?.role === 'owner';

export const warehouses = {
  bank: { id: 'bank', name: 'Bank Studio', groupKind: 'brand', groupLabel: 'แบรนด์', initial: 'B' },
  luminos: { id: 'luminos', name: 'Luminos', groupKind: 'category', groupLabel: 'หมวดหมู่', initial: 'L' },
} as const;

export const groupsOf = (s: AppState, w: WarehouseId) => s.groups.filter((g) => g.warehouseId === w);
export const productsOf = (s: AppState, w: WarehouseId) => s.products.filter((p) => p.warehouseId === w);
export const productById = (s: AppState, id: string) => s.products.find((p) => p.id === id);
export const lotsOf = (s: AppState, productId: string) =>
  s.lots.filter((l) => l.productId === productId).sort((a, b) => a.receivedAt.localeCompare(b.receivedAt));
export const qtyOf = (s: AppState, productId: string) => onHand(lotsOf(s, productId));
export const isLow = (s: AppState, p: Product) => qtyOf(s, p.id) <= (p.lowStockAt ?? 5);

export const warehouseStockValue = (s: AppState, w: WarehouseId) => {
  const ids = new Set(productsOf(s, w).map((p) => p.id));
  return stockValue(s.lots.filter((l) => ids.has(l.productId)));
};

/** STK-04: search across all groups by name or SKU (e.g. "E27"). */
export function searchProducts(s: AppState, w: WarehouseId, q: string, groupId?: string) {
  const needle = q.trim().toLowerCase();
  return productsOf(s, w).filter(
    (p) =>
      (!groupId || p.groupId === groupId) &&
      (!needle || p.name.toLowerCase().includes(needle) || p.sku.toLowerCase().includes(needle)),
  );
}

const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();
const sameMonth = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();

export function salesBetween(s: AppState, w: WarehouseId, from: Date, to: Date) {
  return s.sales.filter((o) => o.warehouseId === w && new Date(o.at) >= from && new Date(o.at) < to);
}

export function salesToday(s: AppState, w: WarehouseId, now = new Date()) {
  return summarizeSales(s.sales.filter((o) => o.warehouseId === w && sameDay(new Date(o.at), now)));
}

export function salesMonth(s: AppState, w: WarehouseId, month = new Date()) {
  return summarizeSales(s.sales.filter((o) => o.warehouseId === w && sameMonth(new Date(o.at), month)));
}

/** STK-10: per-day rows for a month. */
export function dailyRows(s: AppState, w: WarehouseId, month = new Date()) {
  const rows = new Map<string, typeof s.sales>();
  for (const o of s.sales) {
    const d = new Date(o.at);
    if (o.warehouseId !== w || !sameMonth(d, month)) continue;
    const k = d.toDateString();
    rows.set(k, [...(rows.get(k) ?? []), o]);
  }
  return [...rows.entries()]
    .map(([k, orders]) => ({ date: new Date(k), ...summarizeSales(orders) }))
    .sort((a, b) => b.date.getTime() - a.date.getTime());
}

export const quoteByToken = (s: AppState, token: string) => s.quotes.find((q) => q.token === token);
