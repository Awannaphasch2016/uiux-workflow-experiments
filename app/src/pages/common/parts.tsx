import { useEffect, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { Screen } from '../../app/Screen';
import { Banner, Button, TopBar, useConfirm } from '../../ui';
import type { FieldErrors } from './util';
import './common.css';

/** Sub-page: TopBar (back + title) header, no bottom nav (forms with a BottomActionBar). */
export function SubScreen({
  title, backTo, dirty, actions, hideNav = true, wide, children,
}: { title: string; backTo: string; dirty?: boolean; actions?: ReactNode; hideNav?: boolean; wide?: boolean; children: ReactNode }) {
  const nav = useNavigate();
  const confirm = useConfirm();
  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [dirty]);
  const back = async () => {
    if (dirty) {
      const ok = await confirm({ title: 'ออกจากหน้านี้?', message: 'มีข้อมูลที่ยังไม่ได้บันทึก ต้องการออกโดยไม่บันทึกหรือไม่', confirmLabel: 'ออกโดยไม่บันทึก', cancelLabel: 'อยู่ต่อ', danger: true });
      if (!ok) return;
    }
    nav(backTo);
  };
  return (
    <Screen title={title} hideNav={hideNav} wide={wide}
      header={<TopBar title={title} onBack={back} actions={actions} />}>
      {children}
    </Screen>
  );
}

/** §8.5 validation summary at the top of a form. */
export function ErrorSummary({ errors, message }: { errors: FieldErrors; message?: string }) {
  const list = Object.values(errors);
  if (!list.length && !message) return null;
  return (
    <div data-error-summary tabIndex={-1}>
      <Banner tone="error" heading={list.length > 1 ? 'กรุณาตรวจสอบข้อมูล' : undefined}>
        {list.length > 1 ? <ul>{list.map((m, i) => <li key={i}>{m}</li>)}</ul> : (list[0] ?? message)}
      </Banner>
    </div>
  );
}

/** F-03 banner with retry. */
export function SaveFailedBanner({ onRetry, retrying, message = 'บันทึกไม่สำเร็จ — ข้อมูลอยู่ในหน้านี้' }: { onRetry: () => void; retrying?: boolean; message?: string }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <Banner tone="error">{message}</Banner>
      <div><Button variant="secondary" onClick={onRetry} loading={retrying}>ลองใหม่</Button></div>
    </div>
  );
}

/** Small hook: in-flight flag with an async/sync action. */
export function useBusy(): [boolean, <T>(fn: () => T | Promise<T>) => Promise<T | undefined>] {
  const [busy, setBusy] = useState(false);
  const wrap = async <T,>(fn: () => T | Promise<T>): Promise<T | undefined> => {
    if (busy) return undefined;
    setBusy(true);
    try {
      // let the spinner paint before synchronous domain work
      await new Promise((r) => window.setTimeout(r, 0));
      return await fn();
    } finally {
      setBusy(false);
    }
  };
  return [busy, wrap];
}

