import { QRCodeSVG } from 'qrcode.react';
import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { baht } from '../../lib/format';
import { useAppState } from '../../store/store';
import { productsOf } from '../../store/selectors';
import { Button, Empty, Screen, Stepper, TopBar } from '../../ui/kit';
import './stock-ops.css';

/** STK-05: pick products + copies, print an A4 sheet of 38×25 mm QR labels. */
export default function QrPrintScreen() {
  const s = useAppState();
  const [params] = useSearchParams();
  const list = productsOf(s, s.currentWarehouse);
  const [sel, setSel] = useState<Set<string>>(() => new Set((params.get('ids') ?? '').split(',').filter(Boolean)));
  const [copies, setCopies] = useState<Record<string, number>>({});
  const copiesOf = (id: string) => copies[id] ?? 10;

  const toggle = (id: string) =>
    setSel((o) => {
      const n = new Set(o);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  const labels = useMemo(
    () =>
      s.products.filter((p) => sel.has(p.id)).flatMap((p) => Array.from({ length: copies[p.id] ?? 10 }, (_, i) => ({ p, k: `${p.id}-${i}` }))),
    [s.products, sel, copies],
  );

  return (
    <div className="qr-page">
      <Screen
        pad
        footer={
          <Button icon="download" disabled={labels.length === 0} onClick={() => window.print()}>
            พิมพ์ ({labels.length} ดวง)
          </Button>
        }
      >
        <TopBar title="พิมพ์ QR สินค้า" />
        <div className="no-print">
          <p className="t-body-s c-ink-3" style={{ margin: '4px 0 8px' }}>เลือกสินค้าและจำนวนดวงต่อสินค้า (1 QR ต่อสินค้า)</p>
          <div className="ops-list">
            {list.map((p) => (
              <div key={p.id} className="ops-check">
                <input type="checkbox" aria-label={`เลือก ${p.name}`} checked={sel.has(p.id)} onChange={() => toggle(p.id)} />
                <span className="ops-check__main">
                  <span className="t-label-m">{p.name}</span>
                  <span className="t-mono c-ink-3 ellipsis">{p.sku}</span>
                </span>
                {sel.has(p.id) && <Stepper value={copiesOf(p.id)} min={1} onChange={(n) => setCopies((c) => ({ ...c, [p.id]: n }))} label={`จำนวนดวง ${p.name}`} />}
              </div>
            ))}
            {list.length === 0 && <Empty>ยังไม่มีสินค้า</Empty>}
          </div>
          <div className="ops-title"><span className="seal" aria-hidden /><h2>ตัวอย่างหน้ากระดาษ A4</h2></div>
        </div>
        {labels.length === 0 ? (
          <p className="empty t-body-s no-print">เลือกสินค้าเพื่อดูตัวอย่างสติกเกอร์</p>
        ) : (
          <div className="qr-sheet">
            {labels.map(({ p, k }) => (
              <div key={k} className="qr-label">
                <QRCodeSVG value={`SL:${p.id}`} size={72} style={{ width: '17mm', height: '17mm', flex: 'none' }} marginSize={0} />
                <div className="qr-label__txt">
                  <span className="qr-label__name">{p.name}</span>
                  <span className="qr-label__sku">{p.sku}</span>
                  <span className="qr-label__price">{baht(p.price)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </Screen>
    </div>
  );
}
