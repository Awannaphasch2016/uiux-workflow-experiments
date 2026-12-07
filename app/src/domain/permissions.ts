import type { Ctx, DB, User, Warehouse } from './types';
import { forbidden, notFound, unauthenticated } from './errors';

/** SRS §7 permission ids. P14 (customer link) is token based and never granted to a user. */
export type PermId =
  | 'P1' | 'P2' | 'P3' | 'P4' | 'P5' | 'P6' | 'P7' | 'P8' | 'P9'
  | 'P10' | 'P11' | 'P12' | 'P13' | 'P14' | 'P15' | 'P16' | 'P17' | 'P18';

/** 'own' = Staff only inside own warehouses (404 outside); 'lm' = Staff only when LM is assigned (404 otherwise). */
const MATRIX: Record<PermId, { admin: boolean; staff: false | 'own' | 'lm' }> = {
  P1: { admin: true, staff: 'own' },
  P2: { admin: true, staff: 'own' },
  P3: { admin: true, staff: false },
  P4: { admin: true, staff: 'own' },
  P5: { admin: true, staff: false },
  P6: { admin: true, staff: 'own' },
  P7: { admin: true, staff: 'own' },
  P8: { admin: true, staff: false },
  P9: { admin: true, staff: 'own' },
  P10: { admin: true, staff: false },
  P11: { admin: true, staff: false },
  P12: { admin: true, staff: 'own' },
  P13: { admin: true, staff: false },
  P14: { admin: false, staff: false },
  P15: { admin: true, staff: 'lm' },
  P16: { admin: true, staff: false },
  P17: { admin: true, staff: 'lm' },
  P18: { admin: true, staff: false },
};

export const isAdmin = (u: User): boolean => u.role === 'ADMIN';
export function userHasWarehouse(u: User, wh: Warehouse): boolean {
  return u.role === 'ADMIN' || u.warehouses.includes(wh);
}
export const userWarehouses = (u: User): Warehouse[] => (u.role === 'ADMIN' ? ['BS', 'LM'] : [...u.warehouses]);

/**
 * Boolean permission check (§7). With `warehouse`, Staff must also be assigned to it ("own wh").
 * For P15/P17 Staff need LM assigned regardless of `warehouse`.
 */
export function can(user: User, perm: PermId, warehouse?: Warehouse): boolean {
  if (!user.active) return false;
  const m = MATRIX[perm];
  if (user.role === 'ADMIN') return m.admin;
  if (!m.staff) return false;
  if (m.staff === 'lm') return user.warehouses.includes('LM');
  return warehouse ? user.warehouses.includes(warehouse) : true;
}

/**
 * Server-style authorization: re-reads the user from the DB, then
 *  - inactive/unknown user → UNAUTHENTICATED (401)
 *  - function not allowed for the role → FORBIDDEN "คุณไม่มีสิทธิ์เข้าถึงหน้านี้"
 *  - allowed function but outside own warehouses → NOT_FOUND "ไม่พบข้อมูล"
 * Returns the fresh user.
 */
export function assertCan(db: DB, ctx: Ctx, perm: PermId, warehouse: Warehouse = ctx.warehouse): User {
  const user = db.users.find((u) => u.id === ctx.user.id);
  if (!user || !user.active) throw unauthenticated();
  const m = MATRIX[perm];
  const allowedRole = user.role === 'ADMIN' ? m.admin : m.staff !== false;
  if (!allowedRole) throw forbidden();
  if (user.role === 'STAFF') {
    if (m.staff === 'lm' && !user.warehouses.includes('LM')) throw notFound();
    if (m.staff === 'own' && !user.warehouses.includes(warehouse)) throw notFound();
  }
  return user;
}

/** Throws NOT_FOUND when a record's warehouse is outside the user's warehouses (COM-02.3). */
export function assertRecordAccess(user: User, warehouse: Warehouse): void {
  if (!userHasWarehouse(user, warehouse)) throw notFound();
}

/** Staff never receive cost fields (COM-02.4). */
export const canSeeCost = (user: User): boolean => user.role === 'ADMIN';

export const warehouseOfRecord = (rec: { warehouse: Warehouse } | undefined): Warehouse | null =>
  rec ? rec.warehouse : null;
