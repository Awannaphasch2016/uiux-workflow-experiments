import { useState, type FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { can, fmtQty, getProduct, receiveLot, today, type ProductView } from '../../domain';
import { run, useDB } from '../../state/db';
import { DomainErrorPage } from '../../app/ErrorPages';
import { useCtx } from '../../app/session';
import { Banner, BottomActionBar, Button, DateField, NumberField, Pad, Sheet, Stack, TextArea, useToast } from '../../ui';
import { ErrorSummary, SaveFailedBanner, SubScreen } from '../common/parts';
import { focusFirstError, parseError, toNum, type FieldErrors } from '../common/util';
import { ProductPicker } from './_parts/ProductPicker';

/** STK-07 รับเข้าล็อต */
export default function ReceiveLot() {
  const db = useDB();
  const ctx = useCtx();
  const nav = useNavigate();
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const pid = params.get('product');
  const admin = can(ctx.user, 'P5');
  const t = today(db);
  const [qty, setQty] = useState('');
  const [date, setDate] = useState(t);
  const [note, setNote] = useState('');
  const [cost, setCost] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const dirty = !!(qty || note || cost);

  let product: ProductView | null = null;
  if (pid) {
    try { product = getProduct(db, ctx, pid); } catch (e) { return <DomainErrorPage error={e} />; }
  }

  const submit = async (e?: FormEvent) => {
    e?.preventDefault();
    if (busy || !product) return;
    const errs: FieldErrors = {};
    const q = toNum(qty);
    if (Number.isNaN(q) || q <= 0) errs.qty = 'กรุณากรอกจำนวนมากกว่า 0';
    if (!date) errs.receivedDate = 'กรุณาเลือกวันที่รับเข้า';
    else if (date > t) errs.receivedDate = 'วันที่ต้องไม่เป็นอนาคต';
    const c = cost.trim() === '' ? null : toNum(cost);
    if (admin && c !== null && Number.isNaN(c)) errs.unitCost = 'กรุณากรอกต้นทุนเป็นตัวเลข';
    if (Object.keys(errs).length) { setErrors(errs); focusFirstError(); return; }
    setBusy(true); setFailed(false);
    await new Promise((r) => window.setTimeout(r, 0));
    try {
      run((d) => receiveLot(d, ctx, { productId: product!.id, qty: q, receivedDate: date, note, unitCost: admin ? c : undefined }));
      toast.success('บันทึกแล้ว');
      nav(`/products/${product!.id}`, { replace: true });
    } catch (err) {
      const p = parseError(err);
      if (p.domain) {
        const f = { ...p.fields };
        if (f.productId) { f._ = f.productId; delete f.productId; }
        setErrors(Object.keys(f).length ? f : { _: p.message }); focusFirstError();
      } else setFailed(true);
    } finally { setBusy(false); }
  };

  return (
    <SubScreen title="รับเข้าล็อต" backTo={product ? `/products/${product.id}` : '/products'} dirty={dirty}>
      <form onSubmit={submit} noValidate className="form-col">
        <Pad>
          <Stack gap={16}>
            <ErrorSummary errors={errors} />
            {failed && <SaveFailedBanner onRetry={() => submit()} retrying={busy} />}
            {!product ? (
              <>
                <p className="t-body-m">สแกนหรือค้นหาสินค้าที่รับเข้า</p>
                <ProductPicker scanTo="/scan?ctx=receive" onPick={(p) => setParams({ product: p.id }, { replace: true })} />
              </>
            ) : (
              <>
                <Sheet>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center' }}>
                    <div style={{ minWidth: 0 }}>
                      <p className="t-label-m" style={{ overflowWrap: 'anywhere' }}>{product.name}</p>
                      <p className="t-mono-id" style={{ color: 'var(--color-ink-3)' }}>{product.sku} · คงเหลือ {fmtQty(product.onHand)} {product.unit}</p>
                    </div>
                    <Button variant="ghost" onClick={() => setParams({}, { replace: true })}>เปลี่ยน</Button>
                  </div>
                </Sheet>
                {product.archived && <Banner tone="error">กู้คืนสินค้าก่อน</Banner>}
                <NumberField label="จำนวน" required suffix={product.unit} value={qty} error={errors.qty} onChange={setQty} />
                <DateField label="วันที่รับเข้า" required value={date} max={t} error={errors.receivedDate} onChange={(e) => setDate(e.target.value)} />
                <TextArea label="หมายเหตุ" value={note} maxLength={200} rows={2} error={errors.note} onChange={(e) => setNote(e.target.value)} />
                {admin && (
                  <NumberField label="ต้นทุนต่อหน่วย (ไม่บังคับ)" prefix="฿" value={cost} error={errors.unitCost}
                    hint="เว้นว่างไว้ได้ ล็อตจะแสดงเป็น “รอต้นทุน”" onChange={setCost} />
                )}
              </>
            )}
          </Stack>
        </Pad>
        {product && (
          <BottomActionBar>
            <Button variant="secondary" onClick={() => nav(`/products/${product!.id}`)}>ยกเลิก</Button>
            <Button type="submit" loading={busy} disabled={busy || product.archived}>บันทึก</Button>
          </BottomActionBar>
        )}
      </form>
    </SubScreen>
  );
}
