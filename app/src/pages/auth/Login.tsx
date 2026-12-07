import { useState, type FormEvent } from 'react';
import { Navigate, useSearchParams } from 'react-router-dom';
import { resetDemo, useSession } from '../../state/db';
import { Banner, Button, TextField, useConfirm, useToast } from '../../ui';
import { useEffect } from 'react';
import './auth.css';

const safeNext = (n: string | null): string => (n && n.startsWith('/') && !n.startsWith('//') && !n.startsWith('/login') ? n : '/');

/** S-01 เข้าสู่ระบบ (COM-01.3) */
export default function Login() {
  const s = useSession();
  const [params] = useSearchParams();
  const next = safeNext(params.get('next'));
  const confirm = useConfirm();
  const toast = useToast();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => { document.title = 'เข้าสู่ระบบ · Bank Studio · Luminos'; }, []);

  if (s.user) return <Navigate to={next} replace />;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (!username.trim() || !password) {
      setError(!username.trim() ? 'กรุณากรอกชื่อผู้ใช้' : 'กรุณากรอกรหัสผ่าน');
      return;
    }
    setBusy(true);
    await new Promise((r) => window.setTimeout(r, 0));
    try {
      const res = s.signInWith(username, password);
      if (!res.ok) { setError(res.message); setPassword(''); }
    } catch {
      setError('เข้าสู่ระบบไม่สำเร็จ ลองใหม่อีกครั้ง');
    } finally {
      setBusy(false);
    }
  };

  const reset = async () => {
    const ok = await confirm({ title: 'รีเซ็ตข้อมูลตัวอย่าง?', message: 'ข้อมูลทั้งหมดในเครื่องนี้จะถูกแทนที่ด้วยข้อมูลตัวอย่าง', confirmLabel: 'รีเซ็ตข้อมูลตัวอย่าง', danger: true });
    if (ok) { resetDemo(); setError(''); toast.success('รีเซ็ตข้อมูลตัวอย่างแล้ว'); }
  };

  return (
    <main className="auth" id="main">
      <div className="auth__col">
        <div className="auth__brand">
          <span className="auth__seal" aria-hidden>BS</span>
          <div>
            <p className="auth__name">Bank Studio · Luminos</p>
            <p className="t-body-s auth__tag">ระบบสต็อก ใบเสนอราคา และงานติดตั้ง</p>
          </div>
        </div>
        <div>
          <h1 className="t-display-l">ยินดีต้อนรับ</h1>
          <p className="t-body-m auth__lead">เข้าสู่ระบบด้วยบัญชีที่เจ้าของร้านสร้างให้</p>
        </div>
        <form onSubmit={submit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {error && <Banner tone="error">{error}</Banner>}
          <TextField label="ชื่อผู้ใช้" mono value={username} autoComplete="username" autoCapitalize="none" spellCheck={false}
            onChange={(e) => { setUsername(e.target.value); setError(''); }} />
          <TextField label="รหัสผ่าน" type="password" value={password} autoComplete="current-password"
            onChange={(e) => { setPassword(e.target.value); setError(''); }} />
          <Button type="submit" fullWidth loading={busy} disabled={busy}>เข้าสู่ระบบ</Button>
        </form>
        <div className="auth__note t-body-s">
          <strong className="t-label-s">สิทธิ์ผู้ใช้</strong>
          เจ้าของ/แอดมิน: เห็นต้นทุน กำไร มูลค่าสต็อก<br />
          พนักงาน: บันทึกเข้า-ออก และยอดขายเท่านั้น
        </div>
        <div className="auth__demo t-body-s">
          <strong className="t-label-s" style={{ display: 'block', color: 'var(--color-ink)' }}>บัญชีทดลอง</strong>
          <code>admin1</code> · <code>staff_bs</code> · <code>staff_lm</code> · <code>staff_both</code><br />
          รหัสผ่านทุกบัญชี <code>demo1234</code>
          <div><button type="button" className="auth__link t-label-s" onClick={reset}>รีเซ็ตข้อมูลตัวอย่าง</button></div>
        </div>
      </div>
    </main>
  );
}
