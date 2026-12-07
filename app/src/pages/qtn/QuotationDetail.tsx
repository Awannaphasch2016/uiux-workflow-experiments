import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  MSG, can, cancelQuotation, confirmPayment, createWorkOrderFromQuotation, deleteQuotationDraft, describeCancel, discardDraftRevision, fmtBaht,
  fmtDateBE, fmtDateTimeBE, fmtNum, getQuotation, issueQuotation, qLineAmount, regenerateQuotationToken, rejectPayment, reversePaymentDecision,
  reviseQuotation, voidRefundNote, today, type PaymentView, type QLine, type QRevisionView, type QuotationView,
} from '../../domain';
import { run, useDB } from '../../state/db';
import { useCtx } from '../../app/session';
import { Screen } from '../../app/Screen';
import { DomainErrorPage, ForbiddenPage } from '../../app/ErrorPages';
import {
  Banner, BottomActionBar, Button, ButtonLink, DateField, Dialog, LedgerLine, ListRow, Pad, SectionHeader, Sheet, Stack, StatusMark, TextField, Thumb, TopBar,
  useConfirm, useToast,
} from '../../ui';
import { EraseButton, LinkBox, QuotationStatusMark, ReasonDialog, copyText, parseError, useBusy } from './_parts/common';
import { ConfirmAmountDialog, RecordPaymentDialog, RefundNoteDialog } from './_parts/PaymentDialogs';
import './_parts/qtn.css';

const METHOD_LABEL = { TRANSFER: 'โอนเงิน', CASH: 'เงินสด', OTHER: 'อื่น ๆ' } as const;

function PartLines({ lines }: { lines: QLine[] }) {
  if (lines.length === 0) return null;
  return (
    <div className="qd-lines">
      {lines.map((l) => (
        <ListRow key={l.id} inset
          leading={l.kind === 'CATALOG' ? <Thumb src={l.image ?? undefined} size={44} /> : undefined}
          title={l.name}
          subtitle={`${fmtNum(l.qty).replace(/\.00$/, '')} ${l.unit} × ${fmtNum(l.unitPrice)}${l.discount ? ` · ส่วนลด ${fmtNum(l.discount)}` : ''}`}
          figure={fmtNum(qLineAmount(l))} />
      ))}
    </div>
  );
}

/** Summary of one revision (P2-03): parts, VAT, WHT deduction, total. */
function Summary({ rev }: { rev: QRevisionView }) {
  const t = rev.totals;
  const vat = rev.vatType === 'VAT';
  return (
    <Sheet>
      <SectionHeader variant="seal" as="h3">ส่วนที่ 1: ค่าสินค้า</SectionHeader>
      <PartLines lines={rev.products} />
      <LedgerLine label="ค่าสินค้า" value={fmtNum(t.productsSubtotal)} />
      {vat && <LedgerLine label="VAT 7%" value={fmtNum(t.productsVat)} />}
      <SectionHeader variant="seal" as="h3">ส่วนที่ 2: ค่าติดตั้ง</SectionHeader>
      <PartLines lines={rev.installation} />
      <LedgerLine label="ค่าติดตั้ง" value={fmtNum(t.installationSubtotal)} />
      {vat && <LedgerLine label="VAT 7%" value={fmtNum(t.installationVat)} />}
      {rev.whtOn && <LedgerLine variant="deduction" label="หัก ณ ที่จ่าย 3% (ก่อน VAT)" value={`−${fmtNum(t.wht)}`} />}
      <LedgerLine variant="total" label="ยอดที่ลูกค้าชำระจริง" value={fmtBaht(t.payable)} />
      {rev.deposit > 0 && <LedgerLine label="มัดจำ" value={fmtNum(rev.deposit)} />}
    </Sheet>
  );
}

const paymentLabel = (p: PaymentView): string => {
  const src = p.source === 'SLIP' ? 'สลิปจากลูกค้า' : `ร้านบันทึก (${p.method ? METHOD_LABEL[p.method] : '-'})`;
  return `${src} · ${fmtDateTimeBE(p.submittedAt)}`;
};
const paymentMark = (p: PaymentView) =>
  p.status === 'SUBMITTED' ? <StatusMark tone="ochre" label="รอตรวจ" />
  : p.status === 'CONFIRMED' ? <StatusMark tone="moss" label="ยืนยันแล้ว" />
  : p.status === 'REJECTED' ? <StatusMark tone="seal" label={`ปฏิเสธ: ${p.reason}`} />
  : <StatusMark tone="muted" label={`ยกเลิกรายการ${p.reason ? `: ${p.reason}` : ''}`} />;

