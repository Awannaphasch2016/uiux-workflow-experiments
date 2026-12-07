import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { can, fmtDateBE, listSurveys } from '../../domain';
import { useDB } from '../../state/db';
import { useCtx } from '../../app/session';
import { Screen } from '../../app/Screen';
import { DomainErrorPage } from '../../app/ErrorPages';
import { ButtonLink, EmptyState, IconButton, ListRow, LoadMore, PageTitle, Pad, SearchField, StatusMark, Tabs, Button } from '../../ui';
import './_parts/srv.css';
import '../qtn/_parts/qtn.css';

const PAGE = 50;
type Tab = 'ALL' | 'DRAFT' | 'CONVERTED';

/** S-16 รายการบันทึกหน้างาน (SRV-01; visit date newest first; status + search). */
export default function SurveyList() {
  const db = useDB();
  const ctx = useCtx();
  const nav = useNavigate();
  const [tab, setTab] = useState<Tab>('ALL');
  const [q, setQ] = useState('');
  const [visible, setVisible] = useState(PAGE);
  const r = useMemo(() => {
    try { return { ok: true as const, res: listSurveys(db, ctx, { status: tab === 'ALL' ? undefined : tab, q, limit: 100000 }) }; } catch (e) { return { ok: false as const, e }; }
  }, [db, ctx, tab, q]);
  if (!r.ok) return <DomainErrorPage error={r.e} />;
  const rows = r.res.items.slice(0, visible);
  const filtered = !!q || tab !== 'ALL';
  return (
    <Screen title="บันทึกหน้างาน"
      header={<PageTitle action={can(ctx.user, 'P15') && ctx.warehouse === 'LM' ? <IconButton icon="plus" label="บันทึกหน้างานใหม่" variant="outline" onClick={() => nav('/surveys/new')} /> : undefined}>บันทึกหน้างาน</PageTitle>}>
      <Tabs label="สถานะบันทึกหน้างาน" idPrefix="stab" value={tab} onChange={(id) => { setTab(id as Tab); setVisible(PAGE); }}
        items={[{ id: 'ALL', label: 'ทั้งหมด' }, { id: 'DRAFT', label: 'ร่าง' }, { id: 'CONVERTED', label: 'แปลงแล้ว' }]} />
      <Pad><SearchField label="ค้นหาเลข SV หรือชื่อลูกค้า" placeholder="เลข SV หรือชื่อลูกค้า" value={q} onChange={(e) => { setQ(e.target.value); setVisible(PAGE); }} /></Pad>
      {ctx.warehouse !== 'LM' && <Pad><p className="t-body-s srv-muted">บันทึกหน้างานใช้กับคลัง Luminos เท่านั้น</p></Pad>}
      {rows.length === 0 ? (
        <Pad>
          {filtered
            ? <EmptyState title="ไม่พบรายการตามตัวกรอง" icon="search" action={<Button variant="secondary" onClick={() => { setQ(''); setTab('ALL'); }}>ล้างตัวกรอง</Button>} />
            : <EmptyState title="ยังไม่มีบันทึกหน้างาน" icon="image" action={ctx.warehouse === 'LM' ? <ButtonLink to="/surveys/new">บันทึกหน้างานใหม่</ButtonLink> : undefined} />}
        </Pad>
      ) : (
        <div className="qtn-list" role="list" aria-label="บันทึกหน้างาน">
          {rows.map((s) => (
            <div role="listitem" key={s.id}>
              <ListRow to={`/surveys/${s.id}`} meta={s.number} title={s.customerName} subtitle={`เข้าหน้างาน ${fmtDateBE(s.visitDate)}`}
                figure={<StatusMark tone={s.status === 'DRAFT' ? 'muted' : 'moss'} label={s.status === 'DRAFT' ? 'ร่าง' : 'แปลงแล้ว'} />} />
            </div>
          ))}
        </div>
      )}
      {r.res.items.length > rows.length && <LoadMore onClick={() => setVisible((v) => v + PAGE)} />}
    </Screen>
  );
}
