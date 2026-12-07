import { useRef, useState, type FormEvent } from 'react';
import {
  WAREHOUSE_NAME, WAREHOUSES, addChannel, addUnit, can, deleteChannel, deleteUnit, getSettings, setUnitDecimals, updateBusinessSettings,
  updateChannel, updateSystemSettings, type Channel, type Settings as SettingsT, type Warehouse,
} from '../../domain';
import { run, useDB } from '../../state/db';
import { DomainErrorPage, ForbiddenPage } from '../../app/ErrorPages';
import { Screen } from '../../app/Screen';
import { useCtx } from '../../app/session';
import {
  Banner, Button, Dialog, EmptyState, IconButton, NumberField, Pad, SegmentedToggle, Sheet, Stack, Tabs, Tag, TextArea, TextField, TopBar, useConfirm, useToast,
} from '../../ui';
import { ErrorSummary } from '../common/parts';
import { focusFirstError, parseError, readFileDataUrl, toNum, type FieldErrors } from '../common/util';

type TabId = 'business' | 'channels' | 'units' | 'system';

/** S-12 ตั้งค่า (COM-06, Admin) */
export default function Settings() {
  const db = useDB();
  const ctx = useCtx();
  const [tab, setTab] = useState<TabId>('business');
  if (!can(ctx.user, 'P18')) return <ForbiddenPage />;
  let st: SettingsT;
  try { st = getSettings(db, ctx); } catch (e) { return <DomainErrorPage error={e} />; }
  return (
    <Screen title="ตั้งค่า" header={<TopBar title="ตั้งค่า" backTo="/more" />}>
      <Tabs label="หมวดการตั้งค่า" idPrefix="set" value={tab} onChange={(v) => setTab(v as TabId)}
        items={[{ id: 'business', label: 'ข้อมูลธุรกิจ' }, { id: 'channels', label: 'ช่องทางขาย' }, { id: 'units', label: 'หน่วย' }, { id: 'system', label: 'ระบบ' }]} />
      <div role="tabpanel" aria-labelledby={`set-tab-${tab}`}>
        {tab === 'business' && <Business st={st} />}
        {tab === 'channels' && <Channels st={st} />}
        {tab === 'units' && <Units st={st} />}
        {tab === 'system' && <System st={st} />}
      </div>
    </Screen>
  );
}

// ---------------------------------------------------------------- business
function LogoField({ label, value, onChange, error }: { label: string; value: string | null; onChange: (v: string | null) => void; error?: string }) {
  const ref = useRef<HTMLInputElement>(null);
  const [err, setErr] = useState('');
  const pick = async (f?: File) => {
    if (!f) return;
    if (f.type !== 'image/png') return setErr('โลโก้ต้องเป็นไฟล์ PNG');
    if (f.size > 2 * 1024 * 1024) return setErr('โลโก้ต้องไม่เกิน 2 MB');
    setErr('');
    onChange(await readFileDataUrl(f));
  };
  return (
    <div className="ui-field">
      <span className="ui-field__label t-caption">{label}</span>
      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        <span className="ui-thumb" style={{ width: 64, height: 64, background: label.includes('เข้ม') ? 'var(--color-ink)' : undefined }}>
          {value ? <img src={value} alt={label} style={{ objectFit: 'contain' }} /> : <span className="t-caption" style={{ color: 'var(--color-ink-3)' }}>ไม่มี</span>}
        </span>
        <input ref={ref} type="file" accept="image/png" hidden aria-label={label} onChange={(e) => { void pick(e.target.files?.[0]); e.target.value = ''; }} />
        <Button variant="secondary" onClick={() => ref.current?.click()}>{value ? 'เปลี่ยน' : 'เลือกไฟล์ PNG'}</Button>
        {value && <Button variant="ghost" onClick={() => onChange(null)}>ลบ</Button>}
      </div>
      {(err || error) && <p className="ui-field__error t-caption">{err || error}</p>}
      <p className="ui-field__hint t-caption">PNG ไม่เกิน 2 MB</p>
    </div>
  );
}

function Business({ st }: { st: SettingsT }) {
  const ctx = useCtx();
  const toast = useToast();
  const [wh, setWh] = useState<Warehouse>(ctx.warehouse);
  return (
    <Pad>
      <Stack gap={12}>
        <SegmentedToggle<Warehouse> legend="ธุรกิจ" name="set-wh" value={wh} onChange={setWh}
          options={WAREHOUSES.map((w) => ({ value: w, label: WAREHOUSE_NAME[w] }))} />
        <BusinessForm key={wh} wh={wh} st={st} onSaved={() => toast.success('บันทึกแล้ว')} />
      </Stack>
    </Pad>
  );
}

