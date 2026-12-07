import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { fmtBaht, fmtDateBE, getSettings, listOrders, type OrderStatus } from '../../domain';
import { useDB } from '../../state/db';
import { DomainErrorPage } from '../../app/ErrorPages';
import { Screen } from '../../app/Screen';
import { useCtx } from '../../app/session';
import {
  Button, ColumnHead, DateField, Dialog, EmptyState, IconButton, LoadMore, PageTitle, Pad, QuoteRow, SearchField, Select, Tabs,
} from '../../ui';
import { useDebounced } from '../common/util';
import { ORDER_STATUS_LABEL } from './_parts/labels';

const PAGE = 50;
const TONE: Record<OrderStatus, 'muted' | 'moss' | 'seal'> = { DRAFT: 'muted', CONFIRMED: 'moss', VOIDED: 'seal' };

/** S-08 ออเดอร์ขาย list (§8.3) */
export default function OrderList() {
  const db = useDB();
  const ctx = useCtx();
  const nav = useNavigate();
  const [text, setText] = useState('');
  const q = useDebounced(text.trim(), 300);
  const [status, setStatus] = useState<'all' | OrderStatus>('all');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [channelId, setChannelId] = useState('');
  const [open, setOpen] = useState(false);
  const [pages, setPages] = useState(1);
  useEffect(() => { setPages(1); }, [q, status, from, to, channelId, ctx.warehouse]);

  let page, channels;
  try {
    channels = getSettings(db, ctx).channels;
    page = listOrders(db, ctx, {
      q, status: status === 'all' ? undefined : status, from: from || undefined, to: to || undefined, channelId: channelId || undefined, limit: pages * PAGE,
    });
  } catch (e) { return <DomainErrorPage error={e} />; }
  const filtered = !!(q || status !== 'all' || from || to || channelId);
  const clear = () => { setText(''); setStatus('all'); setFrom(''); setTo(''); setChannelId(''); };
  const advanced = !!(from || to || channelId);

  return (
    <Screen title="ออเดอร์ขาย" header={<PageTitle action={<IconButton icon="plus" label="สร้างออเดอร์" onClick={() => nav('/orders/new')} />}>ออเดอร์ขาย</PageTitle>}>
      <Pad>
        <form role="search" onSubmit={(e) => e.preventDefault()}>
          <SearchField label="ค้นหาเลขที่ออเดอร์หรือเลขอ้างอิง" placeholder="ค้นหาเลข SO หรือเลขอ้างอิง" value={text} onChange={(e) => setText(e.target.value)} />
        </form>
      </Pad>
      <Tabs label="สถานะออเดอร์" idPrefix="olist" value={status} onChange={(v) => setStatus(v as typeof status)}
        items={[{ id: 'all', label: 'ทั้งหมด' }, { id: 'DRAFT', label: 'ร่าง' }, { id: 'CONFIRMED', label: 'ยืนยันแล้ว' }, { id: 'VOIDED', label: 'ยกเลิกแล้ว' }]} />
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 12px 0 20px', color: 'var(--color-ink-2)' }} className="t-body-s">
        <span role="status">{page.total} รายการ{advanced ? ' (กรองแล้ว)' : ''}</span>
        <IconButton icon="filter" label="ตัวกรองวันที่และช่องทาง" onClick={() => setOpen(true)} />
      </div>
      {page.total === 0 ? (
        filtered ? (
          <EmptyState icon="search" title="ไม่พบรายการตามตัวกรอง" action={<Button variant="secondary" onClick={clear}>ล้างตัวกรอง</Button>} />
        ) : (
          <EmptyState icon="doc" title="ยังไม่มีออเดอร์" action={<Button onClick={() => nav('/orders/new')}>สร้างออเดอร์</Button>} />
        )
      ) : (
        <div>
          <ColumnHead left="เลขที่ · วันที่ · ช่องทาง" right="ยอดขาย (บาท)" />
          {page.items.map((o) => (
            <QuoteRow key={o.id} to={o.status === 'DRAFT' ? `/orders/${o.id}/edit` : `/orders/${o.id}`}
              docNo={o.number ?? 'ร่าง'} vatLabel={o.channelName} customer={fmtDateBE(o.orderDate)}
              summary={`${o.itemsCount} รายการ${o.externalRef ? ` · อ้างอิง ${o.externalRef}` : ''}`}
              total={fmtBaht(o.gross)} status={{ tone: TONE[o.status], label: ORDER_STATUS_LABEL[o.status] }} />
          ))}
        </div>
      )}
      {page.hasMore && <LoadMore onClick={() => setPages((n) => n + 1)} />}
      <Dialog open={open} onClose={() => setOpen(false)} title="ตัวกรอง"
        actions={<><Button variant="secondary" onClick={() => { setFrom(''); setTo(''); setChannelId(''); setOpen(false); }}>ล้างตัวกรอง</Button><Button onClick={() => setOpen(false)}>ตกลง</Button></>}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <DateField label="ตั้งแต่วันที่" value={from} max={to || undefined} onChange={(e) => setFrom(e.target.value)} />
          <DateField label="ถึงวันที่" value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} />
          <Select label="ช่องทาง" value={channelId} placeholder="ทุกช่องทาง" options={channels.map((c) => ({ value: c.id, label: c.name }))} onChange={(e) => setChannelId(e.target.value)} />
        </div>
      </Dialog>
    </Screen>
  );
}
