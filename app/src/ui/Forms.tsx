import { forwardRef, useId } from 'react';
import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';
import { cx } from './cx';
import { Icon } from './Icon';

interface FieldShellProps {
  id: string;
  label: ReactNode;
  required?: boolean;
  hint?: ReactNode;
  error?: ReactNode;
  className?: string;
  children: ReactNode;
}

function FieldShell({ id, label, required, hint, error, className, children }: FieldShellProps) {
  return (
    <div className={cx('ui-field', error ? 'has-error' : '', className)}>
      <label htmlFor={id} className="ui-field__label t-caption">
        {label}
        {required && <span className="ui-field__req"> (จำเป็น)</span>}
      </label>
      {children}
      {hint && !error && <p id={`${id}-hint`} className="ui-field__hint t-caption">{hint}</p>}
      {error && <p id={`${id}-err`} className="ui-field__error t-caption">{error}</p>}
    </div>
  );
}

function describedBy(id: string, hint: unknown, error: unknown) {
  return error ? `${id}-err` : hint ? `${id}-hint` : undefined;
}

interface BaseFieldProps {
  label: ReactNode;
  required?: boolean;
  hint?: ReactNode;
  error?: ReactNode;
  /** Wrapper class. */
  className?: string;
}

export interface TextFieldProps extends BaseFieldProps, Omit<InputHTMLAttributes<HTMLInputElement>, 'className'> {
  /** Use IBM Plex Mono (IDs, usernames, URLs). */
  mono?: boolean;
}

export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField(
  { label, required, hint, error, className, mono, id: idProp, ...rest }, ref,
) {
  const auto = useId();
  const id = idProp ?? auto;
  return (
    <FieldShell id={id} label={label} required={required} hint={hint} error={error} className={className}>
      <input ref={ref} id={id} required={required} aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, hint, error)} className={cx('ui-input t-body-m', mono && 'ui-input--mono')} {...rest} />
    </FieldShell>
  );
});

export interface TextAreaProps extends BaseFieldProps, Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'className'> {}

export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(function TextArea(
  { label, required, hint, error, className, id: idProp, rows = 3, ...rest }, ref,
) {
  const auto = useId();
  const id = idProp ?? auto;
  return (
    <FieldShell id={id} label={label} required={required} hint={hint} error={error} className={className}>
      <textarea ref={ref} id={id} rows={rows} required={required} aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, hint, error)} className="ui-input ui-textarea t-body-m" {...rest} />
    </FieldShell>
  );
});

export interface SelectOption { value: string; label: string; disabled?: boolean }
export interface SelectProps extends BaseFieldProps, Omit<SelectHTMLAttributes<HTMLSelectElement>, 'className'> {
  options: SelectOption[];
  placeholder?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { label, required, hint, error, className, options, placeholder, id: idProp, ...rest }, ref,
) {
  const auto = useId();
  const id = idProp ?? auto;
  return (
    <FieldShell id={id} label={label} required={required} hint={hint} error={error} className={className}>
      <div className="ui-select">
        <select ref={ref} id={id} required={required} aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, hint, error)} className="ui-input t-body-m" {...rest}>
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((o) => (
            <option key={o.value} value={o.value} disabled={o.disabled}>{o.label}</option>
          ))}
        </select>
        <Icon name="chevron" size={18} tone="ink-3" className="ui-select__chev" />
      </div>
    </FieldShell>
  );
});

export interface NumberFieldProps extends BaseFieldProps, Omit<InputHTMLAttributes<HTMLInputElement>, 'className' | 'type' | 'onChange' | 'value' | 'prefix'> {
  value: string;
  onChange: (value: string) => void;
  /** e.g. "฿" */
  prefix?: string;
  /** e.g. "ชิ้น" */
  suffix?: string;
}

