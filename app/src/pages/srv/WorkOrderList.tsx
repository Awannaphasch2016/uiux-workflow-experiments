import { useMemo, useState } from 'react';
import { fmtDateBE, listWorkOrders } from '../../domain';
import { useDB } from '../../state/db';
import { useCtx } from '../../app/session';
import { Screen } from '../../app/Screen';
import { DomainErrorPage } from '../../app/ErrorPages';
import { Button, DateField, EmptyState, IconButton, ListRow, LoadMore, PageTitle, Pad, Stack, Tabs } from '../../ui';
import { WO_LABEL, WoMark, timeText, type WoStatus } from './_parts/status';
import './_parts/srv.css';
import '../qtn/_parts/qtn.css';

const PAGE = 50;

/** S-17 รายการใบงาน (appointment ascending, SCHEDULED first; status + date range). */
export default function WorkOrderList() {
  const db = useDB();
  const ctx = useCtx();
  const [tab, setTab] = useState<'ALL' | WoStatus>('ALL');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [filters, setFilters] = useState(false);
  const [visible, setVisible] = useState(PAGE);
  const r = useMemo(() => {
    try { return { ok: true as const, res: listWorkOrders(db, ctx, { status: tab === 'ALL' ? undefined : tab, from: from || undefined, to: to || undefined, limit: 100000 }) }; } catch (e) { return { ok: false as const, e }; }
  }, [db, ctx, tab, from, to]);
  if (!r.ok) return <DomainErrorPage error={r.e} />;
  const rows = r.res.items.slice(0, visible);
  const filtered = tab !== 'ALL' || !!from || !!to;
  return (
    <Screen title="ใบงาน"
      header={<PageTitle action={<IconButton icon="filter" label={filters ? 'ซ่อนตัวกรอง' : 'ตัวกรอง'} variant="outline" aria-expanded={filters} onClick={() => setFilters((v) => !v)} />}>ใบงาน</PageTitle>}>
      <Tabs label="สถานะใบงาน" idPrefix="wtab" value={tab} onChange={(id) => { setTab(id as 'ALL' | WoStatus); setVisible(PAGE); }}
        items={[{ id: 'ALL', label: 'ทั้งหมด' }, { id: 'SCHEDULED', label: WO_LABEL.SCHEDULED }, { id: 'COMPLETED', label: WO_LABEL.COMPLETED }, { id: 'CANCELLED', label: WO_LABEL.CANCELLED }]} />
      {filters && (
        <Pad>
          <Stack gap={8}>
            <div className="qtn-daterow">
              <DateField label="นัดตั้งแต่" value={from} max={to || undefined} onChange={(e) => { setFrom(e.target.value); setVisible(PAGE); }} />
              <DateField label="ถึง" value={to} min={from || undefined} onChange={(e) => { setTo(e.target.value); setVisible(PAGE); }} />
            </div>
          </Stack>
        </Pad>
      )}
      {rows.length === 0 ? (
        <Pad>
          {filtered
            ? <EmptyState title="ไม่พบรายการตามตัวกรอง" icon="search" action={<Button variant="secondary" onClick={() => { setTab('ALL'); setFrom(''); setTo(''); }}>ล้างตัวกรอง</Button>} />
            : <EmptyState title="ยังไม่มีใบงาน" icon="doc" description={ctx.user.role === 'ADMIN' ? 'สร้างใบงานจากใบเสนอราคาที่ชำระมัดจำแล้ว หรือจากบันทึกหน้างาน' : undefined} />}
        </Pad>
      ) : (
        <div className="qtn-list" role="list" aria-label="ใบงาน">
          {rows.map((w) => (
            <div role="listitem" key={w.id}>
              <ListRow to={`/workorders/${w.id}`} meta={w.number} title={w.customerName} subtitle={`นัด ${fmtDateBE(w.appointmentDate)}${timeText(w.appointmentTime)}`} figure={<WoMark status={w.status} />} />
            </div>
          ))}
        </div>
      )}
      {r.res.items.length > rows.length && <LoadMore onClick={() => setVisible((v) => v + PAGE)} />}
    </Screen>
  );
}
