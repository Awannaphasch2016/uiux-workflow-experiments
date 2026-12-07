import { useState, type FormEvent } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { can, fmtBaht, fmtQty, getOrder, recordReturn, round2, type Disposition, type OrderView } from '../../domain';
import { run, useDB } from '../../state/db';
import { DomainErrorPage } from '../../app/ErrorPages';
import { useCtx } from '../../app/session';
import { BottomActionBar, Button, NumberField, Pad, SegmentedToggle, Sheet, Stack, TextArea, useToast } from '../../ui';
import { ErrorSummary, SaveFailedBanner, SubScreen } from '../common/parts';
import { focusFirstError, parseError, toNum, type FieldErrors } from '../common/util';

/** STK-14 คืนสินค้า */
export default function OrderReturn() {
  const { id = '' } = useParams();
  const db = useDB();
  const ctx = useCtx();
  let order: OrderView;
  try { order = getOrder(db, ctx, id); } catch (e) { return <DomainErrorPage error={e} />; }
  if (order.status !== 'CONFIRMED') return <Navigate to={`/orders/${id}`} replace />;
  return <Form key={id} order={order} />;
}

function Form({ order }: { order: OrderView }) {
  const ctx = useCtx();
  const nav = useNavigate();
  const toast = useToast();
  const admin = can(ctx.user, 'P8');
  const lines = order.lines.filter((l) => round2(l.qty - l.returnedQty) > 0);
  const [qty, setQty] = useState<Record<string, string>>({});
  const [disp, setDisp] = useState<Record<string, Disposition>>({});
  const [feeKept, setFeeKept] = useState('');
  const [reason, setReason] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);

  const submit = async (e?: FormEvent) => {
    e?.preventDefault();
    if (busy) return;
    const errs: FieldErrors = {};
    const out: { lineId: string; qty: number; disposition: Disposition }[] = [];
    for (const l of lines) {
      const s = qty[l.id] ?? '';
      if (s.trim() === '') continue;
      const n = toNum(s);
      const max = round2(l.qty - l.returnedQty);
      if (Number.isNaN(n) || n < 0) errs[`q-${l.id}`] = 'กรุณากรอกจำนวนเป็นตัวเลข';
      else if (n > max) errs[`q-${l.id}`] = `คืนได้ไม่เกิน ${fmtQty(max)} ${l.unit}`;
      else if (n > 0) out.push({ lineId: l.id, qty: n, disposition: disp[l.id] ?? 'RESTOCK' });
    }
    if (!Object.keys(errs).length && out.length === 0) errs.lines = 'กรุณาเลือกสินค้าที่คืน';
    const fk = feeKept.trim() === '' ? 0 : toNum(feeKept);
    if (admin && Number.isNaN(fk)) errs.feeKept = 'กรุณากรอกจำนวนเงิน';
    if (Object.keys(errs).length) { setErrors(errs); focusFirstError(); return; }
    setErrors({}); setFailed(false); setBusy(true);
    await new Promise((r) => window.setTimeout(r, 0));
    try {
      run((d) => recordReturn(d, ctx, { orderId: order.id, lines: out, feeKept: admin ? fk : undefined, reason }));
      setDirty(false);
      toast.success('บันทึกแล้ว');
      nav(`/orders/${order.id}`, { replace: true });
    } catch (x) {
      const p = parseError(x);
      if (p.domain) { setErrors(Object.keys(p.fields).length ? p.fields : { _: p.message }); focusFirstError(); } else setFailed(true);
    } finally { setBusy(false); }
  };

  return (
    <SubScreen title="คืนสินค้า" backTo={`/orders/${order.id}`} dirty={dirty}>
      <form onSubmit={submit} noValidate className="form-col">
        <Pad>
          <Stack gap={14}>
            <p className="t-body-m">ออเดอร์ <span className="t-mono-id-strong">{order.number}</span> · ช่องทาง {order.channelName}</p>
            <ErrorSummary errors={errors} />
            {failed && <SaveFailedBanner retrying={busy} onRetry={() => submit()} />}
            {lines.length === 0 && <p className="t-body-m">สินค้าทุกรายการในออเดอร์นี้ถูกคืนครบแล้ว</p>}
            {lines.map((l) => {
              const max = round2(l.qty - l.returnedQty);
              return (
                <Sheet key={l.id} title={l.productName}>
                  <Stack gap={10}>
                    <p className="t-body-s">ขาย {fmtQty(l.qty)} {l.unit} · ราคา {fmtBaht(l.unitPrice)} · คืนได้อีก {fmtQty(max)}</p>
                    <NumberField label="จำนวนที่คืน" suffix={l.unit} value={qty[l.id] ?? ''} error={errors[`q-${l.id}`] ?? errors[`lines[${lines.indexOf(l)}].qty`]}
                      onChange={(v) => { setQty((s) => ({ ...s, [l.id]: v })); setDirty(true); }} />
                    <SegmentedToggle<Disposition> legend={`การจัดการสินค้า ${l.productName}`} name={`disp-${l.id}`} value={disp[l.id] ?? 'RESTOCK'}
                      options={[{ value: 'RESTOCK', label: 'คืนเข้าสต็อก' }, { value: 'WRITE_OFF', label: 'ตัดจำหน่าย (ชำรุด)' }]}
                      onChange={(v) => { setDisp((s) => ({ ...s, [l.id]: v })); setDirty(true); }} />
                  </Stack>
                </Sheet>
              );
            })}
            {admin && (
              <NumberField label="ค่าธรรมเนียมที่แพลตฟอร์มเก็บไว้ (ไม่บังคับ)" prefix="฿" value={feeKept} error={errors.feeKept}
                hint="0 ถึงค่าธรรมเนียมของยอดที่คืน" onChange={(v) => { setFeeKept(v); setDirty(true); }} />
            )}
            <TextArea label="เหตุผล (ไม่บังคับ)" rows={2} maxLength={200} value={reason} error={errors.reason} onChange={(e) => { setReason(e.target.value); setDirty(true); }} />
          </Stack>
        </Pad>
        <BottomActionBar>
          <Button variant="secondary" onClick={() => nav(`/orders/${order.id}`)}>ยกเลิก</Button>
          <Button type="submit" loading={busy} disabled={busy || lines.length === 0}>บันทึกการคืน</Button>
        </BottomActionBar>
      </form>
    </SubScreen>
  );
}
