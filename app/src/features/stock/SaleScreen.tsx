import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { allocateFifo, drawsCost, InsufficientStockError, r2 } from '../../domain/calc';
import type { LotDraw, SaleChannel } from '../../domain/types';
import { baht, int } from '../../lib/format';
import { actions, useAppState } from '../../store/store';
import { canSeeCost, lotsOf, productById, qtyOf, searchProducts } from '../../store/selectors';
import { Button, Empty, Field, LedgerLine, NumberInput, ProductRow, Screen, Segmented, Sheet, Stepper, TextInput, Thumb, toast, TopBar } from '../../ui/kit';
import { Icon } from '../../ui/Icon';
import './stock-ops.css';

const CHANNELS: { value: SaleChannel; label: string; fee: number }[] = [
  { value: 'Shopee', label: 'Shopee', fee: 28.5 },
  { value: 'Lazada', label: 'Lazada', fee: 24 },
  { value: 'หน้าร้าน', label: 'หน้าร้าน', fee: 0 },
  { value: 'อื่น ๆ', label: 'อื่น ๆ', fee: 0 },
];

interface Line { productId: string; qty: number; unitPrice: number }

/** STK-06/08/09: record one sales order with live fee / FIFO cost / profit ledger. */
export default function SaleScreen() {
  const nav = useNavigate();
  const [params] = useSearchParams();
  const s = useAppState();
  const owner = canSeeCost(s);
  const preId = params.get('product') ?? undefined;

  const [channel, setChannel] = useState<SaleChannel>('Shopee');
  const [feePct, setFeePct] = useState(28.5);
  const [orderNo, setOrderNo] = useState('');
  const [lines, setLines] = useState<Line[]>(() => {
    const p = preId ? productById(s, preId) : undefined;
    return p ? [{ productId: p.id, qty: 1, unitPrice: p.price }] : [];
  });
  const [picker, setPicker] = useState(false);
  const [q, setQ] = useState('');
  const [busy, setBusy] = useState(false);

  // A scanned product may belong to the other warehouse: follow it.
  const pre = preId ? productById(s, preId) : undefined;
  useEffect(() => {
    if (pre && pre.warehouseId !== s.currentWarehouse) actions.setWarehouse(pre.warehouseId);
  }, [pre, s.currentWarehouse]);

  const setChan = (c: SaleChannel) => {
    setChannel(c);
    setFeePct(CHANNELS.find((x) => x.value === c)?.fee ?? 0);
  };
  const patch = (i: number, p: Partial<Line>) => setLines((ls) => ls.map((l, j) => (j === i ? { ...l, ...p } : l)));

  const calc = useMemo(() => {
    return lines.map((l) => {
      const lots = lotsOf(s, l.productId);
      const stock = qtyOf(s, l.productId);
      let draws: LotDraw[] = [];
      let error: string | undefined;
      try {
        draws = l.qty > 0 ? allocateFifo(lots, l.qty) : [];
      } catch (e) {
        if (e instanceof InsufficientStockError) error = `สต็อกไม่พอ: มี ${int(e.available)} ต้องการ ${int(e.requested)}`;
        else throw e;
      }
      return { stock, draws, error, gross: r2(l.qty * l.unitPrice), cost: drawsCost(draws) };
    });
  }, [lines, s]);

  const gross = r2(calc.reduce((a, c) => a + c.gross, 0));
  const fee = r2((gross * feePct) / 100);
  const net = r2(gross - fee);
  const cost = r2(calc.reduce((a, c) => a + c.cost, 0));
  const profit = r2(net - cost);
  const hasError = calc.some((c) => c.error);
  const valid = lines.length > 0 && !hasError && lines.every((l) => l.qty > 0 && l.unitPrice >= 0) && feePct >= 0;

  const save = () => {
    if (!valid || busy) return;
    setBusy(true);
    try {
      const o = actions.recordSale({
        warehouseId: s.currentWarehouse,
        channel,
        orderNo: orderNo || undefined,
        feePct,
        items: lines.map((l) => ({ productId: l.productId, qty: l.qty, unitPrice: l.unitPrice })),
      });
      toast(`บันทึกการขาย ${o.orderNo} แล้ว`);
      nav(preId ? `/products/${preId}` : '/', { replace: true });
    } catch (e) {
      setBusy(false);
      toast(e instanceof InsufficientStockError ? e.message : 'บันทึกไม่สำเร็จ');
    }
  };

  const taken = new Set(lines.map((l) => l.productId));
  const results = searchProducts(s, s.currentWarehouse, q).filter((p) => !taken.has(p.id));

  return (
    <Screen
      pad
      footer={
        <>
          <Button variant="secondary" onClick={() => nav(-1)}>ยกเลิก</Button>
          <Button icon="check" disabled={!valid || busy} onClick={save}>บันทึกการขาย</Button>
        </>
      }
    >
      <TopBar title="บันทึกการขาย" />
      <Field label="ช่องทางขาย">
        <Segmented value={channel} onChange={setChan} options={CHANNELS.map((c) => ({ value: c.value, label: c.label }))} />
      </Field>
      <div className="ops-grid2">
        <Field label="เลขที่ออเดอร์ (ถ้ามี)">
          <TextInput value={orderNo} onChange={(e) => setOrderNo(e.target.value)} placeholder="สร้างอัตโนมัติ" />
        </Field>
        <Field label="ค่าธรรมเนียม (%)">
          <NumberInput min={0} value={feePct} onChange={setFeePct} />
        </Field>
      </div>

      <div className="ops-title"><span className="seal" aria-hidden /><h2>รายการสินค้า</h2></div>
      <div className="card" style={{ paddingTop: 4, paddingBottom: 4 }}>
        {lines.length === 0 && <Empty>ยังไม่มีสินค้าในออเดอร์</Empty>}
        {lines.map((l, i) => {
          const p = productById(s, l.productId);
          const c = calc[i];
          if (!p || !c) return null;
          return (
            <div key={l.productId} className="ops-item">
              <div className="ops-item__head">
                <Thumb src={p.image} size={44} />
                <div className="ops-item__name">
                  <div className="t-label-m">{p.name}</div>
                  <div className="t-mono c-ink-3 ellipsis">{p.sku} · คงเหลือ {int(c.stock)}</div>
                </div>
                <button type="button" className="btn btn--ghost" aria-label={`ลบ ${p.name}`} onClick={() => setLines((ls) => ls.filter((_, j) => j !== i))}>ลบ</button>
              </div>
              <div className="ops-item__ctrl">
                <Field label="จำนวน"><Stepper value={l.qty} min={1} onChange={(n) => patch(i, { qty: n })} label={`จำนวน ${p.name}`} /></Field>
                <Field label="ราคาต่อชิ้น (฿)"><NumberInput min={0} value={l.unitPrice} onChange={(n) => patch(i, { unitPrice: n })} /></Field>
              </div>
              {c.error && <div className="ops-err" role="alert">{c.error}</div>}
              {owner && !c.error && c.draws.length > 0 && (
                <div className="ops-fifo">
                  {c.draws.map((d) => (
                    <span key={d.lotId}>{int(d.qty)} × {baht(d.unitCost)} ({d.lotCode})</span>
                  ))}
                </div>
              )}
              <div className="num t-figure-s">{baht(c.gross)}</div>
            </div>
          );
        })}
        <button type="button" className="dashed-btn" style={{ margin: '8px 0' }} onClick={() => setPicker(true)}>
          <Icon name="plus" size={18} /> เพิ่มสินค้า
        </button>
      </div>

      <div className="ops-title"><span className="seal" aria-hidden /><h2>สรุปรายการ</h2></div>
      <div className="card">
        <LedgerLine label="ราคาขาย" value={baht(gross)} />
        <LedgerLine minus label={`ค่าธรรมเนียม ${feePct}%`} value={`−${baht(fee).replace('−', '')}`} />
        <LedgerLine label="รายรับสุทธิ" value={baht(net)} strong />
        {owner && (
          <>
            <LedgerLine minus label="ต้นทุน (FIFO)" value={`−${baht(cost)}`} />
            <div className="ledger-total">
              <LedgerLine strong label="กำไรสุทธิ" value={<span className={profit < 0 ? 'c-seal' : 'c-moss'}>{baht(profit)}</span>} />
            </div>
          </>
        )}
      </div>

      <Sheet open={picker} onClose={() => setPicker(false)} title="เลือกสินค้า">
        <TextInput placeholder="ค้นหาชื่อหรือ SKU" aria-label="ค้นหาสินค้า" value={q} onChange={(e) => setQ(e.target.value)} />
        <div className="ops-sheet-list" style={{ marginTop: 8 }}>
          {results.map((p) => (
            <ProductRow
              key={p.id}
              name={p.name}
              sku={p.sku}
              price={baht(p.price)}
              qty={int(qtyOf(s, p.id))}
              image={p.image}
              onClick={() => {
                setLines((ls) => [...ls, { productId: p.id, qty: 1, unitPrice: p.price }]);
                setPicker(false);
                setQ('');
              }}
            />
          ))}
          {results.length === 0 && <Empty>ไม่พบสินค้า</Empty>}
        </div>
      </Sheet>
    </Screen>
  );
}
