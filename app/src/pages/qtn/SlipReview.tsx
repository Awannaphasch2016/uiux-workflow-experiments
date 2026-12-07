import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  confirmPayment, fmtBaht, fmtDateBE, fmtDateTimeBE, getPaymentReview, getQuotation, rejectPayment, reversePaymentDecision, type PaymentView,
} from '../../domain';
import { run, useDB } from '../../state/db';
import { useCtx } from '../../app/session';
import { Screen } from '../../app/Screen';
import { DomainErrorPage } from '../../app/ErrorPages';
import {
  Banner, BottomActionBar, Button, ButtonLink, Icon, LedgerLine, NumberField, Pad, Sheet, Stack, StatusMark, Timeline, TopBar, useToast,
} from '../../ui';
import { PhotoViewer, ReasonDialog, parseError, parseNum, useBusy } from './_parts/common';
import './_parts/qtn.css';

function SlipImage({ p, onOpen }: { p: PaymentView; onOpen: () => void }) {
  const f = p.file;
  if (!f) return <div className="sr-thumb sr-thumb--empty"><Icon name="image" size={24} tone="ink-3" /><span className="t-caption">ไฟล์ถูกลบแล้ว</span></div>;
  if (f.mime === 'application/pdf') {
    return <a className="sr-thumb sr-thumb--empty" href={f.dataUrl} download={f.name} target="_blank" rel="noreferrer"><Icon name="doc" size={24} tone="ink-3" /><span className="t-caption">เปิด PDF</span></a>;
  }
  return (
    <button type="button" className="sr-thumb" onClick={onOpen} aria-label="ดูสลิปขนาดเต็ม">
      <img src={f.dataUrl} alt={`สลิป ${f.name}`} />
    </button>
  );
}

