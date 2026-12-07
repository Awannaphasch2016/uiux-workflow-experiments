import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { WAREHOUSE_NAME, type Warehouse } from '../../domain';
import { useSession } from '../../state/db';
import { Icon } from '../../ui';
import { useEffect } from 'react';
import './auth.css';

const safeNext = (n: string | null): string => (n && n.startsWith('/') && !n.startsWith('//') && !n.startsWith('/choose-warehouse') ? n : '/');

const BLURB: Record<Warehouse, string> = { BS: 'สต็อกและออเดอร์ขายหลอดไฟ', LM: 'สต็อก ใบเสนอราคา และงานติดตั้ง' };

/** S-02 เลือกคลัง (COM-03) */
export default function ChooseWarehouse() {
  const s = useSession();
  const nav = useNavigate();
  const [params] = useSearchParams();
  useEffect(() => { document.title = 'เลือกคลัง · Bank Studio · Luminos'; }, []);
  if (!s.user) return <Navigate to="/login" replace />;
  if (s.mustChangePassword) return <Navigate to="/change-password" replace />;
  const dest = safeNext(params.get('next'));
  if (s.warehouses.length === 1 && s.warehouse) return <Navigate to={dest} replace />;
  const pick = (wh: Warehouse) => { s.chooseWarehouse(wh); nav(dest, { replace: true }); };
  return (
    <main className="auth" id="main">
      <div className="auth__col">
        <div>
          <h1 className="t-display-l">เลือกคลัง</h1>
          <p className="t-body-m auth__lead">สวัสดี {s.user.displayName} เลือกคลังที่ต้องการทำงาน (สลับได้ภายหลังที่หัวหน้าจอ)</p>
        </div>
        <ul style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {s.warehouses.map((wh) => (
            <li key={wh}>
              <button type="button" onClick={() => pick(wh)} className="ui-sheet" style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 14, textAlign: 'left', minHeight: 72 }}>
                <Icon name="store" size={24} />
                <span style={{ flex: 1, minWidth: 0 }}>
                  <span className="t-title-client" style={{ display: 'block' }}>{WAREHOUSE_NAME[wh]}</span>
                  <span className="t-body-s auth__lead">{BLURB[wh]}</span>
                </span>
                <Icon name="chevron" size={20} tone="ink-3" />
              </button>
            </li>
          ))}
        </ul>
        <button type="button" className="auth__link t-label-s" style={{ alignSelf: 'flex-start' }} onClick={() => { s.signOut(); nav('/login'); }}>ออกจากระบบ</button>
      </div>
    </main>
  );
}
