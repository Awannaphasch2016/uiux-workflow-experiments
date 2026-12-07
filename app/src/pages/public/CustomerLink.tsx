import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  fmtBaht, fmtDateBE, fmtDateTimeBE, fmtNum, getCustomerLinkView, uploadSlip, validateSlipFile, SLIP_FILE_MESSAGE,
  type CustomerLineView, type CustomerQuotationView,
} from '../../domain';
import { run, useDB } from '../../state/db';
import { PublicLayout } from '../../app/PublicLayout';
import { Banner, Button, ButtonLink, LedgerLine, NumberField, SectionHeader, Sheet, StatusMark, TextField, Thumb } from '../../ui';
import { QrImage, QSTATUS_LABEL, absoluteUrl, quotationMark, readAsDataUrl, resizeToJpeg, useBusy, useNoIndex } from '../qtn/_parts/common';
import './public.css';

const monogram = (s: string) => (Array.from(s.trim())[0] ?? 'L').toUpperCase();
const qtyText = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 2 });

function Lines({ lines }: { lines: CustomerLineView[] }) {
  if (lines.length === 0) return <p className="t-body-s cl-muted cl-none">ไม่มีรายการในส่วนนี้</p>;
  return (
    <ul className="cl-lines">
      {lines.map((l, i) => (
        <li key={i} className="cl-line">
          {l.image !== null && <Thumb src={l.image} size={44} />}
          <span className="cl-line__main">
            <span className="t-label-m">{l.name}</span>
            <span className="t-caption cl-muted">{qtyText(l.qty)} {l.unit} × {fmtNum(l.unitPrice)}{l.discount ? ` · ส่วนลด ${fmtNum(l.discount)}` : ''}</span>
          </span>
          <span className="t-body-m t-num cl-line__amt">{fmtNum(l.amount)}</span>
        </li>
      ))}
    </ul>
  );
}

function SlipForm({ token, onSent }: { token: string; onSent: () => void }) {
  const [file, setFile] = useState<File | null>(null);
  const [fileErr, setFileErr] = useState('');
  const [amount, setAmount] = useState('');
  const [amountErr, setAmountErr] = useState('');
  const [note, setNote] = useState('');
  const [msg, setMsg] = useState<{ ok: boolean; text: string; retry?: boolean } | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const { busy, exec } = useBusy();

  const pick = (f: File | undefined) => {
    setMsg(null);
    if (!f) return;
    const err = validateSlipFile({ name: f.name, mime: f.type, size: f.size }); // on-device check, not counted as an attempt (F-07)
    if (err) { setFile(null); setFileErr(err); if (input.current) input.current.value = ''; return; }
    setFile(f);
    setFileErr('');
  };

  const send = async () => {
    setMsg(null);
    let bad = false;
    if (!file) { setFileErr('กรุณาเลือกไฟล์สลิป'); bad = true; }
    const n = Number(amount.replace(/,/g, ''));
    if (!amount.trim() || !Number.isFinite(n) || n <= 0) { setAmountErr('กรุณากรอกจำนวนเงินที่โอน'); bad = true; }
    if (bad || !file) return;
    const r = await exec(async () => {
      let dataUrl: string;
      let size = file.size;
      let mime = file.type;
      if ((mime === 'image/jpeg' || mime === 'image/png') && file.size > 1024 * 1024) {
        try { dataUrl = await resizeToJpeg(file, 2048, 1024 * 1024); mime = 'image/jpeg'; size = Math.round(dataUrl.length * 0.75); } catch { dataUrl = await readAsDataUrl(file); }
      } else dataUrl = await readAsDataUrl(file);
      return run((d) => uploadSlip(d, { token, file: { name: file.name, mime, size, dataUrl }, amount: n, note }));
    });
    if (!r.ok) { setMsg({ ok: false, text: 'อัปโหลดไม่สำเร็จ กรุณาลองใหม่', retry: true }); return; }
    if (r.value.ok) {
      setMsg({ ok: true, text: r.value.message });
      setFile(null); setAmount(''); setNote(''); setFileErr(''); setAmountErr('');
      if (input.current) input.current.value = '';
      onSent();
    } else {
      setMsg({ ok: false, text: r.value.message });
    }
  };

  return (
    <div id="upload"><Sheet title="แนบสลิปการโอนเงิน">
      <form className="cl-form" onSubmit={(e) => { e.preventDefault(); void send(); }} noValidate>
        <div className={`ui-field ${fileErr ? 'has-error' : ''}`}>
          <label htmlFor="slip-file" className="ui-field__label t-caption">ไฟล์สลิป<span className="ui-field__req"> (จำเป็น)</span></label>
          <input id="slip-file" ref={input} type="file" className="cl-file" accept="image/jpeg,image/png,image/heic,image/heif,application/pdf,.jpg,.jpeg,.png,.heic,.heif,.pdf"
            aria-invalid={fileErr ? true : undefined} aria-describedby="slip-file-hint" onChange={(e) => pick(e.target.files?.[0])} />
          <p id="slip-file-hint" className={`t-caption ${fileErr ? 'ui-field__error' : 'cl-muted'}`}>{fileErr || (file ? `เลือกแล้ว: ${file.name}` : SLIP_FILE_MESSAGE)}</p>
        </div>
        <NumberField label="จำนวนเงินที่โอน" prefix="฿" required value={amount} error={amountErr || undefined} hint="0.01 – 99,999,999.99"
          onChange={(v) => { setAmount(v); setAmountErr(''); }} />
        <TextField label="หมายเหตุ (ถ้ามี)" value={note} maxLength={200} onChange={(e) => setNote(e.target.value)} />
        {msg && (
          <div role={msg.ok ? 'status' : undefined}>
            <Banner tone={msg.ok ? 'success' : 'error'}>
              {msg.text}
              {msg.retry && <p><Button variant="secondary" onClick={() => void send()} loading={busy}>ลองใหม่</Button></p>}
            </Banner>
          </div>
        )}
        <Button type="submit" fullWidth loading={busy}>ส่งสลิป</Button>
      </form>
    </Sheet></div>
  );
}

