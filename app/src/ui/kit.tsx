// Shared Studio Ledger components. Feature screens compose these; do not restyle them locally.
import { useEffect, useRef, useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import glyphDraft from '../assets/icons/glyph-draft.svg';
import glyphOpened from '../assets/icons/glyph-opened.svg';
import glyphPaid from '../assets/icons/glyph-paid.svg';
import glyphPending from '../assets/icons/glyph-pending.svg';
import type { QuoteStatus } from '../domain/types';
import { fileToDataUrl } from '../lib/format';
import { Icon, type IconName } from './Icon';
import './ui.css';

const cx = (...c: (string | false | undefined | null)[]) => c.filter(Boolean).join(' ');

export function Seal({ className }: { className?: string }) {
  return <span className={cx('seal', className)} aria-hidden />;
}

// ---------- StatusMark: 4 shapes, readable without colour ----------
const STATUS = {
  draft: { glyph: glyphDraft, label: 'ร่าง', cls: 'status--draft' },
  opened: { glyph: glyphOpened, label: 'ลูกค้าเปิดลิงก์แล้ว', cls: 'status--opened' },
  pending: { glyph: glyphPending, label: 'รอชำระ', cls: 'status--pending' },
  paid: { glyph: glyphPaid, label: 'ได้รับสลิป', cls: 'status--paid' },
  confirmed: { glyph: glyphPaid, label: 'ยืนยันรับชำระแล้ว', cls: 'status--paid' },
} as const;

export const statusLabel = (s: QuoteStatus) => STATUS[s].label;

export function StatusMark({ status }: { status: QuoteStatus }) {
  const s = STATUS[status];
  return (
    <span className={cx('status', s.cls)}>
      <img src={s.glyph} width={12} height={12} alt="" aria-hidden />
      {s.label}
    </span>
  );
}

export function Tag({ tone = 'ink', children }: { tone?: 'ink' | 'seal' | 'moss' | 'ochre'; children: ReactNode }) {
  return <span className={cx('tag', tone !== 'ink' && `tag--${tone}`)}>{children}</span>;
}

// ---------- Buttons ----------
type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'ghost'; block?: boolean; icon?: IconName };
export function Button({ variant = 'primary', block, icon, className, children, type = 'button', ...rest }: BtnProps) {
  return (
    <button type={type} className={cx('btn', `btn--${variant}`, block && 'btn--block', className)} {...rest}>
      {icon && <Icon name={icon} size={20} />}
      {children}
    </button>
  );
}

export function LinkButton({ to, variant = 'primary', block, icon, children, className }: { to: string; variant?: 'primary' | 'secondary' | 'ghost'; block?: boolean; icon?: IconName; children: ReactNode; className?: string }) {
  return (
    <Link to={to} className={cx('btn', `btn--${variant}`, block && 'btn--block', className)}>
      {icon && <Icon name={icon} size={20} />}
      {children}
    </Link>
  );
}

export function IconButton({ icon, label, onClick, to, size = 22 }: { icon: IconName; label: string; onClick?: () => void; to?: string; size?: number }) {
  if (to)
    return (
      <Link to={to} className="icon-btn" aria-label={label} title={label}>
        <Icon name={icon} size={size} />
      </Link>
    );
  return (
    <button type="button" className="icon-btn" aria-label={label} title={label} onClick={onClick}>
      <Icon name={icon} size={size} />
    </button>
  );
}

// ---------- Screen chrome ----------

/** Detail-screen header: back · title (Trirong 20) · actions. `back` = path or true for history back. */
export function TopBar({ title, back = true, mono, actions }: { title: ReactNode; back?: string | boolean; mono?: boolean; actions?: ReactNode }) {
  const nav = useNavigate();
  return (
    <header className="topbar no-print">
      {back && (
        <button
          type="button"
          className="icon-btn"
          aria-label="ย้อนกลับ"
          onClick={() => (typeof back === 'string' ? nav(back) : window.history.length > 1 ? nav(-1) : nav('/'))}
        >
          <Icon name="back" size={22} />
        </button>
      )}
      <h1 className={cx('topbar__title', mono && 'topbar__title--mono', !back && 'topbar__title--solo')} style={!back ? { paddingLeft: 12 } : undefined}>
        {title}
      </h1>
      {actions && <div className="topbar__actions">{actions}</div>}
    </header>
  );
}

/** List-screen header: large Trirong title (26/38) with an optional action on the right. */
export function PageHead({ title, action }: { title: ReactNode; action?: ReactNode }) {
  return (
    <div className="pagehead">
      <h1 className="pagehead__title t-display-l">{title}</h1>
      {action}
    </div>
  );
}