/** Text input with decimal keypad; value is kept as string so partial input ("12.") is not lost. */
export const NumberField = forwardRef<HTMLInputElement, NumberFieldProps>(function NumberField(
  { label, required, hint, error, className, value, onChange, prefix, suffix, id: idProp, inputMode = 'decimal', ...rest }, ref,
) {
  const auto = useId();
  const id = idProp ?? auto;
  return (
    <FieldShell id={id} label={label} required={required} hint={hint} error={error} className={className}>
      <div className="ui-numfield">
        {prefix && <span aria-hidden className="ui-numfield__affix">{prefix}</span>}
        <input ref={ref} id={id} type="text" inputMode={inputMode} autoComplete="off" required={required}
          aria-invalid={error ? true : undefined} aria-describedby={describedBy(id, hint, error)}
          className="ui-input t-body-m t-num ui-numfield__input" value={value}
          onChange={(e) => onChange(e.target.value.replace(/[^0-9.,-]/g, ''))} {...rest} />
        {suffix && <span aria-hidden className="ui-numfield__affix ui-numfield__affix--end">{suffix}</span>}
      </div>
    </FieldShell>
  );
});

export interface DateFieldProps extends BaseFieldProps, Omit<InputHTMLAttributes<HTMLInputElement>, 'className' | 'type'> {}

/** Native date input (value is ISO yyyy-mm-dd). */
export const DateField = forwardRef<HTMLInputElement, DateFieldProps>(function DateField(
  { label, required, hint, error, className, id: idProp, ...rest }, ref,
) {
  const auto = useId();
  const id = idProp ?? auto;
  return (
    <FieldShell id={id} label={label} required={required} hint={hint} error={error} className={className}>
      <input ref={ref} id={id} type="date" required={required} aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, hint, error)} className="ui-input t-body-m" {...rest} />
    </FieldShell>
  );
});

export interface SearchFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'className' | 'type'> {
  /** Accessible label (visually hidden), default "ค้นหา". */
  label?: string;
  className?: string;
}

export const SearchField = forwardRef<HTMLInputElement, SearchFieldProps>(function SearchField(
  { label = 'ค้นหา', className, id: idProp, ...rest }, ref,
) {
  const auto = useId();
  const id = idProp ?? auto;
  return (
    <div className={cx('ui-search', className)}>
      <label htmlFor={id} className="sr-only">{label}</label>
      <Icon name="search" size={20} tone="ink-3" className="ui-search__icon" />
      <input ref={ref} id={id} type="search" enterKeyHint="search" autoComplete="off" className="ui-input ui-search__input t-body-m" {...rest} />
    </div>
  );
});

export interface SegmentedOption<T extends string> { value: T; label: string }

export function SegmentedToggle<T extends string>({
  legend, options, value, onChange, name, className,
}: { legend: string; options: SegmentedOption<T>[]; value: T; onChange: (v: T) => void; name?: string; className?: string }) {
  const auto = useId();
  return (
    <fieldset className={cx('ui-seg', className)}>
      <legend className="sr-only">{legend}</legend>
      {options.map((o) => (
        <label key={o.value} className="ui-seg__opt">
          <input type="radio" name={name ?? auto} value={o.value} checked={o.value === value} onChange={() => onChange(o.value)} className="sr-only" />
          <span className="ui-seg__label t-label-m">{o.label}</span>
        </label>
      ))}
    </fieldset>
  );
}

export interface StepperProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Item name for accessible labels, e.g. "ไฟเส้น LED". */
  label: string;
  className?: string;
}

/** − qty + (P3-01). Buttons are 44px touch targets; centre value is an editable numeric input. */
export function Stepper({ value, onChange, min = 0, max = 9999, step = 1, label, className }: StepperProps) {
  const clamp = (n: number) => Math.min(max, Math.max(min, n));
  return (
    <div role="group" aria-label={label} className={cx('ui-stepper', className)}>
      <button type="button" className="ui-stepper__btn" aria-label={`ลดจำนวน ${label}`} disabled={value <= min} onClick={() => onChange(clamp(value - step))}>
        <Icon name="minus" size={20} />
      </button>
      <input className="ui-stepper__val t-label-m t-num" inputMode="numeric" aria-label={`จำนวน ${label}`} value={value}
        onChange={(e) => { const n = parseInt(e.target.value.replace(/\D/g, ''), 10); onChange(clamp(Number.isNaN(n) ? min : n)); }} />
      <button type="button" className="ui-stepper__btn" aria-label={`เพิ่มจำนวน ${label}`} disabled={value >= max} onClick={() => onChange(clamp(value + step))}>
        <Icon name="plus" size={20} />
      </button>
    </div>
  );
}
