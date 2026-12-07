/** Local building blocks for the SRV screens (header, sheet, stepper, photo tile). */
import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { Icon, type IconName } from '../../components/ui'
import './srv.css'

export function useBack() {
  const navigate = useNavigate()
  return () => {
    if ((window.history.state?.idx ?? 0) > 0) navigate(-1)
    else navigate('/srv/survey')
  }
}

/** Screen header: back arrow, serif title, right action (icon button). */
export function Header({ title, right }: { title: string; right?: ReactNode }) {
  const back = useBack()
  return (
    <header className="srv-header">
      <button type="button" className="srv-header__btn" onClick={back} aria-label="ย้อนกลับ">
        <Icon name="back" size={22} />
      </button>
      <h1 className="srv-header__title">{title}</h1>
      {right}
    </header>
  )
}

export function HeaderBtn({ icon, label, onClick, href }: { icon: IconName; label: string; onClick?: () => void; href?: string }) {
  if (href) return <a className="srv-header__btn" href={href} aria-label={label}><Icon name={icon} size={22} /></a>
  return <button type="button" className="srv-header__btn" onClick={onClick} aria-label={label}><Icon name={icon} size={22} /></button>
}

export function Footer({ children }: { children: ReactNode }) {
  return <div className="srv-footer">{children}</div>
}

export function SheetHead({ title, aux }: { title: ReactNode; aux?: ReactNode }) {
  return (
    <div className="srv-head t-overline">
      <span className="srv-head__title">{title}</span>
      {aux && <span className="srv-head__aux">{aux}</span>}
    </div>
  )
}

export function Stepper({ value, onChange, label }: { value: number; onChange: (v: number) => void; label: string }) {
  return (
    <div className="srv-stepper" role="group" aria-label={label}>
      <button type="button" disabled={value <= 0} onClick={() => onChange(Math.max(0, value - 1))} aria-label="ลด">
        <img src="/screens/srv/minus-2-16.svg" width={16} height={16} alt="" />
      </button>
      <span className="srv-stepper__n t-label-m">{value}</span>
      <button type="button" onClick={() => onChange(value + 1)} aria-label="เพิ่ม">
        <img src="/screens/srv/plus-2-16.svg" width={16} height={16} alt="" />
      </button>
    </div>
  )
}

/** Placeholder photo tile (image icon + caption). */
export function PhotoTile({ label, size, className }: { label?: string; size: 'sm' | 'md' | 'lg' | 'sq'; className?: string }) {
  return (
    <div className={`srv-photo srv-photo--${size} ${className ?? ''}`}>
      <img src="/screens/srv/image-3-18.svg" width={18} height={18} alt="" />
      {label && <span className="t-caption">{label}</span>}
    </div>
  )
}