function BusinessForm({ wh, st, onSaved }: { wh: Warehouse; st: SettingsT; onSaved: () => void }) {
  const ctx = useCtx();
  const b = st.business[wh];
  const [f, setF] = useState({
    issuerName: b.issuerName, taxId: b.taxId, address: b.address, phone: b.phone, bankText: b.bankText, terms: b.terms,
    defaultValidityDays: String(b.defaultValidityDays), privacyNotice: b.privacyNotice,
  });
  const [logoLight, setLogoLight] = useState<string | null>(b.logoLight);
  const [logoDark, setLogoDark] = useState<string | null>(b.logoDark);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f) => (v: string) => setF((s) => ({ ...s, [k]: v }));
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const days = toNum(f.defaultValidityDays);
    if (Number.isNaN(days)) { setErrors({ defaultValidityDays: 'จำนวนวันต้องอยู่ระหว่าง 1–180' }); focusFirstError(); return; }
    setBusy(true); setErrors({});
    await new Promise((r) => window.setTimeout(r, 0));
    try {
      run((d) => updateBusinessSettings(d, ctx, wh, { ...f, defaultValidityDays: days, logoLight, logoDark }));
      onSaved();
    } catch (x) {
      const p = parseError(x);
      setErrors(Object.keys(p.fields).length ? p.fields : { _: p.message }); focusFirstError();
    } finally { setBusy(false); }
  };
  return (
    <form onSubmit={submit} noValidate>
      <Stack gap={14}>
        <ErrorSummary errors={errors} />
        <TextField label="ชื่อผู้ออกเอกสาร" value={f.issuerName} maxLength={120} error={errors.issuerName} onChange={(e) => set('issuerName')(e.target.value)} />
        <TextField label="เลขประจำตัวผู้เสียภาษี 13 หลัก" mono inputMode="numeric" value={f.taxId} maxLength={13} error={errors.taxId} onChange={(e) => set('taxId')(e.target.value.replace(/\D/g, ''))} />
        <TextArea label="ที่อยู่" rows={2} value={f.address} maxLength={300} error={errors.address} onChange={(e) => set('address')(e.target.value)} />
        <TextField label="เบอร์โทร" inputMode="tel" value={f.phone} maxLength={30} error={errors.phone} onChange={(e) => set('phone')(e.target.value)} />
        <LogoField label="โลโก้ (พื้นสว่าง)" value={logoLight} onChange={setLogoLight} error={errors.logoLight} />
        <LogoField label="โลโก้ (พื้นเข้ม)" value={logoDark} onChange={setLogoDark} error={errors.logoDark} />
        <TextArea label="ข้อมูลโอนเงิน" rows={3} value={f.bankText} maxLength={500} error={errors.bankText} hint="ไม่เกิน 500 ตัวอักษร" onChange={(e) => set('bankText')(e.target.value)} />
        <TextArea label="เงื่อนไข" rows={4} value={f.terms} maxLength={2000} error={errors.terms} hint="ไม่เกิน 2,000 ตัวอักษร" onChange={(e) => set('terms')(e.target.value)} />
        <NumberField label="จำนวนวันที่ใบเสนอราคามีผล (1–180)" suffix="วัน" inputMode="numeric" value={f.defaultValidityDays} error={errors.defaultValidityDays} onChange={set('defaultValidityDays')} />
        <TextArea label="ประกาศความเป็นส่วนตัว (PDPA)" rows={5} value={f.privacyNotice} maxLength={2000} error={errors.privacyNotice} hint="แสดงท้ายหน้าลิงก์ลูกค้าและลิงก์ช่าง ไม่เกิน 2,000 ตัวอักษร" onChange={(e) => set('privacyNotice')(e.target.value)} />
        <Button type="submit" fullWidth loading={busy} disabled={busy}>บันทึก</Button>
      </Stack>
    </form>
  );
}

