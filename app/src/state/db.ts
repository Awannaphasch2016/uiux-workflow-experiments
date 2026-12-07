/**
 * Client-side "server": persistence, subscription and session for the domain layer.
 *
 *  - The whole DB lives in localStorage key `bsl-db-v1` (seeded on first load, see domain/seed.ts).
 *  - `useDB()` returns the current immutable DB snapshot (re-renders on every change).
 *  - `run(fn)` is the ONLY way to mutate: it applies a domain action to a copy, persists, notifies, returns the result,
 *    and rethrows a DomainError (nothing is committed on error).
 *  - The session (user id + current warehouse) lives in localStorage key `bsl-session-v1`; see `useSession()`.
 */
import { useCallback, useEffect, useMemo, useSyncExternalStore } from 'react';
import type { Ctx, DB, User, Warehouse } from '../domain/types';
import { DomainError } from '../domain/errors';
import { createSeedDB } from '../domain/seed';
import { checkSession, signIn, type Session, type SignInResult } from '../domain/auth';
import { userWarehouses } from '../domain/permissions';

export const DB_KEY = 'bsl-db-v1';
export const SESSION_KEY = 'bsl-session-v1';

const hasStorage = (): boolean => {
  try {
    return typeof localStorage !== 'undefined';
  } catch {
    return false;
  }
};

// ---------------------------------------------------------------- DB store
let memoryBackup: string | null = null; // used when localStorage is unavailable
function readRaw(key: string): string | null {
  return hasStorage() ? localStorage.getItem(key) : key === DB_KEY ? memoryBackup : null;
}
function writeRaw(key: string, value: string): void {
  if (hasStorage()) localStorage.setItem(key, value);
  else if (key === DB_KEY) memoryBackup = value;
}

function loadDB(): DB {
  const raw = readRaw(DB_KEY);
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as DB;
      if (parsed && parsed.schema === 1) return parsed;
    } catch {
      /* fall through to a fresh seed */
    }
  }
  const seeded = createSeedDB();
  try {
    writeRaw(DB_KEY, JSON.stringify(seeded));
  } catch {
    /* quota: keep in memory */
  }
  return seeded;
}

let current: DB | null = null;
const listeners = new Set<() => void>();
const notify = (): void => listeners.forEach((l) => l());

/** Current DB snapshot (loads/seeds lazily). Prefer `useDB()` in components. */
export function getDB(): DB {
  if (!current) current = loadDB();
  return current;
}
export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
/** React hook: the current DB snapshot. Treat it as read-only; mutate only through `run()`. */
export function useDB(): DB {
  return useSyncExternalStore(subscribe, getDB, getDB);
}

/**
 * Applies a domain action and commits the result.
 *
 *   const order = run((db) => createAndConfirmOrder(db, ctx, input));
 *
 * `fn` receives a working copy of the DB; any exported mutating domain function is atomic, so a thrown DomainError leaves the
 * stored DB untouched. If persisting to localStorage fails (quota) nothing is committed and a DomainError is thrown.
 */
export function run<R>(fn: (db: DB) => R): R {
  const base = getDB();
  const next: DB = { ...base };
  const result = fn(next); // a throw here leaves `current` untouched
  const json = JSON.stringify(next);
  try {
    writeRaw(DB_KEY, json);
  } catch {
    throw new DomainError('บันทึกไม่สำเร็จ พื้นที่เครื่องเต็ม', { code: 'CONFLICT' });
  }
  current = next;
  touchSession(next);
  notify();
  return result;
}

/** Throws away all data and re-seeds the demo database. Also signs out. */
export function resetDemo(): void {
  const seeded = createSeedDB();
  try {
    writeRaw(DB_KEY, JSON.stringify(seeded));
  } catch {
    /* keep in memory only */
  }
  current = seeded;
  setSession(null);
  notify();
}

// Cross-tab sync
if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
  window.addEventListener('storage', (e) => {
    if (e.key === DB_KEY && e.newValue) {
      try {
        current = JSON.parse(e.newValue) as DB;
        notify();
      } catch {
        /* ignore */
      }
    }
    if (e.key === SESSION_KEY) {
      sessionCache = undefined;
      notifySession();
    }
  });
}

// ---------------------------------------------------------------- session store
let sessionCache: Session | null | undefined; // undefined = not read yet
const sessionListeners = new Set<() => void>();
const notifySession = (): void => sessionListeners.forEach((l) => l());

