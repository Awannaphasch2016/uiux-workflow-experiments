import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { Icon } from '../../components/ui'
import './qtn.css'

export function useBack() {
  const navigate = useNavigate()
  return () => (window.history.state?.idx > 0 ? navigate(-1) : navigate('/qtn'))
}

export function Header({ title, mono }: { title: ReactNode; mono?: boolean }) {
  const back = useBack()
  return (
    <div className="q-head">
      <button type="button" className="q-iconbtn" aria-label="ย้อนกลับ" onClick={back}><Icon name="back" size={22} /></button>
      <span className={['q-head__title', mono ? 'q-mono-strong c-ink' : 'q-display-m c-ink'].join(' ')}>{title}</span>
      <button type="button" className="q-iconbtn" aria-label="เพิ่มเติม"><Icon name="more" size={22} /></button>
    </div>
  )
}