// ---------------------------------------------------------------- channels
function Channels({ st }: { st: SettingsT }) {
  const ctx = useCtx();
  const toast = useToast();
  const confirm = useConfirm();
  const [edit, setEdit] = useState<Channel | 'new' | null>(null);
  const [name, setName] = useState('');
  const [fee, setFee] = useState('0');
  const [en, setEn] = useState<Record<Warehouse, boolean>>({ BS: true, LM: false });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [busy, setBusy] = useState(false);
  const open = (c: Channel | 'new') => {
    setEdit(c); setErrors({});
    if (c === 'new') { setName(''); setFee('0'); setEn({ BS: true, LM: false }); }
    else { setName(c.name); setFee(String(c.defaultFeePct)); setEn({ ...c.enabled }); }
  };
  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (busy || !edit) return;
    const feeN = toNum(fee);
    if (Number.isNaN(feeN)) return setErrors({ defaultFeePct: 'กรุณากรอกค่าธรรมเนียม 0–100' });
    setBusy(true);
    await new Promise((r) => window.setTimeout(r, 0));
    try {
      const input = { name, defaultFeePct: feeN, enabled: en };
      if (edit === 'new') run((d) => addChannel(d, ctx, input)); else { const id = edit.id; run((d) => updateChannel(d, ctx, id, input)); }
      toast.success('บันทึกแล้ว'); setEdit(null);
    } catch (x) { const p = parseError(x); setErrors(Object.keys(p.fields).length ? p.fields : { _: p.message }); } finally { setBusy(false); }
  };
  const remove = async (c: Channel) => {
    const ok = await confirm({ title: 'ลบช่องทางขาย?', names: [c.name], confirmLabel: 'ลบช่องทาง', danger: true });
    if (!ok) return;
    try { run((d) => deleteChannel(d, ctx, c.id)); toast.success('บันทึกแล้ว'); } catch (x) { toast.error(parseError(x).message); }
  };
  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px 8px 20px' }}>
        <p className="t-body-s" style={{ color: 'var(--color-ink-2)' }}>การเปลี่ยนแปลงมีผลกับออเดอร์ใหม่เท่านั้น</p>
        <IconButton icon="plus" label="เพิ่มช่องทางขาย" onClick={() => open('new')} />
      </div>
      {st.channels.length === 0 ? <EmptyState icon="doc" title="ยังไม่มีช่องทางขาย" action={<Button onClick={() => open('new')}>เพิ่มช่องทางขาย</Button>} /> : (
        <ul>
          {st.channels.map((c) => (
            <li key={c.id} className="ui-row" style={{ alignItems: 'center', gap: 8 }}>
              <button type="button" onClick={() => open(c)} style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
                <span className="t-label-m" style={{ display: 'block' }}>{c.name}</span>
                <span className="t-caption" style={{ color: 'var(--color-ink-2)' }}>ค่าธรรมเนียม {c.defaultFeePct}% · {WAREHOUSES.filter((w) => c.enabled[w]).map((w) => WAREHOUSE_NAME[w]).join(', ') || 'ปิดใช้งาน'}</span>
              </button>
              <Button variant="ghost" onClick={() => remove(c)}>ลบ<span className="sr-only"> {c.name}</span></Button>
            </li>
          ))}
        </ul>
      )}
      <Dialog open={!!edit} onClose={() => setEdit(null)} title={edit === 'new' ? 'เพิ่มช่องทางขาย' : 'แก้ไขช่องทางขาย'}>
        <form onSubmit={save} noValidate><Stack gap={12}>
          {errors._ && <Banner tone="error">{errors._}</Banner>}
          <TextField label="ชื่อช่องทาง" required maxLength={30} value={name} error={errors.name} data-autofocus onChange={(e) => setName(e.target.value)} />
          <NumberField label="ค่าธรรมเนียมตั้งต้น" suffix="%" value={fee} error={errors.defaultFeePct} onChange={setFee} />
          <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
            <legend className="t-caption" style={{ color: 'var(--color-ink-3)' }}>เปิดใช้งานในคลัง</legend>
            {WAREHOUSES.map((w) => (
              <label key={w} style={{ display: 'flex', gap: 10, alignItems: 'center', minHeight: 44 }}>
                <input type="checkbox" checked={en[w]} onChange={(e) => setEn((s) => ({ ...s, [w]: e.target.checked }))} style={{ width: 20, height: 20 }} />
                <span>{WAREHOUSE_NAME[w]}</span>
              </label>
            ))}
          </fieldset>
          <div style={{ display: 'flex', gap: 12 }}><Button variant="secondary" onClick={() => setEdit(null)}>ยกเลิก</Button><Button type="submit" loading={busy} disabled={busy}>บันทึก</Button></div>
        </Stack></form>
      </Dialog>
    </>
  );
}

