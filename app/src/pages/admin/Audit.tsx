import { useEffect, useMemo, useState } from 'react';
import { can, fmtDateTimeBE, listAudit, listUsers, type AuditEntity, type AuditEntry } from '../../domain';
import { useDB } from '../../state/db';
import { DomainErrorPage, ForbiddenPage } from '../../app/ErrorPages';
import { Screen } from '../../app/Screen';
import { useCtx } from '../../app/session';
import { Button, DateField, Dialog, EmptyState, IconButton, LoadMore, Select, TopBar } from '../../ui';

const ENTITY_LABEL: Record<AuditEntity, string> = {
  user: 'ผู้ใช้', settings: 'ตั้งค่า', channel: 'ช่องทางขาย', unit: 'หน่วย', group: 'กลุ่มสินค้า', product: 'สินค้า', lot: 'ล็อต',
  order: 'ออเดอร์', return: 'คืนสินค้า', adjustment: 'ปรับสต็อก', import: 'นำเข้า', quotation: 'ใบเสนอราคา', payment: 'การชำระเงิน',
  refundNote: 'บันทึกคืนเงิน', survey: 'บันทึกหน้างาน', workOrder: 'ใบงาน', erasure: 'ลบข้อมูลส่วนบุคคล', system: 'ระบบ',
};
const fmtVal = (v: unknown): string => (v === null || v === undefined ? '—' : typeof v === 'object' ? JSON.stringify(v) : String(v));

function Changes({ e }: { e: AuditEntry }) {
  const keys = [...new Set([...Object.keys(e.before ?? {}), ...Object.keys(e.after ?? {})])];
  if (!keys.length) return null;
  return (
    <dl className="t-body-s" style={{ marginTop: 6, display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '2px 12px', color: 'var(--color-ink-2)' }}>
      {keys.map((k) => (
        <div key={k} style={{ display: 'contents' }}>
          <dt className="t-mono-id">{k}</dt>
          <dd style={{ overflowWrap: 'anywhere' }}>{e.before && k in e.before ? <span>{fmtVal(e.before[k])} → </span> : null}<strong>{e.after && k in e.after ? fmtVal(e.after[k]) : '—'}</strong></dd>
        </div>
      ))}
    </dl>
  );
}

/** S-12 บันทึกการแก้ไข (COM-04, Admin) */
export default function Audit() {
  const db = useDB();
  const ctx = useCtx();
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [userId, setUserId] = useState('');
  const [entity, setEntity] = useState('');
  const [action, setAction] = useState('');
  const [open, setOpen] = useState(false);
  const [pages, setPages] = useState(1);
  useEffect(() => { setPages(1); }, [from, to, userId, entity, action]);
  const allowed = can(ctx.user, 'P18');
  const actions = useMemo(() => (allowed ? [...new Set(db.audit.map((a) => a.action))].sort() : []), [db.audit, allowed]);
  if (!allowed) return <ForbiddenPage />;

  let items: AuditEntry[] = [];
  let total = 0;
  let users;
  try {
    users = listUsers(db, ctx);
    for (let p = 0; p < pages; p++) {
      const r = listAudit(db, ctx, { from: from || undefined, to: to || undefined, userId: userId || undefined, entity: (entity || undefined) as AuditEntity | undefined, action: action || undefined, page: p });
      items = items.concat(r.items);
      total = r.total;
    }
  } catch (e) { return <DomainErrorPage error={e} />; }
  const filtered = !!(from || to || userId || entity || action);
  const clear = () => { setFrom(''); setTo(''); setUserId(''); setEntity(''); setAction(''); };

  return (
    <Screen title="บันทึกการแก้ไข" wide header={<TopBar title="บันทึกการแก้ไข" backTo="/more" actions={<IconButton icon="filter" label="ตัวกรอง" onClick={() => setOpen(true)} />} />}>
      <p className="t-body-s" role="status" style={{ padding: '0 20px', color: 'var(--color-ink-2)' }}>{total} รายการ{filtered ? ' (กรองแล้ว)' : ''} · ใหม่สุดก่อน</p>
      {items.length === 0 ? (
        <EmptyState icon="search" title="ไม่พบรายการตามตัวกรอง" action={filtered ? <Button variant="secondary" onClick={clear}>ล้างตัวกรอง</Button> : undefined} />
      ) : (
        <ul>
          {items.map((e) => (
            <li key={e.id} className="ui-row" style={{ flexDirection: 'column', gap: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                <span className="t-label-m">{ENTITY_LABEL[e.entity] ?? e.entity} · <span className="t-mono-id-strong">{e.action}</span></span>
                <span className="t-caption" style={{ color: 'var(--color-ink-3)', flex: 'none' }}>{fmtDateTimeBE(e.at)}</span>
              </div>
              <span className="t-caption" style={{ color: 'var(--color-ink-2)' }}>โดย {e.userName}{e.warehouse ? ` · ${e.warehouse}` : ''}</span>
              <Changes e={e} />
            </li>
          ))}
        </ul>
      )}
      {items.length < total && <LoadMore onClick={() => setPages((n) => n + 1)} />}
      <Dialog open={open} onClose={() => setOpen(false)} title="ตัวกรอง"
        actions={<><Button variant="secondary" onClick={() => { clear(); setOpen(false); }}>ล้างตัวกรอง</Button><Button onClick={() => setOpen(false)}>ตกลง</Button></>}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <DateField label="ตั้งแต่วันที่" value={from} max={to || undefined} onChange={(e) => setFrom(e.target.value)} />
          <DateField label="ถึงวันที่" value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} />
          <Select label="ผู้ใช้" value={userId} placeholder="ทุกคน" options={users.map((u) => ({ value: u.id, label: u.displayName }))} onChange={(e) => setUserId(e.target.value)} />
          <Select label="ประเภทข้อมูล" value={entity} placeholder="ทั้งหมด" options={(Object.keys(ENTITY_LABEL) as AuditEntity[]).map((k) => ({ value: k, label: ENTITY_LABEL[k] }))} onChange={(e) => setEntity(e.target.value)} />
          <Select label="การกระทำ" value={action} placeholder="ทั้งหมด" options={actions.map((a) => ({ value: a, label: a }))} onChange={(e) => setAction(e.target.value)} />
        </div>
      </Dialog>
    </Screen>
  );
}
