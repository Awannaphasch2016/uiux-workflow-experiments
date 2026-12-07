import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, Icon, Screen, Seal, StatusMark } from '../../components/ui'
import { baht, docNo, totals } from './data'
import { Header } from './Header'
import { setStatus, useQtn } from './store'
import './qtn.css'

const STEPS = [
  { label: 'สร้างใบเสนอราคา', at: '05 ธ.ค. 10:15' },
  { label: 'ส่งลิงก์ให้ลูกค้า', at: '05 ธ.ค. 10:20' },
  { label: 'ลูกค้าเปิดลิงก์', at: '05 ธ.ค. 18:02' },
]

export default function QtnSlip() {
  const navigate = useNavigate()
  const { current: q } = useQtn()
  const [confirmed, setConfirmed] = useState(false)
  const reject = () => { setStatus(q.key, 'awaiting'); navigate('/qtn') }
  return (
    <Screen footer={
      <div className="q-footer">
        <Button kind="secondary" onClick={reject}>ตีกลับสลิป</Button>
        <Button disabled={confirmed} onClick={() => setConfirmed(true)}>{confirmed ? 'รับชำระแล้ว' : 'ยืนยันรับชำระ'}</Button>
      </div>
    }>
      <Header title={docNo(q)} mono />
      <div className="q-body">
        <div className="q-banner">
          <StatusMark status="paid" />
          <span className="q-display-m c-ink">{confirmed ? 'รับชำระเรียบร้อย' : 'ได้รับสลิปแล้ว'}</span>
          <span className="t-body-s c-ink-2">คุณสมชายแนบสลิปเมื่อ 07 ธ.ค. 69 · 14:32</span>
        </div>
        <div className="q-slip">
          <span className="q-slip__img"><Icon name="image" size={22} /></span>
          <span className="q-slip__info">
            <span className="t-overline c-ink">สลิปการโอน</span>
            <span className="t-mono-id c-ink-2">slip_0712.jpg</span>
            <span style={{ height: 8 }} />
            <span className="t-caption c-ink-2">ยอดในสลิป</span>
            <span className="t-figure-m c-ink">{baht(totals(q).net)}</span>
          </span>
        </div>
        <div className="q-sheet">
          <span className="t-overline c-ink">ไทม์ไลน์</span>
          {STEPS.map((s, i) => (
            <div className="q-tl" key={s.label}>
              <span className="q-tl__rail">
                <span className={`q-tl__stub${i === 0 ? ' q-tl__stub--none' : ''}`} />
                <span className="q-tl__dot" />
                <span className="q-tl__line" />
              </span>
              <span className="q-tl__row"><span className="t-body-m c-ink-2">{s.label}</span><span className="t-mono-id c-ink-3">{s.at}</span></span>
            </div>
          ))}
          <div className="q-tl">
            <span className="q-tl__rail">
              <span className="q-tl__stub" />
              <Seal />
              <span className="q-tl__line q-tl__line--none" />
            </span>
            <span className="q-tl__row"><span className="t-label-m c-ink">ลูกค้าแนบสลิป</span><span className="t-mono-id c-ink-3">07 ธ.ค. 14:32</span></span>
          </div>
        </div>
      </div>
    </Screen>
  )
}
