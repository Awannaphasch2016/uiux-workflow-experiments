import { useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { actions } from '../../store/store';
import { Button, Field, TextInput } from '../../ui/kit';
import './stock-core.css';

export default function LoginScreen() {
  const nav = useNavigate();
  const loc = useLocation();
  const [user, setUser] = useState('');
  const [pass, setPass] = useState('');
  const [error, setError] = useState('');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (actions.login(user, pass)) {
      const from = (loc.state as { from?: string } | null)?.from;
      nav(from || '/', { replace: true });
    } else setError('ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง');
  };

  return (
    <form className="login" onSubmit={submit}>
      <div className="login__seal t-display-m" aria-hidden>BS</div>
      <div className="login__brand">
        <span className="t-mono-strong">Bank Studio · Luminos</span>
        <span className="t-body-s c-ink-2">ระบบสต็อก ใบเสนอราคา และงานติดตั้ง</span>
      </div>
      <div className="login__welcome">
        <h1 className="t-display-l">ยินดีต้อนรับ</h1>
        <p className="t-body-m c-ink-2">เข้าสู่ระบบด้วยบัญชีที่เจ้าของร้านสร้างให้</p>
      </div>
      <Field label="ชื่อผู้ใช้">
        <TextInput mono autoComplete="username" autoCapitalize="none" value={user} onChange={(e) => { setUser(e.target.value); setError(''); }} />
      </Field>
      <Field label="รหัสผ่าน">
        <TextInput type="password" autoComplete="current-password" value={pass} onChange={(e) => { setPass(e.target.value); setError(''); }} />
      </Field>
      {error && <div className="login__error" role="alert">{error}</div>}
      <Button type="submit" block style={{ minHeight: 52 }}>เข้าสู่ระบบ</Button>
      <div className="note-bar" style={{ borderLeftColor: 'var(--rule-strong)', borderLeftWidth: 2, paddingLeft: 12 }}>
        <div className="t-overline" style={{ color: 'var(--ink)' }}>สิทธิ์ผู้ใช้</div>
        <div className="t-body-s c-ink-2">เจ้าของ/แอดมิน: เห็นต้นทุน กำไร มูลค่าสต็อก</div>
        <div className="t-body-s c-ink-2">พนักงาน: บันทึกเข้า-ออก และยอดขายเท่านั้น</div>
        <div className="login__demo" style={{ marginTop: 6 }}>
          ตัวอย่าง · เจ้าของ banky.owner / ledger2569 · พนักงาน staff / staff2569
        </div>
      </div>
    </form>
  );
}
