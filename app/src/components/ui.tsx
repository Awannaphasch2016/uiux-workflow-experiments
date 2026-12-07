/**
 * Studio Ledger shared components — implemented from the Figma "Ledger · Components" frame.
 * Every screen should compose these instead of re-creating them.
 */
import type { ReactNode, ButtonHTMLAttributes } from 'react'
import { NavLink } from 'react-router-dom'
import './ui.css'

/* ---------- Icon ---------- */
export type IconName =
  | 'home' | 'box' | 'scan' | 'doc' | 'chart' | 'plus' | 'minus' | 'back' | 'chevron'
  | 'more' | 'search' | 'image' | 'camera' | 'phone' | 'pin' | 'check' | 'filter'
  | 'download' | 'upload' | 'tag' | 'qr' | 'link' | 'calendar' | 'store'

/** 24×24 line icon (1.5px stroke, ink) downloaded from Figma into /public/icons. */
export function Icon({ name, size = 24, className, alt = '' }: { name: IconName; size?: number; className?: string; alt?: string }) {
  return <img src={`/icons/${name}.svg`} width={size} height={size} alt={alt} className={['icon', className].filter(Boolean).join(' ')} />
}

/* ---------- Seal ---------- */
export function Seal({ className }: { className?: string }) {
  return <span aria-hidden className={['seal', className].filter(Boolean).join(' ')} />
}

/* ---------- StatusBar ---------- */
export function StatusBar() {
  return (
    <div className="statusbar" aria-hidden>
      <span className="t-label-m c-ink">9:41</span>
      <img src="/icons/system.svg" width={66} height={12} alt="" />
    </div>
  )
}

/* ---------- NavBar ---------- */
export type NavKey = 'home' | 'products' | 'scan' | 'docs' | 'reports'
const NAV: { key: NavKey; label: string; icon: string; to: string }[] = [
  { key: 'home', label: 'หน้าหลัก', icon: 'home', to: '/stk/home' },
  { key: 'products', label: 'สินค้า', icon: 'box', to: '/stk/products' },
  { key: 'scan', label: 'สแกน', icon: 'scan', to: '/srv/survey' },
  { key: 'docs', label: 'เอกสาร', icon: 'doc', to: '/qtn' },
  { key: 'reports', label: 'รายงาน', icon: 'chart', to: '/crm' },
]

/** Bottom tab bar. The active tab is marked with the seal above its icon. */
export function NavBar({ active }: { active: NavKey }) {
  return (
    <nav className="navbar" aria-label="เมนูหลัก">
      {NAV.map((n) => {
        const on = n.key === active
        return (
          <NavLink key={n.key} to={n.to} className="navbar__item" aria-current={on ? 'page' : undefined}>
            <span className="navbar__mark">{on && <Seal />}</span>
            <img src={`/icons/nav-${n.icon}-${on ? 'on' : 'off'}.svg`} width={24} height={24} alt="" />
            <span className="t-label-s">{n.label}</span>
          </NavLink>
        )
      })}
    </nav>
  )
}

/* ---------- Screen shell ---------- */
/**
 * Mobile screen frame (390 wide). On desktop it is shown as a device frame with the
 * design's status bar; on phones it fills the viewport and the fake status bar is hidden.
 */
export function Screen({ children, footer, nav, bodyClassName }: {
  children: ReactNode
  /** Sticky bottom area (e.g. action buttons). Rendered above the NavBar if both are given. */
  footer?: ReactNode
  /** Active bottom-nav tab; omit for screens without the tab bar. */
  nav?: NavKey
  bodyClassName?: string
}) {
  return (
    <div className="screen-stage">
      <div className="screen">
        <StatusBar />
        <div className={['screen__body', bodyClassName].filter(Boolean).join(' ')}>{children}</div>
        {(footer || nav) && (
          <div className="screen__footer">
            {footer}
            {nav && <NavBar active={nav} />}
          </div>
        )}
      </div>
    </div>
  )
}

