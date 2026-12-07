import { createContext, useCallback, useContext, useEffect, useId, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { cx } from './cx';
import { Button } from './Buttons';
import { IconButton } from './Buttons';

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

export interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children?: ReactNode;
  /** Footer buttons. */
  actions?: ReactNode;
  /** Allow closing via Esc / backdrop (default true). */
  dismissible?: boolean;
}

/** Modal dialog: focus moves in, Tab is trapped, Esc closes, focus returns to the opener. */
export function Dialog({ open, onClose, title, children, actions, dismissible = true }: DialogProps) {
  const ref = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    const node = ref.current;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const first = node?.querySelector<HTMLElement>('[data-autofocus]') ?? node?.querySelector<HTMLElement>(FOCUSABLE) ?? node;
    first?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && dismissible) { e.stopPropagation(); closeRef.current(); return; }
      if (e.key !== 'Tab' || !node) return;
      const items = Array.from(node.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (items.length === 0) { e.preventDefault(); return; }
      const a = items[0], z = items[items.length - 1];
      if (e.shiftKey && (document.activeElement === a || document.activeElement === node)) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    };
    document.addEventListener('keydown', onKey, true);
    return () => {
      document.removeEventListener('keydown', onKey, true);
      document.body.style.overflow = prevOverflow;
      opener?.focus?.();
    };
  }, [open, dismissible]);

  if (!open) return null;
  return createPortal(
    <div className="ui-backdrop" onMouseDown={(e) => { if (dismissible && e.target === e.currentTarget) onClose(); }}>
      <div ref={ref} role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1} className="ui-dialog">
        <div className="ui-dialog__head">
          <h2 id={titleId} className="t-display-m">{title}</h2>
          {dismissible && <IconButton icon="plus" label="ปิด" className="ui-dialog__close" onClick={onClose} />}
        </div>
        <div className="ui-dialog__body t-body-m">{children}</div>
        {actions && <div className="ui-dialog__actions">{actions}</div>}
      </div>
    </div>,
    document.body,
  );
}

export interface ConfirmOptions {
  title: string;
  message?: string;
  /** Things being acted on; shown bold so the user sees exactly what is affected. */
  names?: string[];
  confirmLabel: string;
  cancelLabel?: string;
  /** Destructive action: seal-coloured button. */
  danger?: boolean;
}

export interface ConfirmDialogProps extends ConfirmOptions {
  open: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({ open, title, message, names, confirmLabel, cancelLabel = 'ยกเลิก', danger, onConfirm, onCancel }: ConfirmDialogProps) {
  return (
    <Dialog open={open} onClose={onCancel} title={title}
      actions={<>
        <Button variant="secondary" data-autofocus onClick={onCancel}>{cancelLabel}</Button>
        <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm}>{confirmLabel}</Button>
      </>}>
      {message && <p>{message}</p>}
      {names && names.length > 0 && (
        <ul className="ui-confirm__names">{names.map((n) => <li key={n} className="t-label-m">{n}</li>)}</ul>
      )}
    </Dialog>
  );
}

type ToastKind = 'success' | 'error' | 'info';
interface ToastItem { id: number; kind: ToastKind; message: string }
interface ToastApi {
  success: (message: string) => void;
  error: (message: string) => void;
  info: (message: string) => void;
  dismiss: (id: number) => void;
}

const ToastCtx = createContext<ToastApi | null>(null);
const ConfirmCtx = createContext<((o: ConfirmOptions) => Promise<boolean>) | null>(null);

/** useToast().success("บันทึกแล้ว") auto-dismisses after 5 s; .error() stays until dismissed. */
export function useToast(): ToastApi {
  const c = useContext(ToastCtx);
  if (!c) throw new Error('useToast must be used inside <UiProvider>');
  return c;
}

/** const ok = await useConfirm()({ title, names, confirmLabel, danger }) */
export function useConfirm() {
  const c = useContext(ConfirmCtx);
  if (!c) throw new Error('useConfirm must be used inside <UiProvider>');
  return c;
}

export const SUCCESS_TOAST_MS = 5000;

export function UiProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const seq = useRef(0);
  const dismiss = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), []);
  const push = useCallback((kind: ToastKind, message: string) => {
    const id = ++seq.current;
    setToasts((t) => [...t, { id, kind, message }]);
    if (kind !== 'error') window.setTimeout(() => dismiss(id), SUCCESS_TOAST_MS);
  }, [dismiss]);
  const toastApi = useMemo<ToastApi>(() => ({
    success: (m) => push('success', m), error: (m) => push('error', m), info: (m) => push('info', m), dismiss,
  }), [push, dismiss]);

  const [pending, setPending] = useState<{ opts: ConfirmOptions; resolve: (v: boolean) => void } | null>(null);
  const confirm = useCallback((opts: ConfirmOptions) => new Promise<boolean>((resolve) => setPending({ opts, resolve })), []);
  const settle = (v: boolean) => { pending?.resolve(v); setPending(null); };

  const polite = toasts.filter((t) => t.kind !== 'error');
  const errors = toasts.filter((t) => t.kind === 'error');
  const render = (t: ToastItem) => (
    <div key={t.id} className={cx('ui-toast', `ui-toast--${t.kind}`)}>
      <span className="t-body-s">{t.message}</span>
      {t.kind === 'error' && <button type="button" className="ui-toast__close t-label-s" onClick={() => dismiss(t.id)}>ปิด<span className="sr-only">การแจ้งเตือน</span></button>}
    </div>
  );

  return (
    <ToastCtx.Provider value={toastApi}>
      <ConfirmCtx.Provider value={confirm}>
        {children}
        {createPortal(
          <div className="ui-toasts">
            <div role="status" aria-live="polite" aria-atomic="false">{polite.map(render)}</div>
            <div role="alert">{errors.map(render)}</div>
          </div>,
          document.body,
        )}
        {pending && <ConfirmDialog open {...pending.opts} onConfirm={() => settle(true)} onCancel={() => settle(false)} />}
      </ConfirmCtx.Provider>
    </ToastCtx.Provider>
  );
}
