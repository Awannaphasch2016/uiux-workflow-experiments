import type { Ctx, DB, Warehouse } from './types';
import { WAREHOUSE_NAME } from './types';
import { notFound, unauthenticated } from './errors';
import { userHasWarehouse } from './permissions';

export type RecordKind = 'product' | 'lot' | 'order' | 'quotation' | 'payment' | 'survey' | 'workOrder';

/**
 * Deep-link helper (COM-02.3 / COM-02.6): finds the warehouse of a record the user opens by URL.
 * Missing record or a warehouse the user is not assigned to → NOT_FOUND "ไม่พบข้อมูล" (existence is not revealed).
 * Record in the user's OTHER assigned warehouse → `switchTo` + toast "สลับไปคลัง {name}" (the UI then calls chooseWarehouse).
 */
export function locateRecord(db: DB, ctx: Ctx, kind: RecordKind, id: string): { warehouse: Warehouse; switchTo: Warehouse | null; toast: string | null } {
  const user = db.users.find((u) => u.id === ctx.user.id);
  if (!user || !user.active) throw unauthenticated();
  const list: ReadonlyArray<{ id: string; warehouse: Warehouse }> =
    kind === 'product' ? db.products : kind === 'lot' ? db.lots : kind === 'order' ? db.orders : kind === 'quotation' ? db.quotations
    : kind === 'payment' ? db.payments : kind === 'survey' ? db.surveys : db.workOrders;
  const rec = list.find((r) => r.id === id);
  if (!rec || !userHasWarehouse(user, rec.warehouse)) throw notFound();
  const sw = rec.warehouse !== ctx.warehouse ? rec.warehouse : null;
  return { warehouse: rec.warehouse, switchTo: sw, toast: sw ? `สลับไปคลัง ${WAREHOUSE_NAME[sw]}` : null };
}