// ---------------------------------------------------------------- units
function Units({ st }: { st: SettingsT }) {
  const ctx = useCtx();
  const toast = useToast();
  const confirm = useConfirm();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [dec, setDec] = useState(false);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const add = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (!name.trim()) return setErr('กรุณากรอกชื่อหน่วย');
    setBusy(true);
    await new Promise((r) => window.setTimeout(r, 0));
    try { run((d) => addUnit(d, ctx, { name, decimals: dec })); toast.success('บันทึกแล้ว'); setOpen(false); setName(''); setDec(false); }
    catch (x) { setErr(parseError(x).message); } finally { setBusy(false); }
  };
  const toggle = (n: string, d: boolean) => { try { run((db) => setUnitDecimals(db, ctx, n, d)); toast.success('บันทึกแล้ว'); } catch (x) { toast.error(parseError(x).message); } };
  const remove = async (n: string) => {
    const ok = await confirm({ title: 'ลบหน่วย?', names: [n], confirmLabel: 'ลบหน่วย', danger: true });
    if (!ok) return;
    try { run((d) => deleteUnit(d, ctx, n)); toast.success('บันทึกแล้ว'); } catch (x) { toast.error(parseError(x).message); }
  };
  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'flex-end', padding: '8px 12px 8px 20px' }}>
        <IconButton icon="plus" label="เพิ่มหน่วย" onClick={() => { setOpen(true); setErr(''); }} />
      </div>
      <ul>
        {st.units.map((u) => (
          <li key={u.name} className="ui-row" style={{ alignItems: 'center', gap: 8 }}>
            <span style={{ flex: 1, minWidth: 0 }}>
              <span className="t-label-m">{u.name}</span>{' '}
              <Tag>{u.decimals ? 'ใช้ทศนิยม' : 'จำนวนเต็ม'}</Tag>
            </span>
            <Button variant="ghost" onClick={() => toggle(u.name, !u.decimals)}>สลับทศนิยม<span className="sr-only"> {u.name}</span></Button>
            <Button variant="ghost" onClick={() => remove(u.name)}>ลบ<span className="sr-only"> {u.name}</span></Button>
          </li>
        ))}
      </ul>
      <Dialog open={open} onClose={() => setOpen(false)} title="เพิ่มหน่วย">
        <form onSubmit={add} noValidate><Stack gap={12}>
          <TextField label="ชื่อหน่วย" required maxLength={20} value={name} error={err} data-autofocus onChange={(e) => { setName(e.target.value); setErr(''); }} />
          <label style={{ display: 'flex', gap: 10, alignItems: 'center', minHeight: 44 }}>
            <input type="checkbox" checked={dec} onChange={(e) => setDec(e.target.checked)} style={{ width: 20, height: 20 }} /><span>ใช้ทศนิยมได้</span>
          </label>
          <div style={{ display: 'flex', gap: 12 }}><Button variant="secondary" onClick={() => setOpen(false)}>ยกเลิก</Button><Button type="submit" loading={busy} disabled={busy}>บันทึก</Button></div>
        </Stack></form>
      </Dialog>
    </>
  );
}

// ---------------------------------------------------------------- system
function System({ st }: { st: SettingsT }) {
  const ctx = useCtx();
  const toast = useToast();
  const [phone, setPhone] = useState(st.system.ownerRecoveryPhone);
  const [email, setEmail] = useState(st.system.ownerRecoveryEmail);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [busy, setBusy] = useState(false);
  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true); setErrors({});
    await new Promise((r) => window.setTimeout(r, 0));
    try { run((d) => updateSystemSettings(d, ctx, { ownerRecoveryPhone: phone, ownerRecoveryEmail: email })); toast.success('บันทึกแล้ว'); }
    catch (x) { const p = parseError(x); setErrors(Object.keys(p.fields).length ? p.fields : { _: p.message }); focusFirstError(); } finally { setBusy(false); }
  };
  return (
    <Pad>
      <form onSubmit={save} noValidate>
        <Stack gap={14}>
          <Sheet title="ช่องทางติดต่อเจ้าของ (กู้คืนแอดมินคนสุดท้าย)">
            <Stack gap={12}>
              <ErrorSummary errors={errors} />
              <TextField label="เบอร์โทรเจ้าของ" inputMode="tel" maxLength={30} value={phone} error={errors.ownerRecoveryPhone} onChange={(e) => setPhone(e.target.value)} />
              <TextField label="อีเมลเจ้าของ" type="email" maxLength={120} value={email} error={errors.ownerRecoveryEmail} onChange={(e) => setEmail(e.target.value)} />
            </Stack>
          </Sheet>
          <Button type="submit" fullWidth loading={busy} disabled={busy}>บันทึก</Button>
        </Stack>
      </form>
    </Pad>
  );
}