/** S-13 quotation page: summary (P2-03), link, payments, lifecycle actions. */
export default function QuotationDetail() {
  const { id = '' } = useParams();
  const db = useDB();
  const ctx = useCtx();
  const nav = useNavigate();
  const toast = useToast();
  const confirm = useConfirm();
  const { busy, exec } = useBusy();
  const [viewRev, setViewRev] = useState<number | null>(null);
  const [dlg, setDlg] = useState<null | 'cancel' | 'record' | 'wo' | 'refund'>(null);
  const [slipDlg, setSlipDlg] = useState<{ kind: 'confirm' | 'reject' | 'reverse'; p: PaymentView } | null>(null);
  const [woDate, setWoDate] = useState('');
  const [woTime, setWoTime] = useState('');
  const [woError, setWoError] = useState('');

  const loaded = useMemo(() => {
    try { return { ok: true as const, view: getQuotation(db, ctx, id) }; } catch (e) { return { ok: false as const, error: e }; }
  }, [db, ctx, id]);
  if (!loaded.ok) return <DomainErrorPage error={loaded.error} />;
  const q: QuotationView = loaded.view;
  if (!can(ctx.user, 'P13')) return <ForbiddenPage />;

  const a = q.actions;
  const shown: QRevisionView = viewRev !== null ? q.revisions.find((r) => r.revision === viewRev)?.view ?? q.current : q.current;
  const viewingOld = viewRev !== null && viewRev !== q.revision;
  const hasSlip = q.payments.some((p) => p.status === 'SUBMITTED');
  const isDraft = q.status === 'DRAFT';
  const erased = q.current.customer.name === MSG.erased;
  const draftRev = q.draft && q.revision !== null ? q.draft.revision : null;

  const issue = async () => {
    const r = await exec(() => run((d) => issueQuotation(d, ctx, id)));
    if (r.ok) {
      toast.success(draftRev !== null ? `ออกใบแก้ไข R${draftRev} แล้ว` : 'ออกใบเสนอราคาแล้ว');
      return;
    }
    const p = parseError(r.error);
    if (p.code === 'VALIDATION' && Object.keys(p.fields).length) {
      toast.error('ออกเอกสารไม่ได้ กรุณาแก้ไขตามที่แจ้ง');
      nav(`/quotations/${id}/edit`, { state: { issueErrors: p.fields } });
    } else toast.error(p.message);
  };

  const doRevise = async () => {
    const r = await exec(() => run((d) => reviseQuotation(d, ctx, id)));
    if (r.ok) { toast.success(`สร้างฉบับร่างแก้ไข R${r.value.draft?.revision ?? ''} แล้ว`); nav(`/quotations/${id}/edit`); }
    else toast.error(parseError(r.error).message);
  };
  const doDiscard = async () => {
    if (!(await confirm({ title: 'ยกเลิกฉบับร่างแก้ไข', message: `ฉบับร่างแก้ไข R${draftRev} จะถูกทิ้ง และ R${draftRev} ใช้กับฉบับร่างถัดไป`, confirmLabel: 'ยกเลิกฉบับร่าง', cancelLabel: 'กลับ', danger: true }))) return;
    const r = await exec(() => run((d) => discardDraftRevision(d, ctx, id)));
    if (r.ok) toast.success('ยกเลิกฉบับร่างแก้ไขแล้ว'); else toast.error(parseError(r.error).message);
  };
  const doDelete = async () => {
    if (!(await confirm({ title: 'ลบใบเสนอราคาร่าง', message: 'ลบแล้วกู้คืนไม่ได้', names: [q.current.customer.name || 'ใบเสนอราคาร่าง'], confirmLabel: 'ลบร่าง', danger: true }))) return;
    const r = await exec(() => run((d) => deleteQuotationDraft(d, ctx, id)));
    if (r.ok) { toast.success('ลบแล้ว'); nav('/quotations', { replace: true }); } else toast.error(parseError(r.error).message);
  };
  const doRegenerate = async () => {
    if (!(await confirm({ title: 'สร้างลิงก์ใหม่', message: 'ลิงก์เดิมจะใช้ไม่ได้ทันที ลูกค้าที่ถือลิงก์เดิมจะเห็นหน้า "ไม่พบเอกสาร หรือ ลิงก์หมดอายุ"', names: [q.displayNumber], confirmLabel: 'สร้างลิงก์ใหม่', danger: true }))) return;
    const r = await exec(() => run((d) => regenerateQuotationToken(d, ctx, id)));
    if (r.ok) toast.success('สร้างลิงก์ใหม่แล้ว'); else toast.error(parseError(r.error).message);
  };
  const doVoidNote = async (noteId: string) => {
    if (!(await confirm({ title: 'ยกเลิกบันทึกการคืนเงิน', confirmLabel: 'ยกเลิกบันทึก', danger: true }))) return;
    const r = await exec(() => run((d) => voidRefundNote(d, ctx, id, noteId)));
    if (r.ok) toast.success('ยกเลิกบันทึกแล้ว'); else toast.error(parseError(r.error).message);
  };
  const submitWo = async () => {
    setWoError('');
    const r = await exec(() => run((d) => createWorkOrderFromQuotation(d, ctx, id, { appointmentDate: woDate, appointmentTime: woTime || null })));
    if (r.ok) { setDlg(null); toast.success(`สร้างใบงาน ${r.value.number} แล้ว`); nav(`/workorders/${r.value.id}`); }
    else setWoError(parseError(r.error).message);
  };
  const sendLink = async () => {
    if (!q.customerLinkPath) return;
    if (await copyText(`${window.location.origin}${q.customerLinkPath}`)) toast.success('คัดลอกลิงก์แล้ว');
    else document.getElementById('link-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  const canSeeLink = !!q.customerLinkPath;
  return (
    <Screen title={q.displayNumber === 'ร่าง' ? 'ใบเสนอราคาร่าง' : `ใบเสนอราคา ${q.displayNumber}`} hideNav
      header={<TopBar title={q.displayNumber} mono backTo="/quotations" />}>
      <Pad>
        <Stack gap={12}>
          <Sheet>
            <div className="qd-head">
              <QuotationStatusMark status={q.status} hasSlip={hasSlip && q.status === 'ISSUED'} />
              <span className="t-caption qd-muted">{q.vatType === 'VAT' ? 'มี VAT' : 'ไม่มี VAT'}</span>
            </div>
            <h2 className="t-title-client qd-customer">{q.current.customer.name || '(ยังไม่ระบุลูกค้า)'}</h2>
            <dl className="qd-dl t-body-s">
              {q.firstIssueDate && <><dt>ออกเอกสารครั้งแรก</dt><dd>{fmtDateBE(q.firstIssueDate)}</dd></>}
              {q.revisionDate && q.revision ? <><dt>ปรับปรุงครั้งที่ {q.revision}</dt><dd>{fmtDateBE(q.revisionDate)}</dd></> : null}
              {q.validUntil && <><dt>ใช้ได้ถึง</dt><dd>{fmtDateBE(q.validUntil)}</dd></>}
              <dt>สร้างโดย</dt><dd>{q.createdByName}</dd>
            </dl>
          </Sheet>

          {q.refundText && <Banner tone="note" heading={q.refundText}>ต้องคืนเงินนอกระบบ แล้วบันทึกการคืนเงินด้านล่าง</Banner>}
          {q.overpaidText && <Banner tone="note" heading={q.overpaidText} />}
          {q.status === 'EXPIRED' && <Banner tone="info" heading="ใบเสนอราคาหมดอายุ">ใช้ "แก้ไข (ปรับปรุง)" เพื่อออกใบใหม่ในเลขเดิม</Banner>}
          {q.status === 'CANCELLED' && q.cancel && <Banner tone="error" heading="ยกเลิกแล้ว">{fmtDateBE(q.cancel.date)} · {q.cancel.reason}</Banner>}
          {q.warnings.map((w) => <Banner key={w} tone="note">{w}</Banner>)}
          {a.blockedReasons.revise && <Banner tone="note">{a.blockedReasons.revise}</Banner>}
          {draftRev !== null && (
            <Banner tone="info" heading={`มีฉบับร่างแก้ไข R${draftRev}`}>ลิงก์ลูกค้าและ PDF ยังแสดงฉบับที่ออกล่าสุด จนกว่าจะออกใบแก้ไข</Banner>
          )}
          {viewingOld && <Banner tone="info">กำลังดูฉบับเก่า {q.revisions.find((r) => r.revision === viewRev)?.label} (ดูอย่างเดียว) <button type="button" className="qed-linkbtn t-label-s" onClick={() => setViewRev(null)}>กลับไปฉบับล่าสุด</button></Banner>}

          <Summary rev={shown} />

          {shown.terms && (
            <Sheet title="เงื่อนไขแบบย่อ"><p className="t-body-s qd-pre">{shown.terms}</p></Sheet>
          )}

          <Sheet title="ลูกค้า">
            <dl className="qd-dl t-body-s">
              <dt>ประเภท</dt><dd>{q.current.customer.type === 'JURISTIC' ? 'นิติบุคคล' : q.current.customer.type === 'INDIVIDUAL' ? 'บุคคลธรรมดา' : '-'}</dd>
              <dt>เลขผู้เสียภาษี</dt><dd className="t-mono-id">{q.current.customer.taxId || '-'}</dd>
              <dt>ที่อยู่</dt><dd>{q.current.customer.address || '-'}</dd>
              <dt>เบอร์โทร</dt><dd>{q.current.customer.phone || '-'}</dd>
              <dt>อีเมล</dt><dd>{q.current.customer.email || '-'}</dd>
              {shown.internalNote && <><dt>บันทึกภายใน</dt><dd>{shown.internalNote}</dd></>}
            </dl>
          </Sheet>

          {canSeeLink && (
            <div id="link-section">
              <LinkBox path={q.customerLinkPath as string} title="ลิงก์สำหรับลูกค้า" caption="ลูกค้าดูได้ทั้ง 2 ส่วนในหน้าเดียว และแนบสลิปได้"
                onRegenerate={a.regenerateToken ? doRegenerate : undefined} busy={busy} />
            </div>
          )}

          {q.workOrder && (
            <Sheet title="ใบงาน" flush>
              <ListRow inset to={`/workorders/${q.workOrder.id}`} title={q.workOrder.number}
                subtitle={q.workOrder.status === 'SCHEDULED' ? 'นัดแล้ว' : q.workOrder.status === 'COMPLETED' ? 'ปิดงานแล้ว' : 'ยกเลิก'} />
            </Sheet>
          )}
          {q.surveyId && (
            <Sheet title="ที่มา" flush><ListRow inset to={`/surveys/${q.surveyId}`} title="บันทึกหน้างานต้นทาง" /></Sheet>
          )}

          {!isDraft && (
            <Sheet title="การชำระเงิน">
              <LedgerLine label="ยอดที่ต้องชำระ" value={fmtBaht(q.current.totals.payable)} />
              {q.current.deposit > 0 && <LedgerLine label="มัดจำ" value={fmtBaht(q.current.deposit)} />}
              <LedgerLine label="ยืนยันรับชำระแล้ว" value={fmtBaht(q.confirmedTotal)} />
              <LedgerLine label="คงเหลือ" value={fmtBaht(q.balance)} />
              {q.payments.length === 0 && <p className="t-body-s qd-muted qd-pay-empty">ยังไม่มีรายการชำระ</p>}
              <ul className="qd-pays">
                {q.payments.map((p) => (
                  <li key={p.id} className="qd-pay">
                    <div className="qd-pay__top">
                      <span className="t-figure-m t-num">{fmtBaht(p.status === 'CONFIRMED' ? p.confirmedAmount ?? p.claimedAmount : p.claimedAmount)}</span>
                      {paymentMark(p)}
                    </div>
                    <p className="t-caption qd-muted">{paymentLabel(p)}</p>
                    {p.note && <p className="t-caption">{p.note}</p>}
                    <div className="qd-pay__actions">
                      {p.status === 'SUBMITTED' && <>
                        <ButtonLink to={`/slips/${p.id}`} variant="secondary">ตรวจสลิป</ButtonLink>
                        <Button onClick={() => setSlipDlg({ kind: 'confirm', p })}>ยืนยัน</Button>
                        <Button variant="secondary" onClick={() => setSlipDlg({ kind: 'reject', p })}>ปฏิเสธ</Button>
                      </>}
                      {(p.status === 'CONFIRMED' || p.status === 'REJECTED') && (
                        <Button variant="ghost" onClick={() => setSlipDlg({ kind: 'reverse', p })}>
                          {p.source === 'ADMIN' && p.status === 'CONFIRMED' ? 'ยกเลิกรายการ' : 'ย้อนการตัดสิน'}
                        </Button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
              {a.recordPayment && <Button variant="secondary" fullWidth onClick={() => setDlg('record')}>บันทึกการชำระ</Button>}
            </Sheet>
          )}

          {q.status === 'CANCELLED' && (
            <Sheet title="บันทึกการคืนเงิน">
              {q.refundNotes.length === 0 && <p className="t-body-s qd-muted">ยังไม่มีบันทึก</p>}
              {q.refundNotes.map((n) => (
                <div key={n.id} className="qd-note">
                  <div>
                    <p className="t-label-m t-num">{n.voided ? <s>{fmtBaht(n.amount)}</s> : fmtBaht(n.amount)} <span className="t-caption qd-muted">{fmtDateBE(n.date)}{n.voided ? ' · ยกเลิกแล้ว' : ''}</span></p>
                    <p className="t-body-s">{n.text}</p>
                  </div>
                  {!n.voided && <button type="button" className="qed-linkbtn t-label-s" onClick={() => doVoidNote(n.id)}>ยกเลิกบันทึก</button>}
                </div>
              ))}
              {a.refundNote && <Button variant="secondary" fullWidth onClick={() => setDlg('refund')}>เพิ่มบันทึกการคืนเงิน</Button>}
            </Sheet>
          )}

          {q.revisions.length > 1 && (
            <Sheet title="ประวัติการปรับปรุง" flush>
              {[...q.revisions].reverse().map((r) => (
                <ListRow key={r.revision} inset onClick={() => setViewRev(r.revision === q.revision ? null : r.revision)} title={r.label}
                  subtitle={`${fmtDateBE(r.revisionDate)} · ใช้ได้ถึง ${fmtDateBE(r.validUntil)}${r.revision === q.revision ? ' · ฉบับล่าสุด' : ''}${(viewRev ?? q.revision) === r.revision ? ' · กำลังดู' : ''}`}
                  figure={fmtNum(r.totals.payable)} />
              ))}
            </Sheet>
          )}

          <Sheet title="การดำเนินการ">
            <div className="qd-actions">
              {a.edit && !isDraft && draftRev !== null && <ButtonLink to={`/quotations/${id}/edit`} variant="secondary">แก้ไขฉบับร่าง R{draftRev}</ButtonLink>}
              {a.revise && <Button variant="secondary" onClick={doRevise} loading={busy}>แก้ไข (ปรับปรุง)</Button>}
              {a.discardDraftRevision && <Button variant="secondary" onClick={doDiscard} disabled={busy}>ยกเลิกฉบับร่างแก้ไข</Button>}
              {a.createWorkOrder && <Button variant="secondary" onClick={() => { setWoDate(today(db)); setWoTime(''); setWoError(''); setDlg('wo'); }}>สร้างใบงาน</Button>}
              {a.exportPdf && <ButtonLink to={`/quotations/${id}/print`} variant="secondary">Export PDF</ButtonLink>}
              {a.cancel && <Button variant="danger" onClick={() => setDlg('cancel')}>ยกเลิกใบเสนอราคา</Button>}
              {a.delete && <Button variant="danger" onClick={doDelete} disabled={busy}>ลบร่าง</Button>}
              {!erased && <EraseButton kind="quotation" id={id} name={q.displayNumber === 'ร่าง' ? q.current.customer.name || 'ใบเสนอราคาร่าง' : q.displayNumber} />}
            </div>
          </Sheet>
        </Stack>
      </Pad>

      <BottomActionBar>
        {isDraft || draftRev !== null ? (
          <>
            <ButtonLink to={`/quotations/${id}/edit`} variant="secondary">แก้ไข</ButtonLink>
            <Button onClick={issue} loading={busy}>{draftRev !== null ? `ออกใบแก้ไข R${draftRev}` : 'ออกใบเสนอราคา'}</Button>
          </>
        ) : (
          <>
            {a.exportPdf ? <ButtonLink to={`/quotations/${id}/print`} variant="secondary">Export PDF</ButtonLink> : null}
            {canSeeLink && q.status !== 'CANCELLED' ? <Button onClick={sendLink}>ส่งลิงก์ลูกค้า</Button> : <ButtonLink to="/quotations" variant="secondary">กลับไปรายการ</ButtonLink>}
          </>
        )}
      </BottomActionBar>

      <ReasonDialog open={dlg === 'cancel'} title="ยกเลิกใบเสนอราคา" confirmLabel="ยกเลิกใบเสนอราคา" danger onClose={() => setDlg(null)}
        message={<><p className="t-label-m">{q.displayNumber}</p>{dlg === 'cancel' && describeCancel(db, ctx, id) && <p className="qd-cancelwarn">{describeCancel(db, ctx, id)}</p>}</>}
        onSubmit={async (reason) => { await run((d) => cancelQuotation(d, ctx, id, reason)); toast.success('ยกเลิกใบเสนอราคาแล้ว'); }} />
      <RecordPaymentDialog open={dlg === 'record'} quotationId={id} balance={q.balance} onClose={() => setDlg(null)}
        onDone={(w) => { toast.success('บันทึกการชำระแล้ว'); if (w) toast.info(w); }} />
      <RefundNoteDialog open={dlg === 'refund'} quotationId={id} due={q.refundDue} onClose={() => setDlg(null)} onDone={() => toast.success('บันทึกแล้ว')} />

      <Dialog open={dlg === 'wo'} onClose={() => setDlg(null)} title="สร้างใบงาน"
        actions={<><Button variant="secondary" onClick={() => setDlg(null)} disabled={busy}>ยกเลิก</Button><Button onClick={submitWo} loading={busy}>สร้างใบงาน</Button></>}>
        <Stack gap={12}>
          <p className="t-body-s">รายการสินค้าจะนำมาจากส่วนค่าสินค้าของใบเสนอราคา แก้ไขรายละเอียดอื่นได้ในหน้าใบงาน</p>
          <DateField label="วันนัดติดตั้ง" required value={woDate} data-autofocus error={woError || undefined} onChange={(e) => setWoDate(e.target.value)} />
          <TextField label="เวลานัด (ถ้ามี)" type="time" value={woTime} onChange={(e) => setWoTime(e.target.value)} />
          <ButtonLink to={`/workorders/new?quotation=${id}`} variant="ghost">กรอกรายละเอียดทั้งหมด</ButtonLink>
        </Stack>
      </Dialog>

      <ConfirmAmountDialog open={slipDlg?.kind === 'confirm'} claimed={slipDlg?.p.claimedAmount ?? 0} onClose={() => setSlipDlg(null)}
        onSubmit={async (amount) => { await run((d) => confirmPayment(d, ctx, slipDlg!.p.id, amount)); toast.success('ยืนยันรับชำระแล้ว'); }} />
      <ReasonDialog open={slipDlg?.kind === 'reject'} title="ตีกลับสลิป" confirmLabel="ตีกลับสลิป" danger onClose={() => setSlipDlg(null)}
        message={<p className="t-body-s">ลูกค้าจะเห็นเหตุผลในรายการสลิปของตน</p>}
        onSubmit={async (reason) => { await run((d) => rejectPayment(d, ctx, slipDlg!.p.id, reason)); toast.success('ตีกลับสลิปแล้ว'); }} />
      <ReasonDialog open={slipDlg?.kind === 'reverse'} title={slipDlg?.p.source === 'ADMIN' ? 'ยกเลิกรายการชำระ' : 'ย้อนการตัดสิน'}
        confirmLabel={slipDlg?.p.source === 'ADMIN' ? 'ยกเลิกรายการ' : 'ย้อนการตัดสิน'} danger onClose={() => setSlipDlg(null)}
        onSubmit={async (reason) => {
          const r = await run((d) => reversePaymentDecision(d, ctx, slipDlg!.p.id, reason));
          toast.success('ย้อนการตัดสินแล้ว');
          if (r.warning) toast.info(r.warning);
        }} />
    </Screen>
  );
}
