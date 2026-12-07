import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { cx } from '../ui/cx';
import { Icon, Seal } from '../ui/Icon';
import { NAV_ITEMS, isNavActive } from './nav';
import type { NavItem } from './nav';
import './shell.css';

export interface AppShellProps {
  children: ReactNode;
  /** Current location pathname (from useLocation). */
  activePath: string;
  navItems?: NavItem[];
  /** Lower "เพิ่มเติม" section of the desktop sidebar. */
  moreItems?: NavItem[];
  /** Header slot above the content (WarehouseSwitcher + Avatar, TopBar, PageTitle ...). */
  header?: ReactNode;
  /** Sidebar brand; defaults to the Bank Studio · Luminos wordmark. */
  brand?: ReactNode;
  /** Hide the mobile bottom NavBar (pages that use a BottomActionBar). */
  hideNav?: boolean;
  /** Allow a wider (1040px) desktop content column, e.g. for tables. */
  wide?: boolean;
}

export function NavBar({ items, activePath }: { items: NavItem[]; activePath: string }) {
  return (
    <nav className="app-nav" aria-label="เมนูหลัก">
      {items.map((it) => {
        const on = isNavActive(it, activePath);
        return (
          <Link key={it.to} to={it.to} className={cx('app-nav__item', on && 'is-active')} aria-current={on ? 'page' : undefined}>
            <span className="app-nav__mark">{on && <Seal />}</span>
            <Icon name={it.icon} tone={on ? 'ink' : 'ink-3'} />
            <span className="t-label-s">{it.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

function Sidebar({ items, moreItems, activePath, brand }: { items: NavItem[]; moreItems: NavItem[]; activePath: string; brand: ReactNode }) {
  const link = (it: NavItem) => {
    const on = isNavActive(it, activePath);
    return (
      <li key={it.to}>
        <Link to={it.to} className={cx('app-side__link t-label-m', on && 'is-active')} aria-current={on ? 'page' : undefined}>
          <span className="app-side__mark">{on && <Seal />}</span>
          <Icon name={it.icon} size={22} tone={on ? 'ink' : 'ink-3'} />
          <span>{it.label}</span>
        </Link>
      </li>
    );
  };
  return (
    <aside className="app-sidebar">
      <div className="app-side__brand">{brand}</div>
      <nav aria-label="เมนูหลัก"><ul>{items.map(link)}</ul></nav>
      {moreItems.length > 0 && (
        <nav aria-labelledby="app-more-label" className="app-side__more">
          <p id="app-more-label" className="t-overline app-side__head">เพิ่มเติม</p>
          <ul>{moreItems.map(link)}</ul>
        </nav>
      )}
    </aside>
  );
}

/**
 * <1024px: header + content + bottom NavBar. >=1024px: left sidebar + centered content (max 720px, `wide` 1040px).
 * Takes props/children only: no domain or state imports.
 */
export function AppShell({ children, activePath, navItems = NAV_ITEMS, moreItems = [], header, brand, hideNav, wide }: AppShellProps) {
  return (
    <div className={cx('app', hideNav && 'app--nonav', wide && 'app--wide')}>
      <a href="#main" className="app-skip">ข้ามไปที่เนื้อหา</a>
      <Sidebar items={navItems} moreItems={moreItems} activePath={activePath}
        brand={brand ?? <><Seal size={8} /><span className="t-title-client">Bank Studio · Luminos</span></>} />
      <div className="app-main">
        <div className="app-column">
          {header && <div className="app-header">{header}</div>}
          <main id="main" className="app-content" tabIndex={-1}>{children}</main>
        </div>
      </div>
      {!hideNav && <NavBar items={navItems} activePath={activePath} />}
    </div>
  );
}
