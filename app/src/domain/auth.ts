import type { Ctx, DB, IsoTime, Role, User, Warehouse } from './types';
import { WAREHOUSE_NAME } from './types';
import { DomainError, MSG, invalid, notFound } from './errors';
import { audit, mutating, nowIso, nowMs, userById } from './core';
import { assertCan, userWarehouses } from './permissions';
import { hashPassword, newId, verifyPassword } from './hash';
import { checkText } from './validation';

const LOCK_MS = 15 * 60 * 1000;
const SESSION_MS = 14 * 24 * 3600 * 1000;
export const MAX_ACTIVE_USERS = 10;

/** Client session record (stored by src/state/db.ts). warehouse is null until the user picks one (COM-03). */
export interface Session {
  userId: string;
  warehouse: Warehouse | null;
  epoch: number;
  lastActiveAt: IsoTime;
}

/** Password rule COM-01.2: ≥ 8 chars, at least one letter and one digit. */
export function checkPassword(pw: string): void {
  if (typeof pw !== 'string' || pw.length < 8 || !/[A-Za-z฀-๿]/.test(pw) || !/\d/.test(pw)) {
    throw invalid(MSG.password, 'password');
  }
}

export interface UserView {
  id: string;
  displayName: string;
  username: string;
  role: Role;
  warehouses: Warehouse[];
  active: boolean;
  mustChangePassword: boolean;
  lockedUntil: IsoTime | null;
  locked: boolean;
  lastSignIn: IsoTime | null;
}
export function toUserView(db: DB, u: User): UserView {
  return {
    id: u.id, displayName: u.displayName, username: u.username, role: u.role,
    warehouses: userWarehouses(u), active: u.active, mustChangePassword: u.mustChangePassword,
    lockedUntil: u.lockedUntil, locked: !!u.lockedUntil && Date.parse(u.lockedUntil) > nowMs(db),
    lastSignIn: u.lastSignIn,
  };
}

export type SignInResult =
  | { ok: true; user: UserView; mustChangePassword: boolean; session: Session }
  | { ok: false; message: string; locked: boolean };

/**
 * Sign in (COM-01.3). Never throws for bad credentials: failure counters must be committed, so the
 * outcome is returned as a result object. 5 consecutive failures lock the account for 15 minutes.
 */
