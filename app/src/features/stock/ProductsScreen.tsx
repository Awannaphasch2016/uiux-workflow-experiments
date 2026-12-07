import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../../ui/Icon';
import { useAppState } from '../../store/store';
import { groupsOf, isLow, qtyOf, searchProducts, warehouses } from '../../store/selectors';
import { baht } from '../../lib/format';
import { Empty, IconButton, PageHead, ProductRow, Screen, TextInput } from '../../ui/kit';
import './stock-core.css';

export default function ProductsScreen() {
  const s = useAppState();
  const w = s.currentWarehouse;
  const wh = warehouses[w];
  const groups = groupsOf(s, w);
  const [q, setQ] = useState('');
  const [tab, setTab] = useState<string>('all');
  const found = searchProducts(s, w, q, tab === 'all' ? undefined : tab);
  const shown = groups.filter((g) => found.some((p) => p.groupId === g.id));

  return (
    <Screen>
      <PageHead title={`สินค้า · ${wh.name}`} action={<IconButton icon="plus" label="เพิ่มสินค้า" to="/products/new" />} />
      <div className="plist__search">
        <div className="plist__search-box">
          <Icon name="search" size={18} />
          <TextInput type="search" aria-label="ค้นหาสินค้า" placeholder="ค้นหาชื่อหรือ SKU" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </div>
      <div className="tabs" role="tablist">
        <button type="button" role="tab" className="tab" aria-selected={tab === 'all'} onClick={() => setTab('all')}>ทั้งหมด</button>
        {groups.map((g) => (
          <button key={g.id} type="button" role="tab" className="tab" aria-selected={tab === g.id} onClick={() => setTab(g.id)}>{g.name}</button>
        ))}
        <Link to="/groups" className="tab">+ จัดการ{wh.groupLabel}</Link>
      </div>
      <div className="plist__count">
        <span>{q.trim() ? `พบ ${found.length} รายการที่ตรงกับ “${q.trim()}”` : `${found.length} รายการ`}</span>
        <IconButton icon="filter" label="ตัวกรอง" onClick={() => setTab('all')} />
      </div>
      {shown.length === 0 && <Empty>ไม่พบสินค้า</Empty>}
      {shown.map((g) => (
        <div key={g.id}>
          <div className="grouphead"><span>{g.name}</span></div>
          <div className="plist__list">
            {found.filter((p) => p.groupId === g.id).map((p) => (
              <ProductRow key={p.id} to={`/products/${p.id}`} name={p.name} sku={`${p.sku} · ${g.name}`} price={baht(p.price)} qty={qtyOf(s, p.id)} image={p.image} low={isLow(s, p)} />
            ))}
          </div>
        </div>
      ))}
      <div className="plist__links">
        <Link to="/import" className="t-label-s">นำเข้าสินค้าจากไฟล์ CSV</Link>
      </div>
    </Screen>
  );
}
