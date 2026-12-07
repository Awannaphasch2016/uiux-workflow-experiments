import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, Icon, LedgerLine, Screen, Seal } from '../../components/ui'
import { baht, fmt, totals } from './data'
import { Header } from './Header'
import { setStatus, useQtn } from './store'
import './qtn.css'

export default function QtnSummary() {
  const navigate = useNavigate()
  const { current: q } = useQtn()
  const [copied, setCopied] = useState(false)
  const t = totals(q)
  const link = `luminos.app/q/QT-${q.vat ? 'V' : 'N'}-${q.seq}`
  const send = () => {
    if (q.status === 'draft') setStatus(q.key, 'awaiting')
    navigate('/qtn/link')
  }
  const copy = () => { void navigator.clipboard?.writeText(link).catch(() => {}); setCopied(true) }
  return (
    <Screen footer={
      <div className="q-footer">
        <Button kind="secondary" onClick={() => window.print()}>Export PDF</Button>
        <Button onClick={send}>ส่งลิงก์ลูกค้า</Button>
      </div>
    }>
      <Header title="สรุปใบเสนอราคา" />
      <div className="q-body">
        <div className="q-sheet">
          <div className="q-parthead"><Seal /><span className="t-overline c-ink">ส่วนที่ 1: ค่าสินค้า</span></div>
          <LedgerLine label="ค่าสินค้า" value={fmt(t.goods)} />
          {q.vat && <LedgerLine label="VAT 7%" value={fmt(t.goodsVat)} />}
          <div style={{ height: 8 }} />
          <div className="q-parthead"><Seal /><span className="t-overline c-ink">ส่วนที่ 2: ค่าติดตั้ง</span></div>
          <LedgerLine label="ค่าติดตั้ง" value={fmt(t.install)} />
          {q.vat && <LedgerLine label="VAT 7%" value={fmt(t.installVat)} />}
          <LedgerLine className="q-ochre-line" label="หัก ณ ที่จ่าย 3% (ก่อน VAT)" value={`−${fmt(t.wht)}`} />
          <div className="q-grand">
            <div className="q-double" />
            <div className="q-grand__label"><Seal /><span className="t-label-m c-ink">ยอดที่ลูกค้าชำระจริง</span></div>
            <div className="q-grand__amount q-hero c-ink">{baht(t.net)}</div>
          </div>
        </div>

        <div className="q-sheet">
          <div style={{ display: 'flex', paddingBottom: 4 }}>
            <span className="t-overline c-ink" style={{ flex: 1 }}>เงื่อนไขแบบย่อ</span>
            <button type="button" className="t-label-s c-ink">แก้ไข</button>
          </div>
          <p className="t-body-s c-ink-2">มัดจำ 50% ก่อนเริ่มงาน · รับประกันงานติดตั้ง 1 ปี · ราคายืนยัน 30 วัน</p>
        </div>

        <div className="q-sheet" style={{ gap: 4 }}>
          <span className="t-overline c-ink">ลิงก์สำหรับลูกค้า</span>
          <button type="button" className="q-linkbox" onClick={copy} aria-label="คัดลอกลิงก์">
            <Icon name="link" size={18} />
            <span className="q-mono-strong c-ink">{link}</span>
          </button>
          <span className={`t-caption ${copied ? 'q-copied' : 'c-ink-2'}`}>{copied ? 'คัดลอกลิงก์แล้ว' : 'ลูกค้าดูทั้ง 2 ส่วนในหน้าเดียว'}</span>
        </div>
      </div>
    </Screen>
  )
}
