import { useEffect, useMemo, useRef, useState } from 'react';
import { Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  DomainError, WAREHOUSE_NAME, addQuotationLine, computeTotals, createQuotation, fmtBaht, fmtDateBE, fmtNum, getQuotation, getSettings, listUnits,
  removeQuotationLine, today, updateQuotationDraft, updateQuotationLine, type CustomerType, type QLine, type QRevisionView, type QuotationPart,
  type QuotationPatch, type VatType,
} from '../../domain';
import { run, useDB } from '../../state/db';
import { useCtx } from '../../app/session';
import { Screen } from '../../app/Screen';
import { DomainErrorPage } from '../../app/ErrorPages';
import {
  Banner, BottomActionBar, Button, Grid2, NumberField, Pad, SectionHeader, SegmentedToggle, Select, Sheet, Stack, TextArea, TextField, Thumb, TopBar,
  useConfirm, useToast,
} from '../../ui';
import { ErrorSummary, ProductPicker, focusFirstError, numStr, parseError, parseNum, useBusy, useLeaveGuard, type FieldErrors } from './_parts/common';
import './_parts/qtn.css';

interface LineForm {
  key: string;
  id?: string;
  kind: 'CATALOG' | 'FREE';
  productId: string | null;
  name: string;
  sku: string | null;
  unit: string;
  qty: string;
  unitPrice: string;
  origPrice: string;
  discount: string;
  image: string | null;
  needsPrice: boolean;
}
interface Form {
  vatType: VatType;
  name: string;
  type: CustomerType | '';
  taxId: string;
  address: string;
  phone: string;
  email: string;
  whtOn: boolean;
  deposit: string;
  validityDays: string;
  internalNote: string;
  products: LineForm[];
  installation: LineForm[];
}

let seq = 0;
const nextKey = () => `l${++seq}`;
const lineFrom = (l: QLine): LineForm => ({
  key: nextKey(), id: l.id, kind: l.kind, productId: l.productId, name: l.name, sku: l.sku, unit: l.unit, qty: numStr(l.qty),
  unitPrice: l.needsPrice ? '' : numStr(l.unitPrice), origPrice: l.needsPrice ? '' : numStr(l.unitPrice), discount: l.discount ? numStr(l.discount) : '',
  image: l.image, needsPrice: l.needsPrice,
});
const formFrom = (d: QRevisionView): Form => ({
  vatType: d.vatType, name: d.customer.name, type: d.customer.type ?? '', taxId: d.customer.taxId, address: d.customer.address,
  phone: d.customer.phone, email: d.customer.email, whtOn: d.whtOn, deposit: d.deposit ? numStr(d.deposit) : '', validityDays: String(d.validityDays),
  internalNote: d.internalNote, products: d.products.map(lineFrom), installation: d.installation.map(lineFrom),
});

const finite = (n: number) => (Number.isFinite(n) ? n : 0);
function lineAsQ(l: LineForm): QLine {
  return {
    id: l.key, kind: l.kind, productId: l.productId, name: l.name, sku: l.sku, unit: l.unit, qty: finite(parseNum(l.qty)),
    unitPrice: finite(parseNum(l.unitPrice)), discount: finite(parseNum(l.discount)), image: l.image, needsPrice: l.needsPrice,
  };
}

function wrap<T>(prefix: string, fn: () => T): T {
  try {
    return fn();
  } catch (e) {
    if (e instanceof DomainError && e.code !== 'FORBIDDEN' && e.code !== 'NOT_FOUND') {
      throw new DomainError(e.message, { code: e.code, field: e.field ? `${prefix}.${e.field}` : prefix });
    }
    throw e;
  }
}

