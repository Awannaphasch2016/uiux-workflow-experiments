import { useState, type FormEvent } from 'react';
import { useParams } from 'react-router-dom';
import {
  can, fmtBaht, fmtDateBE, fmtDateTimeBE, fmtQty, getOrder, setReturnFeeKept, voidOrder, type OrderView, type ReturnView,
} from '../../domain';
import { run, useDB } from '../../state/db';
import { DomainErrorPage } from '../../app/ErrorPages';
import { Screen } from '../../app/Screen';
import { useCtx } from '../../app/session';
import {
  Banner, BottomActionBar, Button, ButtonLink, Dialog, LedgerLine, ListRow, NumberField, Pad, Sheet, Stack, StatusMark, TextArea, TopBar, useToast,
} from '../../ui';
import { parseError, toNum } from '../common/util';
import { ORDER_STATUS_LABEL } from './_parts/labels';

const TONE = { DRAFT: 'muted', CONFIRMED: 'moss', VOIDED: 'seal' } as const;

/** S-08 order detail: view, void (STK-16), return link (STK-14). */
export default function OrderDetail() {
  const { id = '' } = useParams();
  const db = useDB();
  const ctx = useCtx();
  const toast = useToast();
  const [voidOpen, setVoidOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [feeFor, setFeeFor] = useState<ReturnView | null>(null);
  const [fee, setFee] = useState('');
  const [feeErr, setFeeErr] = useState('');

  let o: OrderView;
  try { o = getOrder(db, ctx, id); } catch (e) { return <DomainErrorPage error={e} />; }
  const admin = can(ctx.user, 'P8');
  const showCost = 'cogs' in o;

  const doVoid = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (!reason.trim()) { setErr('กรุณากรอกเหตุผล'); return; }
    setBusy(true);
    await new Promise((r) => window.setTimeout(r, 0));
    try {
      run((d) => voidOrder(d, ctx, o.id, reason));
      toast.success('บันทึกแล้ว');
      setVoidOpen(false); setReason('');
    } catch (x) { setErr(parseError(x).message); } finally { setBusy(false); }
  };
  const saveFee = async (e: FormEvent) => {
    e.preventDefault();
    if (!feeFor || busy) return;
    const n = toNum(fee);
    if (Number.isNaN(n)) { setFeeErr('กรุณากรอกจำนวนเงิน'); return; }
    setBusy(true);
    await new Promise((r) => window.setTimeout(r, 0));
    try {
      run((d) => setReturnFeeKept(d, ctx, feeFor.id, n));
      toast.success('บันทึกแล้ว');
      setFeeFor(null);
    } catch (x) { setFeeErr(parseError(x).message); } finally { setBusy(false); }
  };

  return (
    <Screen title={o.number ?? 'ร่างออเดอร์'} hideNav={o.status === 'CONFIRMED' || o.status === 'DRAFT'}
      header={<TopBar title={o.number ?? 'ร่างออเดอร์'} mono={!!o.number} backTo="/orders" />}>
      <Pad>
        <Stack gap={12}>
          {o.status === 'VOIDED' && (
            <Banner tone="error" heading="ออเดอร์นี้ถูกยกเลิกแล้ว">
              เหตุผล: {o.voidReason}{o.voidDate ? ` · ${fmtDateBE(o.voidDate)}` : ''}
            </Banner>
          )}
          <Sheet>
            <div className="kv"><span>สถานะ</span><StatusMark tone={TONE[o.status]} label={ORDER_STATUS_LABEL[o.status]} /></div>
            <div className="kv"><span>ช่องทาง</span><span>{o.channelName}</span></div>
            <div className="kv"><span>วันที่ออเดอร์</span><span>{fmtDateBE(o.orderDate)}</span></div>
            {o.externalRef && <div className="kv"><span>เลขอ้างอิง</span><span className="t-mono-id-strong">{o.externalRef}</span></div>}
            <div className="kv"><span>บันทึกโดย</span><span>{o.createdByName}</span></div>
            {o.confirmedAt && <div className="kv"><span>ยืนยันเมื่อ</span><span>{fmtDateTimeBE(o.confirmedAt)}</span></div>}
          </Sheet>

          <Sheet flush title={`รายการสินค้า (${o.itemsCount})`}>
            <div style={{ padding: '0 16px' }}>
              {o.lines.map((l) => (
                <ListRow key={l.id} inset title={l.productName} meta={l.sku}
                  subtitle={`${fmtQty(l.qty)} ${l.unit} × ${fmtBaht(l.unitPrice)}${l.returnedQty ? ` · คืนแล้ว ${fmtQty(l.returnedQty)}` : ''}`}
                  figure={fmtBaht(l.amount)}
                  figureSub={showCost && o.status !== 'DRAFT' ? (l.cost == null ? 'ต้นทุนไม่ครบ' : `ต้นทุน ${fmtBaht(l.cost)}`) : undefined} />
              ))}
            </div>
          </Sheet>

          <Sheet title="สรุปยอด">
            <LedgerLine label="ยอดขายรวม" value={fmtBaht(o.gross)} />
            <LedgerLine label={`ค่าธรรมเนียม (${o.feePct}%)`} value={`−${fmtBaht(o.fee)}`} variant="deduction" />
            <LedgerLine label="รายรับสุทธิ" value={fmtBaht(o.net)} variant="total" />
            {showCost && o.status !== 'DRAFT' && (
              <div style={{ marginTop: 12, borderTop: '1px solid var(--color-rule)', paddingTop: 8 }}>
                <LedgerLine label="ต้นทุนขาย (COGS)" value={o.cogs == null ? '—' : fmtBaht(o.cogs)} />
                <LedgerLine label="กำไร" value={o.profit == null ? '—' : fmtBaht(o.profit)} />
                {o.returns.length > 0 && <LedgerLine label="กำไรหลังหักการคืน" value={o.profitAfterReturns == null ? '—' : fmtBaht(o.profitAfterReturns)} />}
                {o.costPending && <p className="t-caption tone-ochre">ต้นทุนไม่ครบ — มีล็อตที่รอใส่ต้นทุน</p>}
              </div>
            )}
          </Sheet>

          {o.returns.length > 0 && (
            <Sheet title={`การคืนสินค้า (${o.returns.length})`}>
              <Stack gap={10}>
                {o.returns.map((r) => (
                  <div key={r.id} style={{ borderTop: '1px solid var(--color-rule)', paddingTop: 8 }}>
                    <div className="kv"><span className="t-label-m">{fmtDateBE(r.date)} · {r.userName}</span><span className="t-num">−{fmtBaht(r.revenueReversed)}</span></div>
                    <ul className="t-body-s" style={{ color: 'var(--color-ink-2)' }}>
                      {r.lines.map((l, i) => <li key={i}>{l.productName} × {fmtQty(l.qty)} · {l.disposition === 'RESTOCK' ? 'คืนเข้าสต็อก' : 'ตัดจำหน่าย (ชำรุด)'}</li>)}
                    </ul>
                    <p className="t-body-s">คืนค่าธรรมเนียม {fmtBaht(r.feeReversed)}{r.reason ? ` · ${r.reason}` : ''}</p>
                    {r.feeKept !== undefined && <p className="t-body-s">ค่าธรรมเนียมที่แพลตฟอร์มเก็บไว้ {fmtBaht(r.feeKept)}</p>}
                    {r.cogsReversed !== undefined && <p className="t-body-s">ต้นทุนที่ย้อนกลับ {r.cogsReversed == null ? '—' : fmtBaht(r.cogsReversed)}</p>}
                    {r.canSetFeeKept && (
                      <Button variant="ghost" onClick={() => { setFeeFor(r); setFee(String(r.feeKept ?? 0)); setFeeErr(''); }}>ระบุค่าธรรมเนียมที่แพลตฟอร์มเก็บ</Button>
                    )}
                  </div>
                ))}
              </Stack>
            </Sheet>
          )}
        </Stack>
      </Pad>

      {o.status === 'DRAFT' && (
        <BottomActionBar><ButtonLink to={`/orders/${o.id}/edit`}>แก้ไขร่างออเดอร์</ButtonLink></BottomActionBar>
      )}
      {o.status === 'CONFIRMED' && (
        <BottomActionBar>
          {admin && <Button variant="danger" onClick={() => { setVoidOpen(true); setReason(''); setErr(''); }}>ยกเลิกออเดอร์</Button>}
          <ButtonLink to={`/orders/${o.id}/return`} variant="secondary">คืนสินค้า</ButtonLink>
        </BottomActionBar>
      )}

      <Dialog open={voidOpen} onClose={() => setVoidOpen(false)} title="ยกเลิกออเดอร์?">
        <form onSubmit={doVoid} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <p>ยกเลิกออเดอร์ <strong>{o.number}</strong> สต็อกจะถูกคืนเข้าล็อตเดิม และเลขที่ออเดอร์ยังคงอยู่</p>
          <TextArea label="เหตุผล" required rows={2} maxLength={200} value={reason} error={err} data-autofocus onChange={(e) => { setReason(e.target.value); setErr(''); }} />
          <div style={{ display: 'flex', gap: 12 }}>
            <Button variant="secondary" onClick={() => setVoidOpen(false)}>ไม่ยกเลิก</Button>
            <Button variant="danger" type="submit" loading={busy} disabled={busy}>ยกเลิกออเดอร์</Button>
          </div>
        </form>
      </Dialog>
      <Dialog open={!!feeFor} onClose={() => setFeeFor(null)} title="ค่าธรรมเนียมที่แพลตฟอร์มเก็บ">
        <form onSubmit={saveFee} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <p className="t-body-s">ตั้งได้ครั้งเดียว และยังคงลงวันที่ของการคืนสินค้านั้น</p>
          <NumberField label="จำนวนเงิน" prefix="฿" value={fee} error={feeErr} data-autofocus onChange={(v) => { setFee(v); setFeeErr(''); }} />
          <div style={{ display: 'flex', gap: 12 }}>
            <Button variant="secondary" onClick={() => setFeeFor(null)}>ยกเลิก</Button>
            <Button type="submit" loading={busy} disabled={busy}>บันทึก</Button>
          </div>
        </form>
      </Dialog>
    </Screen>
  );
}
