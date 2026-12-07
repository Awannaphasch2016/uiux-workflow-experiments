import type { IconName } from '../ui/Icon';

export interface NavItem {
  to: string;
  label: string;
  icon: IconName;
}

/** Primary navigation (bottom NavBar on <1024px, sidebar on desktop). */
export const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'หน้าหลัก', icon: 'home' },
  { to: '/products', label: 'สินค้า', icon: 'box' },
  { to: '/scan', label: 'สแกน', icon: 'scan' },
  { to: '/docs', label: 'เอกสาร', icon: 'doc' },
  { to: '/reports', label: 'รายงาน', icon: 'chart' },
];

/** "/" matches only exactly; other items match their path and sub-paths. */
export function isNavActive(item: NavItem, activePath: string): boolean {
  if (item.to === '/') return activePath === '/';
  return activePath === item.to || activePath.startsWith(item.to + '/');
}
