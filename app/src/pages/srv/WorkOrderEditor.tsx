import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  can, createWorkOrderFromQuotation, createWorkOrderFromSurvey, getQuotation, getSurvey, getWorkOrder, syncWorkOrderFromQuotation, today, updateWorkOrder,
  type WorkOrderInput, type WorkOrderView,
} from '../../domain';
import { run, useDB } from '../../state/db';
import { useCtx } from '../../app/session';
import { Screen } from '../../app/Screen';
import { DomainErrorPage, ForbiddenPage } from '../../app/ErrorPages';
import { Banner, BottomActionBar, Button, ButtonLink, DateField, EmptyState, Grid2, Pad, Sheet, Stack, TextArea, TextField, TopBar, useConfirm, useToast } from '../../ui';
import { ErrorSummary, focusFirstError, numStr, parseError, parseNum, useBusy, useLeaveGuard, type FieldErrors } from '../qtn/_parts/common';
import { ItemsEditor, type ItemForm } from './_parts/ItemsEditor';
import { PhotoManager, type PhotoForm } from './_parts/PhotoManager';
import './_parts/srv.css';

interface Form {
  customerName: string; phone: string; address: string; mapLink: string; appointmentDate: string; appointmentTime: string; technicians: string;
  items: ItemForm[]; method: string; photos: PhotoForm[]; notes: string;
}
const fromWo = (v: WorkOrderView): Form => ({
  customerName: v.customerName, phone: v.phone, address: v.address, mapLink: v.mapLink, appointmentDate: v.appointmentDate, appointmentTime: v.appointmentTime ?? '',
  technicians: v.technicians, method: v.method, notes: v.notes, photos: v.photos.map((p) => ({ ...p })),
  items: v.items.map((i) => ({ id: i.id, productId: i.productId, name: i.name, categoryId: null, unit: i.unit, qty: numStr(i.qty), note: i.note })),
});