/** S-14 review (P2-05, QTN-11.2–.4/.6): image, claimed amount, totals, confirm with correction, reject with reason. */
export default function SlipReview() {
  const { id = '' } = useParams();
  const db = useDB();
  const ctx = useCtx();
  const nav = useNavigate();
  const toast = useToast();
  const { busy, exec } = useBusy();
  const [amount, setAmount] = useState<string | null>(null);
  const [amountErr, setAmountErr] = useState('');
  const [dlg, setDlg] = useState<'reject' | 'reverse' | null>(null);
  const [zoom, setZoom] = useState<number | null>(null);

  const r = useMemo(() => {
    try {
      const rev = getPaymentReview(db, ctx, id);
      return { ok: true as const, rev, q: getQuotation(db, ctx, rev.payment.quotationId) };
    } catch (e) { return { ok: false as const, e }; }
  }, [db, ctx, id]);
  if (!r.ok) return <DomainErrorPage error={r.e} />;
  const { rev, q } = r;
  const p = rev.payment;
  const value = amount ?? String(p.claimedAmount);
  const pending = p.status === 'SUBMITTED';

  const confirm = async () => {
    setAmountErr('');
    const res = await exec(() => run((d) => confirmPayment(d, ctx, id, parseNum(value))));
    if (res.ok) { toast.success('ยืนยันรับชำระแล้ว'); nav('/slips'); }
    else { const e = parseError(res.error); if (e.fields.amount) setAmountErr(e.message); else toast.error(e.message); }
  };

  const timeline = [
    { id: 'issue', label: q.revisionDate ? `ออกใบเสนอราคา ${q.displayNumber}` : 'ออกใบเสนอราคา', time: fmtDateBE(q.revisionDate ?? q.firstIssueDate) },
    { id: 'slip', label: `${p.source === 'SLIP' ? 'ลูกค้าแนบสลิป' : 'ร้านบันทึกการชำระ'} ${fmtBaht(p.claimedAmount)}`, time: fmtDateTimeBE(p.submittedAt), current: pending },
    ...(p.decidedAt ? [{ id: 'dec', label: p.status === 'CONFIRMED' ? `ยืนยันรับชำระ ${fmtBaht(p.confirmedAmount ?? p.claimedAmount)} โดย ${p.decidedByName}` : p.status === 'REJECTED' ? `ตีกลับสลิป: ${p.reason}` : `ยกเลิกรายการ${p.reason ? `: ${p.reason}` : ''}`, time: fmtDateTimeBE(p.decidedAt), current: true }] : []),
  ];

  return (
    <Screen title={`ตรวจสลิป ${rev.quotationNumber}`} hideNav header={<TopBar title={rev.quotationNumber} mono backTo="/slips" />}>
      <Pad>
        <Stack gap={12}>
          <Banner tone={pending ? 'success' : 'info'}
            kicker={pending ? <StatusMark status="paid" label="ได้รับสลิป" /> : <StatusMark tone={p.status === 'CONFIRMED' ? 'moss' : p.status === 'REJECTED' ? 'seal' : 'muted'} label={p.status === 'CONFIRMED' ? 'ยืนยันแล้ว' : p.status === 'REJECTED' ? 'ตีกลับแล้ว' : 'ยกเลิกรายการ'} />}
            heading={pending ? 'ได้รับสลิปแล้ว' : p.status === 'CONFIRMED' ? 'ตัดสินแล้ว: ยืนยัน' : p.status === 'REJECTED' ? 'ตัดสินแล้ว: ตีกลับ' : 'ยกเลิกรายการแล้ว'}>
            {q.current.customer.name} · {fmtDateTimeBE(p.submittedAt)}
          </Banner>

          <Sheet>
            <div className="sr-slip">
              <SlipImage p={p} onOpen={() => setZoom(0)} />
              <div className="sr-slip__meta">
                <p className="t-label-m">{p.source === 'SLIP' ? 'สลิปการโอน' : 'ไฟล์ที่ร้านแนบ'}</p>
                {p.file && <p className="t-mono-id qd-muted">{p.file.name}</p>}
                <p className="t-caption qd-muted">ยอดในสลิป</p>
                <p className="t-title-client t-num">{fmtBaht(p.claimedAmount)}</p>
                {p.note && <p className="t-caption">หมายเหตุลูกค้า: {p.note}</p>}
              </div>
            </div>
          </Sheet>

          <Sheet title="ยอดของใบเสนอราคา">
            <LedgerLine label="ยอดใบเสนอราคา" value={fmtBaht(rev.payable)} />
            <LedgerLine label="ยืนยันรับชำระแล้วรวม" value={fmtBaht(rev.confirmedTotal)} />
            <LedgerLine label="คงเหลือ" value={fmtBaht(rev.balance)} />
            <ButtonLink to={`/quotations/${q.id}`} variant="ghost">ดูใบเสนอราคา</ButtonLink>
          </Sheet>

          {pending && (
            <Sheet title="ยืนยันรับชำระ">
              <NumberField label="ยอดที่ยืนยัน (แก้ไขได้ถ้ายอดในสลิปไม่ตรง)" prefix="฿" required value={value} error={amountErr || undefined}
                hint="0.01 – 99,999,999.99" onChange={(v) => { setAmount(v); setAmountErr(''); }} />
            </Sheet>
          )}

          <Sheet title="ไทม์ไลน์"><Timeline items={timeline} label="ไทม์ไลน์ของสลิป" /></Sheet>

          {!pending && (p.status === 'CONFIRMED' || p.status === 'REJECTED') && (
            <Button variant="secondary" onClick={() => setDlg('reverse')} disabled={busy}>{p.source === 'ADMIN' && p.status === 'CONFIRMED' ? 'ยกเลิกรายการ' : 'ย้อนการตัดสิน'}</Button>
          )}
        </Stack>
      </Pad>
      {pending && (
        <BottomActionBar>
          <Button variant="secondary" onClick={() => setDlg('reject')} disabled={busy}>ตีกลับสลิป</Button>
          <Button onClick={confirm} loading={busy}>ยืนยันรับชำระ</Button>
        </BottomActionBar>
      )}
      <ReasonDialog open={dlg === 'reject'} title="ตีกลับสลิป" confirmLabel="ตีกลับสลิป" danger onClose={() => setDlg(null)}
        message={<p className="t-body-s">ลูกค้าจะเห็น "ไม่ผ่านการตรวจ: {'{เหตุผล}'}" ในรายการสลิปของตน</p>}
        onSubmit={async (reason) => { await run((d) => rejectPayment(d, ctx, id, reason)); toast.success('ตีกลับสลิปแล้ว'); nav('/slips'); }} />
      <ReasonDialog open={dlg === 'reverse'} title="ย้อนการตัดสิน" confirmLabel="ย้อนการตัดสิน" danger onClose={() => setDlg(null)}
        onSubmit={async (reason) => { const x = await run((d) => reversePaymentDecision(d, ctx, id, reason)); toast.success('ย้อนการตัดสินแล้ว'); if (x.warning) toast.info(x.warning); }} />
      <PhotoViewer photos={p.file ? [{ id: p.id, name: p.file.name, dataUrl: p.file.dataUrl }] : []} index={zoom} noun="สลิป" onClose={() => setZoom(null)} />
    </Screen>
  );
}