function Quotation({ v, token }: { v: CustomerQuotationView; token: string }) {
  const vat = v.vatType === 'VAT';
  const mark = quotationMark(v.status);
  const line = typeof navigator !== 'undefined' && /\bLine\//i.test(navigator.userAgent);
  const external = `${window.location.href}${window.location.href.includes('?') ? '&' : '?'}openExternalBrowser=1`;
  const goUpload = () => { const el = document.getElementById('upload'); el?.scrollIntoView({ behavior: 'smooth' }); document.getElementById('slip-file')?.focus({ preventScroll: true }); };
  const [justSent, setJustSent] = useState(false);
  return (
    <>
      {line && (
        <Banner tone="note">ถ้าเปิดจาก LINE แล้วใช้งานบางอย่างไม่ได้ ให้ <a href={external} target="_blank" rel="noreferrer" className="cl-underline">เปิดในเบราว์เซอร์</a></Banner>
      )}
      <div>
        <p className="t-mono-id-strong cl-docno">{v.label}</p>
        <h1 className="t-display-l">ใบเสนอราคา</h1>
        <p className="t-title-client cl-cust">{v.customer.name}</p>
        <p className="cl-status">
          {typeof mark === 'string' ? <StatusMark status={mark} label={QSTATUS_LABEL[v.status]} /> : <StatusMark tone={mark.tone} label={mark.label} />}
        </p>
      </div>
      {v.banner && <Banner tone="error" heading={v.banner} />}
      {v.revisionNotice && <Banner tone="info">{v.revisionNotice}</Banner>}

      <Sheet title="ผู้ออกเอกสาร">
        <dl className="cl-dl t-body-s">
          <dt>ชื่อ</dt><dd>{v.issuer.name}</dd>
          {v.issuer.taxId && <><dt>เลขผู้เสียภาษี</dt><dd className="t-mono-id">{v.issuer.taxId}</dd></>}
          <dt>ที่อยู่</dt><dd>{v.issuer.address}</dd>
          <dt>โทร</dt><dd><a href={`tel:${v.issuer.phone}`} className="cl-underline">{v.issuer.phone}</a></dd>
          <dt>ออกเอกสารครั้งแรก</dt><dd>{fmtDateBE(v.firstIssueDate)}</dd>
          {v.revision > 0 && <><dt>ปรับปรุงเมื่อ</dt><dd>{fmtDateBE(v.revisionDate)}</dd></>}
          <dt>ใช้ได้ถึง</dt><dd>{fmtDateBE(v.validUntil)}</dd>
        </dl>
      </Sheet>
      <Sheet title="ลูกค้า">
        <dl className="cl-dl t-body-s">
          <dt>ชื่อ</dt><dd>{v.customer.name}</dd>
          {v.customer.address && <><dt>ที่อยู่</dt><dd>{v.customer.address}</dd></>}
          {v.customer.phone && <><dt>โทร</dt><dd>{v.customer.phone}</dd></>}
          {v.customer.taxId && <><dt>เลขผู้เสียภาษี</dt><dd className="t-mono-id">{v.customer.taxId}</dd></>}
        </dl>
      </Sheet>

      <Sheet>
        <SectionHeader variant="seal" as="h2">1 ค่าสินค้า</SectionHeader>
        <Lines lines={v.products} />
        <LedgerLine label="รวมค่าสินค้า" value={fmtNum(v.totals.productsSubtotal)} />
        {vat && <LedgerLine label="VAT 7%" value={fmtNum(v.totals.productsVat)} />}
      </Sheet>
      <Sheet>
        <SectionHeader variant="seal" as="h2">2 ค่าติดตั้ง</SectionHeader>
        <Lines lines={v.installation} />
        <LedgerLine label="รวมค่าติดตั้ง" value={fmtNum(v.totals.installationSubtotal)} />
        {vat && <LedgerLine label="VAT 7%" value={fmtNum(v.totals.installationVat)} />}
        {v.whtOn && <LedgerLine variant="deduction" label="หัก ณ ที่จ่าย 3%" value={`−${fmtNum(v.totals.wht)}`} />}
      </Sheet>
      <Sheet>
        <LedgerLine variant="total" label="ยอดชำระ" value={fmtBaht(v.totals.payable)} />
        {v.deposit > 0 && <LedgerLine label="มัดจำที่ต้องชำระ" value={fmtNum(v.deposit)} />}
        <LedgerLine label="ยืนยันรับชำระแล้ว" value={fmtNum(v.confirmedTotal)} />
        <LedgerLine label="คงเหลือ" value={fmtNum(v.balance)} />
      </Sheet>

      {v.terms && <Sheet title="เงื่อนไข"><p className="t-body-s cl-pre">{v.terms}</p></Sheet>}
      {v.bankText && <Sheet title="โอนเงินเข้าบัญชี"><p className="t-body-m cl-pre">{v.bankText}</p></Sheet>}

      <div className="cl-actions">
        {v.canUpload && <Button fullWidth onClick={goUpload}>แนบสลิปการโอนเงิน</Button>}
        {v.canDownloadPdf && <ButtonLink to={`/q/${token}/print`} variant="secondary" fullWidth icon="download">ดาวน์โหลด PDF</ButtonLink>}
      </div>

      {v.canUpload && <SlipForm token={token} onSent={() => setJustSent(true)} />}
      {justSent && <span className="sr-only" role="status">ได้รับสลิปแล้ว รอร้านตรวจสอบ</span>}
      {!v.canUpload && v.status === 'PAID' && <Banner tone="success" heading="ชำระครบแล้ว">ขอบคุณที่ชำระเงิน</Banner>}

      <Sheet title="สลิปของคุณ">
        {v.slips.length === 0 ? <p className="t-body-s cl-muted">ยังไม่มีสลิป</p> : (
          <ul className="cl-slips">
            {v.slips.map((s, i) => (
              <li key={i} className="cl-slip">
                <span className="t-label-m t-num">{fmtBaht(s.amount)}</span>
                <span className="t-caption cl-muted">{fmtDateTimeBE(s.at)}</span>
                <span className="t-body-s">{s.statusText}</span>
              </li>
            ))}
          </ul>
        )}
      </Sheet>

      <Sheet title="QR code ของลิงก์นี้">
        <div className="cl-qr"><QrImage value={absoluteUrl(v.linkPath)} size={132} label="QR code ลิงก์ใบเสนอราคา" /></div>
      </Sheet>
    </>
  );
}

