import { createContext, useContext, type ReactNode } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import type { Ctx } from '../domain';
import { useSession } from '../state/db';

const CtxContext = createContext<Ctx | null>(null);

/** Inside guarded routes: the signed-in user + current warehouse (never null). */
export function useCtx(): Ctx {
  const ctx = useContext(CtxContext);
  if (!ctx) throw new Error('useCtx() used outside <RequireAuth>');
  return ctx;
}

/**
 * Layout route for the back office (COM-02.5): no session → S-01 with ?next=; must change password → /change-password;
 * two warehouses and none chosen → S-02. Otherwise renders the child route with Ctx available via useCtx().
 */
export function RequireAuth() {
  const s = useSession();
  const loc = useLocation();
  const next = encodeURIComponent(loc.pathname + loc.search);
  if (!s.user) return <Navigate to={`/login?next=${next}`} replace />;
  if (s.mustChangePassword) return <Navigate to={`/change-password?next=${next}`} replace />;
  if (!s.ctx) return <Navigate to={`/choose-warehouse?next=${next}`} replace />;
  return (
    <CtxContext.Provider value={s.ctx}>
      <Outlet />
    </CtxContext.Provider>
  );
}

export function CtxProvider({ value, children }: { value: Ctx; children: ReactNode }) {
  return <CtxContext.Provider value={value}>{children}</CtxContext.Provider>;
}
