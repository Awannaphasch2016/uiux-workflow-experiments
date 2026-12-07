import { useCallback, useEffect, useId, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import QRCode from 'qrcode';
import {
  DomainError, MSG, eraseRecord, fmtBaht, searchProducts, type ErasableKind, type ProductView, type QuotationStatus,
} from '../../../domain';
import { run, useDB } from '../../../state/db';
import { useCtx } from '../../../app/session';
import {
  Banner, Button, Dialog, Icon, SearchField, StatusMark, Stack, TextArea, Thumb, useConfirm, useToast,
} from '../../../ui';
import type { StatusKind, StatusTone } from '../../../ui';
import './parts.css';

// ------------------------------------------------------------------ errors
export type FieldErrors = Record<string, string>;
export interface ParsedError { message: string; fields: FieldErrors; code?: string; shortages?: DomainError['shortages'] }

export function parseError(e: unknown): ParsedError {
  if (e instanceof DomainError) {
    const fields: FieldErrors = {};
    for (const f of e.fields ?? []) if (!fields[f.field]) fields[f.field] = f.message;
    if (e.field && !fields[e.field]) fields[e.field] = e.message;
    return { message: e.message, fields, code: e.code, shortages: e.shortages };
  }
  return { message: 'เกิดข้อผิดพลาด กรุณาลองใหม่', fields: {} };
}

/** Moves focus to the first invalid control (or the summary) after the DOM updated. */
export function focusFirstError(): void {
  window.setTimeout(() => {
    const el = document.querySelector<HTMLElement>('[aria-invalid="true"]') ?? document.getElementById('error-summary');
    el?.focus();
  }, 30);
}

/** Summary at the top of a form (§8.5 Validation). */
export function ErrorSummary({ message, fields, extra }: { message?: string; fields?: FieldErrors; extra?: ReactNode }) {
  const list = Object.values(fields ?? {});
  if (!message && list.length === 0 && !extra) return null;
  const uniq = Array.from(new Set(list));
  return (
    <div id="error-summary" tabIndex={-1} className="parts-summary">
      <Banner tone="error" heading={uniq.length > 1 ? 'กรุณาตรวจสอบข้อมูล' : undefined}>
        {uniq.length > 1 ? <ul className="parts-summary__list">{uniq.map((m) => <li key={m}>{m}</li>)}</ul> : <p>{message ?? uniq[0]}</p>}
        {extra}
      </Banner>
    </div>
  );
}

// ------------------------------------------------------------------ async action
export function useBusy() {
  const [busy, setBusy] = useState(false);
  const exec = useCallback(async <T,>(fn: () => T | Promise<T>): Promise<{ ok: true; value: T } | { ok: false; error: unknown }> => {
    setBusy(true);
    try {
      await Promise.resolve();
      return { ok: true, value: await fn() };
    } catch (error) {
      return { ok: false, error };
    } finally {
      setBusy(false);
    }
  }, []);
  return { busy, exec };
}

// ------------------------------------------------------------------ leave guard (§8.2 unsaved changes)
export function useLeaveGuard(dirty: boolean, message = 'ยังไม่ได้บันทึก ออกจากหน้านี้?') {
  const confirm = useConfirm();
  const navigate = useNavigate();
  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [dirty]);
  useEffect(() => {
    if (!dirty) return;
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!a || (a.target && a.target !== '_self')) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname + url.search === location.pathname + location.search) return;
      e.preventDefault();
      e.stopPropagation();
      void confirm({ title: 'ออกจากหน้านี้?', message, confirmLabel: 'ออกจากหน้านี้', cancelLabel: 'อยู่ต่อ', danger: true })
        .then((ok) => { if (ok) navigate(url.pathname + url.search + url.hash); });
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [dirty, confirm, navigate, message]);
  /** For back buttons: resolves true when leaving is fine. */
  return useCallback(async (): Promise<boolean> => (!dirty ? true : confirm({ title: 'ออกจากหน้านี้?', message, confirmLabel: 'ออกจากหน้านี้', cancelLabel: 'อยู่ต่อ', danger: true })), [dirty, confirm, message]);
}

// ------------------------------------------------------------------ clipboard / QR
export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch { /* fall through */ }
  return false;
}

