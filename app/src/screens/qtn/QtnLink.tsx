import { useNavigate } from 'react-router-dom'
import { Button, LedgerLine, Screen, Seal } from '../../components/ui'
import { baht, docNo, fmt, totals } from './data'
import { setStatus, useQtn } from './store'
import './qtn.css'

export default function QtnLink() {
  const navigate = useNavigate()
  const { current: q } = useQtn()
  const t = totals(q)
  const attach = () => { setStatus(q.key, 'paid'); navigate('/qtn/slip') }
  return (
    <Screen footer={
      <div className="q-footer q-footer--col">
        <Button block onClick={attach}>แนบสลิปการโอนเงิน</Button>
        <Button block kind="secondary" onClick={() => window.print()}>ดาวน์โหลด PDF</Button>
      </div>
    }>
      <div className="q-body q-cust" style={{ gap: 14 }}>
        <div className="q-brand"><span className="q-monogram">L</span><span className="q-wordmark">LUMINOS</span></div>
        <div className="q-dochead">
          <span className="t-mono-id c-ink-2">{docNo(q)}</span>
          <span className="q-display-l c-ink">ใบเสนอราคา</span>
          <span className="t-title-client c-ink-2">{q.client}</span>
        </div>
        <div>
          <div className="q-parthead"><Seal /><span className="t-overline c-ink" style={{ whiteSpace: 'pre' }}>{'1  ค่าสินค้า'}</span></div>
          {q.items.map((i) => (
            <div className="q-crow" key={i.id}>
              <span className="t-body-m c-ink">{i.name}</span>
              <span className="q-qty t-body-s c-ink-2">{i.qty} {i.unit}</span>
              <span className="q-amt t-figure-s c-ink">{(i.qty * i.price).toLocaleString('en-US')}</span>
            </div>
          ))}
          <LedgerLine label={q.vat ? 'รวม + VAT 7%' : 'รวม'} value={fmt(t.goods + t.goodsVat)} />
        </div>
        <div>
          <div className="q-parthead"><Seal /><span className="t-overline c-ink" style={{ whiteSpace: 'pre' }}>{'2  ค่าติดตั้ง'}</span></div>
          <LedgerLine label={q.vat ? 'ค่าติดตั้ง + VAT 7%' : 'ค่าติดตั้ง'} value={fmt(t.install + t.installVat)} />
          <LedgerLine className="q-ochre-line" label="หัก ณ ที่จ่าย 3%" value={`−${fmt(t.wht)}`} />
        </div>
        <div className="q-grand">
          <div className="q-double" />
          <div className="q-grand__label"><Seal /><span className="t-label-m c-ink">ยอดชำระ</span></div>
          <div className="q-grand__amount q-hero c-ink">{baht(t.net)}</div>
        </div>
      </div>
    </Screen>
  )
}
