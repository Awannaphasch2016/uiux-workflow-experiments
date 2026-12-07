import { DomainError } from '../domain';
import { ButtonLink, EmptyState, ErrorState, Pad } from '../ui';
import { Screen } from './Screen';

/** COM-02.2: function not allowed for the role. */
export function ForbiddenPage() {
  return (
    <Screen title="ไม่มีสิทธิ์">
      <Pad><EmptyState title="คุณไม่มีสิทธิ์เข้าถึงหน้านี้" action={<ButtonLink to="/">หน้าหลัก</ButtonLink>} /></Pad>
    </Screen>
  );
}

/** COM-02.3: record outside the user's warehouses / unknown. */
export function NotFoundPage() {
  return (
    <Screen title="ไม่พบข้อมูล">
      <Pad><EmptyState title="ไม่พบข้อมูล" icon="search" action={<ButtonLink to="/">หน้าหลัก</ButtonLink>} /></Pad>
    </Screen>
  );
}

/**
 * Render the right page for an error thrown while READING data in a screen:
 * FORBIDDEN → 403 page, NOT_FOUND → 404 page, anything else → ErrorState.
 * Usage: `try { view = getX(db, ctx, id) } catch (e) { return <DomainErrorPage error={e} /> }`
 */
export function DomainErrorPage({ error }: { error: unknown }) {
  if (error instanceof DomainError && error.code === 'FORBIDDEN') return <ForbiddenPage />;
  if (error instanceof DomainError && error.code === 'NOT_FOUND') return <NotFoundPage />;
  return (
    <Screen title="เกิดข้อผิดพลาด">
      <Pad><ErrorState message="เกิดข้อผิดพลาดของระบบ" description={error instanceof Error ? error.message : undefined} onRetry={() => location.reload()} /></Pad>
    </Screen>
  );
}