/* ---------- StatusMark ---------- */
export type QuoteStatus = 'draft' | 'opened' | 'awaiting' | 'paid'
const STATUS_LABEL: Record<QuoteStatus, string> = {
  draft: 'ร่าง',
  opened: 'ลูกค้าเปิดลิงก์แล้ว',
  awaiting: 'รอชำระ',
  paid: 'ได้รับสลิป',
}
/** Quote status: circle filled by progress (empty dashed → ¼ → ½ → full) + label. */
export function StatusMark({ status }: { status: QuoteStatus }) {
  return (
    <span className={`statusmark statusmark--${status} t-label-s`}>
      <img src={`/icons/status-${status}.svg`} width={12} height={12} alt="" />
      {STATUS_LABEL[status]}
    </span>
  )
}

/* ---------- Tag ---------- */
export type TagTone = 'neutral' | 'seal' | 'moss' | 'ochre'
/** Thin-bordered rubber-stamp label. */
export function Tag({ children, tone = 'neutral' }: { children: ReactNode; tone?: TagTone }) {
  return <span className={`tag tag--${tone} t-label-s`}>{children}</span>
}

/* ---------- Button ---------- */
export function Button({ kind = 'primary', block, className, children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & {
  kind?: 'primary' | 'secondary'
  block?: boolean
}) {
  return (
    <button
      type="button"
      className={['btn', `btn--${kind}`, 't-label-m', block && 'btn--block', className].filter(Boolean).join(' ')}
      {...rest}
    >
      {children}
    </button>
  )
}

/* ---------- QuoteRow ---------- */
export function QuoteRow({ doc, vat = 'มี VAT', status, client, amount, desc, onClick }: {
  doc: string
  vat?: string
  status: QuoteStatus
  client: string
  amount: string
  desc: string
  onClick?: () => void
}) {
  return (
    <button type="button" className="quoterow" onClick={onClick}>
      <span className="quoterow__meta">
        <span className="quoterow__doc">
          <span className="t-mono-id c-ink-3">{doc}</span>
          <span className="t-caption c-rule-strong">·</span>
          <span className="t-caption c-ink-3">{vat}</span>
        </span>
        <StatusMark status={status} />
      </span>
      <span className="quoterow__main">
        <span className="quoterow__client t-title-client c-ink">{client}</span>
        <span className="t-figure-m c-ink">{amount}</span>
      </span>
      <span className="t-body-s c-ink-3">{desc}</span>
    </button>
  )
}

/* ---------- ProductRow ---------- */
export function ProductRow({ name, sku, price, qty, low, onClick }: {
  name: string
  /** e.g. "BS-E27-09W · แบรนด์ A" */
  sku: string
  price: string
  qty: string | number
  /** Low stock: quantity shown in ochre. */
  low?: boolean
  onClick?: () => void
}) {
  return (
    <button type="button" className="productrow" onClick={onClick}>
      <span className="productrow__thumb">
        <img src="/icons/thumb-image.svg" width={20} height={20} alt="" />
      </span>
      <span className="productrow__info">
        <span className="t-label-m c-ink">{name}</span>
        <span className="t-mono-id c-ink-3">{sku}</span>
        <span className="t-figure-s c-ink-2">{price}</span>
      </span>
      <span className="productrow__qty">
        <span className="t-caption c-ink-3">คงเหลือ</span>
        <span className={`t-figure-m ${low ? 'c-ochre' : 'c-ink'}`}>{qty}</span>
      </span>
    </button>
  )
}

/* ---------- LedgerLine ---------- */
/** Label on the left, figure right-aligned. */
export function LedgerLine({ label, value, className }: { label: ReactNode; value: ReactNode; className?: string }) {
  return (
    <div className={['ledgerline', className].filter(Boolean).join(' ')}>
      <span className="ledgerline__label t-body-m c-ink-2">{label}</span>
      <span className="ledgerline__value t-figure-s c-ink">{value}</span>
    </div>
  )
}
