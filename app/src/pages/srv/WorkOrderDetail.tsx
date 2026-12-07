import { useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  MSG, cancelWorkOrder, completeWorkOrder, completionPreview, fmtDateBE, fmtDateTimeBE, fmtQty, getWorkOrder, onHand, regenerateWorkOrderToken, reopenWorkOrder,
  syncWorkOrderFromQuotation, type Shortage,
} from '../../domain';
import { run, useDB } from '../../state/db';
import { useCtx } from '../../app/session';
import { Screen } from '../../app/Screen';
import { DomainErrorPage } from '../../app/ErrorPages';
import { Banner, BottomActionBar, Button, ButtonLink, Dialog, ListRow, Pad, PhotoGrid, PhotoTile, Sheet, Stack, Tag, TopBar, useConfirm, useToast } from '../../ui';
import { EraseButton, LinkBox, PhotoViewer, ReasonDialog, parseError, useBusy } from '../qtn/_parts/common';
import { WO_LABEL, WoMark, timeText } from './_parts/status';
import './_parts/srv.css';

/** S-17 work order page (SRV-04..07; P3-05 completion with stock deduction preview). */
export default function WorkOrderDetail() {
  const { id = '' } = useParams();
  const db = useDB();
  const ctx = useCtx();
  const toast = useToast();
  const confirm = useConfirm();
  const { busy, exec } = useBusy();
  const [dlg, setDlg] = useState<null | 'complete' | 'cancel' | 'reopen'>(null);
  const [zoom, setZoom] = useState<number | null>(null);
  const [shortages, setShortages] = useState<Shortage[] | null>(null);

  const r = useMemo(() => { try { return { ok: true as const, w: getWorkOrder(db, ctx, id) }; } catch (e) { return { ok: false as const, e }; } }, [db, ctx, id]);
  if (!r.ok) return <DomainErrorPage error={r.e} />;
  const w = r.w;
  const admin = ctx.user.role === 'ADMIN';

  const preview = dlg === 'complete' ? completionPreview(db, ctx, id) : null;
  const stockRows = (() => {
    const m = new Map<string, { name: string; unit: string; qty: number }>();
    for (const i of w.items) if (i.productId) { const c = m.get(i.productId) ?? { name: i.name, unit: i.unit, qty: 0 }; c.qty = Math.round((c.qty + i.qty) * 100) / 100; m.set(i.productId, c); }
    return [...m.entries()].map(([pid, v]) => ({ pid, ...v, before: onHand(db, pid) }));
  })();
  const freeItems = w.items.filter((i) => !i.productId);

  const complete = async () => {
    setShortages(null);
    const res = await exec(() => run((d) => completeWorkOrder(d, ctx, id)));
    if (res.ok) { setDlg(null); toast.success('ปิดงานและตัดสต็อกแล้ว'); return; }
    const p = parseError(res.error);
    if (p.shortages?.length) setShortages(p.shortages); else { setDlg(null); toast.error(p.message); }
  };
  const regenerate = async () => {
    if (!(await confirm({ title: 'สร้างลิงก์ช่างใหม่', message: 'ลิงก์เดิมจะใช้ไม่ได้ทันที (ช่างที่ถือลิงก์เดิมจะเห็น "ไม่พบเอกสาร หรือ ลิงก์หมดอายุ")', names: [w.number], confirmLabel: 'สร้างลิงก์ใหม่', danger: true }))) return;
    const x = await exec(() => run((d) => regenerateWorkOrderToken(d, ctx, id)));
    if (x.ok) toast.success('สร้างลิงก์ใหม่แล้ว'); else toast.error(parseError(x.error).message);
  };
  const sync = async () => {
    if (!(await confirm({ title: 'อัปเดตรายการจากใบเสนอราคา', message: 'รายการสินค้าในใบงานจะถูกแทนที่ด้วยรายการค่าสินค้าของใบเสนอราคาฉบับล่าสุด', confirmLabel: 'อัปเดตรายการ' }))) return;
    const x = await exec(() => run((d) => syncWorkOrderFromQuotation(d, ctx, id)));
    if (x.ok) toast.success('อัปเดตรายการแล้ว'); else toast.error(parseError(x.error).message);
  };
  const erased = w.customerName === MSG.erased;

  return (
    <Screen title={`ใบงาน ${w.number}`} hideNav header={<TopBar title={w.number} mono backTo="/workorders" />}>
      <Pad>
        <Stack gap={12}>
          <Sheet>
            <div className="srv-head">
              <span className="t-title-client">{fmtDateBE(w.appointmentDate)}{timeText(w.appointmentTime)}</span>
              <WoMark status={w.status} />
            </div>
            <h2 className="t-label-m srv-cust">{w.customerName}</h2>
            <dl className="srv-dl t-body-s">
              <dt>โทร</dt><dd>{w.phone ? <a href={`tel:${w.phone}`} className="cl-underline">{w.phone}</a> : '-'}</dd>
              <dt>ที่อยู่</dt><dd>{w.address}</dd>
              {w.mapLink && <><dt>แผนที่</dt><dd><a href={w.mapLink} target="_blank" rel="noreferrer" className="cl-underline">เปิดแผนที่</a></dd></>}
              {admin && w.technicians && <><dt>ช่าง</dt><dd>{w.technicians}</dd></>}
              {w.completionDate && <><dt>ปิดงานเมื่อ</dt><dd>{fmtDateTimeBE(w.completedAt)}</dd></>}
              {w.dnNumber && <><dt>ใบส่งของ</dt><dd className="t-mono-id">{w.dnNumber}</dd></>}
            </dl>
          </Sheet>
          {w.warnings.map((x) => <Banner key={x} tone="note">{x}</Banner>)}
          {w.status === 'CANCELLED' && <Banner tone="error" heading="ยกเลิกแล้ว">{w.cancelReason}</Banner>}
          {w.archivedNotices.map((x) => <Banner key={x} tone="note">{x}</Banner>)}
          {w.revisionBanner && admin && (
            <Banner tone="note" heading={w.revisionBanner}>รายการในใบงานไม่เปลี่ยนเอง{w.canSyncFromQuotation && <p><Button variant="secondary" onClick={sync} disabled={busy}>อัปเดตรายการจากใบเสนอราคา</Button></p>}</Banner>
          )}

          <Sheet title="รายการสินค้า" flush>
            {w.items.map((i) => <ListRow key={i.id} inset title={i.name} subtitle={i.note ? `ตำแหน่ง: ${i.note}` : undefined} figure={`${fmtQty(i.qty)} ${i.unit}`} />)}
          </Sheet>
          {w.method && <Sheet title="วิธีติดตั้ง"><p className="t-body-s srv-pre">{w.method}</p></Sheet>}
          {w.notes && <Sheet title="บันทึกทั่วไป"><p className="t-body-s srv-pre">{w.notes}</p></Sheet>}
          {w.photos.length > 0 && (
            <Sheet title={`รูปหน้างาน (${w.photos.length})`}>
              <PhotoGrid>{w.photos.map((p, i) => <PhotoTile key={p.id} kind="image" src={p.dataUrl} label={`รูปหน้างาน ${i + 1}`} onClick={() => setZoom(i)} />)}</PhotoGrid>
            </Sheet>
          )}

          {(w.quotationId || w.surveyId) && admin && (
            <Sheet title="เอกสารต้นทาง" flush>
              {w.quotationId && <ListRow inset to={`/quotations/${w.quotationId}`} title={`ใบเสนอราคา ${w.quotationNumber ?? ''}`} />}
              {w.surveyId && <ListRow inset to={`/surveys/${w.surveyId}`} title="บันทึกหน้างานต้นทาง" />}
            </Sheet>
          )}

          {admin && w.technicianLinkPath && (
            <LinkBox path={w.technicianLinkPath} title="ลิงก์สำหรับช่าง" caption={`ดูอย่างเดียว ไม่มีราคา${w.technicianLinkExpiry ? ` · ใช้ได้ถึง ${fmtDateBE(w.technicianLinkExpiry)}` : ''}`} onRegenerate={regenerate} regenerateLabel="ยกเลิกลิงก์เดิมและสร้างใหม่" busy={busy} />
          )}

          {admin && (
            <Sheet title="การดำเนินการ">
              <div className="srv-actions">
                {w.canEdit && <ButtonLink to={`/workorders/${id}/edit`} variant="secondary">แก้ไขใบงาน</ButtonLink>}
                <ButtonLink to={`/workorders/${id}/print`} variant="secondary">Export PDF</ButtonLink>
                {w.canPrintDeliveryNote && <ButtonLink to={`/workorders/${id}/dn`} variant="secondary">ใบส่งของ (DN)</ButtonLink>}
                {w.canCancel && <Button variant="danger" onClick={() => setDlg('cancel')}>ยกเลิกใบงาน</Button>}
                {w.canReopen && <Button variant="secondary" onClick={() => setDlg('reopen')}>เปิดงานใหม่</Button>}
                {!erased && <EraseButton kind="workOrder" id={id} name={w.number} />}
              </div>
            </Sheet>
          )}
          {!admin && <p className="t-caption srv-muted">ดูอย่างเดียว · {WO_LABEL[w.status]}</p>}
        </Stack>
      </Pad>
      {admin && w.canComplete && <BottomActionBar><Button onClick={() => { setShortages(null); setDlg('complete'); }}>ปิดงาน</Button></BottomActionBar>}

      <Dialog open={dlg === 'complete'} onClose={() => setDlg(null)} title="ปิดงานและตัดสต็อก"
        actions={<><Button variant="secondary" onClick={() => setDlg(null)} disabled={busy}>ยกเลิก</Button><Button onClick={complete} loading={busy} disabled={!!preview?.shortages.length}>ปิดงานและตัดสต็อก</Button></>}>
        <Stack gap={10}>
          <div className="srv-head"><span className="t-label-m">สินค้าที่จะตัดสต็อก</span><Tag tone="ink">คลัง Luminos</Tag></div>
          {stockRows.length === 0 && <p className="t-body-s srv-muted">ไม่มีรายการจากสต็อกที่ต้องตัด</p>}
          {stockRows.map((s) => (
            <div key={s.pid} className="srv-stock">
              <span><span className="t-label-m">{s.name}</span><br /><span className="t-mono-id srv-muted">คงเหลือ {fmtQty(s.before)} → {fmtQty(Math.round((s.before - s.qty) * 100) / 100)}</span></span>
              <span className="t-figure-m t-num">−{fmtQty(s.qty)} {s.unit}</span>
            </div>
          ))}
          {freeItems.length > 0 && <p className="t-caption srv-muted">รายการพิมพ์เอง (ไม่ตัดสต็อก): {freeItems.map((i) => i.name).join(', ')}</p>}
          {(shortages ?? preview?.shortages)?.length ? (
            <Banner tone="error" heading="สต็อกไม่พอ ไม่มีการเปลี่ยนแปลง">
              <ul>{(shortages ?? preview?.shortages ?? []).map((s) => <li key={s.productId}>{s.message}</li>)}</ul>
            </Banner>
          ) : null}
          {preview?.draftRevisionWarning && <Banner tone="note">{preview.draftRevisionWarning}</Banner>}
        </Stack>
      </Dialog>
      <ReasonDialog open={dlg === 'cancel'} title="ยกเลิกใบงาน" confirmLabel="ยกเลิกใบงาน" danger onClose={() => setDlg(null)} message={<p className="t-label-m">{w.number}</p>}
        onSubmit={async (reason) => { await run((d) => cancelWorkOrder(d, ctx, id, reason)); toast.success('ยกเลิกใบงานแล้ว'); }} />
      <ReasonDialog open={dlg === 'reopen'} title="เปิดงานใหม่" confirmLabel="เปิดงานใหม่" danger onClose={() => setDlg(null)}
        message={<p className="t-body-s">สต็อกจะถูกคืนเข้าล็อตเดิม และรายได้ของงานนี้จะถูกกลับรายการในรายงานวันนี้</p>}
        onSubmit={async (reason) => { await run((d) => reopenWorkOrder(d, ctx, id, reason)); toast.success('เปิดงานใหม่แล้ว'); }} />
      <PhotoViewer photos={w.photos} index={zoom} onClose={() => setZoom(null)} />
    </Screen>
  );
}
