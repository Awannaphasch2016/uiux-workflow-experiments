import { useRef } from 'react';
import type { ElementType, KeyboardEvent, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { cx } from './cx';
import { Icon, Seal } from './Icon';
import { IconButton } from './Buttons';

export interface TopBarProps {
  title: ReactNode;
  /** Shows a back button. Provide `backTo` (route) or `onBack`. */
  onBack?: () => void;
  backTo?: string;
  backLabel?: string;
  /** Right-hand actions (IconButtons etc.). */
  actions?: ReactNode;
  /** Render title in IBM Plex Mono (document numbers, P2-05). */
  mono?: boolean;
}

/** Back + Trirong title + right actions (P1-05 / P2-02 / P3-01). */
export function TopBar({ title, onBack, backTo, backLabel = 'ย้อนกลับ', actions, mono }: TopBarProps) {
  return (
    <header className="ui-topbar">
      {backTo ? (
        <Link to={backTo} className="ui-iconbtn ui-iconbtn--plain" aria-label={backLabel}><Icon name="back" /></Link>
      ) : onBack ? (
        <IconButton icon="back" label={backLabel} onClick={onBack} />
      ) : null}
      <h1 className={cx('ui-topbar__title', mono ? 't-mono-id-strong' : 't-display-m')}>{title}</h1>
      {actions && <div className="ui-topbar__actions">{actions}</div>}
    </header>
  );
}

/** Large Display/L page title with an optional right action (P1-04 / P2-01). */
export function PageTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="ui-pagetitle">
      <h1 className="t-display-l">{children}</h1>
      {action && <div className="ui-pagetitle__action">{action}</div>}
    </div>
  );
}

export function Avatar({ name, size = 36, label }: { name: string; size?: number; label?: string }) {
  // Thai leading vowels (เ แ โ ใ ไ) are not initials: use the first consonant/letter instead.
  const letter = Array.from(name.trim()).find((ch) => !/[\u0E40-\u0E44]/.test(ch)) ?? '?';
  return (
    <span className="ui-avatar" style={{ width: size, height: size }} {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}>
      {letter.toUpperCase()}
    </span>
  );
}

/** Store icon + warehouse name + chevron pill (P1-03). */
export function WarehouseSwitcher({ name, onClick, label = 'เปลี่ยนคลัง' }: { name: string; onClick?: () => void; label?: string }) {
  return (
    <button type="button" className="ui-whswitch t-label-m" onClick={onClick} aria-label={`${label}: ${name}`} aria-haspopup="dialog">
      <Icon name="store" size={18} />
      <span>{name}</span>
      <Icon name="chevron" size={16} />
    </button>
  );
}

export interface TabItem { id: string; label: string; count?: number }

/** Underline tabs (P1-04 / P2-01). Left/Right/Home/End keys move selection. Panel: aria-labelledby={`${idPrefix}-tab-${id}`}. */
export function Tabs({ items, value, onChange, label, idPrefix = 'tabs' }: {
  items: TabItem[]; value: string; onChange: (id: string) => void; label: string; idPrefix?: string;
}) {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const onKey = (e: KeyboardEvent, i: number) => {
    let n = -1;
    if (e.key === 'ArrowRight') n = (i + 1) % items.length;
    else if (e.key === 'ArrowLeft') n = (i - 1 + items.length) % items.length;
    else if (e.key === 'Home') n = 0;
    else if (e.key === 'End') n = items.length - 1;
    if (n >= 0) { e.preventDefault(); onChange(items[n].id); refs.current[n]?.focus(); }
  };
  return (
    <div className="ui-tabs" role="tablist" aria-label={label}>
      {items.map((t, i) => {
        const on = t.id === value;
        return (
          <button key={t.id} ref={(el) => { refs.current[i] = el; }} id={`${idPrefix}-tab-${t.id}`} role="tab" type="button"
            aria-selected={on} tabIndex={on ? 0 : -1} className={cx('ui-tab t-label-m', on && 'is-active')}
            onClick={() => onChange(t.id)} onKeyDown={(e) => onKey(e, i)}>
            {t.label}{t.count != null && <span className="ui-tab__count t-caption"> {t.count}</span>}
          </button>
        );
      })}
    </div>
  );
}

export interface SheetProps {
  children?: ReactNode;
  /** Sheet header (12px semibold) with a bottom rule. */
  title?: ReactNode;
  /** Right side of the header (Tag, link ...). */
  titleAside?: ReactNode;
  as?: ElementType;
  /** Remove inner padding (for lists of rows). */
  flush?: boolean;
  tone?: 'sheet' | 'sunk';
  className?: string;
  'aria-label'?: string;
}

/** Card: sheet background, rule border, 3px radius. */
export function Sheet({ children, title, titleAside, as: Tag = 'section', flush, tone = 'sheet', className, ...rest }: SheetProps) {
  return (
    <Tag className={cx('ui-sheet', tone === 'sunk' && 'ui-sheet--sunk', flush && 'ui-sheet--flush', className)} {...rest}>
      {title && (
        <div className="ui-sheet__head">
          <h2 className="t-overline">{title}</h2>
          {titleAside && <div className="ui-sheet__aside">{titleAside}</div>}
        </div>
      )}
      {children}
    </Tag>
  );
}

export interface SectionHeaderProps {
  children: ReactNode;
  /** group = bold small head with optional right action; seal = seal square + bold head (P2-03/P3-03); numbered = seal + Trirong "1 title" (P2-02). */
  variant?: 'group' | 'seal' | 'numbered';
  number?: number | string;
  action?: ReactNode;
  as?: 'h2' | 'h3';
}

export function SectionHeader({ children, variant = 'group', number, action, as: H = 'h2' }: SectionHeaderProps) {
  return (
    <div className={cx('ui-sechead', `ui-sechead--${variant}`)}>
      {variant !== 'group' && <Seal />}
      <H className={variant === 'numbered' ? 'ui-sechead__num-title' : 't-overline'}>
        {variant === 'numbered' && number != null && <span className="ui-sechead__num">{number}</span>}
        {children}
      </H>
      {action && <div className="ui-sechead__action t-label-s">{action}</div>}
    </div>
  );
}

export function Rule({ double, className }: { double?: boolean; className?: string }) {
  return <hr className={cx('ui-rule', double && 'ui-rule--double', className)} />;
}

/** Wide tables scroll inside this container instead of the page. */
export function TableScroll({ children, label }: { children: ReactNode; label: string }) {
  return <div className="ui-tablescroll" role="region" aria-label={label} tabIndex={0}>{children}</div>;
}

/** Horizontal page padding (20px) for content that is not a full-bleed row/tab strip. */
export function Pad({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx('ui-pad', className)}>{children}</div>;
}

/** Vertical stack with consistent gap (default 12px). */
export function Stack({ children, gap = 12, pad, className }: { children: ReactNode; gap?: number; pad?: boolean; className?: string }) {
  return <div className={cx('ui-stack', pad && 'ui-pad', className)} style={{ ['--stack-gap' as string]: `${gap}px` }}>{children}</div>;
}

/** Two equal columns (doc no + date, etc.). Collapses never; fields stay side by side. */
export function Grid2({ children }: { children: ReactNode }) {
  return <div className="ui-grid2">{children}</div>;
}
