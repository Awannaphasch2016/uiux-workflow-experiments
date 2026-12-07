import { useNavigate } from 'react-router-dom'
import { Button, Icon, Screen, Seal } from '../../components/ui'
import { bahtInt, docNo, totals } from './data'
import { Header } from './Header'
import { setQty, setVat, useQtn } from './store'
import './qtn.css'

export default function QtnCreate() {
  const navigate = useNavigate()
  const { current: q } = useQtn()
  const t = totals(q)
  return (
    <Screen
      footer={<div className="q-footer"><Button block onClick={() => navigate('/qtn/summary')}>ถัดไป: สรุปยอด</Button></div>}
    >
      <Header title="ใบเสนอราคาใหม่" />
      <div className="q-body" style={{ gap: 10, paddingTop: 0 }}>
        <div className="q-seg t-label-m">
          <button type="button" aria-pressed={q.vat} onClick={() => setVat(q.key, true)}>มี VAT</button>
          <button type="button" aria-pressed={!q.vat} onClick={() => setVat(q.key, false)}>ไม่มี VAT</button>
        </div>
        <div className="q-fields">
          <div className="q-field">
            <span className="t-caption c-ink-2">เลขที่เอกสาร</span>
            <div className="q-input q-mono-strong c-ink">{docNo(q)}</div>
          </div>
          <div className="q-field">
            <span className="t-caption c-ink-2">วันที่</span>
            <div className="q-input t-figure-s c-ink">07/12/2569</div>
          </div>
        </div>
        <div className="q-field">
          <span className="t-caption c-ink-2">ลูกค้า</span>
          <div className="q-input t-title-client c-ink">{q.client}</div>
        </div>

        <div className="q-sheet" style={{ padding: '10px 16px' }}>
          <div className="q-parthead"><Seal /><span className="q-display-m c-ink">1</span><span className="q-display-m c-ink">ค่าสินค้า</span></div>
          {q.items.map((i) => (
            <div className="q-item" key={i.id}>
              <span className="q-item__thumb"><Icon name="image" size={18} /></span>
              <span className="q-item__info">
                <span className="t-label-m c-ink">{i.name}</span>
                <span className="q-stepper t-caption c-ink-2">
                  <button type="button" aria-label="ลด" onClick={() => setQty(q.key, i.id, -1)}><Icon name="minus" size={14} /></button>
                  <output aria-live="polite">{i.qty}</output>
                  <button type="button" aria-label="เพิ่ม" onClick={() => setQty(q.key, i.id, 1)}><Icon name="plus" size={14} /></button>
                  {i.unit} × {bahtInt(i.price)}{i.discount > 0 ? ` · ส่วนลด ${i.discount}%` : ""}
                </span>
              </span>
              <span className="q-item__amount t-figure-s c-ink">{bahtInt(i.qty * i.price * (1 - i.discount / 100))}</span>
            </div>
          ))}
          <button type="button" className="q-pick t-label-m c-ink" onClick={() => navigate('/stk/products')}>
            <Icon name="box" size={18} />เลือกสินค้าจากสต็อก Luminos
          </button>
        </div>

        <div className="q-sheet" style={{ padding: '10px 16px' }}>
          <div className="q-parthead"><Seal /><span className="q-display-m c-ink">2</span><span className="q-display-m c-ink">ค่าติดตั้ง (บริการ)</span></div>
          <div className="q-service">
            <span className="q-item__info">
              <span className="t-label-m c-ink">{q.installLabel}</span>
              <span className="t-caption c-ink-2">เหมาจ่าย</span>
            </span>
            <span className="t-figure-s c-ink">{bahtInt(q.install)}</span>
          </div>
          <div className="q-note t-body-s">หัก ณ ที่จ่าย 3% คิดจากค่าติดตั้งเท่านั้น</div>
        </div>

        <div className="q-live t-caption c-ink-2" aria-live="polite">
          <span>ค่าสินค้า {bahtInt(t.goods)}{q.vat ? ` + VAT 7%` : ''}</span>
          <span>สุทธิ {bahtInt(t.net)}</span>
        </div>
      </div>
    </Screen>
  )
}
