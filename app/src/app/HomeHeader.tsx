import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { WAREHOUSE_NAME, type Warehouse } from '../domain';
import { useSession } from '../state/db';
import { Avatar, Button, Dialog, Stack, WarehouseSwitcher } from '../ui';

/** P1-03 header: warehouse switcher pill (COM-03) + user monogram opening the user menu (change password, sign out). */
export function HomeHeader() {
  const s = useSession();
  const nav = useNavigate();
  const [whOpen, setWhOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  if (!s.user || !s.warehouse) return null;
  const multi = s.warehouses.length > 1;
  const pick = (wh: Warehouse) => {
    setWhOpen(false);
    if (wh !== s.warehouse) {
      s.chooseWarehouse(wh);
      nav('/');
    }
  };
  return (
    <div className="home-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '4px 20px 12px' }}>
      <WarehouseSwitcher name={WAREHOUSE_NAME[s.warehouse]} onClick={multi ? () => setWhOpen(true) : undefined} />
      <button type="button" onClick={() => setMenuOpen(true)} aria-label={`เมนูผู้ใช้ ${s.user.displayName}`}
        style={{ background: 'none', border: 0, padding: 4, minWidth: 44, minHeight: 44, cursor: 'pointer' }}>
        <Avatar name={s.user.displayName} />
      </button>
      <Dialog open={whOpen} onClose={() => setWhOpen(false)} title="เลือกคลัง">
        <Stack gap={8}>
          {s.warehouses.map((wh) => (
            <Button key={wh} variant={wh === s.warehouse ? 'primary' : 'secondary'} fullWidth onClick={() => pick(wh)}>
              {WAREHOUSE_NAME[wh]}
            </Button>
          ))}
        </Stack>
      </Dialog>
      <Dialog open={menuOpen} onClose={() => setMenuOpen(false)} title={s.user.displayName}>
        <Stack gap={8}>
          <Button variant="secondary" fullWidth onClick={() => { setMenuOpen(false); nav('/change-password'); }}>เปลี่ยนรหัสผ่าน</Button>
          <Button variant="secondary" fullWidth onClick={() => { setMenuOpen(false); nav('/more'); }}>เมนูเพิ่มเติม</Button>
          <Button variant="danger" fullWidth onClick={() => { setMenuOpen(false); s.signOut(); nav('/login'); }}>ออกจากระบบ</Button>
        </Stack>
      </Dialog>
    </div>
  );
}
