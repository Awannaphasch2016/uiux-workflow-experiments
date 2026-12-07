import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import type { IconName } from '../../ui/Icon';
import { Icon } from '../../ui/Icon';
import { actions, useAppState } from '../../store/store';
import { canSeeCost, currentUser, isLow, productsOf, qtyOf, salesBetween, salesMonth, salesToday, warehouseStockValue, warehouses } from '../../store/selectors';
import { summarizeSales } from '../../domain/calc';
import { baht, bahtShort, int } from '../../lib/format';
import { ProductRow, Screen, Seal, Sheet, toast } from '../../ui/kit';
import './stock-core.css';

const SHORTCUTS: Record<'bank' | 'luminos', { to: string; label: string; icon: IconName }[]> = {
  bank: [
    { to: '/scan', label: 'สแกนขาย', icon: 'scan' },
    { to: '/receive', label: 'รับเข้าล็อต', icon: 'download' },
    { to: '/sales/new', label: 'บันทึกออเดอร์', icon: 'tag' },
    { to: '/qr', label: 'พิมพ์ QR', icon: 'qr' },
  ],
  luminos: [
    { to: '/scan', label: 'สแกน', icon: 'scan' },
    { to: '/receive', label: 'รับเข้าล็อต', icon: 'download' },
    { to: '/surveys/new', label: 'บันทึกหน้างาน', icon: 'tag' },
    { to: '/surveys', label: 'ใบงาน/หน้างาน', icon: 'qr' },
  ],
};

export default function HomeScreen() {
  const nav = useNavigate();
  const s = useAppState();
  const user = currentUser(s);
  const owner = canSeeCost(s);
  const w = s.currentWarehouse;
  const wh = warehouses[w];
  const [pick, setPick] = useState(false);
  const [menu, setMenu] = useState(false);

  const today = salesToday(s, w);
  const now = new Date();
  const month = salesMonth(s, w, now);
  // Month-to-date vs the same days of last month, so early-month figures compare fairly.
  const prevStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const prevEnd = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate(), now.getHours(), now.getMinutes());
  const prev = summarizeSales(salesBetween(s, w, prevStart, prevEnd));
  const pct = prev.profit > 0 ? Math.round(((month.profit - prev.profit) / prev.profit) * 100) : null;
  const prods = productsOf(s, w);
  const low = prods.filter((p) => isLow(s, p));
  const units = month.orders; // staff sees order count

  return (
    <Screen>
      <div className="home__head">
        <button type="button" className="home__switch" onClick={() => setPick(true)} aria-label="เลือกคลัง">
          <Icon name="store" size={18} />
          {wh.name}
          <Icon name="chevron" size={16} />
        </button>
        <button type="button" className="home__avatar" onClick={() => setMenu(true)} aria-label="บัญชีผู้ใช้">
          {(user?.name ?? '?').charAt(0).toUpperCase()}
        </button>
      </div>

      <div className="home__stack">
        <div className="home__today">
          <div className="home__today-top"><Seal />ยอดขายวันนี้ · ตัดรอบ 16:00</div>
          <div className="t-display-xl num" style={{ textAlign: 'left' }}>{baht(today.gross)}</div>
          <div className="home__today-sub">
            <span>{int(today.orders)} ออเดอร์</span>
            {owner && <span>รายรับสุทธิ {bahtShort(today.net)}</span>}
          </div>
        </div>
        <div className="home__stats">
          {owner ? (
            <>
              <div className="home__stat">
                <span className="t-caption c-ink-2">กำไรสุทธิเดือนนี้</span>
                <span className="t-display-m">{bahtShort(month.profit)}</span>
                <span className="t-caption" style={{ color: pct !== null && pct < 0 ? 'var(--ochre)' : 'var(--moss)' }}>
                  {pct === null ? 'ยังไม่มีข้อมูลเดือนก่อน' : `${pct >= 0 ? '+' : '−'}${Math.abs(pct)}% จากเดือนก่อน`}
                </span>
              </div>
              <div className="home__stat">
                <span className="t-caption c-ink-2">มูลค่าสต็อก (ต้นทุน)</span>
                <span className="t-display-m">{bahtShort(warehouseStockValue(s, w))}</span>
                <span className="t-caption c-ink-2">{int(prods.length)} SKU</span>
              </div>
            </>
          ) : (
            <>
              <div className="home__stat">
                <span className="t-caption c-ink-2">ออเดอร์เดือนนี้</span>
                <span className="t-display-m">{int(units)}</span>
                <span className="t-caption c-ink-2">ออเดอร์</span>
              </div>
              <div className="home__stat">
                <span className="t-caption c-ink-2">จำนวนสินค้า</span>
                <span className="t-display-m">{int(prods.length)}</span>
                <span className="t-caption c-ink-2">SKU · {int(prods.reduce((a, p) => a + qtyOf(s, p.id), 0))} ชิ้น</span>
              </div>
            </>
          )}
        </div>
      </div>

      <div className="grouphead"><span>ทางลัด</span></div>
      <div className="home__tiles">
        {SHORTCUTS[w].map((t) => (
          <Link key={t.to + t.label} to={t.to} className="home__tile">
            <Icon name={t.icon} size={22} />
            {t.label}
          </Link>
        ))}
      </div>
      {w === 'luminos' && (
        <Link to="/crm" className="home__link">
          <span>CRM Workflow</span>
          <Icon name="chevron" size={16} />
        </Link>
      )}

      <div className="grouphead">
        <span>สินค้าใกล้หมด</span>
        <Link to="/products">ดูทั้งหมด</Link>
      </div>
      <div className="home__list">
        {low.length === 0 && <p className="empty t-body-s">ไม่มีสินค้าใกล้หมด</p>}
        {low.slice(0, 5).map((p) => (
          <ProductRow key={p.id} to={`/products/${p.id}`} name={p.name} sku={`${p.sku} · ${s.groups.find((g) => g.id === p.groupId)?.name ?? ''}`} price={baht(p.price)} qty={qtyOf(s, p.id)} image={p.image} low />
        ))}
      </div>

      <Sheet open={pick} onClose={() => setPick(false)} title="เลือกคลัง">
        <div className="sheet-list">
          {(Object.values(warehouses)).map((x) => (
            <button key={x.id} type="button" aria-pressed={x.id === w} onClick={() => { actions.setWarehouse(x.id); setPick(false); }}>
              <Icon name="store" size={18} />
              <span style={{ flex: 1 }}>{x.name}</span>
              {x.id === w && <Icon name="check" size={18} />}
            </button>
          ))}
        </div>
      </Sheet>
      <Sheet open={menu} onClose={() => setMenu(false)} title={user?.name ?? 'บัญชี'}>
        <p className="t-body-s c-ink-2" style={{ marginBottom: 8 }}>{user?.role === 'owner' ? 'เจ้าของ/แอดมิน' : 'พนักงาน'} · @{user?.username}</p>
        <div className="sheet-list">
          <button type="button" onClick={() => { actions.resetDemo(); setMenu(false); toast('ล้างข้อมูลตัวอย่างแล้ว'); }}>ล้างข้อมูลตัวอย่าง</button>
          <button type="button" className="danger" onClick={() => { actions.logout(); setMenu(false); nav('/login', { replace: true }); }}>ออกจากระบบ</button>
        </div>
      </Sheet>
    </Screen>
  );
}
