import { Html5Qrcode } from 'html5-qrcode';
import { useCallback, useEffect, useRef, useState } from 'react';
import { baht, int } from '../../lib/format';
import { actions, useAppState } from '../../store/store';
import { qtyOf, warehouses } from '../../store/selectors';
import type { AppState, Product } from '../../domain/types';
import { Button, LinkButton, PageHead, ProductRow, Screen, Tag, TextInput } from '../../ui/kit';
import './stock-ops.css';

const REGION = 'scan-region';

/** Looks a product up by QR payload `SL:<id>`, product id, or SKU across both warehouses. */
function lookup(s: AppState, raw: string): Product | undefined {
  const text = raw.trim();
  if (!text) return undefined;
  const id = text.startsWith('SL:') ? text.slice(3) : text;
  const low = id.toLowerCase();
  return s.products.find((p) => p.id === id) ?? s.products.find((p) => p.sku.toLowerCase() === low);
}

/** STK-06: scan a product QR (camera) or type a SKU, then sell / receive / view. */
export default function ScanScreen() {
  const s = useAppState();
  const [found, setFound] = useState<Product | undefined>();
  const [miss, setMiss] = useState<string | undefined>();
  const [manual, setManual] = useState('');
  const [camOn, setCamOn] = useState(false);
  const [camError, setCamError] = useState<string | undefined>();
  const scanner = useRef<Html5Qrcode | null>(null);
  const stateRef = useRef(s);
  stateRef.current = s;

  const apply = useCallback((text: string) => {
    const p = lookup(stateRef.current, text);
    if (p) {
      setFound(p);
      setMiss(undefined);
      if (p.warehouseId !== stateRef.current.currentWarehouse) actions.setWarehouse(p.warehouseId);
    } else {
      setFound(undefined);
      setMiss(text.trim());
    }
    return !!p;
  }, []);

  const stop = useCallback(async () => {
    const sc = scanner.current;
    scanner.current = null;
    if (!sc) return;
    try {
      if (sc.isScanning) await sc.stop();
      sc.clear();
    } catch {
      /* already stopped */
    }
  }, []);

  useEffect(() => () => void stop(), [stop]);

  const start = async () => {
    setCamError(undefined);
    setCamOn(true);
    try {
      await stop();
      const sc = new Html5Qrcode(REGION);
      scanner.current = sc;
      await sc.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        (text) => {
          if (apply(text)) void stop().then(() => setCamOn(false));
        },
        () => {},
      );
    } catch (e) {
      await stop();
      setCamOn(false);
      const msg = String((e as Error)?.message ?? e);
      setCamError(
        /permission|denied|NotAllowed/i.test(msg)
          ? 'ไม่ได้รับสิทธิ์ใช้กล้อง — เปิดสิทธิ์กล้องในเบราว์เซอร์ หรือพิมพ์ SKU ด้านล่างแทน'
          : 'เปิดกล้องไม่ได้ (อุปกรณ์นี้อาจไม่มีกล้อง) — พิมพ์ SKU ด้านล่างแทน',
      );
    }
  };

  const qty = found ? qtyOf(s, found.id) : 0;
  return (
    <Screen pad>
      <PageHead title="สแกน" />
      <div className="ops-scan-view" style={{ display: camOn ? 'flex' : 'none' }}>
        <div id={REGION} style={{ width: '100%' }} />
      </div>
      {camOn ? (
        <Button variant="secondary" block onClick={() => void stop().then(() => setCamOn(false))}>ปิดกล้อง</Button>
      ) : (
        <Button icon="camera" block onClick={start}>เปิดกล้อง</Button>
      )}
      {camError && <p className="note-bar note-bar--ochre" role="alert">{camError}</p>}

      <form
        className="card ops-card"
        onSubmit={(e) => {
          e.preventDefault();
          apply(manual);
        }}
      >
        <label className="field">
          <span className="field__label">พิมพ์ SKU หรือรหัส</span>
          <TextInput mono value={manual} onChange={(e) => setManual(e.target.value)} placeholder="เช่น E27-9W-WW" autoCapitalize="characters" />
        </label>
        <Button type="submit" variant="secondary" disabled={!manual.trim()}>ค้นหา</Button>
      </form>

      {miss && <p className="note-bar note-bar--ochre" role="alert">ไม่พบสินค้า “{miss}” ในทั้งสองคลัง</p>}

      {found && (
        <div className="ops-card">
          <div className="ops-list">
            <ProductRow name={found.name} sku={found.sku} price={baht(found.price)} qty={int(qty)} image={found.image} low={qty <= (found.lowStockAt ?? 5)} to={`/products/${found.id}`} />
          </div>
          <div><Tag>{warehouses[found.warehouseId].name}</Tag></div>
          <LinkButton to={`/sales/new?product=${found.id}`} block icon="check">ขาย/ตัดสต็อก</LinkButton>
          <LinkButton to={`/products/${found.id}/receive`} variant="secondary" block icon="plus">รับเข้า</LinkButton>
          <LinkButton to={`/products/${found.id}`} variant="ghost" block>ดูสินค้า</LinkButton>
        </div>
      )}
    </Screen>
  );
}
