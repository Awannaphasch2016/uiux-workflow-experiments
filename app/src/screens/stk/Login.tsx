import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Screen, Button } from '../../components/ui'
import './stk.css'

export default function Login() {
  const navigate = useNavigate()
  const [user, setUser] = useState('banky.owner')
  const [pass, setPass] = useState('12345678')

  return (
    <Screen bodyClassName="stk-login">
      <form
        style={{ display: 'contents' }}
        onSubmit={(e) => {
          e.preventDefault()
          navigate('/stk/home')
        }}
      >
        <div className="stk-login__mono stk-display-m" aria-hidden>BS</div>
        <div className="stk-login__brand">
          <span className="stk-mono-strong c-ink">Bank Studio · Luminos</span>
          <span className="t-body-s c-ink-2">ระบบสต็อก ใบเสนอราคา และงานติดตั้ง</span>
        </div>
        <div className="stk-login__welcome">
          <h1 className="stk-display-l c-ink">ยินดีต้อนรับ</h1>
          <p className="t-body-m c-ink-2">เข้าสู่ระบบด้วยบัญชีที่เจ้าของร้านสร้างให้</p>
        </div>
        <label className="stk-field">
          <span className="t-caption c-ink-2">ชื่อผู้ใช้</span>
          <input className="stk-input stk-input--mono" value={user} onChange={(e) => setUser(e.target.value)} autoComplete="username" />
        </label>
        <label className="stk-field">
          <span className="t-caption c-ink-2">รหัสผ่าน</span>
          <input className="stk-input stk-input--body" type="password" value={pass} onChange={(e) => setPass(e.target.value)} autoComplete="current-password" />
        </label>
        <Button type="submit" block>เข้าสู่ระบบ</Button>
        <div className="stk-perm">
          <span className="t-overline c-ink">สิทธิ์ผู้ใช้</span>
          <p className="t-body-s c-ink-2">
            เจ้าของ/แอดมิน: เห็นต้นทุน กำไร มูลค่าสต็อก
            <br />
            พนักงาน: บันทึกเข้า-ออก และยอดขายเท่านั้น
          </p>
        </div>
      </form>
    </Screen>
  )
}
