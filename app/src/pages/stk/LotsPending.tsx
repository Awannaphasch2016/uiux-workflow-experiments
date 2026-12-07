import { useState, type FormEvent } from 'react';
import { can, fmtDateBE, fmtQty, listLotsAwaitingCost, setLotCost, type LotView } from '../../domain';
import { run, useDB } from '../../state/db';
import { DomainErrorPage, ForbiddenPage } from '../../app/ErrorPages';
import { Screen } from '../../app/Screen';
import { useCtx } from '../../app/session';
import { Button, ColumnHead, Dialog, EmptyState, ListRow, NumberField, TopBar, useToast } from '../../ui';
import { parseError, toNum } from '../common/util';
import { lotCode } from './_parts/labels';

/** S-07 ล็อตที่รอใส่ต้นทุน (STK-07.2, Admin) */
export default function LotsPending() {
  const db = useDB();
  const ctx = useCtx();
  const toast = useToast();
  const [lot, setLot] = useState<LotView | null>(null);
  const [cost, setCost] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  if (!can(ctx.user, 'P5')) return <ForbiddenPage />;
  let lots: LotView[];
  try { lots = listLotsAwaitingCost(db, ctx); } catch (e) { return <DomainErrorPage error={e} />; }

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!lot || busy) return;
    const c = toNum(cost);
    if (Number.isNaN(c)) { setErr('กรุณากรอกต้นทุนเป็นตัวเลข'); return; }
    setBusy(true);
    await new Promise((r) => window.setTimeout(r, 0));
    try {
      run((d) => setLotCost(d, ctx, lot.id, c));
      toast.success('บันทึกแล้ว');
      setLot(null); setCost('');
    } catch (x) { setErr(parseError(x).message); } finally { setBusy(false); }
  };

  return (
    <Screen title="ล็อตที่รอใส่ต้นทุน" hideNav={false} header={<TopBar title="ล็อตที่รอใส่ต้นทุน" backTo="/more" />}>
      {lots.length === 0 ? (
        <EmptyState icon="box" title="ไม่มีล็อตที่รอใส่ต้นทุน" />
      ) : (
        <div>
          <ColumnHead left="สินค้า · วันที่รับเข้า" right="คงเหลือ / รับเข้า" />
          {lots.map((l) => (
            <ListRow key={l.id} onClick={() => { setLot(l); setCost(''); setErr(''); }}
              title={l.productName} meta={lotCode(l.id)} subtitle={`รับเข้า ${fmtDateBE(l.receivedDate)} · ${l.userName}`}
              figure={fmtQty(l.qtyRemaining)} figureSub={`จาก ${fmtQty(l.qtyReceived)} ${l.unit}`} />
          ))}
        </div>
      )}
      <Dialog open={!!lot} onClose={() => setLot(null)} title="ใส่ต้นทุนล็อต">
        {lot && (
          <form onSubmit={save} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <p className="t-body-s">{lot.productName} · {lotCode(lot.id)} · {fmtQty(lot.qtyReceived)} {lot.unit}</p>
            <NumberField label="ต้นทุนต่อหน่วย" required prefix="฿" value={cost} error={err} data-autofocus onChange={(v) => { setCost(v); setErr(''); }} />
            <div style={{ display: 'flex', gap: 12 }}>
              <Button variant="secondary" onClick={() => setLot(null)}>ยกเลิก</Button>
              <Button type="submit" loading={busy} disabled={busy}>บันทึก</Button>
            </div>
          </form>
        )}
      </Dialog>
    </Screen>
  );
}