export function Screen({ children, footer, pad }: { children: ReactNode; footer?: ReactNode; pad?: boolean }) {
  return (
    <div className="screen">
      <div className={cx('screen__body', pad && 'screen__body--pad')}>{children}</div>
      {footer && <div className="screen__footer no-print">{footer}</div>}
    </div>
  );
}

const NAV: { to: string; label: string; on: IconName; off: IconName; end?: boolean }[] = [
  { to: '/', label: 'หน้าหลัก', on: 'home', off: 'navHomeOff', end: true },
  { to: '/products', label: 'สินค้า', on: 'box', off: 'navBoxOff' },
  { to: '/scan', label: 'สแกน', on: 'scan', off: 'navScanOff' },
  { to: '/docs', label: 'เอกสาร', on: 'doc', off: 'navDocOff' },
  { to: '/reports', label: 'รายงาน', on: 'chart', off: 'navChartOff' },
];

/** Bottom menu; the selected tab carries a seal above it. Becomes a side rail on desktop. */
export function NavBar() {
  return (
    <nav className="navbar no-print" aria-label="เมนูหลัก">
      {NAV.map((n) => (
        <NavLink key={n.to} to={n.to} end={n.end} className="navbar__item">
          {({ isActive }) => (
            <>
              <span className="navbar__mark">{isActive && <Seal />}</span>
              <Icon name={isActive ? n.on : n.off} />
              <span>{n.label}</span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}

export function Tabs<T extends string>({ value, onChange, options }: { value: T; onChange: (v: T) => void; options: { value: T; label: ReactNode }[] }) {
  return (
    <div className="tabs" role="tablist">
      {options.map((o) => (
        <button key={o.value} type="button" role="tab" aria-selected={o.value === value} className="tab" onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Segmented<T extends string>({ value, onChange, options }: { value: T; onChange: (v: T) => void; options: { value: T; label: ReactNode }[] }) {
  return (
    <div className="segmented" role="group">
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={o.value === value} className="segmented__opt" onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

// ---------- Form fields ----------
export function Field({ label, children, className }: { label: ReactNode; children: ReactNode; className?: string }) {
  return (
    <label className={cx('field', className)}>
      <span className="field__label">{label}</span>
      {children}
    </label>
  );
}

export function TextInput({ mono, className, ...rest }: InputHTMLAttributes<HTMLInputElement> & { mono?: boolean }) {
  return <input className={cx('input', mono && 'input--mono', className)} {...rest} />;
}

/** Numeric input that keeps a free-text draft while typing and reports numbers. */
export function NumberInput({ value, onChange, min, step = 'any', className, ...rest }: Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'> & { value: number; onChange: (n: number) => void }) {
  const [draft, setDraft] = useState(String(value));
  useEffect(() => {
    if (Number(draft) !== value) setDraft(String(value));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  return (
    <input
      className={cx('input', className)}
      inputMode="decimal"
      type="number"
      min={min}
      step={step}
      value={draft}
      onChange={(e) => {
        setDraft(e.target.value);
        const n = Number(e.target.value);
        if (e.target.value !== '' && Number.isFinite(n)) onChange(n);
      }}
      {...rest}
    />
  );
}

export function Stepper({ value, onChange, min = 0, label }: { value: number; onChange: (n: number) => void; min?: number; label?: string }) {
  return (
    <div className="stepper" role="group" aria-label={label}>
      <button type="button" aria-label="ลด" disabled={value <= min} onClick={() => onChange(Math.max(min, value - 1))}>
        <Icon name="minus" size={18} />
      </button>
      <input
        className="stepper__val"
        inputMode="numeric"
        aria-label={label ?? 'จำนวน'}
        value={value}
        onChange={(e) => {
          const n = parseInt(e.target.value.replace(/\D/g, '') || '0', 10);
          onChange(Math.max(min, n));
        }}
      />
      <button type="button" aria-label="เพิ่ม" onClick={() => onChange(value + 1)}>
        <Icon name="plus" size={18} />
      </button>
    </div>
  );
}

// ---------- Ledger rows ----------

export function LedgerLine({ label, value, minus, strong }: { label: ReactNode; value: ReactNode; minus?: boolean; strong?: boolean }) {
  return (
    <div className={cx('ledger-line', minus && 'ledger-line--minus')}>
      <span className="ledger-line__label" style={strong ? { color: 'var(--ink)', fontWeight: 500 } : undefined}>
        {label}
      </span>
      <span className="ledger-line__value" style={strong ? { fontWeight: 500 } : undefined}>
        {value}
      </span>
    </div>
  );
}

/** Product thumbnail: photo if present, otherwise the image glyph on a sunk square. */
export function Thumb({ src, size = 52, alt = '' }: { src?: string; size?: number; alt?: string }) {
  return (
    <span className="thumb" style={{ width: size, height: size }}>
      {src ? <img className="thumb__img" src={src} alt={alt} /> : <Icon name="imageThumb" size={20} />}
    </span>
  );
}

export function QuoteRow({ to, doc, vat, status, client, amount, desc }: { to: string; doc: string; vat: boolean; status: QuoteStatus; client: string; amount: string; desc: string }) {
  return (
    <Link to={to} className="row quote-row">
      <span className="quote-row__meta">
        <span className="quote-row__doc">
          <span className="t-mono">{doc}</span>
          <span className="t-caption" style={{ color: 'var(--rule-strong)' }}>·</span>
          <span className="t-caption">{vat ? 'มี VAT' : 'ไม่มี VAT'}</span>
        </span>
        <StatusMark status={status} />
      </span>
      <span className="quote-row__main">
        <span className="quote-row__client t-title-client ellipsis">{client || 'ยังไม่ระบุลูกค้า'}</span>
        <span className="t-figure-m num">{amount}</span>
      </span>
      <span className="t-body-s c-ink-3">{desc}</span>
    </Link>
  );
}

export function ProductRow({ to, name, sku, price, qty, image, low, onClick }: { to?: string; name: string; sku: string; price: string; qty: number | string; image?: string; low?: boolean; onClick?: () => void }) {
  const inner = (
    <>
      <Thumb src={image} />
      <span className="product-row__info">
        <span className="t-label-m">{name}</span>
        <span className="t-mono c-ink-3 ellipsis">{sku}</span>
        <span className="t-figure-s c-ink-2">{price}</span>
      </span>
      <span className={cx('product-row__qty', low && 'product-row__qty--low')}>
        <span className="t-caption c-ink-3">คงเหลือ</span>
        <span className="t-figure-m">{qty}</span>
      </span>
    </>
  );
  if (to)
    return (
      <Link to={to} className="row product-row">
        {inner}
      </Link>
    );
  return (
    <button type="button" className="row product-row" onClick={onClick}>
      {inner}
    </button>
  );
}

// ---------- Photos ----------

/** Hidden file input that opens the camera on phones (SRV-01, QTN-06, product photos). */
export function PhotoPicker({ onPick, children, capture = true, className, multiple }: { onPick: (dataUrl: string, file: File) => void; children: ReactNode; capture?: boolean; className?: string; multiple?: boolean }) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <>
      <button type="button" className={className} onClick={() => ref.current?.click()}>
        {children}
      </button>
      <input
        ref={ref}
        type="file"
        accept="image/*"
        capture={capture ? 'environment' : undefined}
        multiple={multiple}
        hidden
        onChange={async (e) => {
          for (const f of Array.from(e.target.files ?? [])) onPick(await fileToDataUrl(f), f);
          e.target.value = '';
        }}
      />
    </>
  );
}

export function PhotoTile({ src, label, onClick }: { src?: string; label?: string; onClick?: () => void }) {
  const El = onClick ? 'button' : 'div';
  return (
    <El type={onClick ? 'button' : undefined} className={cx('photo-tile', src && 'photo-tile--has-img')} onClick={onClick}>
      {src ? <img className="photo-tile__img" src={src} alt={label ?? ''} /> : <Icon name="imageThumb" size={20} />}
      {label && <span className="photo-tile__label ellipsis">{label}</span>}
    </El>
  );
}

// ---------- Overlays ----------
export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: ReactNode; children: ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <div className="sheet__grip" />
        <div className="sheet__title">
          <h2 className="t-display-m">{title}</h2>
          <button type="button" className="btn btn--ghost" onClick={onClose}>
            ปิด
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

let toastSetter: ((m: string | null) => void) | null = null;
/** Fire-and-forget toast message. */
export function toast(message: string) {
  toastSetter?.(message);
}
export function ToastHost() {
  const [msg, setMsg] = useState<string | null>(null);
  useEffect(() => {
    toastSetter = setMsg;
    return () => {
      toastSetter = null;
    };
  }, []);
  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setMsg(null), 2600);
    return () => clearTimeout(t);
  }, [msg]);
  return msg ? (
    <div className="toast" role="status">
      {msg}
    </div>
  ) : null;
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="empty t-body-s">{children}</p>;
}
