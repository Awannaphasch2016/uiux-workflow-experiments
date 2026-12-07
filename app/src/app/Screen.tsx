import { useEffect, type ReactNode } from 'react';
import { useSession } from '../state/db';
import { useToast } from '../ui';
import { useLocation } from 'react-router-dom';
import { can, WAREHOUSE_NAME } from '../domain';
import { AppShell } from './AppShell';
import type { NavItem } from './nav';
import { useCtx } from './session';
import { HomeHeader } from './HomeHeader';

/** Lower "เพิ่มเติม" sidebar section / More page entries, filtered by role (§7). */
export function useMoreItems(): NavItem[] {
  const { user, warehouse } = useCtx();
  const items: (NavItem & { show: boolean })[] = [
    { to: '/orders', label: 'ออเดอร์ขาย', icon: 'tag', show: can(user, 'P6', warehouse) },
    { to: '/quotations', label: 'ใบเสนอราคา', icon: 'doc', show: can(user, 'P13') },
    { to: '/slips', label: 'สลิปรอตรวจ', icon: 'check', show: can(user, 'P13') },
    { to: '/surveys', label: 'บันทึกหน้างาน', icon: 'camera', show: warehouse === 'LM' && can(user, 'P15') },
    { to: '/workorders', label: 'ใบงาน', icon: 'calendar', show: warehouse === 'LM' && can(user, 'P17') },
    { to: '/lots/pending', label: 'ล็อตที่รอใส่ต้นทุน', icon: 'download', show: can(user, 'P5') },
    { to: '/labels', label: 'พิมพ์ฉลาก QR', icon: 'qr', show: can(user, 'P2', warehouse) },
    { to: '/import', label: 'นำเข้าสินค้า', icon: 'upload', show: can(user, 'P3') },
    { to: '/groups', label: warehouse === 'BS' ? 'จัดการแบรนด์' : 'จัดการหมวดหมู่', icon: 'filter', show: can(user, 'P3') },
    { to: '/admin/users', label: 'ผู้ใช้', icon: 'store', show: can(user, 'P18') },
    { to: '/admin/settings', label: 'ตั้งค่า', icon: 'more', show: can(user, 'P18') },
    { to: '/admin/audit', label: 'บันทึกการแก้ไข', icon: 'filter', show: can(user, 'P18') },
  ];
  return items.filter((i) => i.show).map(({ show: _s, ...i }) => i);
}

export interface ScreenProps {
  /** Unique document title (A11Y-09). The page itself renders one <h1> (TopBar/PageTitle do). */
  title: string;
  /** Header slot; defaults to the warehouse switcher + user menu (P1-03 header). Pass a TopBar for sub-pages. */
  header?: ReactNode;
  hideNav?: boolean;
  wide?: boolean;
  children: ReactNode;
}

/** Every back-office screen renders inside <Screen>. */
export function Screen({ title, header, hideNav, wide, children }: ScreenProps) {
  const loc = useLocation();
  const { warehouse } = useCtx();
  const moreItems = useMoreItems();
  useEffect(() => {
    document.title = `${title} · ${WAREHOUSE_NAME[warehouse]}`;
    // A11Y-07: after navigation focus moves to the screen's h1.
    const h1 = document.querySelector<HTMLElement>('.app-column h1');
    if (h1) {
      if (!h1.hasAttribute('tabindex')) h1.setAttribute('tabindex', '-1');
      h1.focus({ preventScroll: true });
    }
  }, [title, warehouse, loc.pathname]);
  // COM-01.5 / COM-02.6: one-shot "สลับไปคลัง {name}" toast after an automatic warehouse switch, on whichever screen loads.
  const session = useSession();
  const toast = useToast();
  useEffect(() => {
    if (session.toast) {
      toast.info(session.toast);
      session.dismissToast();
    }
  }, [session.toast]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <AppShell activePath={loc.pathname} moreItems={moreItems} header={header ?? <HomeHeader />} hideNav={hideNav} wide={wide}>
      {children}
    </AppShell>
  );
}
