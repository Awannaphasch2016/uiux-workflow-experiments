import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  can, convertSurveyToQuotation, createSurvey, deleteSurvey, fmtDateBE, getSurvey, saveSurvey, surveyTotals, today, type SurveyInput, type SurveyView, type VatType,
} from '../../domain';
import { run, useDB } from '../../state/db';
import { useCtx } from '../../app/session';
import { Screen } from '../../app/Screen';
import { DomainErrorPage } from '../../app/ErrorPages';
import {
  Banner, BottomActionBar, Button, ButtonLink, DateField, Dialog, ListRow, Pad, SegmentedToggle, Sheet, Stack, TextArea, TextField, TopBar,
  useConfirm, useToast,
} from '../../ui';
import { EraseButton, ErrorSummary, focusFirstError, numStr, parseError, parseNum, useBusy, useLeaveGuard, type FieldErrors } from '../qtn/_parts/common';
import { ItemsEditor, type ItemForm } from './_parts/ItemsEditor';
import { PhotoManager, type PhotoForm } from './_parts/PhotoManager';
import './_parts/srv.css';

interface Form {
  customerName: string; phone: string; address: string; mapLink: string; visitDate: string;
  items: ItemForm[]; photos: PhotoForm[]; tags: { photoId: string; itemId: string }[]; notes: string;
}
const formFrom = (v: SurveyView): Form => ({
  customerName: v.customerName, phone: v.phone, address: v.address, mapLink: v.mapLink, visitDate: v.visitDate,
  items: v.items.map((i) => ({ id: i.id, productId: i.productId, name: i.name, categoryId: i.categoryId, unit: i.unit, qty: numStr(i.qty), note: i.note })),
  photos: v.photos.map((p) => ({ id: p.id, name: p.name, dataUrl: p.dataUrl })),
  tags: v.photos.flatMap((p) => p.itemIds.map((itemId) => ({ photoId: p.id, itemId }))), notes: v.notes,
});
const toInput = (f: Form): SurveyInput => ({
  customerName: f.customerName, phone: f.phone, address: f.address, mapLink: f.mapLink, visitDate: f.visitDate,
  items: f.items.map((i) => ({ id: i.id, productId: i.productId, name: i.name, categoryId: i.categoryId, unit: i.unit, qty: parseNum(i.qty), note: i.note })),
  photos: f.photos, tags: f.tags.filter((t) => f.photos.some((p) => p.id === t.photoId) && f.items.some((i) => i.id === t.itemId)), notes: f.notes,
});

