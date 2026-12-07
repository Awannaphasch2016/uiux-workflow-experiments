import { useState, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ADJUST_REASON_LABEL, adjustIn, adjustOut, can, fmtBaht, fmtDateBE, fmtQty, getProduct, listAdjustments, today, type AdjustReason, type ProductView,
} from '../../domain';
import { run, useDB } from '../../state/db';
import { DomainErrorPage, ForbiddenPage } from '../../app/ErrorPages';
import { useCtx } from '../../app/session';
import { Banner, BottomActionBar, Button, DateField, ListRow, NumberField, Pad, SegmentedToggle, Select, Sheet, Stack, TextArea, useToast } from '../../ui';
import { ErrorSummary, SaveFailedBanner, SubScreen } from '../common/parts';
import { focusFirstError, parseError, toNum, type FieldErrors } from '../common/util';

/** S-09 ปรับสต็อก (STK-15, Admin) */
export default function Adjust() {
  const { id = '' } = useParams();
  const db = useDB();
  const ctx = useCtx();
  const nav = useNavigate();
  const toast = useToast();
  const t = today(db);
  const [dir, setDir] = useState<'OUT' | 'IN'>('OUT');
  const [qty, setQty] = useState('');
  const [reasonCode, setReasonCode] = useState<AdjustReason | ''>('');
  const [reasonText, setReasonText] = useState('');
  const [date, setDate] = useState(t);
  const [cost, setCost] = useState('');
  const [pending, setPending] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const dirty = !!(qty || reasonText || cost);
  if (!can(ctx.user, 'P10')) return <ForbiddenPage />;
  let p: ProductView;
  let history;
  try { p = getProduct(db, ctx, id); history = listAdjustments(db, ctx, { productId: id }).slice(0, 10); } catch (e) { return <DomainErrorPage error={e} />; }

  const submit = async (e?: FormEvent) => {
    e?.preventDefault();
    if (busy) return;
    const errs: FieldErrors = {};
    const q = toNum(qty);
    if (Number.isNaN(q) || q <= 0) errs.qty = 'กรุณากรอกจำนวนมากกว่า 0';
    if (!reasonCode) errs.reasonCode = 'กรุณาเลือกเหตุผล';
    if (reasonCode === 'OTHER' && !reasonText.trim()) errs.reasonText = 'กรุณากรอกรายละเอียดเหตุผล';
    if (!date) errs.date = 'กรุณาเลือกวันที่ปรับ';
    else if (date > t) errs.date = 'วันที่ปรับต้องไม่เป็นอนาคต';
    let c: number | null = null;
    if (dir === 'IN' && !pending) {
      if (cost.trim() === '') errs.unitCost = 'กรุณากรอกต้นทุน หรือเลือก "รอต้นทุน"';
      else { c = toNum(cost); if (Number.isNaN(c)) errs.unitCost = 'กรุณากรอกต้นทุนเป็นตัวเลข'; }
    }
    if (Object.keys(errs).length) { setErrors(errs); focusFirstError(); return; }
    setErrors({}); setFailed(false); setBusy(true);
    await new Promise((r) => window.setTimeout(r, 0));
    try {
      const base = { productId: p.id, qty: q, reasonCode: reasonCode as AdjustReason, reasonText, date };
      if (dir === 'OUT') run((d) => adjustOut(d, ctx, base));
      else run((d) => adjustIn(d, ctx, { ...base, unitCost: c, costPending: pending }));
      toast.success('บันทึกแล้ว');
      nav(`/products/${p.id}`, { replace: true });
    } catch (x) {
      const pe = parseError(x);
      if (pe.domain) {
        const f = { ...pe.fields };
        if (f.productId) { f._ = f.productId; delete f.productId; }
        setErrors(Object.keys(f).length ? f : { _: pe.message }); focusFirstError();
      } else setFailed(true);
    } finally { setBusy(false); }
  };

  return (
    <SubScreen title="ปรับสต็อก" backTo={`/products/${p.id}`} dirty={dirty}>
      <form onSubmit={submit} noValidate className="form-col">
        <Pad>
          <Stack gap={16}>
            <Sheet>
              <p className="t-label-m" style={{ overflowWrap: 'anywhere' }}>{p.name}</p>
              <p className="t-mono-id" style={{ color: 'var(--color-ink-3)' }}>{p.sku} · คงเหลือ {fmtQty(p.onHand)} {p.unit}</p>
            </Sheet>
            <ErrorSummary errors={errors} />
            {failed && <SaveFailedBanner retrying={busy} onRetry={() => submit()} />}
            {p.archived && dir === 'IN' && <Banner tone="error">กู้คืนสินค้าก่อน</Banner>}
            <SegmentedToggle<'OUT' | 'IN'> legend="ทิศทางการปรับ" name="adj-dir" value={dir} onChange={setDir}
              options={[{ value: 'OUT', label: 'ปรับออก (ตัดจำหน่าย)' }, { value: 'IN', label: 'ปรับเข้า' }]} />
            <NumberField label="จำนวน" required suffix={p.unit} value={qty} error={errors.qty} onChange={setQty} />
            <Select label="เหตุผล" required value={reasonCode} placeholder="เลือกเหตุผล" error={errors.reasonCode}
              options={(Object.keys(ADJUST_REASON_LABEL) as AdjustReason[]).map((k) => ({ value: k, label: ADJUST_REASON_LABEL[k] }))}
              onChange={(e) => setReasonCode(e.target.value as AdjustReason)} />
            <TextArea label="รายละเอียด" required={reasonCode === 'OTHER'} rows={2} maxLength={200} value={reasonText} error={errors.reasonText} onChange={(e) => setReasonText(e.target.value)} />
            <DateField label="วันที่ปรับ" required value={date} max={t} error={errors.date} onChange={(e) => setDate(e.target.value)} />
            {dir === 'IN' && (
              <>
                <NumberField label="ต้นทุนต่อหน่วย" prefix="฿" value={cost} error={errors.unitCost} onChange={setCost} />
                <label style={{ display: 'flex', gap: 10, alignItems: 'center', minHeight: 44 }}>
                  <input type="checkbox" checked={pending} onChange={(e) => setPending(e.target.checked)} style={{ width: 20, height: 20 }} />
                  <span>รอต้นทุน</span>
                </label>
              </>
            )}
            {history.length > 0 && (
              <Sheet flush title="ประวัติการปรับล่าสุด">
                <div style={{ padding: '0 16px' }}>
                  {history.map((h) => (
                    <ListRow key={h.id} inset title={`${h.direction === 'IN' ? 'ปรับเข้า' : 'ปรับออก'} · ${ADJUST_REASON_LABEL[h.reasonCode]}`}
                      subtitle={`${fmtDateBE(h.date)} · ${h.userName}${h.reasonText ? ` · ${h.reasonText}` : ''}`}
                      figure={`${h.direction === 'IN' ? '+' : '−'}${fmtQty(h.qty)}`} figureTone={h.direction === 'IN' ? 'moss' : 'seal'}
                      figureSub={h.direction === 'OUT' ? (h.value == null ? 'ต้นทุนไม่ครบ' : fmtBaht(h.value)) : undefined} />
                  ))}
                </div>
              </Sheet>
            )}
          </Stack>
        </Pad>
        <BottomActionBar>
          <Button variant="secondary" onClick={() => nav(`/products/${p.id}`)}>ยกเลิก</Button>
          <Button type="submit" loading={busy} disabled={busy}>บันทึก</Button>
        </BottomActionBar>
      </form>
    </SubScreen>
  );
}
