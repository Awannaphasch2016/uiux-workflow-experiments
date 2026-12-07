import { useState, type FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Navigate } from 'react-router-dom';
import { changeOwnPassword, MSG } from '../../domain';
import { run, useSession } from '../../state/db';
import { Banner, Button, TextField, useToast } from '../../ui';
import { ErrorSummary } from '../common/parts';
import { focusFirstError, parseError, type FieldErrors } from '../common/util';
import { Screen } from '../../app/Screen';
import { CtxProvider } from '../../app/session';
import './auth.css';

const safeNext = (n: string | null): string => (n && n.startsWith('/') && !n.startsWith('//') && !n.startsWith('/change-password') ? n : '/');

/** COM-01.1 (forced first change) / COM-01.4 (voluntary change). */
export default function ChangePassword() {
  const s = useSession();
  const nav = useNavigate();
  const [params] = useSearchParams();
  const toast = useToast();
  const [cur, setCur] = useState('');
  const [next, setNext] = useState('');
  const [again, setAgain] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [busy, setBusy] = useState(false);
  if (!s.user) return <Navigate to={`/login?next=${encodeURIComponent('/change-password')}`} replace />;
  const forced = s.mustChangePassword;
  const user = s.user;
  const dest = safeNext(params.get('next'));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const errs: FieldErrors = {};
    if (!cur) errs.currentPassword = 'กรุณากรอกรหัสผ่านปัจจุบัน';
    if (!next) errs.password = MSG.password;
    else if (again !== next) errs.again = 'รหัสผ่านใหม่ไม่ตรงกัน';
    if (Object.keys(errs).length) { setErrors(errs); focusFirstError(); return; }
    setBusy(true);
    await new Promise((r) => window.setTimeout(r, 0));
    try {
      const wh = s.warehouse ?? (user.warehouses[0] ?? 'BS');
      const res = run((db) => changeOwnPassword(db, { user, warehouse: wh }, cur, next));
      s.adoptEpoch(res.sessionEpoch);
      toast.success('บันทึกแล้ว');
      nav(forced ? dest : '/', { replace: true });
    } catch (err) {
      const p = parseError(err);
      setErrors(Object.keys(p.fields).length ? p.fields : { _: p.message });
      focusFirstError();
    } finally {
      setBusy(false);
    }
  };

  const form = (
    <form onSubmit={submit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 16, padding: '0 20px' }}>
      {forced && <Banner tone="note">กรุณาตั้งรหัสผ่านใหม่ก่อนเริ่มใช้งาน</Banner>}
      <ErrorSummary errors={errors} />
      <TextField label="รหัสผ่านปัจจุบัน" required type="password" autoComplete="current-password" value={cur}
        error={errors.currentPassword} onChange={(e) => setCur(e.target.value)} />
      <TextField label="รหัสผ่านใหม่" required type="password" autoComplete="new-password" value={next}
        hint="อย่างน้อย 8 ตัว มีตัวอักษรและตัวเลข" error={errors.password} onChange={(e) => setNext(e.target.value)} />
      <TextField label="ยืนยันรหัสผ่านใหม่" required type="password" autoComplete="new-password" value={again}
        error={errors.again} onChange={(e) => setAgain(e.target.value)} />
      <Button type="submit" fullWidth loading={busy} disabled={busy}>บันทึกรหัสผ่านใหม่</Button>
      {!forced && <Button variant="ghost" fullWidth onClick={() => nav(-1)}>ยกเลิก</Button>}
    </form>
  );

  if (forced || !s.ctx) {
    return (
      <main className="auth" id="main">
        <div className="auth__col">
          <h1 className="t-display-l">เปลี่ยนรหัสผ่าน</h1>
          <p className="t-body-m auth__lead">{user.displayName}</p>
        </div>
        <div className="auth__col" style={{ paddingTop: 0 }}>{form}</div>
      </main>
    );
  }
  return (
    <CtxProvider value={s.ctx}>
      <Screen title="เปลี่ยนรหัสผ่าน" hideNav>
        <h1 className="t-display-l" style={{ padding: '12px 20px 8px' }}>เปลี่ยนรหัสผ่าน</h1>
        {form}
      </Screen>
    </CtxProvider>
  );
}
