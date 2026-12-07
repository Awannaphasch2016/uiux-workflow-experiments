import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Icon, QuoteRow, Screen, type QuoteStatus } from '../../components/ui'
import { FILTERS, baht, docNo, totals, type Filter } from './data'
import { createQuote, setCurrent, useQtn } from './store'
import './qtn.css'

const DEST: Record<QuoteStatus, string> = { paid: '/qtn/slip', awaiting: '/qtn/link', opened: '/qtn/link', draft: '/qtn/new' }

export default function QtnList() {
  const navigate = useNavigate()
  const { quotes } = useQtn()
  const [filter, setFilter] = useState<Filter>('all')
  const match = FILTERS.find((f) => f.key === filter)!.match
  const rows = quotes.filter((q) => match(q.status))
  return (
    <Screen nav="docs">
      <div className="q-listhead">
        <h1 className="q-display-l c-ink">ใบเสนอราคา</h1>
        <button type="button" className="q-iconbtn" aria-label="สร้างใบเสนอราคา" onClick={() => { createQuote(); navigate('/qtn/new') }}>
          <Icon name="plus" size={22} />
        </button>
      </div>
      <div className="q-tabs" role="tablist">
        {FILTERS.map((f) => (
          <button key={f.key} type="button" role="tab" aria-selected={filter === f.key} className="q-tab t-label-m" onClick={() => setFilter(f.key)}>
            {f.label}
          </button>
        ))}
      </div>
      <div className="q-colheads t-overline">
        <span>ลูกค้า · เลขที่เอกสาร</span>
        <span>ยอดรวม (บาท)</span>
      </div>
      <div className="q-ledger">
        {rows.map((q) => (
          <QuoteRow
            key={q.key}
            doc={docNo(q)}
            vat={q.vat ? 'มี VAT' : 'ไม่มี VAT'}
            status={q.status}
            client={q.client}
            amount={baht(totals(q).net)}
            desc={q.desc}
            onClick={() => { setCurrent(q.key); navigate(DEST[q.status]) }}
          />
        ))}
        {rows.length === 0 && <div className="q-empty t-body-m">ไม่มีใบเสนอราคาในสถานะนี้</div>}
      </div>
    </Screen>
  )
}