/** S-17 editor: new from ?quotation= / ?survey=, or edit while SCHEDULED (SRV-04). */
export default function WorkOrderEditor() {
  const { id } = useParams();
  const [sp] = useSearchParams();
  const qid = sp.get('quotation');
  const sid = sp.get('survey');
  const db = useDB();
  const ctx = useCtx();
  const nav = useNavigate();
  const toast = useToast();
  const confirm = useConfirm();
  const { busy, exec } = useBusy();
  const [form, setForm] = useState<Form | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [message, setMessage] = useState('');
  const [dirty, setDirty] = useState(false);
  const init = useRef(false);

  const src = useMemo(() => {
    try {
      if (id) return { ok: true as const, wo: getWorkOrder(db, ctx, id) };
      if (qid) return { ok: true as const, q: getQuotation(db, ctx, qid) };
      if (sid) return { ok: true as const, s: getSurvey(db, ctx, sid) };
      return { ok: true as const };
    } catch (e) { return { ok: false as const, error: e }; }
  }, [db, ctx, id, qid, sid]);
  const wo = src.ok ? src.wo : undefined;

  useEffect(() => {
    if (init.current || !src.ok) return;
    if (src.wo) { init.current = true; setForm(fromWo(src.wo)); }
    else if (src.q) {
      const r = src.q.revision !== null ? src.q.current : null;
      if (!r) return;
      init.current = true;
      setForm({
        customerName: r.customer.name, phone: r.customer.phone, address: r.customer.address, mapLink: '', appointmentDate: today(db), appointmentTime: '', technicians: '',
        method: '', notes: '', photos: [],
        items: r.products.map((l) => ({ id: l.id, productId: l.productId, name: l.name, categoryId: null, unit: l.unit, qty: numStr(l.qty), note: '' })),
      });
    } else if (src.s) {
      const s = src.s;
      init.current = true;
      setForm({
        customerName: s.customerName, phone: s.phone, address: s.address, mapLink: s.mapLink, appointmentDate: today(db), appointmentTime: '', technicians: '', method: '', notes: s.notes,
        photos: s.photos.map((p) => ({ id: p.id, name: p.name, dataUrl: p.dataUrl })),
        items: s.items.map((i) => ({ id: i.id, productId: i.productId, name: i.name, categoryId: null, unit: i.unit, qty: numStr(i.qty), note: i.note })),
      });
    }
  }, [src, db]);

  const leave = useLeaveGuard(dirty);
  if (!src.ok) return <DomainErrorPage error={src.error} />;
  if (!can(ctx.user, 'P16')) return <ForbiddenPage />;
  if (wo && !wo.canEdit) return <Navigate to={`/workorders/${wo.id}`} replace />;
  if (!id && !qid && !sid) {
    return (
      <Screen title="สร้างใบงาน" hideNav header={<TopBar title="สร้างใบงาน" backTo="/workorders" />}>
        <Pad><EmptyState title="สร้างใบงานจากเอกสารต้นทาง" description="เลือกใบเสนอราคาที่ชำระมัดจำแล้ว หรือบันทึกหน้างานที่ยังเป็นร่าง"
          action={<Stack gap={8}><ButtonLink to="/quotations">ใบเสนอราคา</ButtonLink><ButtonLink to="/surveys" variant="secondary">บันทึกหน้างาน</ButtonLink></Stack>} /></Pad>
      </Screen>
    );
  }
  if (!form) {
    if (src.q && src.q.revision === null) return <Screen title="สร้างใบงาน" hideNav header={<TopBar title="สร้างใบงาน" backTo="/workorders" />}><Pad><Banner tone="error">ใบเสนอราคายังไม่ได้ออก</Banner></Pad></Screen>;
    return <Screen title="ใบงาน" hideNav header={<TopBar title="ใบงาน" backTo="/workorders" />}><Pad><p role="status">กำลังโหลด</p></Pad></Screen>;
  }

  const patch = (p: Partial<Form>) => { setForm((f) => (f ? { ...f, ...p } : f)); setDirty(true); };
  const err = (k: string) => errors[k];
  const past = form.appointmentDate && form.appointmentDate < today(db);

  const toInput = (): WorkOrderInput => ({
    customerName: form.customerName, phone: form.phone, address: form.address, mapLink: form.mapLink, appointmentDate: form.appointmentDate,
    appointmentTime: form.appointmentTime || null, technicians: form.technicians, method: form.method, notes: form.notes, photos: form.photos,
    items: form.items.map((i) => (i.productId
      ? { id: i.id, productId: i.productId, qty: parseNum(i.qty), note: i.note }
      : { id: i.id, name: i.name, unit: i.unit, qty: parseNum(i.qty), note: i.note })),
  });

  const save = async () => {
    const input = toInput();
    const r = await exec(() => run((d) => (id ? updateWorkOrder(d, ctx, id, input) : qid ? createWorkOrderFromQuotation(d, ctx, qid, input) : createWorkOrderFromSurvey(d, ctx, sid as string, input))));
    if (r.ok) { setDirty(false); toast.success(id ? 'บันทึกแล้ว' : `สร้างใบงาน ${r.value.number} แล้ว`); nav(`/workorders/${r.value.id}`, { replace: !id ? true : false }); return; }
    const p = parseError(r.error);
    setErrors(p.fields); setMessage(p.message);
    if (!Object.keys(p.fields).length) toast.error(p.message);
    focusFirstError();
  };
  const sync = async () => {
    if (!id || !(await confirm({ title: 'อัปเดตรายการจากใบเสนอราคา', message: 'รายการสินค้าในใบงานจะถูกแทนที่ด้วยรายการค่าสินค้าของใบเสนอราคาฉบับล่าสุด (ตำแหน่ง/หมายเหตุรายการจะหายไป)', confirmLabel: 'อัปเดตรายการ' }))) return;
    const r = await exec(() => run((d) => syncWorkOrderFromQuotation(d, ctx, id)));
    if (r.ok) { setForm((f) => (f ? { ...f, items: fromWo(r.value).items } : f)); toast.success('อัปเดตรายการแล้ว'); } else toast.error(parseError(r.error).message);
  };

  const title = id ? `แก้ไขใบงาน ${wo?.number ?? ''}` : 'สร้างใบงาน';
  return (
    <Screen title={title} hideNav header={<TopBar title={title} mono={!!id} onBack={async () => { if (await leave()) nav(id ? `/workorders/${id}` : qid ? `/quotations/${qid}` : sid ? `/surveys/${sid}` : '/workorders'); }} />}>
      <Pad>
        <Stack gap={12}>
          <ErrorSummary message={message} fields={errors} />
          {wo?.revisionBanner && (
            <Banner tone="note" heading={wo.revisionBanner}>รายการในใบงานไม่เปลี่ยนเอง <Button variant="secondary" onClick={sync} disabled={busy}>อัปเดตรายการจากใบเสนอราคา</Button></Banner>
          )}
          <Sheet title="ลูกค้าและหน้างาน">
            <Stack gap={12}>
              <TextField label="ชื่อลูกค้า" required maxLength={120} value={form.customerName} error={err('customerName')} onChange={(e) => patch({ customerName: e.target.value })} />
              <TextField label="เบอร์โทร" inputMode="tel" value={form.phone} error={err('phone')} onChange={(e) => patch({ phone: e.target.value })} />
              <TextArea label="ที่อยู่หน้างาน" required rows={2} maxLength={300} value={form.address} error={err('address')} onChange={(e) => patch({ address: e.target.value })} />
              <TextField label="ลิงก์แผนที่" type="url" inputMode="url" maxLength={500} value={form.mapLink} error={err('mapLink')} onChange={(e) => patch({ mapLink: e.target.value })} />
            </Stack>
          </Sheet>
          <Sheet title="นัดหมาย">
            <Stack gap={12}>
              <Grid2>
                <DateField label="วันนัด" required value={form.appointmentDate} error={err('appointmentDate')} onChange={(e) => patch({ appointmentDate: e.target.value })} />
                <TextField label="เวลา (ถ้ามี)" type="time" value={form.appointmentTime} error={err('appointmentTime')} onChange={(e) => patch({ appointmentTime: e.target.value })} />
              </Grid2>
              {past && <Banner tone="note">วันนัดผ่านมาแล้ว</Banner>}
              <TextField label="ชื่อช่าง (ถ้ามี)" maxLength={200} value={form.technicians} error={err('technicians')} hint="ไม่แสดงในลิงก์ช่างและ PDF" onChange={(e) => patch({ technicians: e.target.value })} />
            </Stack>
          </Sheet>
          <ItemsEditor items={form.items} errors={errors} onChange={(items) => patch({ items })} />
          <Sheet title="วิธีติดตั้ง / เดินสาย">
            <TextArea label="วิธีติดตั้ง" rows={4} maxLength={4000} value={form.method} error={err('method')} onChange={(e) => patch({ method: e.target.value })} />
          </Sheet>
          <PhotoManager photos={form.photos} error={err('photos')} onChange={(photos) => patch({ photos })} />
          <TextArea label="บันทึกทั่วไป" rows={3} maxLength={2000} value={form.notes} error={err('notes')} onChange={(e) => patch({ notes: e.target.value })} />
          {id && <Link to={`/workorders/${id}`} className="t-caption srv-muted">ดูใบงาน</Link>}
        </Stack>
      </Pad>
      <BottomActionBar><Button onClick={save} loading={busy}>{id ? 'บันทึกใบงาน' : 'สร้างใบงาน'}</Button></BottomActionBar>
    </Screen>
  );
}
