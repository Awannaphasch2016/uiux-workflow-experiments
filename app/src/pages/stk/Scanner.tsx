import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode';
import { WAREHOUSE_NAME, fmtBaht, fmtQty, resolveScan, searchProducts, type ProductView, type ScanResult, type Warehouse } from '../../domain';
import { useDB, useSession } from '../../state/db';
import { Screen } from '../../app/Screen';
import { useCtx } from '../../app/session';
import { Banner, Button, ButtonLink, Icon, Pad, ProductRow, SearchField, SegmentedToggle, Sheet, Stack, Thumb, TopBar, useToast } from '../../ui';
import { useDebounced } from '../common/util';
import { addToLocalDraft, loadLocalDraft } from './_parts/draft';
import './scanner.css';

type Ctxt = 'sell' | 'receive' | 'lookup';
type CamState = 'permission' | 'scanning' | 'denied' | 'unavailable';

const CTX_LABEL: Record<Ctxt, string> = { sell: 'ขาย', receive: 'รับเข้า', lookup: 'ค้นหา' };
const DUP_MS = 1500;

/** S-06 Scanner (STK-06): rear camera, continuous, contexts sell | receive | lookup. */
export default function Scanner() {
  const db = useDB();
  const ctx = useCtx();
  const s = useSession();
  const nav = useNavigate();
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const raw = params.get('ctx');
  const mode: Ctxt = raw === 'sell' || raw === 'receive' ? raw : 'lookup';
  const [cam, setCam] = useState<CamState>('permission');
  const [found, setFound] = useState<ProductView | null>(null);
  const [error, setError] = useState<(ScanResult & { ok: false }) | null>(null);
  const [text, setText] = useState('');
  const q = useDebounced(text.trim(), 300);
  const [lineCount, setLineCount] = useState(() => loadLocalDraft(ctx).lines.length);
  const last = useRef<{ text: string; at: number }>({ text: '', at: 0 });

  // One handler for camera decode, USB scanner payloads and picks from the typed search.
  const handleResult = useCallback((r: ScanResult) => {
    if (!r.ok) { setFound(null); setError(r); return; }
    setError(null);
    setFound(r.product);
    try { navigator.vibrate?.(60); } catch { /* not supported */ }
    if (mode === 'sell') {
      setLineCount(addToLocalDraft(ctx, r.product.id));
      toast.success(`+1 ${r.product.name}`);
    } else if (mode === 'receive') nav(`/lots/receive?product=${r.product.id}`);
    else nav(`/products/${r.product.id}`);
  }, [ctx, mode, nav, toast]);

  const onDecode = useRef<(t: string) => void>(() => {});
  onDecode.current = (t: string) => {
    const now = Date.now();
    if (t === last.current.text && now - last.current.at < DUP_MS) return; // camera double read
    last.current = { text: t, at: now };
    handleResult(resolveScan(db, ctx, t));
  };

  useEffect(() => {
    if (!navigator.mediaDevices?.getUserMedia || !window.isSecureContext) { setCam('unavailable'); return; }
    let cancelled = false;
    setCam('permission');
    const scanner = new Html5Qrcode('scan-region', { verbose: false, formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE] });
    const started = scanner
      .start({ facingMode: 'environment' }, { fps: 10, qrbox: (w, h) => { const m = Math.floor(Math.min(w, h) * 0.7); return { width: m, height: m }; } },
        (t) => onDecode.current(t), () => { /* no code in frame */ })
      .then(() => { if (!cancelled) setCam('scanning'); })
      .catch(() => { if (!cancelled) setCam('denied'); });
    return () => {
      cancelled = true;
      void started.then(() => scanner.stop()).catch(() => undefined).then(() => { try { scanner.clear(); } catch { /* ignore */ } });
    };
  }, []);

  // typed / pasted search (also accepts NSTK payload from a USB scanner)
  const search = q ? searchProducts(db, ctx, q) : null;
  const typedPayload = /^NSTK:/i.test(text.trim());
  useEffect(() => {
    if (search?.scan) { onDecode.current(q); }
  }, [q]); // eslint-disable-line react-hooks/exhaustive-deps

  const switchWh = (wh: Warehouse) => { s.chooseWarehouse(wh); setError(null); toast.info(`สลับไปคลัง ${WAREHOUSE_NAME[wh]}`); };

  return (
    <Screen title="สแกน QR" hideNav header={<TopBar title="สแกน QR" backTo="/" />}>
      <Pad>
        <Stack gap={12}>
          <SegmentedToggle<Ctxt> legend="โหมดการสแกน" name="scan-ctx" value={mode}
            options={(['sell', 'receive', 'lookup'] as Ctxt[]).map((c) => ({ value: c, label: CTX_LABEL[c] }))}
            onChange={(v) => setParams({ ctx: v }, { replace: true })} />
          <div className="scan">
            <div id="scan-region" className="scan__region" />
            {cam !== 'scanning' && (
              <div className="scan__overlay on-ink" role="status">
                <Icon name="camera" size={28} tone="on-ink" />
                {cam === 'permission' && <p className="t-label-m">กรุณาอนุญาตการใช้กล้อง</p>}
                {(cam === 'denied' || cam === 'unavailable') && (
                  <>
                    <p className="t-label-m">ไม่สามารถเปิดกล้องได้</p>
                    <p className="t-body-s">อนุญาตการใช้กล้องในการตั้งค่าเบราว์เซอร์ (ต้องเปิดผ่าน HTTPS) แล้วลองใหม่ หรือใช้ “ค้นหาด้วยพิมพ์” ด้านล่าง</p>
                    <Button variant="secondary" onClick={() => location.reload()}>ลองใหม่</Button>
                  </>
                )}
              </div>
            )}
            {cam === 'scanning' && <p className="scan__hint t-body-s on-ink">เล็ง QR ให้อยู่ในกรอบ</p>}
          </div>

          {mode === 'sell' && (
            <Banner tone="info">
              ออเดอร์ที่กำลังบันทึก: {lineCount} รายการ{' '}
              <Link to="/orders/new" className="t-label-s" style={{ textDecoration: 'underline' }}>ไปที่ออเดอร์</Link>
            </Banner>
          )}

          <div aria-live="polite" role="status">
            {found && (
              <Sheet>
                <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                  <Thumb src={found.image ?? undefined} size={56} />
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <p className="t-label-m" style={{ overflowWrap: 'anywhere' }}>{found.name}</p>
                    <p className="t-mono-id" style={{ color: 'var(--color-ink-3)' }}>{found.sku}</p>
                    <p className="t-body-s">{fmtBaht(found.listPrice)} · คงเหลือ {fmtQty(found.onHand)} {found.unit}</p>
                  </div>
                </div>
              </Sheet>
            )}
            {error && !error.ok && (
              <Banner tone="error">
                {error.message}
                {error.code === 'OTHER_WAREHOUSE' && error.switchTo && (
                  <div style={{ marginTop: 8 }}><Button variant="secondary" onClick={() => switchWh(error.switchTo as Warehouse)}>สลับไปคลัง {WAREHOUSE_NAME[error.switchTo]}</Button></div>
                )}
              </Banner>
            )}
          </div>

          <section aria-label="ค้นหาด้วยพิมพ์">
            <SearchField label="ค้นหาด้วยพิมพ์" placeholder="ค้นหาด้วยพิมพ์ ชื่อ SKU หรือวาง NSTK:…" value={text} onChange={(e) => setText(e.target.value)} />
          </section>
        </Stack>
      </Pad>
      {search && !typedPayload && (
        search.items.length === 0 ? <p className="t-body-s" style={{ padding: '0 20px' }}>{search.emptyMessage}</p> : (
          <div>{search.items.map((p) => (
            <ProductRow key={p.id} name={p.name} sku={p.sku} brand={p.groupName} price={fmtBaht(p.listPrice)} qty={fmtQty(p.onHand)} thumbSrc={p.image ?? undefined}
              onClick={() => { last.current = { text: '', at: 0 }; handleResult({ ok: true, product: p }); }} />
          ))}</div>
        )
      )}
      {mode === 'sell' && lineCount > 0 && <Pad><ButtonLink to="/orders/new" fullWidth>ไปที่ออเดอร์ ({lineCount} รายการ)</ButtonLink></Pad>}
    </Screen>
  );
}