export function QrImage({ value, size = 168, label = 'QR code ลิงก์' }: { value: string; size?: number; label?: string }) {
  const [src, setSrc] = useState('');
  useEffect(() => {
    let live = true;
    QRCode.toDataURL(value, { margin: 1, width: size * 2, errorCorrectionLevel: 'M' }).then((u) => { if (live) setSrc(u); }).catch(() => { if (live) setSrc(''); });
    return () => { live = false; };
  }, [value, size]);
  if (!src) return <span className="parts-qr parts-qr--empty" style={{ width: size, height: size }} aria-hidden />;
  return <img className="parts-qr" src={src} width={size} height={size} alt={label} />;
}

export const absoluteUrl = (path: string): string => `${window.location.origin}${path}`;

/** Link box: URL in a selectable field + copy + QR (+ regenerate). Clipboard unavailable → URL stays selected (QTN-05.2). */
export function LinkBox({ path, title, caption, onRegenerate, regenerateLabel = 'สร้างลิงก์ใหม่', busy }: {
  path: string; title: string; caption?: string; onRegenerate?: () => void; regenerateLabel?: string; busy?: boolean;
}) {
  const url = absoluteUrl(path);
  const toast = useToast();
  const ref = useRef<HTMLInputElement>(null);
  const [qr, setQr] = useState(false);
  const copy = async () => {
    if (await copyText(url)) toast.success('คัดลอกลิงก์แล้ว');
    else {
      ref.current?.focus();
      ref.current?.select();
      toast.info('คัดลอกอัตโนมัติไม่ได้ ข้อความถูกเลือกไว้แล้ว กรุณาคัดลอกเอง');
    }
  };
  return (
    <section className="ui-sheet parts-linkbox" aria-label={title}>
      <h2 className="t-overline">{title}</h2>
      <div className="parts-linkbox__field">
        <Icon name="link" size={18} tone="ink-2" />
        <input ref={ref} readOnly aria-label={`${title} (URL)`} className="parts-linkbox__input t-mono-id-strong" value={url} onFocus={(e) => e.currentTarget.select()} />
      </div>
      {caption && <p className="t-caption parts-muted">{caption}</p>}
      <div className="parts-linkbox__actions">
        <Button variant="secondary" icon="link" onClick={copy}>คัดลอกลิงก์</Button>
        <Button variant="secondary" icon="qr" onClick={() => setQr((v) => !v)} aria-expanded={qr}>{qr ? 'ซ่อน QR' : 'แสดง QR'}</Button>
      </div>
      {qr && <div className="parts-linkbox__qr"><QrImage value={url} /></div>}
      {onRegenerate && <Button variant="ghost" onClick={onRegenerate} loading={busy}>{regenerateLabel}</Button>}
    </section>
  );
}

// ------------------------------------------------------------------ dialogs
export function ReasonDialog({ open, title, message, label = 'เหตุผล', confirmLabel, danger, maxLength = 200, onClose, onSubmit, children }: {
  open: boolean; title: string; message?: ReactNode; label?: string; confirmLabel: string; danger?: boolean; maxLength?: number;
  onClose: () => void; onSubmit: (reason: string) => void | Promise<void>; children?: ReactNode;
}) {
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const { busy, exec } = useBusy();
  useEffect(() => { if (open) { setReason(''); setError(''); } }, [open]);
  const submit = async () => {
    if (!reason.trim()) { setError('กรุณากรอกเหตุผล'); return; }
    const r = await exec(() => onSubmit(reason.trim()));
    if (r.ok) onClose();
    else setError(parseError(r.error).message);
  };
  return (
    <Dialog open={open} onClose={onClose} title={title}
      actions={<>
        <Button variant="secondary" onClick={onClose} disabled={busy}>ยกเลิก</Button>
        <Button variant={danger ? 'danger' : 'primary'} onClick={submit} loading={busy}>{confirmLabel}</Button>
      </>}>
      <Stack gap={12}>
        {message && <div>{message}</div>}
        {children}
        <TextArea label={label} required value={reason} maxLength={maxLength} data-autofocus error={error || undefined}
          onChange={(e) => { setReason(e.target.value); setError(''); }} />
      </Stack>
    </Dialog>
  );
}