export function getSession(): Session | null {
  if (sessionCache === undefined) {
    try {
      const raw = hasStorage() ? localStorage.getItem(SESSION_KEY) : null;
      sessionCache = raw ? (JSON.parse(raw) as Session) : null;
    } catch {
      sessionCache = null;
    }
  }
  return sessionCache;
}
export function setSession(s: Session | null): void {
  sessionCache = s;
  try {
    if (hasStorage()) {
      if (s) localStorage.setItem(SESSION_KEY, JSON.stringify(s));
      else localStorage.removeItem(SESSION_KEY);
    }
  } catch {
    /* ignore */
  }
  notifySession();
}
/** Sliding 14-day session: refresh lastActiveAt after successful actions (at most once a minute). */
function touchSession(db: DB): void {
  const s = getSession();
  if (!s) return;
  const now = Date.parse(db.clockOverride ?? new Date().toISOString());
  if (now - Date.parse(s.lastActiveAt) > 60_000) setSession({ ...s, lastActiveAt: new Date(now).toISOString() });
}

let pendingToast: string | null = null;

export interface SessionState {
  /** raw stored session (null = signed out) */
  session: Session | null;
  /** current user or null when signed out / session invalid / expired */
  user: User | null;
  /** current warehouse, null until chosen (users with two warehouses pick one: S-02) */
  warehouse: Warehouse | null;
  /** warehouses this user may use */
  warehouses: Warehouse[];
  /** ready-to-use context for domain calls; null when signed out or no warehouse chosen yet */
  ctx: Ctx | null;
  /** one-shot toast such as "สลับไปคลัง Luminos" (call dismissToast after showing) */
  toast: string | null;
  mustChangePassword: boolean;
  /** Sign in (S-01). Returns the domain SignInResult; on success the session is stored. */
  signInWith: (username: string, password: string) => SignInResult;
  signOut: () => void;
  /** Switch the current warehouse (header switcher). */
  chooseWarehouse: (wh: Warehouse) => void;
  dismissToast: () => void;
  /** After changeOwnPassword: keep this device signed in with the new epoch. */
  adoptEpoch: (epoch: number) => void;
}

/**
 * React hook for the signed-in user and warehouse. Validates the session against the DB on every change
 * (deactivation, password change, expiry, removed warehouse → automatic switch with toast).
 */
export function useSession(): SessionState {
  const db = useDB();
  const session = useSyncExternalStore(
    (l) => {
      sessionListeners.add(l);
      return () => sessionListeners.delete(l);
    },
    getSession,
    getSession,
  );
  const check = useMemo(() => (session ? checkSession(db, session) : null), [db, session]);

  useEffect(() => {
    if (!session || !check) return;
    if (check.status !== 'OK') {
      setSession(null);
      return;
    }
    if (check.warehouse !== session.warehouse) {
      pendingToast = check.toast;
      setSession({ ...session, warehouse: check.warehouse });
    }
  }, [session, check]);

  const user = check && check.status === 'OK' ? check.user : null;
  const warehouse = check && check.status === 'OK' ? check.warehouse : null;
  const ctx = useMemo<Ctx | null>(() => (user && warehouse ? { user, warehouse } : null), [user, warehouse]);

  const signInWith = useCallback((username: string, password: string): SignInResult => {
    const res = run((d) => signIn(d, username, password));
    if (res.ok) setSession(res.session);
    return res;
  }, []);
  const signOut = useCallback(() => setSession(null), []);
  const chooseWarehouse = useCallback((wh: Warehouse) => {
    const s = getSession();
    const u = s ? getDB().users.find((x) => x.id === s.userId) : undefined;
    if (s && u && userWarehouses(u).includes(wh)) setSession({ ...s, warehouse: wh });
  }, []);
  const dismissToast = useCallback(() => {
    pendingToast = null;
    notifySession();
  }, []);
  const adoptEpoch = useCallback((epoch: number) => {
    const s = getSession();
    if (s) setSession({ ...s, epoch });
  }, []);

  return {
    session, user, warehouse, ctx, warehouses: user ? userWarehouses(user) : [], toast: pendingToast,
    mustChangePassword: !!user?.mustChangePassword, signInWith, signOut, chooseWarehouse, dismissToast, adoptEpoch,
  };
}
