import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { cx } from './cx';
import { Icon, Seal, StatusMark } from './Icon';
import type { IconName, StatusKind, StatusTone } from './Icon';

interface Interactive { to?: string; onClick?: () => void }

function RowWrap({ to, onClick, className, children, ariaLabel }: Interactive & { className: string; children: ReactNode; ariaLabel?: string }) {
  if (to) return <Link to={to} className={cx(className, 'is-interactive')} aria-label={ariaLabel}>{children}</Link>;
  if (onClick) return <button type="button" onClick={onClick} className={cx(className, 'is-interactive')} aria-label={ariaLabel}>{children}</button>;
  return <div className={className}>{children}</div>;
}

export function Thumb({ src, size = 52, icon = 'image' }: { src?: string; size?: number; icon?: IconName }) {
  return (
    <span className="ui-thumb" style={{ width: size, height: size }}>
      {src ? <img src={src} alt="" loading="lazy" /> : <Icon name={icon} size={20} tone="ink-3" />}
    </span>
  );
}

export interface ProductRowProps extends Interactive {
  name: string;
  sku: string;
  brand?: string;
  /** Pre-formatted price, e.g. "฿69.00". */
  price?: string;
  /** Pre-formatted remaining qty. */
  qty: string | number;
  /** Low stock: qty in ochre. */
  low?: boolean;
  thumbSrc?: string;
}

/** Product row (P1-03 low stock list, P1-04 list): thumb, name, mono SKU · brand, price, right "คงเหลือ" qty. */
export function ProductRow({ name, sku, brand, price, qty, low, thumbSrc, to, onClick }: ProductRowProps) {
  return (
    <RowWrap to={to} onClick={onClick} className="ui-row ui-prow">
      <Thumb src={thumbSrc} />
      <span className="ui-prow__main">
        <span className="ui-prow__name t-label-m">{name}</span>
        <span className="ui-prow__sku t-mono-id">{sku}{brand ? ` · ${brand}` : ''}</span>
        {price && <span className="t-body-s ui-prow__price t-num">{price}</span>}
      </span>
      <span className="ui-prow__qty">
        <span className="t-caption ui-prow__qtylabel">คงเหลือ</span>
        <span className={cx('t-figure-m t-num', low && 'is-low')}>{qty}{low && <span className="sr-only"> (ใกล้หมด)</span>}</span>
      </span>
    </RowWrap>
  );
}

export interface QuoteRowProps extends Interactive {
  docNo: string;
  /** e.g. "มี VAT" / "ไม่มี VAT" */
  vatLabel: string;
  customer: string;
  summary?: string;
  /** Pre-formatted total, e.g. "฿31,800.00". */
  total: string;
  status: StatusKind | { tone: StatusTone; label: string };
}

/** Quotation list row (P2-01). */
export function QuoteRow({ docNo, vatLabel, customer, summary, total, status, to, onClick }: QuoteRowProps) {
  return (
    <RowWrap to={to} onClick={onClick} className="ui-row ui-qrow">
      <span className="ui-qrow__top">
        <span className="ui-qrow__id"><span className="t-mono-id">{docNo}</span><span aria-hidden> · </span><span className="t-caption">{vatLabel}</span></span>
        {typeof status === 'string' ? <StatusMark status={status} /> : <StatusMark tone={status.tone} label={status.label} />}
      </span>
      <span className="ui-qrow__mid">
        <span className="t-title-client ui-qrow__cust">{customer}</span>
        <span className="t-figure-m t-num ui-qrow__total">{total}</span>
      </span>
      {summary && <span className="t-caption ui-qrow__sum">{summary}</span>}
    </RowWrap>
  );
}

/** Column heading strip above a list ("ลูกค้า · เลขที่เอกสาร" / "ยอดรวม (บาท)"). */
export function ColumnHead({ left, right }: { left: ReactNode; right?: ReactNode }) {
  return <div className="ui-colhead t-caption"><span>{left}</span>{right && <span>{right}</span>}</div>;
}

export interface ListRowProps extends Interactive {
  title: ReactNode;
  subtitle?: ReactNode;
  /** Mono small line (IDs). */
  meta?: ReactNode;
  leading?: ReactNode;
  /** Right-hand figure (Trirong). */
  figure?: ReactNode;
  figureSub?: ReactNode;
  figureTone?: 'ink' | 'ochre' | 'moss' | 'seal';
  /** Inside a Sheet: no outer padding/side borders. */
  inset?: boolean;
}

/** Generic two-line row with right figure (lot rows P1-05, stock rows P3-05, totals P3-02). */
export function ListRow({ title, subtitle, meta, leading, figure, figureSub, figureTone = 'ink', to, onClick, inset }: ListRowProps) {
  return (
    <RowWrap to={to} onClick={onClick} className={cx('ui-row ui-lrow', inset && 'ui-lrow--inset')}>
      {leading}
      <span className="ui-lrow__main">
        <span className="ui-lrow__title t-label-m">{title}</span>
        {meta && <span className="t-mono-id ui-lrow__meta">{meta}</span>}
        {subtitle && <span className="t-caption ui-lrow__sub">{subtitle}</span>}
      </span>
      {(figure != null || figureSub != null) && (
        <span className="ui-lrow__fig">
          {figure != null && <span className={cx('t-figure-m t-num', `tone-${figureTone}`)}>{figure}</span>}
          {figureSub != null && <span className="t-caption">{figureSub}</span>}
        </span>
      )}
    </RowWrap>
  );
}