/** Catalog picker (current warehouse): search by name / SKU / group; picking returns the live product (QTN-04, SRV-01). */
export function ProductPicker({ open, onClose, onPick, title = 'เลือกสินค้าจากสต็อก' }: {
  open: boolean; onClose: () => void; onPick: (p: ProductView) => void; title?: string;
}) {
  const db = useDB();
  const ctx = useCtx();
  const [q, setQ] = useState('');
  useEffect(() => { if (open) setQ(''); }, [open]);
  const res = open ? searchProducts(db, ctx, q) : { items: [] as ProductView[], emptyMessage: null };
  return (
    <Dialog open={open} onClose={onClose} title={title} actions={<Button variant="secondary" onClick={onClose}>ปิด</Button>}>
      <Stack gap={8}>
        <SearchField label="ค้นหาสินค้า" placeholder="ชื่อ หรือ SKU" value={q} onChange={(e) => setQ(e.target.value)} data-autofocus />
        {!q.trim() && <p className="t-caption parts-muted">พิมพ์ชื่อหรือ SKU เพื่อค้นหา</p>}
        {q.trim() && res.items.length === 0 && <p className="t-body-s" role="status">{res.emptyMessage ?? 'ไม่พบสินค้า'}</p>}
        <ul className="parts-picklist">
          {res.items.map((p) => (
            <li key={p.id}>
              <button type="button" className="parts-pick" onClick={() => { onPick(p); onClose(); }}>
                <Thumb src={p.image ?? undefined} size={44} />
                <span className="parts-pick__main">
                  <span className="t-label-m">{p.name}</span>
                  <span className="t-mono-id parts-muted">{p.sku} · {p.groupName}</span>
                </span>
                <span className="t-num t-label-s">{fmtBaht(p.listPrice)}</span>
              </button>
            </li>
          ))}
        </ul>
      </Stack>
    </Dialog>
  );
}

/** PDPA erase (COM-07.2): confirm dialog naming the record; retention block shown as the exact message. */
export function EraseButton({ kind, id, name, onDone }: { kind: ErasableKind; id: string; name: string; onDone?: () => void }) {
  const ctx = useCtx();
  const confirm = useConfirm();
  const toast = useToast();
  const { busy, exec } = useBusy();
  const go = async () => {
    const ok = await confirm({
      title: 'ลบข้อมูลส่วนบุคคล', message: 'ชื่อ เบอร์โทร ที่อยู่ ลิงก์แผนที่ อีเมลและเลขผู้เสียภาษีจะถูกแทนที่ด้วย "ลบตามคำขอ" รูปภาพและสลิปถูกลบ ลิงก์ถูกยกเลิก (ย้อนกลับไม่ได้)',
      names: [name], confirmLabel: 'ลบข้อมูลส่วนบุคคล', danger: true,
    });
    if (!ok) return;
    const r = await exec(() => run((db) => eraseRecord(db, ctx, { kind, id })));
    if (r.ok) { toast.success('ลบข้อมูลส่วนบุคคลแล้ว'); onDone?.(); }
    else {
      const p = parseError(r.error);
      toast.error(p.message === MSG.retention ? MSG.retention : p.message);
    }
  };
  return <Button variant="ghost" onClick={go} loading={busy}>ลบข้อมูลส่วนบุคคล</Button>;
}

// ------------------------------------------------------------------ status labels
export const QSTATUS_LABEL: Record<QuotationStatus, string> = {
  DRAFT: 'ร่าง', ISSUED: 'รอชำระ', DEPOSIT_PAID: 'ชำระมัดจำแล้ว', PAID: 'ชำระครบ', EXPIRED: 'หมดอายุ', CANCELLED: 'ยกเลิก',
};
export function quotationMark(status: QuotationStatus, hasSlip = false): StatusKind | { tone: StatusTone; label: string } {
  if (status === 'DRAFT') return 'draft';
  if (status === 'ISSUED') return hasSlip ? 'paid' : 'awaiting';
  if (status === 'DEPOSIT_PAID') return { tone: 'moss', label: QSTATUS_LABEL[status] };
  if (status === 'PAID') return { tone: 'moss', label: QSTATUS_LABEL[status] };
  if (status === 'EXPIRED') return { tone: 'muted', label: QSTATUS_LABEL[status] };
  return { tone: 'seal', label: QSTATUS_LABEL[status] };
}
export function QuotationStatusMark({ status, hasSlip }: { status: QuotationStatus; hasSlip?: boolean }) {
  const m = quotationMark(status, hasSlip);
  if (typeof m === 'string') return <StatusMark status={m} label={m === 'paid' ? 'ได้รับสลิป' : QSTATUS_LABEL[status]} />;
  return <StatusMark tone={m.tone} label={m.label} />;
}

