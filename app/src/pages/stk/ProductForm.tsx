import { useRef, useState, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { can, createProduct, getProduct, listGroups, listUnits, updateProduct, type ProductView } from '../../domain';
import { run, useDB } from '../../state/db';
import { DomainErrorPage, ForbiddenPage } from '../../app/ErrorPages';
import { useCtx } from '../../app/session';
import { Banner, BottomActionBar, Button, ButtonLink, Icon, NumberField, Pad, Select, Stack, TextField, useToast } from '../../ui';
import { ErrorSummary, SaveFailedBanner, SubScreen } from '../common/parts';
import { focusFirstError, parseError, resizeImage, toNum, type FieldErrors } from '../common/util';

/** S-05 product form (STK-03.3): new / edit, Admin only. */
export default function ProductForm() {
  const { id } = useParams();
  const db = useDB();
  const ctx = useCtx();
  if (!can(ctx.user, 'P3')) return <ForbiddenPage />;
  let existing: ProductView | null = null;
  if (id) {
    try { existing = getProduct(db, ctx, id); } catch (e) { return <DomainErrorPage error={e} />; }
  }
  return <Form key={id ?? 'new'} existing={existing} />;
}

function Form({ existing }: { existing: ProductView | null }) {
  const db = useDB();
  const ctx = useCtx();
  const nav = useNavigate();
  const toast = useToast();
  const groups = listGroups(db, ctx);
  const units = listUnits(db);
  const [groupId, setGroupId] = useState(existing?.groupId ?? '');
  const [name, setName] = useState(existing?.name ?? '');
  const [sku, setSku] = useState(existing?.sku ?? '');
  const [unit, setUnit] = useState(existing?.unit ?? 'ชิ้น');
  const [price, setPrice] = useState(existing ? String(existing.listPrice) : '');
  const [image, setImage] = useState<string | null>(existing?.image ?? null);
  const [imgBusy, setImgBusy] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const edit = !!existing;
  const touch = <T,>(set: (v: T) => void) => (v: T) => { set(v); setDirty(true); };

  const pickImage = async (f: File | undefined) => {
    if (!f) return;
    if (!/^image\//.test(f.type) || /heic|heif/i.test(f.type)) { setErrors((e) => ({ ...e, image: 'ไม่รองรับไฟล์นี้ กรุณาใช้ JPG หรือ PNG' })); return; }
    setImgBusy(true);
    try {
      setImage(await resizeImage(f, 1600));
      setErrors((e) => { const n = { ...e }; delete n.image; return n; });
      setDirty(true);
    } catch {
      setErrors((e) => ({ ...e, image: 'ไม่รองรับไฟล์นี้ กรุณาใช้ JPG หรือ PNG' }));
    } finally { setImgBusy(false); }
  };

  const submit = async (e?: FormEvent) => {
    e?.preventDefault();
    if (busy) return;
    const errs: FieldErrors = {};
    if (!groupId) errs.groupId = 'กรุณาเลือกกลุ่ม';
    if (!name.trim()) errs.name = 'กรุณากรอกชื่อสินค้า';
    if (!sku.trim()) errs.sku = 'กรุณากรอก SKU';
    const priceN = price.trim() === '' ? 0 : toNum(price);
    if (Number.isNaN(priceN)) errs.listPrice = 'กรุณากรอกราคาเป็นตัวเลข';
    if (Object.keys(errs).length) { setErrors(errs); focusFirstError(); return; }
    setBusy(true);
    setFailed(false);
    await new Promise((r) => window.setTimeout(r, 0));
    try {
      const input = { groupId, name, sku, unit, listPrice: priceN, image };
      const res = existing ? run((d) => updateProduct(d, ctx, existing.id, input)) : run((d) => createProduct(d, ctx, input));
      setDirty(false);
      toast.success('บันทึกแล้ว');
      nav(`/products/${res.id}`, { replace: true });
    } catch (err) {
      const p = parseError(err);
      if (p.domain) { setErrors(Object.keys(p.fields).length ? p.fields : { _: p.message }); focusFirstError(); } else setFailed(true);
    } finally { setBusy(false); }
  };

  return (
    <SubScreen title={edit ? 'แก้ไขสินค้า' : 'สินค้าใหม่'} backTo={edit ? `/products/${existing!.id}` : '/products'} dirty={dirty}>
      <form onSubmit={submit} noValidate className="form-col">
        <Pad>
          <Stack gap={16}>
            <ErrorSummary errors={errors} />
            {failed && <SaveFailedBanner onRetry={() => submit()} retrying={busy} />}
            {groups.length === 0 && (
              <Banner tone="note">ยังไม่มี{ctx.warehouse === 'BS' ? 'แบรนด์' : 'หมวดหมู่'} กรุณาสร้างกลุ่มก่อน <ButtonLink variant="ghost" to="/groups">จัดการกลุ่ม</ButtonLink></Banner>
            )}
            <Select label={ctx.warehouse === 'BS' ? 'แบรนด์' : 'หมวดหมู่'} required value={groupId} placeholder="เลือกกลุ่ม" error={errors.groupId}
              options={groups.map((g) => ({ value: g.id, label: g.name }))} onChange={(e) => touch(setGroupId)(e.target.value)} />
            <TextField label="ชื่อสินค้า" required value={name} maxLength={120} error={errors.name} onChange={(e) => touch(setName)(e.target.value)} />
            <TextField label="SKU" required mono value={sku} maxLength={50} autoCapitalize="none" hint="1–50 ตัว ไม่มีช่องว่าง ไม่ซ้ำในคลังนี้" error={errors.sku} onChange={(e) => touch(setSku)(e.target.value)} />
            <Select label="หน่วย" required value={unit} error={errors.unit} disabled={!!existing?.hasMovements}
              hint={existing?.hasMovements ? 'เปลี่ยนหน่วยไม่ได้ เพราะสินค้ามีความเคลื่อนไหวแล้ว' : undefined}
              options={units.map((u) => ({ value: u.name, label: u.name }))} onChange={(e) => touch(setUnit)(e.target.value)} />
            <NumberField label="ราคาขาย" prefix="฿" value={price} error={errors.listPrice} placeholder="0.00" onChange={touch(setPrice)} />
            <div className="ui-field">
              <span className="ui-field__label t-caption" id="img-label">รูปสินค้า (ไม่บังคับ)</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span className="ui-thumb" style={{ width: 72, height: 72 }}>
                  {image ? <img src={image} alt={name ? `รูป ${name}` : 'รูปสินค้า'} /> : <Icon name="image" size={24} tone="ink-3" />}
                </span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" hidden aria-labelledby="img-label" onChange={(e) => { void pickImage(e.target.files?.[0]); e.target.value = ''; }} />
                  <Button variant="secondary" icon="upload" loading={imgBusy} onClick={() => fileRef.current?.click()}>{image ? 'เปลี่ยนรูป' : 'เลือกรูป'}</Button>
                  {image && <Button variant="ghost" onClick={() => { setImage(null); setDirty(true); }}>ลบรูป</Button>}
                </div>
              </div>
              {errors.image && <p className="ui-field__error t-caption">{errors.image}</p>}
              <p className="ui-field__hint t-caption">ย่อเหลือด้านยาวไม่เกิน 1,600 px อัตโนมัติ</p>
            </div>
          </Stack>
        </Pad>
        <BottomActionBar>
          <Button variant="secondary" onClick={() => nav(edit ? `/products/${existing!.id}` : '/products')}>ยกเลิก</Button>
          <Button type="submit" loading={busy} disabled={busy}>บันทึก</Button>
        </BottomActionBar>
      </form>
    </SubScreen>
  );
}