export const signIn = mutating((db: DB, usernameRaw: string, password: string): SignInResult => {
  const username = (usernameRaw ?? '').trim().toLowerCase();
  const user = db.users.find((u) => u.username === username);
  const bad = { ok: false as const, message: 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง', locked: false };
  if (!user || !user.active) return bad;
  const now = nowMs(db);
  if (user.lockedUntil && Date.parse(user.lockedUntil) > now) return { ok: false, message: MSG.locked, locked: true };
  if (user.lockedUntil) {
    user.lockedUntil = null;
    user.failedAttempts = 0;
  }
  if (!verifyPassword(password, user.passwordHash)) {
    user.failedAttempts += 1;
    if (user.failedAttempts >= 5) {
      user.lockedUntil = new Date(now + LOCK_MS).toISOString();
      user.failedAttempts = 0;
      return { ok: false, message: MSG.locked, locked: true };
    }
    return bad;
  }
  user.failedAttempts = 0;
  user.lastSignIn = nowIso(db);
  const whs = userWarehouses(user);
  return {
    ok: true,
    user: toUserView(db, user),
    mustChangePassword: user.mustChangePassword,
    session: { userId: user.id, warehouse: whs.length === 1 ? whs[0] : null, epoch: user.sessionEpoch, lastActiveAt: nowIso(db) },
  };
});

export type SessionCheck =
  | { status: 'OK'; user: User; warehouse: Warehouse | null; session: Session; toast: string | null }
  | { status: 'EXPIRED' | 'INVALID' };

/**
 * Validates a stored session (14 days sliding, ended by deactivation or password change/reset) and
 * returns a refreshed session. If the current warehouse was removed from the user, switches to the
 * remaining one with the toast "สลับไปคลัง {name}" (COM-01.5). Read-only: caller persists `session`.
 */
export function checkSession(db: DB, s: Session): SessionCheck {
  const u = userById(db, s.userId);
  if (!u || !u.active || u.sessionEpoch !== s.epoch) return { status: 'INVALID' };
  if (nowMs(db) - Date.parse(s.lastActiveAt) > SESSION_MS) return { status: 'EXPIRED' };
  const whs = userWarehouses(u);
  let warehouse = s.warehouse;
  let toast: string | null = null;
  if (warehouse && !whs.includes(warehouse)) {
    warehouse = whs[0] ?? null;
    if (warehouse) toast = `สลับไปคลัง ${WAREHOUSE_NAME[warehouse]}`;
  }
  return { status: 'OK', user: u, warehouse, toast, session: { ...s, warehouse, lastActiveAt: nowIso(db) } };
}

/** Change own password (COM-01.4). Other sessions end: returns the new epoch for the current session. */
export const changeOwnPassword = mutating((db: DB, ctx: Ctx, current: string, next: string): { sessionEpoch: number } => {
  const u = userById(db, ctx.user.id);
  if (!u || !u.active) throw notFound();
  if (!verifyPassword(current, u.passwordHash)) throw invalid('รหัสผ่านปัจจุบันไม่ถูกต้อง', 'currentPassword');
  checkPassword(next);
  u.passwordHash = hashPassword(next);
  u.mustChangePassword = false;
  u.sessionEpoch += 1;
  audit(db, ctx, 'user', u.id, 'change-password', null, null);
  return { sessionEpoch: u.sessionEpoch };
});

// ---------- admin: accounts ----------
const activeCount = (db: DB): number => db.users.filter((u) => u.active).length;
const activeAdmins = (db: DB): User[] => db.users.filter((u) => u.active && u.role === 'ADMIN');

function checkUserFields(displayName: string, role: Role, warehouses: Warehouse[]): { displayName: string; warehouses: Warehouse[] } {
  const dn = checkText(displayName, 'displayName', 'ชื่อที่แสดง', { min: 1, max: 60 });
  const whs = role === 'ADMIN' ? (['BS', 'LM'] as Warehouse[]) : [...new Set(warehouses)];
  if (role === 'STAFF' && whs.length < 1) throw invalid('พนักงานต้องมีอย่างน้อย 1 คลัง', 'warehouses');
  return { displayName: dn, warehouses: whs };
}
const userSnap = (u: User): Record<string, unknown> => ({
  displayName: u.displayName, username: u.username, role: u.role, warehouses: u.warehouses, active: u.active,
});

export interface CreateUserInput {
  displayName: string;
  username: string;
  role: Role;
  warehouses: Warehouse[];
  temporaryPassword: string;
}
/** Create an account (Admin, P18). Username a–z 0–9 . _ , 3–30 chars, unique case-insensitively. Up to 10 active (DEC-03). */
export const createUser = mutating((db: DB, ctx: Ctx, input: CreateUserInput): UserView => {
  assertCan(db, ctx, 'P18');
  const username = (input.username ?? '').trim().toLowerCase();
  if (!/^[a-z0-9._]{3,30}$/.test(username)) throw invalid('ชื่อผู้ใช้ต้องเป็น a–z 0–9 . _ ยาว 3–30 ตัว', 'username');
  if (db.users.some((u) => u.username === username)) throw invalid('ชื่อผู้ใช้นี้ถูกใช้แล้ว', 'username');
  const f = checkUserFields(input.displayName, input.role, input.warehouses);
  checkPassword(input.temporaryPassword);
  if (activeCount(db) >= MAX_ACTIVE_USERS) throw new DomainError('มีบัญชีที่ใช้งานครบ 10 บัญชีแล้ว', { code: 'BLOCKED' });
  const u: User = {
    id: newId(), displayName: f.displayName, username, role: input.role, warehouses: f.warehouses,
    passwordHash: hashPassword(input.temporaryPassword), mustChangePassword: true, active: true,
    failedAttempts: 0, lockedUntil: null, lastSignIn: null, sessionEpoch: 0, createdAt: nowIso(db),
  };
  db.users.push(u);
  audit(db, ctx, 'user', u.id, 'create', null, userSnap(u));
  return toUserView(db, u);
});

/** Edit display name, role, warehouses (Admin). Blocks demoting the last active Admin (COM-01.6). */
export const updateUser = mutating(
  (db: DB, ctx: Ctx, id: string, patch: { displayName?: string; role?: Role; warehouses?: Warehouse[] }): UserView => {
    assertCan(db, ctx, 'P18');
    const u = userById(db, id);
    if (!u) throw notFound();
    const role = patch.role ?? u.role;
    if (u.role === 'ADMIN' && role !== 'ADMIN' && u.active && activeAdmins(db).length <= 1) {
      throw new DomainError(MSG.lastAdmin, { code: 'BLOCKED' });
    }
    const f = checkUserFields(patch.displayName ?? u.displayName, role, patch.warehouses ?? u.warehouses);
    const before = userSnap(u);
    u.displayName = f.displayName;
    u.role = role;
    u.warehouses = f.warehouses;
    audit(db, ctx, 'user', u.id, 'update', before, userSnap(u));
    return toUserView(db, u);
  },
);

/** Reset to a temporary password; user must change it at next sign-in; their sessions end. */
export const resetUserPassword = mutating((db: DB, ctx: Ctx, id: string, temporaryPassword: string): UserView => {
  assertCan(db, ctx, 'P18');
  const u = userById(db, id);
  if (!u) throw notFound();
  checkPassword(temporaryPassword);
  u.passwordHash = hashPassword(temporaryPassword);
  u.mustChangePassword = true;
  u.sessionEpoch += 1;
  u.failedAttempts = 0;
  u.lockedUntil = null;
  audit(db, ctx, 'user', u.id, 'reset-password', null, null);
  return toUserView(db, u);
});

/** Admin unlocks a locked account early. */
export const unlockUser = mutating((db: DB, ctx: Ctx, id: string): UserView => {
  assertCan(db, ctx, 'P18');
  const u = userById(db, id);
  if (!u) throw notFound();
  u.lockedUntil = null;
  u.failedAttempts = 0;
  audit(db, ctx, 'user', u.id, 'unlock', null, null);
  return toUserView(db, u);
});

/** Deactivate (Admin). Ends sessions. Last active Admin cannot be deactivated. */
export const deactivateUser = mutating((db: DB, ctx: Ctx, id: string): UserView => {
  assertCan(db, ctx, 'P18');
  const u = userById(db, id);
  if (!u) throw notFound();
  if (u.role === 'ADMIN' && u.active && activeAdmins(db).length <= 1) throw new DomainError(MSG.lastAdmin, { code: 'BLOCKED' });
  const before = userSnap(u);
  u.active = false;
  u.sessionEpoch += 1;
  audit(db, ctx, 'user', u.id, 'deactivate', before, userSnap(u));
  return toUserView(db, u);
});

/** Re-activate a deactivated account (respects the 10 active accounts cap). */
export const reactivateUser = mutating((db: DB, ctx: Ctx, id: string): UserView => {
  assertCan(db, ctx, 'P18');
  const u = userById(db, id);
  if (!u) throw notFound();
  if (!u.active && activeCount(db) >= MAX_ACTIVE_USERS) throw new DomainError('มีบัญชีที่ใช้งานครบ 10 บัญชีแล้ว', { code: 'BLOCKED' });
  const before = userSnap(u);
  u.active = true;
  audit(db, ctx, 'user', u.id, 'reactivate', before, userSnap(u));
  return toUserView(db, u);
});

/** List accounts (Admin, P18). Never includes password hashes. */
export function listUsers(db: DB, ctx: Ctx): UserView[] {
  assertCan(db, ctx, 'P18');
  return db.users.map((u) => toUserView(db, u)).sort((a, b) => a.username.localeCompare(b.username));
}
