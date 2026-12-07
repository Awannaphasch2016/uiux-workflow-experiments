import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { fmtBaht, fmtDateBE, listQuotations, listSlipsToVerify, type QuotationRow, type QuotationStatus } from '../../domain';
import { useDB } from '../../state/db';
import { useCtx } from '../../app/session';
import { Screen } from '../../app/Screen';
import { DomainErrorPage } from '../../app/ErrorPages';
import {
  Button, ButtonLink, ColumnHead, DateField, EmptyState, IconButton, LoadMore, PageTitle, Pad, QuoteRow, SearchField, Select, Stack, Tabs,
} from '../../ui';
import { QSTATUS_LABEL, quotationMark } from './_parts/common';
import './_parts/qtn.css';

const PAGE = 50;
type TabId = 'ALL' | 'SLIP' | QuotationStatus;
const TABS: { id: TabId; label: string }[] = [
  { id: 'ALL', label: 'ทั้งหมด' },
  { id: 'ISSUED', label: 'รอชำระ' },
  { id: 'SLIP', label: 'ได้รับสลิป' },
  { id: 'DRAFT', label: 'ร่าง' },
  { id: 'DEPOSIT_PAID', label: QSTATUS_LABEL.DEPOSIT_PAID },
  { id: 'PAID', label: QSTATUS_LABEL.PAID },
  { id: 'EXPIRED', label: QSTATUS_LABEL.EXPIRED },
  { id: 'CANCELLED', label: QSTATUS_LABEL.CANCELLED },
];

/** S-13 รายการใบเสนอราคา (QTN-10, §8.3). */
export default function QuotationList() {
  const db = useDB();
  const ctx = useCtx();
  const navigate = useNavigate();
  const [tab, setTab] = useState<TabId>('ALL');
  const [q, setQ] = useState('');
  const [vat, setVat] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [filters, setFilters] = useState(false);
  const [visible, setVisible] = useState(PAGE);

  const result = useMemo(() => {
    try {
      const status = tab === 'ALL' || tab === 'SLIP' ? undefined : tab;
      const all = listQuotations(db, ctx, {
        status, vatType: vat === 'VAT' || vat === 'NONVAT' ? vat : undefined, from: from || undefined, to: to || undefined, q, limit: 100000,
      });
      const slipIds = new Set(listSlipsToVerify(db, ctx).map((s) => s.quotationId));
      return { ok: true as const, all, slipIds };
    } catch (e) {
      return { ok: false as const, error: e };
    }
  }, [db, ctx, tab, vat, from, to, q]);

  if (!result.ok) return <DomainErrorPage error={result.error} />;
  const { all, slipIds } = result;
  const rows: QuotationRow[] = tab === 'SLIP' ? all.items.filter((r) => slipIds.has(r.id)) : all.items;
  const shown = rows.slice(0, visible);
  const filtered = !!(q || vat || from || to || tab !== 'ALL');
  const clear = () => { setQ(''); setVat(''); setFrom(''); setTo(''); setTab('ALL'); setVisible(PAGE); };

  return (
    <Screen
      title="ใบเสนอราคา"
      header={<PageTitle action={<IconButton icon="plus" label="สร้างใบเสนอราคา" variant="outline" onClick={() => navigate('/quotations/new')} />}>ใบเสนอราคา</PageTitle>}
    >
      <Tabs label="สถานะใบเสนอราคา" idPrefix="qtab" items={TABS} value={tab} onChange={(id) => { setTab(id as TabId); setVisible(PAGE); }} />
      <Pad>
        <Stack gap={8}>
          <div className="qtn-searchrow">
            <SearchField label="ค้นหาเลขที่เอกสารหรือชื่อลูกค้า" placeholder="เลขที่เอกสาร หรือชื่อลูกค้า" value={q} onChange={(e) => { setQ(e.target.value); setVisible(PAGE); }} />
            <IconButton icon="filter" label={filters ? 'ซ่อนตัวกรอง' : 'ตัวกรอง'} variant="outline" aria-expanded={filters} onClick={() => setFilters((v) => !v)} />
          </div>
          {filters && (
            <Stack gap={8}>
              <Select label="ประเภทเอกสาร" value={vat} onChange={(e) => { setVat(e.target.value); setVisible(PAGE); }}
                options={[{ value: '', label: 'ทั้งหมด' }, { value: 'VAT', label: 'มี VAT' }, { value: 'NONVAT', label: 'ไม่มี VAT' }]} />
              <div className="qtn-daterow">
                <DateField label="ออกเอกสารตั้งแต่" value={from} max={to || undefined} onChange={(e) => { setFrom(e.target.value); setVisible(PAGE); }} />
                <DateField label="ถึง" value={to} min={from || undefined} onChange={(e) => { setTo(e.target.value); setVisible(PAGE); }} />
              </div>
            </Stack>
          )}
        </Stack>
      </Pad>
      <ColumnHead left="ลูกค้า · เลขที่เอกสาร" right="ยอดรวม (บาท)" />
      {shown.length === 0 ? (
        <Pad>
          {filtered
            ? <EmptyState title="ไม่พบรายการตามตัวกรอง" icon="search" action={<Button variant="secondary" onClick={clear}>ล้างตัวกรอง</Button>} />
            : <EmptyState title="ยังไม่มีใบเสนอราคา" action={<ButtonLink to="/quotations/new">สร้างใบเสนอราคา</ButtonLink>} />}
        </Pad>
      ) : (
        <div role="list" aria-label="รายการใบเสนอราคา" className="qtn-list">
          {shown.map((r) => {
            const mark = quotationMark(r.status, slipIds.has(r.id) && r.status === 'ISSUED');
            const extras = [
              r.issueDate ? `ออกเมื่อ ${fmtDateBE(r.issueDate)}` : '',
              slipIds.has(r.id) && r.status !== 'ISSUED' ? 'มีสลิปรอตรวจ' : '',
              r.hasDraftRevision ? 'มีฉบับร่างแก้ไข' : '',
              r.refundDue > 0 ? `ต้องคืนเงิน ${fmtBaht(r.refundDue)}` : '',
            ].filter(Boolean);
            return (
              <div role="listitem" key={r.id}>
                <QuoteRow
                  to={`/quotations/${r.id}`}
                  docNo={r.displayNumber}
                  vatLabel={r.vatType === 'VAT' ? 'มี VAT' : 'ไม่มี VAT'}
                  customer={r.customerName || '(ยังไม่ระบุลูกค้า)'}
                  summary={extras.join(' · ') || undefined}
                  total={fmtBaht(r.payable)}
                  status={typeof mark === 'string' ? mark : mark}
                />
              </div>
            );
          })}
        </div>
      )}
      {rows.length > shown.length && <LoadMore onClick={() => setVisible((v) => v + PAGE)} />}
    </Screen>
  );
}
