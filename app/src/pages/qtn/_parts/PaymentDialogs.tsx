import { useEffect, useState } from 'react';
import { recordPayment, today, validateSlipFile, addRefundNote, type PaymentMethod } from '../../../domain';
import { run, useDB } from '../../../state/db';
import { useCtx } from '../../../app/session';
import { Button, DateField, Dialog, NumberField, Select, Stack, TextField } from '../../../ui';
import { parseError, parseNum, readAsDataUrl, useBusy, type FieldErrors } from './common';

/** Dialog: confirm a slip, optionally correcting the amount (QTN-11.3). */
export function ConfirmAmountDialog({ open, claimed, onClose, onSubmit }: {
  open: boolean; claimed: number; onClose: () => void; onSubmit: (amount: number) => void | Promise<void>;
}) {
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');
  const { busy, exec } = useBusy();
  useEffect(() => { if (open) { setAmount(String(claimed)); setError(''); } }, [open, claimed]);
  const submit = async () => {
    const r = await exec(() => onSubmit(parseNum(amount)));
    if (r.ok) onClose();
    else setError(parseError(r.error).message);
  };
  return (
    <Dialog open={open} onClose={onClose} title="ยืนยันรับชำระ"
      actions={<><Button variant="secondary" onClick={onClose} disabled={busy}>ยกเลิก</Button><Button onClick={submit} loading={busy}>ยืนยันรับชำระ</Button></>}>
      <NumberField label="ยอดที่ยืนยัน (แก้ไขได้)" prefix="฿" required value={amount} data-autofocus error={error || undefined}
        hint="0.01 – 99,999,999.99" onChange={(v) => { setAmount(v); setError(''); }} />
    </Dialog>
  );
}

const METHODS: { value: PaymentMethod; label: string }[] = [
  { value: 'TRANSFER', label: 'โอนเงิน' }, { value: 'CASH', label: 'เงินสด' }, { value: 'OTHER', label: 'อื่น ๆ' },
];

/** Admin-entered payment (QTN-11.5, DEC-43). */
export function RecordPaymentDialog({ open, quotationId, balance, onClose, onDone }: {
  open: boolean; quotationId: string; balance: number; onClose: () => void; onDone: (warning: string | null) => void;
}) {
  const db = useDB();
  const ctx = useCtx();
  const [method, setMethod] = useState<PaymentMethod>('TRANSFER');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState('');
  const [note, setNote] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const { busy, exec } = useBusy();
  useEffect(() => {
    if (!open) return;
    setMethod('TRANSFER'); setAmount(balance > 0 ? String(balance) : ''); setDate(today(db)); setNote(''); setFile(null); setErrors({});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  const submit = async () => {
    if (file) {
      const msg = validateSlipFile({ name: file.name, mime: file.type, size: file.size });
      if (msg) { setErrors({ file: msg }); return; }
    }
    const r = await exec(async () => {
      const dataUrl = file ? await readAsDataUrl(file) : null;
      return run((d) => recordPayment(d, ctx, quotationId, {
        method, amount: parseNum(amount), date, note,
        file: file && dataUrl ? { name: file.name, mime: file.type, size: file.size, dataUrl } : null,
      }));
    });
    if (r.ok) { onDone(r.value.warning); onClose(); }
    else { const p = parseError(r.error); setErrors(Object.keys(p.fields).length ? p.fields : { amount: p.message }); }
  };
  return (
    <Dialog open={open} onClose={onClose} title="บันทึกการชำระ"
      actions={<><Button variant="secondary" onClick={onClose} disabled={busy}>ยกเลิก</Button><Button onClick={submit} loading={busy}>บันทึกการชำระ</Button></>}>
      <Stack gap={12}>
        <Select label="วิธีชำระ" required value={method} options={METHODS} error={errors.method} onChange={(e) => setMethod(e.target.value as PaymentMethod)} />
        <NumberField label="จำนวนเงิน" prefix="฿" required value={amount} error={errors.amount} data-autofocus onChange={(v) => { setAmount(v); setErrors({}); }} />
        <DateField label="วันที่ชำระ" required value={date} max={today(db)} error={errors.date} onChange={(e) => setDate(e.target.value)} />
        <div className="ui-field">
          <label className="ui-field__label t-caption" htmlFor="pay-file">ไฟล์แนบ (ถ้ามี)</label>
          <input id="pay-file" type="file" accept="image/jpeg,image/png,image/heic,image/heif,application/pdf" onChange={(e) => { setFile(e.target.files?.[0] ?? null); setErrors({}); }} />
          {errors.file && <p className="ui-field__error t-caption">{errors.file}</p>}
        </div>
        <TextField label="หมายเหตุ" value={note} maxLength={200} error={errors.note} onChange={(e) => setNote(e.target.value)} />
      </Stack>
    </Dialog>
  );
}

/** Refund note on a cancelled quotation (DEC-54). */
export function RefundNoteDialog({ open, quotationId, due, onClose, onDone }: {
  open: boolean; quotationId: string; due: number; onClose: () => void; onDone: () => void;
}) {
  const db = useDB();
  const ctx = useCtx();
  const [amount, setAmount] = useState('');
  const [text, setText] = useState('');
  const [date, setDate] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const { busy, exec } = useBusy();
  useEffect(() => {
    if (open) { setAmount(String(due)); setText(''); setDate(today(db)); setErrors({}); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  const submit = async () => {
    const r = await exec(() => run((d) => addRefundNote(d, ctx, quotationId, { amount: parseNum(amount), text, date })));
    if (r.ok) { onDone(); onClose(); } else { const p = parseError(r.error); setErrors(Object.keys(p.fields).length ? p.fields : { amount: p.message }); }
  };
  return (
    <Dialog open={open} onClose={onClose} title="บันทึกการคืนเงิน"
      actions={<><Button variant="secondary" onClick={onClose} disabled={busy}>ยกเลิก</Button><Button onClick={submit} loading={busy}>บันทึก</Button></>}>
      <Stack gap={12}>
        <NumberField label="จำนวนเงินที่คืน" prefix="฿" required value={amount} error={errors.amount} data-autofocus onChange={(v) => { setAmount(v); setErrors({}); }} />
        <DateField label="วันที่คืนเงิน" value={date} max={today(db)} error={errors.date} onChange={(e) => setDate(e.target.value)} />
        <TextField label="ข้อความ" required value={text} maxLength={200} error={errors.text} onChange={(e) => setText(e.target.value)} />
      </Stack>
    </Dialog>
  );
}
