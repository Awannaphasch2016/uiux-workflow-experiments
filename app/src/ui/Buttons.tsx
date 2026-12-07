import { forwardRef } from 'react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { cx } from './cx';
import { Icon } from './Icon';
import type { IconName } from './Icon';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  loading?: boolean;
  fullWidth?: boolean;
  /** Leading icon (decorative). */
  icon?: IconName;
}

export function Spinner({ className }: { className?: string }) {
  return <span aria-hidden className={cx('ui-spinner', className)} />;
}

/** 52px tall, 3px radius. primary = ink fill, secondary = outline, ghost = text, danger = seal outline/fill. */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', loading = false, fullWidth, icon, className, children, disabled, type = 'button', onClick, ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={cx('ui-btn', `ui-btn--${variant}`, fullWidth && 'ui-btn--full', loading && 'is-loading', className)}
      disabled={disabled}
      aria-disabled={loading || undefined}
      aria-busy={loading || undefined}
      onClick={loading ? undefined : onClick}
      {...rest}
    >
      {loading ? <Spinner /> : icon ? <Icon name={icon} size={20} /> : null}
      <span>{children}</span>
    </button>
  );
});

export interface ButtonLinkProps {
  to: string;
  variant?: ButtonVariant;
  fullWidth?: boolean;
  icon?: IconName;
  children: ReactNode;
  className?: string;
}

/** Router link that looks like a Button. */
export function ButtonLink({ to, variant = 'primary', fullWidth, icon, children, className }: ButtonLinkProps) {
  return (
    <Link to={to} className={cx('ui-btn', `ui-btn--${variant}`, fullWidth && 'ui-btn--full', className)}>
      {icon && <Icon name={icon} size={20} />}
      <span>{children}</span>
    </Link>
  );
}

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: IconName;
  /** Accessible name (required: icon-only control). */
  label: string;
  variant?: 'plain' | 'outline' | 'ink';
  size?: number;
}

/** 44x44 touch target icon button. */
export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { icon, label, variant = 'plain', size = 24, className, type = 'button', ...rest },
  ref,
) {
  return (
    <button ref={ref} type={type} aria-label={label} className={cx('ui-iconbtn', `ui-iconbtn--${variant}`, className)} {...rest}>
      <Icon name={icon} size={size} tone={variant === 'ink' ? 'on-ink' : 'ink'} />
    </button>
  );
});

export function LoadMore({ onClick, loading, children = 'โหลดเพิ่ม' }: { onClick: () => void; loading?: boolean; children?: ReactNode }) {
  return (
    <div className="ui-loadmore">
      <Button variant="secondary" onClick={onClick} loading={loading}>
        {children}
      </Button>
    </div>
  );
}

export function BottomActionBar({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx('ui-bottombar', className)}>{children}</div>;
}