export interface LedgerLineProps {
  label: ReactNode;
  /** Pre-formatted figure, e.g. "20,000.00". */
  value: ReactNode;
  /** default | deduction (ochre, e.g. −300.00) | total (double rule, seal, hero figure). */
  variant?: 'default' | 'deduction' | 'total';
}

/** Ledger line: label left, figure right (P2-03). */
export function LedgerLine({ label, value, variant = 'default' }: LedgerLineProps) {
  if (variant === 'total') {
    return (
      <div className="ui-ledger ui-ledger--total">
        <hr className="ui-rule ui-rule--double" />
        <div className="ui-ledger__totalhead t-label-m"><Seal />{label}</div>
        <div className="ui-ledger__hero t-figure-hero t-num">{value}</div>
      </div>
    );
  }
  return (
    <div className={cx('ui-ledger', variant === 'deduction' && 'ui-ledger--deduction')}>
      <span className="t-body-m">{label}</span>
      <span className="t-body-m t-num">{value}</span>
    </div>
  );
}

/** Dark ink "today" card (P1-03). */
export function HeroCard({ label, figure, meta }: { label: string; figure: string; meta?: ReactNode[] }) {
  return (
    <section className="ui-hero on-ink">
      <p className="ui-hero__label t-body-s"><Seal />{label}</p>
      <p className="ui-hero__figure t-figure-hero t-num">{figure}</p>
      {meta && meta.length > 0 && (
        <div className="ui-hero__meta t-body-s">{meta.map((m, i) => <span key={i}>{m}</span>)}</div>
      )}
    </section>
  );
}

/** Sheet KPI tile (P1-03). */
export function StatTile({ label, figure, note, noteTone = 'ink-2' }: { label: string; figure: string; note?: string; noteTone?: 'ink-2' | 'moss' | 'seal' | 'ochre' }) {
  return (
    <div className="ui-stat">
      <p className="t-caption ui-stat__label">{label}</p>
      <p className="t-display-m t-num">{figure}</p>
      {note && <p className={cx('t-caption', `tone-${noteTone}`)}>{note}</p>}
    </div>
  );
}

export function StatGrid({ children }: { children: ReactNode }) {
  return <div className="ui-statgrid">{children}</div>;
}

/** Shortcut tile: icon over label (P1-03). */
export function ShortcutTile({ icon, label, to, onClick }: { icon: IconName; label: string } & Interactive) {
  return (
    <RowWrap to={to} onClick={onClick} className="ui-shortcut">
      <Icon name={icon} size={22} />
      <span className="t-label-s">{label}</span>
    </RowWrap>
  );
}

export function ShortcutGrid({ children }: { children: ReactNode }) {
  return <div className="ui-shortcutgrid">{children}</div>;
}

export interface PhotoTileProps {
  /** camera = dark capture tile; image = photo or placeholder with caption; more = "+3". */
  kind?: 'camera' | 'image' | 'more';
  label?: string;
  src?: string;
  onClick?: () => void;
}

/** Square photo tile (P3-01 / P3-02 / P3-05). */
export function PhotoTile({ kind = 'image', label, src, onClick }: PhotoTileProps) {
  const inner = (
    <>
      {kind === 'camera' && <Icon name="camera" size={20} tone="on-ink" />}
      {kind === 'image' && (src ? <img className="ui-photo__img" src={src} alt={label ?? ''} /> : <Icon name="image" size={20} tone="ink-3" />)}
      {label && <span className={cx('t-label-s', src && kind === 'image' && 'ui-photo__cap')}>{label}</span>}
    </>
  );
  const cls = cx('ui-photo', `ui-photo--${kind}`);
  return onClick ? <button type="button" className={cls} onClick={onClick}>{inner}</button> : <div className={cls}>{inner}</div>;
}

export function PhotoGrid({ children }: { children: ReactNode }) {
  return <div className="ui-photogrid">{children}</div>;
}

export interface TimelineItem { id: string; label: string; time: string; current?: boolean }

/** Vertical timeline with square nodes; the current/last step is a bold seal square (P2-05). */
export function Timeline({ items, label }: { items: TimelineItem[]; label?: string }) {
  return (
    <ol className="ui-timeline" aria-label={label}>
      {items.map((it) => (
        <li key={it.id} className={cx('ui-timeline__item', it.current && 'is-current')} aria-current={it.current ? 'step' : undefined}>
          <span aria-hidden className="ui-timeline__node" />
          <span className="ui-timeline__label t-body-m">{it.label}</span>
          <span className="ui-timeline__time t-mono-id">{it.time}</span>
        </li>
      ))}
    </ol>
  );
}
