import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { lotCode, lotKey, r2 } from '../../domain/calc';
import { baht, int } from '../../lib/format';
import { actions, useAppState } from '../../store/store';
import { canSeeCost, lotsOf, productById, qtyOf, searchProducts } from '../../store/selectors';
import { Button, Empty, Field, LedgerLine, NumberInput, ProductRow, Screen, Stepper, TextInput, toast, TopBar } from '../../ui/kit';
import { Icon } from '../../ui/Icon';
import './stock-ops.css';

const todayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

/** STK-07: receive stock as a new lot (picks a product first when none is given). */
export default function ReceiveLotScreen() {
  const { id } = useParams();
  const nav = useNavigate();
  const s = useAppState();
  const owner = canSeeCost(s);
  const [pickedId, setPickedId] = useState<string | undefined>();
  const productId = id ?? pickedId;
  const product = productId ? productById(s, productId) : undefined;

  const [q, setQ] = useState('');
  const [qty, setQty] = useState(1);
  const [cost, setCost] = useState(0);
  const [costTouched, setCostTouched] = useState(false);
  const [date, setDate] = useState(todayStr());
  const [note, setNote] = useState('');

  const lots = product ? lotsOf(s, product.id) : [];
  const latestCost = lots.length ? lots[lots.length - 1].unitCost : 0;
  const unitCost = owner ? (costTouched ? cost : latestCost) : latestCost;
  const at = useMemo(() => {
    const [y, m, d] = date.split('-').map(Number);
    const now = new Date();
    return y ? new Date(y, m - 1, d, now.getHours(), now.getMinutes()) : now;
  }, [date]);
  const nextCode = lotCode((s.counters.lot[lotKey(at)] ?? 0) + 1, at);

  if (!product) {
    const list = searchProducts(s, s.currentWarehouse, q);
    return (
      <Screen pad>
        <TopBar title="รับเข้าล็อต" />
        <div className="ops-search">
          <TextInput placeholder="ค้นหาชื่อหรือ SKU" aria-label="ค้นหาสินค้า" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <p className="t-body-s c-ink-3">เลือกสินค้าที่จะรับเข้า</p>
        <div className="ops-list">
          {list.map((p) => (
            <ProductRow key={p.id} name={p.name} sku={p.sku} price={baht(p.price)} qty={int(qtyOf(s, p.id))} image={p.image} onClick={() => setPickedId(p.id)} />
          ))}
          {list.length === 0 && <Empty>ไม่พบสินค้า</Empty>}
        </div>
      </Screen>
    );
  }

  const valid = qty > 0 && unitCost >= 0;
  const save = () => {
    if (!valid) return;
    const lot = actions.receiveLot(product.id, qty, unitCost, note.trim() || undefined, at);
    toast(`รับเข้า ${lot.code} แล้ว`);
    nav(`/products/${product.id}`, { replace: true });
  };

  return (
    <Screen
      pad
      footer={
        <>
          <Button variant="secondary" onClick={() => nav(-1)}>ยกเลิก</Button>
          <Button icon="check" disabled={!valid} onClick={save}>บันทึกรับเข้า</Button>
        </>
      }
    >
      <TopBar title="รับเข้าล็อต" />
      <div className="ops-list">
        <ProductRow name={product.name} sku={product.sku} price={baht(product.price)} qty={int(qtyOf(s, product.id))} image={product.image} onClick={id ? undefined : () => setPickedId(undefined)} />
      </div>
      <div className="card ops-card">
        <div className="ops-grid2">
          <Field label={`จำนวนที่รับ (${product.unit})`}>
            <Stepper value={qty} min={1} onChange={setQty} label="จำนวนที่รับ" />
          </Field>
          <Field label="วันที่รับ">
            <TextInput type="date" value={date} max={todayStr()} onChange={(e) => setDate(e.target.value)} />
          </Field>
        </div>
        {owner ? (
          <Field label="ต้นทุนต่อชิ้น (฿)">
            <NumberInput min={0} value={costTouched ? cost : latestCost} onChange={(n) => { setCostTouched(true); setCost(n); }} />
          </Field>
        ) : (
          <p className="note-bar t-caption">ต้นทุนจะใช้ราคาจากล็อตล่าสุด · เจ้าของร้านแก้ไขได้ภายหลัง</p>
        )}
        <Field label="หมายเหตุ (ถ้ามี)">
          <TextInput value={note} onChange={(e) => setNote(e.target.value)} placeholder="เช่น ซัพพลายเออร์ / เลขที่ใบส่งของ" />
        </Field>
      </div>
      <div className="ops-title"><span className="seal" aria-hidden /><h2>สรุปล็อตที่จะสร้าง</h2></div>
      <div className="card">
        <LedgerLine label="รหัสล็อต" value={<span className="t-mono-strong">{nextCode}</span>} />
        <LedgerLine label="จำนวน" value={`${int(qty)} ${product.unit}`} />
        <LedgerLine label="คงเหลือหลังรับเข้า" value={`${int(qtyOf(s, product.id) + qty)} ${product.unit}`} />
        {owner && (
          <div className="ledger-total">
            <LedgerLine strong label="ต้นทุนรวม" value={baht(r2(qty * unitCost))} />
          </div>
        )}
      </div>
      <p className="t-caption c-ink-3" style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
        <Icon name="qr" size={16} /> ใช้ QR เดิมของสินค้า — ไม่ต้องพิมพ์ใหม่ทุกล็อต
      </p>
    </Screen>
  );
}
