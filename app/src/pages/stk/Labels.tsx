import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import QRCode from 'qrcode';
import { buildScanPayload, getProduct, planLabels, type ProductView } from '../../domain';
import { useDB } from '../../state/db';
import { DomainErrorPage } from '../../app/ErrorPages';
import { Screen } from '../../app/Screen';
import { useCtx } from '../../app/session';
import { Banner, Button, Grid2, NumberField, Pad, Sheet, Skeleton, Stack, TopBar } from '../../ui';
import { toNum } from '../common/util';
import { ProductPicker } from './_parts/ProductPicker';
import './labels.css';

/** S-11 พิมพ์ฉลาก QR (STK-05): A4 3×8 sheet, 70×37 mm labels. */
export default function Labels() {
  const db = useDB();
  const ctx = useCtx();
  const [params, setParams] = useSearchParams();
  const pid = params.get('product');
  const [copies, setCopies] = useState('24');
  const [start, setStart] = useState('1');
  const [qr, setQr] = useState<string | null>(null);
  const [qrFailed, setQrFailed] = useState(false);

  let product: ProductView | null = null;
  if (pid) {
    try { product = getProduct(db, ctx, pid); } catch (e) { return <DomainErrorPage error={e} />; }
  }
  const payload = product ? buildScanPayload(product.warehouse, product.id) : null;
  useEffect(() => {
    setQr(null); setQrFailed(false);
    if (!payload) return;
    let live = true;
    QRCode.toDataURL(payload, { errorCorrectionLevel: 'M', margin: 0, width: 360 }).then((u) => { if (live) setQr(u); }).catch(() => { if (live) setQrFailed(true); });
    return () => { live = false; };
  }, [payload]);

  const c = toNum(copies), s = toNum(start);
  const errors: { copies?: string; start?: string } = {};
  if (!Number.isInteger(c) || c < 1 || c > 240) errors.copies = 'จำนวนสำเนา 1–240';
  if (!Number.isInteger(s) || s < 1 || s > 24) errors.start = 'ตำแหน่งเริ่มต้น 1–24';
  const plan = !errors.copies && !errors.start ? planLabels(c, s) : null;

  return (
    <Screen title="พิมพ์ฉลาก QR" header={<TopBar title="พิมพ์ฉลาก QR" backTo={product ? `/products/${product.id}` : '/products'} />}>
      <Pad>
        <Stack gap={14}>
          <div className="labels-controls">
            <Stack gap={14}>
              {!product ? (
                <>
                  <p className="t-body-m">เลือกสินค้าที่ต้องการพิมพ์ฉลาก</p>
                  <ProductPicker label="ค้นหาสินค้า" scanTo="/scan?ctx=lookup" onPick={(p) => setParams({ product: p.id }, { replace: true })} />
                </>
              ) : (
                <>
                  <Sheet>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center' }}>
                      <div style={{ minWidth: 0 }}>
                        <p className="t-label-m" style={{ overflowWrap: 'anywhere' }}>{product.name}</p>
                        <p className="t-mono-id" style={{ color: 'var(--color-ink-3)' }}>{product.sku}</p>
                      </div>
                      <Button variant="ghost" onClick={() => setParams({}, { replace: true })}>เปลี่ยน</Button>
                    </div>
                  </Sheet>
                  <Grid2>
                    <NumberField label="จำนวนสำเนา (1–240)" inputMode="numeric" value={copies} error={errors.copies} onChange={setCopies} />
                    <NumberField label="ตำแหน่งเริ่มต้น (1–24)" inputMode="numeric" value={start} error={errors.start} onChange={setStart} />
                  </Grid2>
                  <p className="t-caption" style={{ color: 'var(--color-ink-3)' }}>กระดาษ A4 แบบ 3×8 (70×37 มม.) เรียงจากซ้ายไปขวา บนลงล่าง{plan ? ` · ใช้ ${plan.pageCount} แผ่น` : ''}</p>
                  {qrFailed && <Banner tone="error">สร้าง QR ไม่สำเร็จ</Banner>}
                  <Button icon="qr" fullWidth disabled={!plan || !qr} onClick={() => window.print()}>พิมพ์ฉลาก</Button>
                </>
              )}
            </Stack>
          </div>
        </Stack>
      </Pad>
      {product && plan && (
        <Pad>
          {!qr && !qrFailed ? <Skeleton rows={1} variant="block" delay={0} /> : (
            <div className="label-preview" role="img" aria-label={`ตัวอย่างฉลาก QR ของ ${product.name} ${c} ดวง`}>
              <div className="label-pages">
                {plan.pages.map((pg, i) => (
                  <div key={i} className="label-page" aria-hidden>
                    {pg.map((filled, k) => (
                      <div key={k} className={filled ? 'label-cell label-cell--filled' : 'label-cell'}>
                        {filled && qr && (
                          <>
                            <img src={qr} alt="" />
                            <div className="label-cell__text">
                              <span className="label-cell__name">{product.name}</span>
                              <span className="label-cell__sku">{product.sku}</span>
                            </div>
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          )}
        </Pad>
      )}
    </Screen>
  );
}
