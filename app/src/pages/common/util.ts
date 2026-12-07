import { useEffect, useState } from 'react';
import { DomainError } from '../../domain';

/** Parse a user-typed number ("1,250.50"); NaN when empty/invalid. */
export function toNum(s: string): number {
  const t = s.replace(/,/g, '').trim();
  if (t === '' || t === '-' || t === '.') return NaN;
  return Number(t);
}

export function useDebounced<T>(value: T, ms = 300): T {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = window.setTimeout(() => setV(value), ms);
    return () => window.clearTimeout(t);
  }, [value, ms]);
  return v;
}

export type FieldErrors = Record<string, string>;

export interface ParsedError {
  message: string;
  /** field path -> message */
  fields: FieldErrors;
  code?: string;
  domain: boolean;
  error: unknown;
}

/** Normalises anything thrown by a domain action. */
export function parseError(e: unknown): ParsedError {
  if (e instanceof DomainError) {
    const fields: FieldErrors = {};
    if (e.field) fields[e.field] = e.message;
    for (const f of e.fields ?? []) fields[f.field] = f.message;
    return { message: e.message, fields, code: e.code, domain: true, error: e };
  }
  return { message: 'บันทึกไม่สำเร็จ — ข้อมูลอยู่ในหน้านี้', fields: {}, domain: false, error: e };
}

/** Moves focus to the first invalid control (§8.5 Validation: "focus moves to the first error"). */
export function focusFirstError(): void {
  window.setTimeout(() => {
    const el = document.querySelector<HTMLElement>('main [aria-invalid="true"]');
    if (el) el.focus();
    else document.querySelector<HTMLElement>('main [data-error-summary]')?.focus();
  }, 30);
}

export function downloadFile(filename: string, content: string | Blob, mime = 'text/csv;charset=utf-8'): void {
  const blob = content instanceof Blob ? content : new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function readFileText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result ?? ''));
    r.onerror = () => reject(r.error);
    r.readAsText(file, 'utf-8');
  });
}

export function readFileDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result ?? ''));
    r.onerror = () => reject(r.error);
    r.readAsDataURL(file);
  });
}

/** Resize an image file client-side so the longest side is <= max px (JPEG 0.85). */
export function resizeImage(file: File, max = 1600): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const c = canvas.getContext('2d');
      if (!c) { URL.revokeObjectURL(url); reject(new Error('canvas')); return; }
      c.fillStyle = '#fff';
      c.fillRect(0, 0, w, h);
      c.drawImage(img, 0, 0, w, h);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/jpeg', 0.85));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('image')); };
    img.src = url;
  });
}

/** Month list helper: 'YYYY-MM' of the last n months ending at `current`. */
export function recentMonths(current: string, n = 24): string[] {
  const [y, m] = current.split('-').map(Number);
  const out: string[] = [];
  for (let i = 0; i < n; i++) {
    const d = new Date(Date.UTC(y, m - 1 - i, 1));
    out.push(`${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`);
  }
  return out;
}

export const LOW_STOCK = 5;