/** S-15 customer link page (QTN-05, QTN-06; anonymous, 360 px readable). */
export default function CustomerLink() {
  const { token = '' } = useParams();
  const db = useDB();
  useNoIndex();
  const v = getCustomerLinkView(db, token);
  const title = v.state === 'ACTIVE' || v.state === 'EXPIRED' ? `ใบเสนอราคา ${v.label}` : 'ใบเสนอราคา';
  useEffect(() => { const p = document.title; document.title = title; return () => { document.title = p; }; }, [title]);

  if (v.state === 'NOT_FOUND') {
    return (
      <PublicLayout brandMark="·" brandName="เอกสารออนไลน์">
        <h1 className="t-display-m">{v.message}</h1>
        <p className="t-body-s cl-muted">ลิงก์อาจถูกยกเลิกหรือหมดอายุ กรุณาติดต่อร้านที่ส่งลิงก์ให้</p>
      </PublicLayout>
    );
  }
  if (v.state === 'CANCELLED') {
    return (
      <PublicLayout brandMark={monogram(v.issuerName)} brandName={v.issuerName.toUpperCase()}>
        <h1 className="t-display-m">{v.message}</h1>
        <p className="t-body-m">{v.issuerName}</p>
        {v.issuerPhone && <p className="t-body-m"><a className="cl-underline" href={`tel:${v.issuerPhone}`}>โทร {v.issuerPhone}</a></p>}
      </PublicLayout>
    );
  }
  return (
    <PublicLayout brandMark={monogram(v.issuer.name)} brandName={v.issuer.name.toUpperCase()}
      footer={<span className="cl-pre cl-foot">{v.privacyNotice}</span>}>
      {v.issuer.logoLight && <img className="cl-logo" src={v.issuer.logoLight} alt={v.issuer.name} />}
      <Quotation v={v} token={token} />
    </PublicLayout>
  );
}
