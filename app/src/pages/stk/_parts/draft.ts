import { addProductToLines, type Ctx, type OrderLineInput } from '../../../domain';

/** In-progress new order kept on the device (sessionStorage), keyed by user and warehouse (F-10 / DEC-22). */
export interface LocalOrderDraft {
  lines: OrderLineInput[];
  channelId?: string;
  feePct?: string;
  externalRef?: string;
  orderDate?: string;
  idemKey?: string;
}

const key = (ctx: Ctx): string => `bsl-order-draft:${ctx.user.id}:${ctx.warehouse}`;

export function loadLocalDraft(ctx: Ctx): LocalOrderDraft {
  try {
    const raw = sessionStorage.getItem(key(ctx));
    if (raw) {
      const d = JSON.parse(raw) as LocalOrderDraft;
      if (d && Array.isArray(d.lines)) return d;
    }
  } catch { /* ignore */ }
  return { lines: [] };
}
export function saveLocalDraft(ctx: Ctx, d: LocalOrderDraft): void {
  try {
    if (!d.lines.length && !d.externalRef) sessionStorage.removeItem(key(ctx));
    else sessionStorage.setItem(key(ctx), JSON.stringify(d));
  } catch { /* ignore */ }
}
export function clearLocalDraft(ctx: Ctx): void {
  try { sessionStorage.removeItem(key(ctx)); } catch { /* ignore */ }
}
/** Scanner "sell" context: +1 on the existing line or a new line (STK-06.2). Returns the new line count. */
export function addToLocalDraft(ctx: Ctx, productId: string): number {
  const d = loadLocalDraft(ctx);
  d.lines = addProductToLines(d.lines, productId, 1);
  saveLocalDraft(ctx, d);
  return d.lines.length;
}