// ------------------------------------------------------------------ files / images
export function readAsDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(r.error ?? new Error('read failed'));
    r.readAsDataURL(file);
  });
}

function loadImage(file: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('decode failed')); };
    img.src = url;
  });
}

export const IMAGE_UNSUPPORTED = 'ไม่รองรับไฟล์นี้ กรุณาใช้ JPG หรือ PNG';

/**
 * Resize on the device: long edge <= maxEdge, JPEG, <= maxBytes (SRV-01). Throws IMAGE_UNSUPPORTED when the browser cannot decode it
 * (e.g. HEIC outside Safari, F-14).
 */
export async function resizeToJpeg(file: Blob, maxEdge = 2048, maxBytes = 1024 * 1024): Promise<string> {
  let img: HTMLImageElement;
  try { img = await loadImage(file); } catch { throw new Error(IMAGE_UNSUPPORTED); }
  let w = img.naturalWidth;
  let h = img.naturalHeight;
  const scale = Math.min(1, maxEdge / Math.max(w, h));
  w = Math.max(1, Math.round(w * scale));
  h = Math.max(1, Math.round(h * scale));
  let q = 0.88;
  for (let i = 0; i < 8; i++) {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const g = canvas.getContext('2d');
    if (!g) throw new Error(IMAGE_UNSUPPORTED);
    g.fillStyle = '#fff';
    g.fillRect(0, 0, w, h);
    g.drawImage(img, 0, 0, w, h);
    const blob: Blob | null = await new Promise((res) => canvas.toBlob(res, 'image/jpeg', q));
    if (!blob) throw new Error(IMAGE_UNSUPPORTED);
    if (blob.size <= maxBytes || i === 7) return readAsDataUrl(blob);
    if (q > 0.5) q -= 0.14;
    else { w = Math.round(w * 0.8); h = Math.round(h * 0.8); }
  }
  throw new Error(IMAGE_UNSUPPORTED);
}

/** Full-screen photo viewer (S-18 photos open full screen; also used in back-office). */
export function PhotoViewer({ photos, index, onClose, noun = 'รูปหน้างาน' }: { photos: { id: string; name: string; dataUrl: string }[]; index: number | null; onClose: () => void; noun?: string }) {
  const ref = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const [i, setI] = useState(index ?? 0);
  useEffect(() => { if (index != null) setI(index); }, [index]);
  useEffect(() => {
    if (index == null) return;
    const opener = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') setI((n) => Math.min(photos.length - 1, n + 1));
      else if (e.key === 'ArrowLeft') setI((n) => Math.max(0, n - 1));
      else if (e.key === 'Tab') { e.preventDefault(); ref.current?.focus(); }
    };
    document.addEventListener('keydown', key);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', key); document.body.style.overflow = prev; opener?.focus?.(); };
  }, [index, onClose, photos.length]);
  if (index == null || !photos[i]) return null;
  return (
    <div className="parts-viewer" role="dialog" aria-modal="true" aria-labelledby={titleId}>
      <div className="parts-viewer__bar">
        <span id={titleId} className="t-label-m">{noun} {i + 1} / {photos.length}</span>
        <button ref={ref} type="button" className="parts-viewer__close t-label-m" onClick={onClose}>ปิด</button>
      </div>
      <img src={photos[i].dataUrl} alt={`${noun} ${i + 1}`} className="parts-viewer__img" />
      {photos.length > 1 && (
        <div className="parts-viewer__nav">
          <Button variant="secondary" disabled={i === 0} onClick={() => setI(i - 1)}>ก่อนหน้า</Button>
          <Button variant="secondary" disabled={i >= photos.length - 1} onClick={() => setI(i + 1)}>ถัดไป</Button>
        </div>
      )}
    </div>
  );
}

export const parseNum = (s: string): number => {
  const t = s.replace(/,/g, '').trim();
  return t === '' ? NaN : Number(t);
};
export const numStr = (n: number): string => (Number.isFinite(n) ? String(n) : '');

/** Sets `<meta name="robots" content="noindex">` while mounted (QTN-05.7). */
export function useNoIndex(): void {
  useEffect(() => {
    const m = document.createElement('meta');
    m.name = 'robots';
    m.content = 'noindex';
    document.head.appendChild(m);
    return () => { m.remove(); };
  }, []);
}

