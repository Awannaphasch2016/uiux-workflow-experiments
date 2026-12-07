import { useState, type FormEvent } from 'react';
import { can, createGroup, deleteGroup, listGroups, renameGroup, type GroupView } from '../../domain';
import { run, useDB } from '../../state/db';
import { DomainErrorPage, ForbiddenPage } from '../../app/ErrorPages';
import { Screen } from '../../app/Screen';
import { useCtx } from '../../app/session';
import { Button, Dialog, EmptyState, IconButton, TextField, TopBar, useConfirm, useToast } from '../../ui';
import { parseError } from '../common/util';

/** STK-02 กลุ่ม (แบรนด์ BS / หมวดหมู่ LM), Admin */
export default function Groups() {
  const db = useDB();
  const ctx = useCtx();
  const toast = useToast();
  const confirm = useConfirm();
  const [editing, setEditing] = useState<GroupView | 'new' | null>(null);
  const [name, setName] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  if (!can(ctx.user, 'P3')) return <ForbiddenPage />;
  let groups: GroupView[];
  try { groups = listGroups(db, ctx); } catch (e) { return <DomainErrorPage error={e} />; }
  const noun = ctx.warehouse === 'BS' ? 'แบรนด์' : 'หมวดหมู่';

  const open = (g: GroupView | 'new') => { setEditing(g); setName(g === 'new' ? '' : g.name); setErr(''); };
  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (busy || !editing) return;
    if (!name.trim()) { setErr('กรุณากรอกชื่อกลุ่ม'); return; }
    setBusy(true);
    await new Promise((r) => window.setTimeout(r, 0));
    try {
      if (editing === 'new') run((d) => createGroup(d, ctx, name));
      else { const id = editing.id; run((d) => renameGroup(d, ctx, id, name)); }
      toast.success('บันทึกแล้ว');
      setEditing(null);
    } catch (x) { setErr(parseError(x).message); } finally { setBusy(false); }
  };
  const remove = async (g: GroupView) => {
    const ok = await confirm({ title: `ลบ${noun}?`, names: [g.name], confirmLabel: `ลบ${noun}`, danger: true });
    if (!ok) return;
    try { run((d) => deleteGroup(d, ctx, g.id)); toast.success('บันทึกแล้ว'); } catch (x) { toast.error(parseError(x).message); }
  };

  return (
    <Screen title={`จัดการ${noun}`} hideNav header={
      <TopBar title={`จัดการ${noun}`} backTo="/products" actions={<IconButton icon="plus" label={`เพิ่ม${noun}`} onClick={() => open('new')} />} />
    }>
      {groups.length === 0 ? (
        <EmptyState icon="box" title={`ยังไม่มี${noun}`} action={<Button onClick={() => open('new')}>เพิ่ม{noun}</Button>} />
      ) : (
        <ul>
          {groups.map((g) => (
            <li key={g.id} className="ui-row" style={{ alignItems: 'center', gap: 8 }}>
              <span style={{ flex: 1, minWidth: 0 }}>
                <span className="t-label-m" style={{ display: 'block', overflowWrap: 'anywhere' }}>{g.name}</span>
                <span className="t-caption" style={{ color: 'var(--color-ink-3)' }}>{g.productCount} สินค้า</span>
              </span>
              <Button variant="ghost" onClick={() => open(g)}>แก้ไข<span className="sr-only"> {g.name}</span></Button>
              <Button variant="ghost" onClick={() => remove(g)}>ลบ<span className="sr-only"> {g.name}</span></Button>
            </li>
          ))}
        </ul>
      )}
      <Dialog open={!!editing} onClose={() => setEditing(null)} title={editing === 'new' ? `เพิ่ม${noun}` : `แก้ไข${noun}`}>
        <form onSubmit={save} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <TextField label={`ชื่อ${noun}`} required value={name} maxLength={60} error={err} data-autofocus onChange={(e) => { setName(e.target.value); setErr(''); }} />
          <div style={{ display: 'flex', gap: 12 }}>
            <Button variant="secondary" onClick={() => setEditing(null)}>ยกเลิก</Button>
            <Button type="submit" loading={busy} disabled={busy}>บันทึก</Button>
          </div>
        </form>
      </Dialog>
    </Screen>
  );
}
