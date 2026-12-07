import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { cx } from './cx';
import { Icon, Seal } from './Icon';
import { Button } from './Buttons';

export interface BannerProps {
  /** success = moss tint block (P2-05); note = ochre left rule (P3-03); info = ink-2 left rule (P3-02); error = seal left rule. */
  tone?: 'success' | 'note' | 'info' | 'error';
  /** Small line above the heading (e.g. a StatusMark). */
  kicker?: ReactNode;
  heading?: ReactNode;
  children?: ReactNode;
  className?: string;
}

export function Banner({ tone = 'info', kicker, heading, children, className }: BannerProps) {
  return (
    <div className={cx('ui-banner', `ui-banner--${tone}`, className)} role={tone === 'error' ? 'alert' : undefined}>
      {kicker && <div className="ui-banner__kicker">{kicker}</div>}
      {heading && <p className="ui-banner__heading t-display-m">{heading}</p>}
      {children && <div className="ui-banner__body t-body-s">{children}</div>}
    </div>
  );
}

export function EmptyState({ title, description, action, icon = 'doc' }: { title: string; description?: string; action?: ReactNode; icon?: 'doc' | 'box' | 'search' | 'image' }) {
  return (
    <div className="ui-empty">
      <span className="ui-empty__mark"><Icon name={icon} size={24} tone="ink-3" /></span>
      <p className="t-label-m">{title}</p>
      {description && <p className="t-body-s ui-empty__desc">{description}</p>}
      {action && <div className="ui-empty__action">{action}</div>}
    </div>
  );
}

export function ErrorState({ message = 'โหลดข้อมูลไม่สำเร็จ', description, onRetry, retrying }: { message?: string; description?: string; onRetry?: () => void; retrying?: boolean }) {
  return (
    <div className="ui-empty ui-empty--error" role="alert">
      <span className="ui-empty__mark ui-empty__mark--error"><Seal size={10} /></span>
      <p className="t-label-m">{message}</p>
      {description && <p className="t-body-s ui-empty__desc">{description}</p>}
      {onRetry && <div className="ui-empty__action"><Button variant="secondary" onClick={onRetry} loading={retrying}>ลองใหม่</Button></div>}
    </div>
  );
}

/** Placeholder rows; appears only after `delay` ms (default 300) to avoid flicker. */
export function Skeleton({ rows = 3, variant = 'row', delay = 300, label = 'กำลังโหลด' }: { rows?: number; variant?: 'row' | 'block'; delay?: number; label?: string }) {
  const [show, setShow] = useState(delay <= 0);
  useEffect(() => {
    if (delay <= 0) return;
    const t = window.setTimeout(() => setShow(true), delay);
    return () => window.clearTimeout(t);
  }, [delay]);
  return (
    <div role="status" aria-busy="true" aria-label={label} className="ui-skel">
      {show && Array.from({ length: rows }, (_, i) =>
        variant === 'block' ? <div key={i} className="ui-skel__block" /> : (
          <div key={i} className="ui-skel__row">
            <span className="ui-skel__thumb" />
            <span className="ui-skel__lines"><span /><span /></span>
          </div>
        ))}
      <span className="sr-only">{label}</span>
    </div>
  );
}
