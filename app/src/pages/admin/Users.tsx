import { useState, type FormEvent } from 'react';
import {
  WAREHOUSE_NAME, WAREHOUSES, can, createUser, deactivateUser, fmtDateTimeBE, listUsers, reactivateUser, resetUserPassword, unlockUser, updateUser,
  type Role, type UserView, type Warehouse,
} from '../../domain';
import { run, useDB } from '../../state/db';
import { DomainErrorPage, ForbiddenPage } from '../../app/ErrorPages';
import { Screen } from '../../app/Screen';
import { useCtx } from '../../app/session';
import { Banner, Button, Dialog, EmptyState, IconButton, ListRow, SegmentedToggle, Stack, Tag, TextField, TopBar, useConfirm, useToast } from '../../ui';
import { parseError, type FieldErrors } from '../common/util';

type Mode = { kind: 'create' } | { kind: 'edit'; u: UserView } | { kind: 'reset'; u: UserView } | { kind: 'actions'; u: UserView } | null;

/** S-12 ผู้ใช้ (COM-01, Admin) */
export default function Users() {
  const db = useDB();
  const ctx = useCtx();
  const toast = useToast();
  const confirm = useConfirm();
  const [mode, setMode] = useState<Mode>(null);
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [role, setRole] = useState<Role>('STAFF');
  const [whs, setWhs] = useState<Warehouse[]>([]);
  const [pw, setPw] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [busy, setBusy] = useState(false);
  if (!can(ctx.user, 'P18')) return <ForbiddenPage />;
  let users: UserView[];
  try { users = listUsers(db, ctx); } catch (e) { return <DomainErrorPage error={e} />; }
  const live = (u: UserView) => users.find((x) => x.id === u.id) ?? u;

  const openCreate = () => { setMode({ kind: 'create' }); setName(''); setUsername(''); setRole('STAFF'); setWhs(['BS']); setPw(''); setErrors({}); };
  const openEdit = (u: UserView) => { setMode({ kind: 'edit', u }); setName(u.displayName); setRole(u.role); setWhs(u.warehouses); setErrors({}); };
  const openReset = (u: UserView) => { setMode({ kind: 'reset', u }); setPw(''); setErrors({}); };
  const toggleWh = (w: Warehouse) => setWhs((cur) => (cur.includes(w) ? cur.filter((x) => x !== w) : [...cur, w]));

  const exec = async (fn: () => void, after?: () => void) => {
    if (busy) return;
    setBusy(true);
    await new Promise((r) => window.setTimeout(r, 0));
    try { fn(); toast.success('บันทึกแล้ว'); after?.(); }
    catch (e) { const p = parseError(e); setErrors(Object.keys(p.fields).length ? p.fields : { _: p.message }); }
    finally { setBusy(false); }
  };

  const submitCreate = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setErrors({ displayName: 'กรุณากรอกชื่อที่แสดง' });
    if (!username.trim()) return setErrors({ username: 'กรุณากรอกชื่อผู้ใช้' });
    if (!pw) return setErrors({ password: 'กรุณากรอกรหัสผ่านชั่วคราว' });
    void exec(() => { run((d) => createUser(d, ctx, { displayName: name, username, role, warehouses: role === 'ADMIN' ? [] : whs, temporaryPassword: pw })); }, () => setMode(null));
  };
  const submitEdit = (e: FormEvent) => {
    e.preventDefault();
    if (mode?.kind !== 'edit') return;
    const id = mode.u.id;
    void exec(() => { run((d) => updateUser(d, ctx, id, { displayName: name, role, warehouses: role === 'ADMIN' ? [] : whs })); }, () => setMode(null));
  };
  const submitReset = (e: FormEvent) => {
    e.preventDefault();
    if (mode?.kind !== 'reset') return;
    if (!pw) return setErrors({ password: 'กรุณากรอกรหัสผ่านชั่วคราว' });
    const id = mode.u.id;
    void exec(() => { run((d) => resetUserPassword(d, ctx, id, pw)); }, () => setMode(null));
  };
  const toggleActive = async (u: UserView) => {
    setMode(null);
    if (u.active) {
      const ok = await confirm({ title: 'ปิดใช้งานบัญชี?', message: 'ผู้ใช้จะออกจากระบบภายใน 1 นาที ประวัติยังคงชื่อเดิม', names: [`${u.displayName} (${u.username})`], confirmLabel: 'ปิดใช้งานบัญชี', danger: true });
      if (!ok) return;
    }
    try { run((d) => (u.active ? deactivateUser(d, ctx, u.id) : reactivateUser(d, ctx, u.id))); toast.success('บันทึกแล้ว'); }
    catch (e) { toast.error(parseError(e).message); }
  };
  const unlock = (u: UserView) => { setMode(null); try { run((d) => unlockUser(d, ctx, u.id)); toast.success('บันทึกแล้ว'); } catch (e) { toast.error(parseError(e).message); } };

  const whField = (
    <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
      <legend className="t-caption" style={{ color: 'var(--color-ink-3)' }}>คลังที่ใช้ได้ (จำเป็น)</legend>
      {WAREHOUSES.map((w) => (
        <label key={w} style={{ display: 'flex', gap: 10, alignItems: 'center', minHeight: 44 }}>
          <input type="checkbox" checked={whs.includes(w)} onChange={() => toggleWh(w)} style={{ width: 20, height: 20 }} />
          <span>{WAREHOUSE_NAME[w]}</span>
        </label>
      ))}
      {errors.warehouses && <p className="ui-field__error t-caption">{errors.warehouses}</p>}
    </fieldset>
  );
  const roleField = (
    <SegmentedToggle<Role> legend="บทบาท" name="user-role" value={role} onChange={setRole}
      options={[{ value: 'STAFF', label: 'พนักงาน' }, { value: 'ADMIN', label: 'แอดมิน' }]} />
  );
  const err = errors._ ? <Banner tone="error">{errors._}</Banner> : null;

  return (
    <Screen title="ผู้ใช้" header={<TopBar title="ผู้ใช้" backTo="/more" actions={<IconButton icon="plus" label="เพิ่มผู้ใช้" onClick={openCreate} />} />}>
      {users.length === 0 ? <EmptyState icon="doc" title="ยังไม่มีผู้ใช้" action={<Button onClick={openCreate}>เพิ่มผู้ใช้</Button>} /> : (
        <ul>
          {users.map((u) => (
            <li key={u.id}>
              <ListRow onClick={() => setMode({ kind: 'actions', u })} title={u.displayName} meta={u.username}
                subtitle={`${u.role === 'ADMIN' ? 'แอดมิน' : 'พนักงาน'} · ${u.warehouses.map((w) => WAREHOUSE_NAME[w]).join(', ')}${u.lastSignIn ? ` · เข้าล่าสุด ${fmtDateTimeBE(u.lastSignIn)}` : ''}`}
                figure={<span style={{ display: 'inline-flex', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                  <Tag tone={u.active ? 'moss' : 'seal'}>{u.active ? 'ใช้งาน' : 'ปิดใช้งาน'}</Tag>
                  {u.locked && <Tag tone="ochre">ถูกล็อก</Tag>}
                  {u.mustChangePassword && <Tag>รอเปลี่ยนรหัสผ่าน</Tag>}
                </span>} />
            </li>
          ))}
        </ul>
      )}

      <Dialog open={mode?.kind === 'create'} onClose={() => setMode(null)} title="เพิ่มผู้ใช้">
        <form onSubmit={submitCreate} noValidate>
          <Stack gap={12}>
            {err}
            <TextField label="ชื่อที่แสดง" required maxLength={60} value={name} error={errors.displayName} data-autofocus onChange={(e) => setName(e.target.value)} />
            <TextField label="ชื่อผู้ใช้" required mono autoCapitalize="none" value={username} error={errors.username} hint="a–z 0–9 . _ ยาว 3–30 ตัว" onChange={(e) => setUsername(e.target.value)} />
            {roleField}
            {role === 'STAFF' && whField}
            <TextField label="รหัสผ่านชั่วคราว" required type="text" autoComplete="off" value={pw} error={errors.password} hint="ผู้ใช้ต้องเปลี่ยนรหัสผ่านเมื่อเข้าสู่ระบบครั้งแรก" onChange={(e) => setPw(e.target.value)} />
            <div style={{ display: 'flex', gap: 12 }}><Button variant="secondary" onClick={() => setMode(null)}>ยกเลิก</Button><Button type="submit" loading={busy} disabled={busy}>บันทึก</Button></div>
          </Stack>
        </form>
      </Dialog>

      <Dialog open={mode?.kind === 'edit'} onClose={() => setMode(null)} title="แก้ไขผู้ใช้">
        <form onSubmit={submitEdit} noValidate>
          <Stack gap={12}>
            {err}
            <TextField label="ชื่อที่แสดง" required maxLength={60} value={name} error={errors.displayName} data-autofocus onChange={(e) => setName(e.target.value)} />
            {roleField}
            {role === 'STAFF' && whField}
            <div style={{ display: 'flex', gap: 12 }}><Button variant="secondary" onClick={() => setMode(null)}>ยกเลิก</Button><Button type="submit" loading={busy} disabled={busy}>บันทึก</Button></div>
          </Stack>
        </form>
      </Dialog>

      <Dialog open={mode?.kind === 'reset'} onClose={() => setMode(null)} title="ตั้งรหัสผ่านชั่วคราว">
        <form onSubmit={submitReset} noValidate>
          <Stack gap={12}>
            {err}
            <p className="t-body-s">{mode?.kind === 'reset' ? mode.u.displayName : ''} จะต้องเปลี่ยนรหัสผ่านเมื่อเข้าสู่ระบบครั้งถัดไป และเซสชันเดิมจะสิ้นสุด</p>
            <TextField label="รหัสผ่านชั่วคราว" required autoComplete="off" value={pw} error={errors.password} data-autofocus onChange={(e) => setPw(e.target.value)} />
            <div style={{ display: 'flex', gap: 12 }}><Button variant="secondary" onClick={() => setMode(null)}>ยกเลิก</Button><Button type="submit" loading={busy} disabled={busy}>ตั้งรหัสผ่าน</Button></div>
          </Stack>
        </form>
      </Dialog>

      <Dialog open={mode?.kind === 'actions'} onClose={() => setMode(null)} title={mode?.kind === 'actions' ? mode.u.displayName : ''}>
        {mode?.kind === 'actions' && (() => {
          const u = live(mode.u);
          return (
            <Stack gap={8}>
              <p className="t-mono-id">{u.username}</p>
              <Button variant="secondary" fullWidth onClick={() => openEdit(u)}>แก้ไขข้อมูลและสิทธิ์</Button>
              <Button variant="secondary" fullWidth onClick={() => openReset(u)}>ตั้งรหัสผ่านชั่วคราว</Button>
              {u.locked && <Button variant="secondary" fullWidth onClick={() => unlock(u)}>ปลดล็อกบัญชี</Button>}
              <Button variant={u.active ? 'danger' : 'secondary'} fullWidth onClick={() => toggleActive(u)}>{u.active ? 'ปิดใช้งานบัญชี' : 'เปิดใช้งานบัญชี'}</Button>
            </Stack>
          );
        })()}
      </Dialog>
    </Screen>
  );
}