/** S-13 editor: new quotation, draft, or draft revision (QTN-13, QTN-04, QTN-12). */
export default function QuotationEditor() {
  const { id } = useParams();
  const db = useDB();
  const ctx = useCtx();
  const nav = useNavigate();
  const loc = useLocation();
  const toast = useToast();
  const confirm = useConfirm();
  const { busy, exec } = useBusy();

  const loaded = useMemo(() => {
    if (!id) return { ok: true as const, view: null };
    try { return { ok: true as const, view: getQuotation(db, ctx, id) }; } catch (e) { return { ok: false as const, error: e }; }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, ctx, id ? db : null]);
  const settings = useMemo(() => { try { return getSettings(db, ctx); } catch { return null; } }, [db, ctx]);
  const units = listUnits(db);

  const [form, setForm] = useState<Form | null>(null);
  const [errors, setErrors] = useState<FieldErrors>(() => ((loc.state as { issueErrors?: FieldErrors } | null)?.issueErrors ?? {}));
  const [message, setMessage] = useState('');
  const [dirty, setDirty] = useState(false);
  const [picker, setPicker] = useState(false);
  const formFor = useRef<string | null | undefined>(undefined);

  // initialise the form once per quotation id
  useEffect(() => {
    if (!loaded.ok || formFor.current === (id ?? null)) return;
    if (loaded.view) {
      if (!loaded.view.draft) return;
      formFor.current = id ?? null;
      setForm(formFrom(loaded.view.draft));
    } else {
      formFor.current = null;
      const vat = (new URLSearchParams(loc.search).get('vat') === 'NONVAT' ? 'NONVAT' : 'VAT') as VatType;
      setForm({
        vatType: vat, name: '', type: '', taxId: '', address: '', phone: '', email: '', whtOn: false, deposit: '',
        validityDays: String(settings?.business[ctx.warehouse].defaultValidityDays ?? 30), internalNote: '', products: [], installation: [],
      });
    }
  }, [loaded, id, settings, ctx.warehouse, loc.search]);

  const leave = useLeaveGuard(dirty);

  useEffect(() => { if (Object.keys(errors).length) focusFirstError(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (!loaded.ok) return <DomainErrorPage error={loaded.error} />;
  if (loaded.view && !loaded.view.draft) return <Navigate to={`/quotations/${loaded.view.id}`} replace />;
  if (!form) return <Screen title="ใบเสนอราคา" header={<TopBar title="ใบเสนอราคา" backTo="/quotations" />} hideNav><Pad><p role="status">กำลังโหลด</p></Pad></Screen>;

  const view = loaded.view;
  const revision = view && view.draft ? view.draft.revision : 0;
  const locked = !!view && view.revision !== null; // issued before: VAT type fixed
  const title = !view ? 'ใบเสนอราคาใหม่' : locked ? `แก้ไขใบเสนอราคา R${revision}` : 'แก้ไขใบเสนอราคา';

  const patch = (p: Partial<Form>) => { setForm((f) => (f ? { ...f, ...p } : f)); setDirty(true); };
  const patchLine = (part: QuotationPart, key: string, p: Partial<LineForm>) =>
    patch({ [part]: form[part].map((l) => (l.key === key ? { ...l, ...p } : l)) } as Partial<Form>);
  const addLine = (part: QuotationPart, l: Partial<LineForm>) =>
    patch({
      [part]: [...form[part], {
        key: nextKey(), kind: 'FREE', productId: null, name: '', sku: null, unit: units.find((u) => u.name === (part === 'installation' ? 'ชุด' : 'ชิ้น'))?.name ?? units[0]?.name ?? 'ชิ้น',
        qty: '1', unitPrice: '', origPrice: '', discount: '', image: null, needsPrice: false, ...l,
      }],
    } as Partial<Form>);
  const removeLine = (part: QuotationPart, key: string) => patch({ [part]: form[part].filter((l) => l.key !== key) } as Partial<Form>);
  const setErr = (key: string) => errors[key];

  const totals = (() => {
    try { return computeTotals({ vatType: form.vatType, whtOn: form.whtOn, products: form.products.map(lineAsQ), installation: form.installation.map(lineAsQ) }); } catch { return null; }
  })();

  /** Writes the whole form in one transaction; returns the saved quotation id. */
  const persist = async (confirmFree = false): Promise<string | null> => {
    const r = await exec(() => run((d) => {
      const p: QuotationPatch = {
        customer: { name: form.name, type: form.type || null, taxId: form.taxId, address: form.address, phone: form.phone, email: form.email },
        whtOn: form.whtOn, deposit: form.deposit.trim() === '' ? 0 : parseNum(form.deposit), validityDays: parseNum(form.validityDays), internalNote: form.internalNote,
      };
      let qid = id ?? '';
      if (!id) qid = createQuotation(d, ctx, { vatType: form.vatType, ...p }).id;
      else updateQuotationDraft(d, ctx, qid, { vatType: form.vatType, ...p });
      for (const part of ['products', 'installation'] as const) {
        const lines = form[part];
        const server = id ? getQuotation(d, ctx, qid).draft?.[part] ?? [] : [];
        for (const sl of server) if (!lines.some((l) => l.id === sl.id)) removeQuotationLine(d, ctx, qid, part, sl.id);
        lines.forEach((l, i) => wrap(`${part}[${i}]`, () => {
          const num = { qty: parseNum(l.qty), discount: l.discount.trim() === '' ? 0 : parseNum(l.discount) };
          if (l.id) {
            const priceChanged = l.unitPrice !== l.origPrice;
            updateQuotationLine(d, ctx, qid, part, l.id, {
              ...(l.kind === 'FREE' ? { name: l.name, unit: l.unit } : {}), ...num, ...(priceChanged ? { unitPrice: parseNum(l.unitPrice) } : {}),
            }, { confirmFree });
          } else {
            addQuotationLine(d, ctx, qid, part, l.productId
              ? { productId: l.productId, ...num, unitPrice: parseNum(l.unitPrice) }
              : { name: l.name, unit: l.unit, ...num, unitPrice: parseNum(l.unitPrice) });
          }
        }));
      }
      return getQuotation(d, ctx, qid);
    }));
    if (r.ok) {
      setErrors({});
      setMessage('');
      setDirty(false);
      if (r.value.draft) { formFor.current = r.value.id; setForm(formFrom(r.value.draft)); }
      return r.value.id;
    }
    const pe = parseError(r.error);
    if (pe.code === 'CONFIRM' && !confirmFree) {
      const ok = await confirm({ title: 'ให้ฟรี?', message: 'ราคา 0 บาท ยืนยันว่าให้ฟรี?', confirmLabel: 'ให้ฟรี' });
      if (ok) return persist(true);
      setErrors({ ...pe.fields });
      focusFirstError();
      return null;
    }
    setErrors(pe.fields);
    setMessage(pe.message);
    if (Object.keys(pe.fields).length === 0) toast.error(pe.message);
    focusFirstError();
    return null;
  };

  const saveDraft = async () => {
    const qid = await persist();
    if (!qid) return;
    toast.success('บันทึกแล้ว');
    if (!id) nav(`/quotations/${qid}/edit`, { replace: true });
  };
  const next = async () => {
    const qid = await persist();
    if (qid) nav(`/quotations/${qid}`);
  };

  const customerTypeError = setErr('customer.type');
  const unitOptions = units.map((u) => ({ value: u.name, label: u.name }));

  const renderLine = (part: QuotationPart, l: LineForm, i: number) => {
    const f = `${part}[${i}]`;
    const amount = (() => { const q = lineAsQ(l); return Math.round((q.qty * q.unitPrice - q.discount) * 100) / 100; })();
    const label = l.name || `รายการที่ ${i + 1}`;
    return (
      <li key={l.key} className="qed-line">
        <div className="qed-line__top">
          {part === 'products' && l.kind === 'CATALOG' && <Thumb src={l.image ?? undefined} size={64} />}
          <div className="qed-line__name">
            {l.kind === 'CATALOG' ? (
              <>
                <span className="t-label-m">{l.name}</span>
                {l.sku && <span className="t-mono-id qed-muted">{l.sku}</span>}
              </>
            ) : (
              <TextField label="ชื่อรายการ" required value={l.name} maxLength={120} error={setErr(`${f}.name`)}
                onChange={(e) => patchLine(part, l.key, { name: e.target.value })} />
            )}
          </div>
          <button type="button" className="qed-linkbtn t-label-s" onClick={() => removeLine(part, l.key)} aria-label={`ลบรายการ ${label}`}>ลบ</button>
        </div>
        <div className="qed-line__grid">
          <NumberField label="จำนวน" required value={l.qty} error={setErr(`${f}.qty`)} onChange={(v) => patchLine(part, l.key, { qty: v })} />
          {l.kind === 'FREE'
            ? <Select label="หน่วย" value={l.unit} options={unitOptions} error={setErr(`${f}.unit`)} onChange={(e) => patchLine(part, l.key, { unit: e.target.value })} />
            : <div className="ui-field"><span className="ui-field__label t-caption">หน่วย</span><span className="t-body-m qed-unit">{l.unit}</span></div>}
          <NumberField label="ราคาต่อหน่วย" required prefix="฿" value={l.unitPrice} placeholder={l.needsPrice ? 'ต้องใส่ราคา' : undefined}
            error={setErr(`${f}.unitPrice`) ?? setErr(`${f}.amount`)} onChange={(v) => patchLine(part, l.key, { unitPrice: v })} />
          <NumberField label="ส่วนลด (บาท)" prefix="฿" value={l.discount} error={setErr(`${f}.discount`)} onChange={(v) => patchLine(part, l.key, { discount: v })} />
        </div>
        <p className="t-label-m t-num qed-line__amt">รวม {fmtBaht(amount)}</p>
      </li>
    );
  };

  const bank = WAREHOUSE_NAME[ctx.warehouse];
  const instDefault = form.installation.length === 0;

  return (
    <Screen title={title} hideNav header={<TopBar title={title} onBack={async () => { if (await leave()) nav(id ? `/quotations/${id}` : '/quotations'); }} />}>
      <Pad>
        <Stack gap={12}>
          <ErrorSummary message={message} fields={errors} />
          {Object.keys(errors).length > 0 && errors.issuer && <Banner tone="note">ตั้งค่าข้อมูลผู้ออกเอกสารได้ที่ เพิ่มเติม › ตั้งค่า</Banner>}

          {locked ? (
            <p className="t-body-s">ประเภทภาษี: <strong>{form.vatType === 'VAT' ? 'มี VAT' : 'ไม่มี VAT'}</strong> (เปลี่ยนไม่ได้ในใบแก้ไข)</p>
          ) : (
            <SegmentedToggle legend="ประเภทภาษี" value={form.vatType} onChange={(v) => patch({ vatType: v })}
              options={[{ value: 'VAT', label: 'มี VAT' }, { value: 'NONVAT', label: 'ไม่มี VAT' }]} />
          )}
          <Grid2>
            <TextField label="เลขที่เอกสาร" mono readOnly value={view?.number ? `${view.number}${revision ? `-R${revision}` : ''}` : 'ออกให้เมื่อออกเอกสาร'} />
            <TextField label="วันที่" readOnly value={fmtDateBE(today(db))} />
          </Grid2>

          <Sheet title="ลูกค้า">
            <Stack gap={12}>
              <TextField label="ชื่อลูกค้า" required value={form.name} maxLength={120} error={setErr('customer.name')} onChange={(e) => patch({ name: e.target.value })} />
              <div className="ui-field">
                <SegmentedToggle legend="ประเภทลูกค้า" value={form.type as CustomerType} onChange={(v) => patch({ type: v, whtOn: v === 'JURISTIC' })}
                  options={[{ value: 'INDIVIDUAL', label: 'บุคคลธรรมดา' }, { value: 'JURISTIC', label: 'นิติบุคคล' }]} />
                {!form.type && <p className="t-caption qed-muted">เลือกประเภทลูกค้า (จำเป็น)</p>}
                {customerTypeError && <p className="ui-field__error t-caption" id="customer-type-err">{customerTypeError}</p>}
              </div>
              <TextField label="เลขประจำตัวผู้เสียภาษี 13 หลัก" required={form.type === 'JURISTIC' && form.vatType === 'VAT'} inputMode="numeric" mono maxLength={13}
                value={form.taxId} error={setErr('customer.taxId')} onChange={(e) => patch({ taxId: e.target.value.replace(/\D/g, '') })} />
              <TextArea label="ที่อยู่" rows={2} value={form.address} maxLength={300} error={setErr('customer.address')} onChange={(e) => patch({ address: e.target.value })} />
              <TextField label="เบอร์โทร" inputMode="tel" value={form.phone} error={setErr('customer.phone')} onChange={(e) => patch({ phone: e.target.value })} />
              <TextField label="อีเมล" type="email" value={form.email} error={setErr('customer.email')} onChange={(e) => patch({ email: e.target.value })}
                hint="ใช้ภายในร้านเท่านั้น ไม่แสดงในลิงก์และ PDF" />
            </Stack>
          </Sheet>

          <Sheet>
            <SectionHeader variant="numbered" number={1}>ค่าสินค้า</SectionHeader>
            {form.products.length > 0 && <ul className="qed-lines">{form.products.map((l, i) => renderLine('products', l, i))}</ul>}
            <div className="qed-add">
              <button type="button" className="qed-dashed t-label-m" onClick={() => setPicker(true)}>เลือกสินค้าจากสต็อก {bank}</button>
              <button type="button" className="qed-dashed t-label-m" onClick={() => addLine('products', {})}>เพิ่มรายการพิมพ์เอง</button>
            </div>
          </Sheet>

          <Sheet>
            <SectionHeader variant="numbered" number={2}>ค่าติดตั้ง (บริการ)</SectionHeader>
            {form.installation.length > 0 && <ul className="qed-lines">{form.installation.map((l, i) => renderLine('installation', l, i))}</ul>}
            <div className="qed-add">
              <button type="button" className="qed-dashed t-label-m" onClick={() => addLine('installation', {})}>
                {instDefault ? 'เพิ่มรายการค่าติดตั้ง' : 'เพิ่มรายการค่าติดตั้งอีก'}
              </button>
            </div>
            <label className="qed-switch t-body-m">
              <input type="checkbox" role="switch" checked={form.whtOn} onChange={(e) => patch({ whtOn: e.target.checked })} />
              <span>หัก ณ ที่จ่าย 3% (คิดจากค่าติดตั้ง)</span>
            </label>
            {form.whtOn && <Banner tone="note">หัก ณ ที่จ่าย 3% คิดจากค่าติดตั้งเท่านั้น ไม่รวมค่าสินค้า</Banner>}
          </Sheet>

          <Sheet title="เงื่อนไข">
            <Stack gap={12}>
              <Grid2>
                <NumberField label="มัดจำ (บาท)" prefix="฿" value={form.deposit} error={setErr('deposit')} placeholder="0.00" onChange={(v) => patch({ deposit: v })} />
                <NumberField label="มีผล (วัน)" suffix="วัน" value={form.validityDays} error={setErr('validityDays')} inputMode="numeric" onChange={(v) => patch({ validityDays: v })} />
              </Grid2>
              {setErr('payable') && <p className="ui-field__error t-caption">{setErr('payable')}</p>}
              <TextArea label="บันทึกภายใน" rows={2} maxLength={500} value={form.internalNote} error={setErr('internalNote')}
                hint="เห็นเฉพาะแอดมิน ไม่แสดงในลิงก์และ PDF" onChange={(e) => patch({ internalNote: e.target.value })} />
            </Stack>
          </Sheet>

          {totals && (
            <Sheet title="ยอดรวม (คำนวณสด)">
              <div className="qed-total t-body-m"><span>ค่าสินค้า</span><span className="t-num">{fmtNum(totals.productsSubtotal)}</span></div>
              <div className="qed-total t-body-m"><span>ค่าติดตั้ง</span><span className="t-num">{fmtNum(totals.installationSubtotal)}</span></div>
              {form.vatType === 'VAT' && <div className="qed-total t-body-m"><span>VAT 7%</span><span className="t-num">{fmtNum(totals.productsVat + totals.installationVat)}</span></div>}
              {form.whtOn && <div className="qed-total qed-total--ded t-body-m"><span>หัก ณ ที่จ่าย 3%</span><span className="t-num">−{fmtNum(totals.wht)}</span></div>}
              <div className="qed-total t-label-m"><span>ยอดที่ลูกค้าชำระจริง</span><span className="t-num">{fmtBaht(totals.payable)}</span></div>
            </Sheet>
          )}
        </Stack>
      </Pad>
      <BottomActionBar>
        <Button variant="secondary" onClick={saveDraft} disabled={busy}>บันทึกร่าง</Button>
        <Button onClick={next} loading={busy}>ถัดไป: สรุปยอด</Button>
      </BottomActionBar>
      <ProductPicker open={picker} onClose={() => setPicker(false)}
        onPick={(p) => addLine('products', { kind: 'CATALOG', productId: p.id, name: p.name, sku: p.sku, unit: p.unit, unitPrice: numStr(p.listPrice), origPrice: '', image: p.image })} />
    </Screen>
  );
}