/** S-16 survey editor (SRV-01..03; P3-01 / P3-02). */
export default function SurveyEditor() {
  const { id } = useParams();
  const db = useDB();
  const ctx = useCtx();
  const nav = useNavigate();
  const toast = useToast();
  const confirm = useConfirm();
  const { busy, exec } = useBusy();
  const draftKey = `bsl-draft:survey:${ctx.user.id}:${ctx.warehouse}`;

  const loaded = useMemo(() => {
    if (!id) return { ok: true as const, view: null };
    try { return { ok: true as const, view: getSurvey(db, ctx, id) }; } catch (e) { return { ok: false as const, error: e }; }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, ctx, id ? db : null]);
  const view = loaded.ok ? loaded.view : null;

  const [form, setForm] = useState<Form | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [message, setMessage] = useState('');
  const [dirty, setDirty] = useState(false);
  const [tagItem, setTagItem] = useState<string | null>(null);
  const [tagPhoto, setTagPhoto] = useState<string | null>(null);
  const [convertOpen, setConvertOpen] = useState(false);
  const [vat, setVat] = useState<VatType>('VAT');
  const init = useRef<string | null | undefined>(undefined);
  const formRef = useRef<Form | null>(null);
  formRef.current = form;

  useEffect(() => {
    if (!loaded.ok || init.current === (id ?? null)) return;
    if (view) { init.current = id ?? null; setForm(formFrom(view)); return; }
    init.current = null;
    let restored: Form | null = null;
    try { const raw = localStorage.getItem(draftKey); if (raw) restored = JSON.parse(raw) as Form; } catch { /* ignore */ }
    if (restored) { setForm(restored); setDirty(true); } else {
      setForm({ customerName: '', phone: '', address: '', mapLink: '', visitDate: today(db), items: [], photos: [], tags: [], notes: '' });
    }
  }, [loaded, view, id, db, draftKey]);

  // DEC-22: before the first save, input stays on the device
  useEffect(() => {
    if (id || !form || !dirty) return;
    try { localStorage.setItem(draftKey, JSON.stringify(form)); } catch { /* quota: skip */ }
  }, [form, dirty, id, draftKey]);

  // autosave every 30 s once the record exists (SRV-01)
  useEffect(() => {
    if (!id || !view || !view.canEditNotesAndPhotos) return;
    const t = window.setInterval(() => {
      const f = formRef.current;
      if (!f || !dirtyRef.current) return;
      try { run((d) => saveSurvey(d, ctx, id, toInput(f), { autosave: true })); dirtyRef.current = false; setDirty(false); } catch { /* manual save reports errors */ }
    }, 30000);
    return () => window.clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, view?.canEditNotesAndPhotos, ctx]);
  const dirtyRef = useRef(false);
  dirtyRef.current = dirty;

  const leave = useLeaveGuard(dirty, 'ยังไม่ได้บันทึก/มีรูปที่ยังไม่อัปโหลด ออกจากหน้านี้?');

  if (!loaded.ok) return <DomainErrorPage error={loaded.error} />;
  if (!form) return <Screen title="บันทึกหน้างาน" header={<TopBar title="บันทึกหน้างาน" backTo="/surveys" />} hideNav><Pad><p role="status">กำลังโหลด</p></Pad></Screen>;

  const canEdit = view ? view.canEdit : true;
  const canNP = view ? view.canEditNotesAndPhotos : true;
  const isAdmin = can(ctx.user, 'P16');
  const patch = (p: Partial<Form>) => { setForm((f) => (f ? { ...f, ...p } : f)); setDirty(true); };
  const err = (k: string) => errors[k];

  const totals = surveyTotals(db, { items: form.items.map((i) => ({ id: i.id, productId: i.productId, name: i.name, categoryId: i.categoryId, unit: i.unit, qty: Number.isFinite(parseNum(i.qty)) ? parseNum(i.qty) : 0, note: i.note })) });

  const persist = async (): Promise<string | null> => {
    const input = toInput(form);
    const r = await exec(() => run((d) => (id ? saveSurvey(d, ctx, id, input) : createSurvey(d, ctx, input))));
    if (r.ok) {
      setErrors({}); setMessage(''); setDirty(false);
      try { localStorage.removeItem(draftKey); } catch { /* ignore */ }
      init.current = r.value.id;
      setForm(formFrom(r.value));
      return r.value.id;
    }
    const p = parseError(r.error);
    setErrors(p.fields); setMessage(p.message);
    toast.error(p.code === 'CONFLICT' || !Object.keys(p.fields).length ? p.message : 'บันทึกไม่สำเร็จ กรุณาตรวจสอบข้อมูล');
    focusFirstError();
    return null;
  };
  const save = async () => {
    const wasNew = !id;
    const sid = await persist();
    if (!sid) return;
    toast.success('บันทึกแล้ว');
    if (wasNew) nav(`/surveys/${sid}`, { replace: true });
  };
  const convert = async (confirmAgain = false) => {
    let sid = id ?? null;
    if (dirty || !sid) { sid = await persist(); if (!sid) return; if (!id) nav(`/surveys/${sid}`, { replace: true }); }
    const r = await exec(() => run((d) => convertSurveyToQuotation(d, ctx, sid as string, { vatType: vat, confirmAgain })));
    if (r.ok) { setConvertOpen(false); toast.success('สร้างใบเสนอราคาร่างแล้ว'); nav(`/quotations/${r.value.id}/edit`); return; }
    const p = parseError(r.error);
    if (p.code === 'CONFIRM') {
      if (await confirm({ title: 'สร้างใบเสนอราคาอีกใบ', message: p.message, confirmLabel: 'สร้างใหม่' })) await convert(true);
    } else toast.error(p.message);
  };
  const doDelete = async () => {
    if (!id || !(await confirm({ title: 'ลบบันทึกหน้างาน', message: 'ลบแล้วกู้คืนไม่ได้', names: [view?.number ?? ''], confirmLabel: 'ลบบันทึก', danger: true }))) return;
    const r = await exec(() => run((d) => deleteSurvey(d, ctx, id)));
    if (r.ok) { setDirty(false); toast.success('ลบแล้ว'); nav('/surveys', { replace: true }); } else toast.error(parseError(r.error).message);
  };

  const photoIdx = (pid: string) => form.photos.findIndex((p) => p.id === pid) + 1;
  const toggleTag = (photoId: string, itemId: string) => {
    const has = form.tags.some((t) => t.photoId === photoId && t.itemId === itemId);
    patch({ tags: has ? form.tags.filter((t) => !(t.photoId === photoId && t.itemId === itemId)) : [...form.tags, { photoId, itemId }] });
  };

  const title = view ? view.number : 'บันทึกหน้างานใหม่';
  return (
    <Screen title={`บันทึกหน้างาน ${view ? view.number : 'ใหม่'}`} hideNav
      header={<TopBar title={title} mono={!!view} onBack={async () => { if (await leave()) nav('/surveys'); }} />}>
      <Pad>
        <Stack gap={12}>
          <ErrorSummary message={message} fields={errors} />
          {view && view.status === 'CONVERTED' && <Banner tone="info" heading="แปลงแล้ว">{isAdmin ? 'แก้ไขได้เฉพาะบันทึกทั่วไป รูป และแท็กรูป' : 'บันทึกนี้อ่านอย่างเดียว'}</Banner>}
          {view?.erased && <Banner tone="note">ข้อมูลส่วนบุคคลถูกลบตามคำขอแล้ว</Banner>}

          <Sheet title="ลูกค้า">
            <Stack gap={12}>
              <TextField label="ชื่อลูกค้า" required maxLength={120} value={form.customerName} disabled={!canEdit} error={err('customerName')} onChange={(e) => patch({ customerName: e.target.value })} />
              <TextField label="เบอร์โทร" inputMode="tel" value={form.phone} disabled={!canEdit} error={err('phone')} onChange={(e) => patch({ phone: e.target.value })} />
              <TextArea label="ที่อยู่หน้างาน" required rows={2} maxLength={300} value={form.address} disabled={!canEdit} error={err('address')} onChange={(e) => patch({ address: e.target.value })} />
              <TextField label="ลิงก์แผนที่" type="url" inputMode="url" maxLength={500} value={form.mapLink} disabled={!canEdit} error={err('mapLink')} onChange={(e) => patch({ mapLink: e.target.value })} />
              <DateField label="วันที่เข้าหน้างาน" value={form.visitDate} max={today(db)} disabled={!canEdit} error={err('visitDate')} onChange={(e) => patch({ visitDate: e.target.value })} />
              {!id && <p className="t-caption srv-muted">ข้อมูลเก็บในเครื่องนี้ก่อน จนกว่าจะกรอกชื่อลูกค้าและที่อยู่แล้วกด "บันทึกหน้างาน"</p>}
            </Stack>
          </Sheet>

          <PhotoManager photos={form.photos} disabled={!canNP} error={err('photos')} onChange={(photos) => patch({ photos, tags: form.tags.filter((t) => photos.some((p) => p.id === t.photoId)) })}
            renderTag={canNP ? (p, i) => {
              const linked = form.tags.filter((t) => t.photoId === p.id).map((t) => form.items.find((x) => x.id === t.itemId)?.name).filter(Boolean);
              return (
                <div className="srv-tagrow">
                  <span className="t-caption">รูป {i + 1}: {linked.length ? linked.join(', ') : 'ยังไม่แท็ก'}</span>
                  <button type="button" className="srv-tagbtn t-label-s" onClick={() => setTagPhoto(p.id)} disabled={form.items.length === 0}>แท็กรายการ</button>
                </div>
              );
            } : undefined} />

          <ItemsEditor items={form.items} disabled={!canEdit} withCategory errors={errors} onChange={(items) => patch({ items, tags: form.tags.filter((t) => items.some((i) => i.id === t.itemId)) })}
            extra={(it) => {
              const pics = form.tags.filter((t) => t.itemId === it.id).map((t) => photoIdx(t.photoId));
              return (
                <div className="srv-tagrow">
                  <span className="t-caption srv-muted">รูป: {pics.length ? pics.sort((a, b) => a - b).join(', ') : '—'}</span>
                  {canNP && <button type="button" className="srv-tagbtn t-label-s" onClick={() => setTagItem(it.id)} disabled={form.photos.length === 0}>เลือกรูป</button>}
                </div>
              );
            }} />

          {form.items.length > 0 && (
            <Sheet title="รวมตามรายการและประเภท (อัตโนมัติ)">
              <p className="t-overline">ตามสินค้า</p>
              {totals.byProduct.map((t) => <ListRow key={`${t.key}-${t.unit}`} inset title={t.name} figure={`${t.label.slice(t.name.length).trim()}`} />)}
              <p className="t-overline srv-sub">ตามหมวด</p>
              {totals.byCategory.map((t) => <ListRow key={`${t.key}-${t.unit}`} inset title={t.name} figure={`${t.label.slice(t.name.length).trim()}`} />)}
            </Sheet>
          )}

          <TextArea label="บันทึกทั่วไป" rows={3} maxLength={2000} value={form.notes} disabled={!canNP} error={err('notes')} onChange={(e) => patch({ notes: e.target.value })} />

          {view && (
            <Sheet title="เอกสารที่เกี่ยวข้อง" flush>
              {view.quotationIds.map((qid, i) => isAdmin ? <ListRow key={qid} inset to={`/quotations/${qid}`} title={`ใบเสนอราคา (${i + 1})`} /> : null)}
              {view.workOrderId && <ListRow inset to={`/workorders/${view.workOrderId}`} title="ใบงาน" />}
              {view.quotationIds.length === 0 && !view.workOrderId && <p className="t-body-s srv-muted srv-pad">ยังไม่มี</p>}
            </Sheet>
          )}

          {view && (
            <div className="srv-actions">
              {view.canConvert && <Button variant="secondary" onClick={() => setConvertOpen(true)}>แปลงเป็นใบเสนอราคา</Button>}
              {isAdmin && view.status === 'DRAFT' && <ButtonLink to={`/workorders/new?survey=${view.id}`} variant="secondary">สร้างใบงาน</ButtonLink>}
              {view.canDelete && <Button variant="danger" onClick={doDelete} disabled={busy}>ลบบันทึก</Button>}
              {isAdmin && !view.erased && <EraseButton kind="survey" id={view.id} name={view.number} onDone={() => nav('/surveys')} />}
            </div>
          )}
          {view && <p className="t-caption srv-muted">อัปเดตล่าสุด {fmtDateBE(view.updatedAt.slice(0, 10))} · สร้างโดย {view.createdByName}</p>}
        </Stack>
      </Pad>
      {canNP && (
        <BottomActionBar>
          <Button onClick={save} loading={busy}>บันทึกหน้างาน</Button>
        </BottomActionBar>
      )}

      <Dialog open={tagItem !== null} onClose={() => setTagItem(null)} title="เลือกรูปให้รายการ" actions={<Button onClick={() => setTagItem(null)}>เสร็จ</Button>}>
        <p className="t-body-s">{form.items.find((i) => i.id === tagItem)?.name}</p>
        <div className="srv-pickgrid">
          {form.photos.map((p, i) => {
            const on = form.tags.some((t) => t.photoId === p.id && t.itemId === tagItem);
            return <button type="button" key={p.id} aria-pressed={on} aria-label={`รูปหน้างาน ${i + 1}`} onClick={() => tagItem && toggleTag(p.id, tagItem)}><img src={p.dataUrl} alt={`รูปหน้างาน ${i + 1}`} /></button>;
          })}
        </div>
      </Dialog>
      <Dialog open={tagPhoto !== null} onClose={() => setTagPhoto(null)} title="แท็กรายการ" actions={<Button onClick={() => setTagPhoto(null)}>เสร็จ</Button>}>
        <p className="t-body-s">รูปหน้างาน {tagPhoto ? photoIdx(tagPhoto) : ''}</p>
        {form.items.map((it) => (
          <label key={it.id} className="srv-check t-body-m">
            <input type="checkbox" checked={form.tags.some((t) => t.photoId === tagPhoto && t.itemId === it.id)} onChange={() => tagPhoto && toggleTag(tagPhoto, it.id)} />
            <span>{it.name}{it.note ? ` · ${it.note}` : ''}</span>
          </label>
        ))}
      </Dialog>
      <Dialog open={convertOpen} onClose={() => setConvertOpen(false)} title="แปลงเป็นใบเสนอราคา"
        actions={<><Button variant="secondary" onClick={() => setConvertOpen(false)} disabled={busy}>ยกเลิก</Button><Button onClick={() => void convert()} loading={busy}>แปลงเป็นใบเสนอราคา</Button></>}>
        <Stack gap={12}>
          <p className="t-body-s">สร้างใบเสนอราคาร่างของ Luminos ดึงราคาจากสต็อก รายการพิมพ์เองและค่าติดตั้งจะถูกติดธง "ต้องใส่ราคา"</p>
          <SegmentedToggle legend="ประเภทเอกสาร" value={vat} onChange={setVat} options={[{ value: 'VAT', label: 'มี VAT' }, { value: 'NONVAT', label: 'ไม่มี VAT' }]} />
        </Stack>
      </Dialog>
    </Screen>
  );
}
