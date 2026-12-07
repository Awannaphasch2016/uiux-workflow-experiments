import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { quoteTotals } from '../../domain/calc';
import type { Quote } from '../../domain/types';
import { baht } from '../../lib/format';
import { useAppState } from '../../store/store';
import { Empty, IconButton, PageHead, QuoteRow, Screen, Tabs } from '../../ui/kit';
import { Icon } from '../../ui/Icon';
import './quotes.css';

type Tab = 'all' | 'pending' | 'paid' | 'draft';

const inTab = (q: Quote, t: Tab) =>
  t === 'all' ||
  (t === 'pending' && (q.status === 'pending' || q.status === 'opened')) ||
  (t === 'paid' && (q.status === 'paid' || q.status === 'confirmed')) ||
  (t === 'draft' && q.status === 'draft');

export const quoteDesc = (q: Quote) => {
  const parts = [q.items.length ? 'ค่าสินค้า' : '', q.services.length ? 'ค่าติดตั้ง' : ''].filter(Boolean);
  return parts.length ? parts.join(' + ') : 'ยังไม่มีรายการ';
};

export default function QuotesScreen() {
  const nav = useNavigate();
  const quotes = useAppState((s) => s.quotes);
  const [tab, setTab] = useState<Tab>('all');
  const list = quotes.filter((q) => inTab(q, tab)).sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <Screen>
      <PageHead title="ใบเสนอราคา" action={<IconButton icon="plus" label="สร้างใบเสนอราคา" to="/quotes/new" />} />
      <Tabs
        value={tab}
        onChange={setTab}
        options={[
          { value: 'all', label: 'ทั้งหมด' },
          { value: 'pending', label: 'รอชำระ' },
          { value: 'paid', label: 'ได้รับสลิป' },
          { value: 'draft', label: 'ร่าง' },
        ]}
      />
      <button type="button" className="q-link-row" onClick={() => nav('/surveys')}>
        <Icon name="pin" size={18} />
        <span className="q-link-row__label t-body-s">หน้างาน &amp; ใบงานติดตั้ง</span>
        <Icon name="chevron" size={18} />
      </button>
      <div className="q-colhead">
        <span>ลูกค้า · เลขที่เอกสาร</span>
        <span>ยอดรวม (บาท)</span>
      </div>
      <div className="ledger" style={{ borderTop: 0 }}>
        {list.map((q) => (
          <QuoteRow
            key={q.id}
            to={q.status === 'draft' ? `/quotes/${q.id}/edit` : `/quotes/${q.id}`}
            doc={q.docNo}
            vat={q.vat}
            status={q.status}
            client={q.customerName}
            amount={baht(quoteTotals(q).grand)}
            desc={quoteDesc(q)}
          />
        ))}
      </div>
      {list.length === 0 && <Empty>ยังไม่มีใบเสนอราคาในหมวดนี้</Empty>}
    </Screen>
  );
}
