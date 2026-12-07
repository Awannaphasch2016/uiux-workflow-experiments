import type { CSSProperties } from 'react';
import { cx } from './cx';
import home from '../assets/icons/home.svg';
import box from '../assets/icons/box.svg';
import scan from '../assets/icons/scan.svg';
import doc from '../assets/icons/doc.svg';
import chart from '../assets/icons/chart.svg';
import plus from '../assets/icons/plus.svg';
import minus from '../assets/icons/minus.svg';
import back from '../assets/icons/back.svg';
import chevron from '../assets/icons/chevron.svg';
import more from '../assets/icons/more.svg';
import search from '../assets/icons/search.svg';
import image from '../assets/icons/image.svg';
import camera from '../assets/icons/camera.svg';
import phone from '../assets/icons/phone.svg';
import pin from '../assets/icons/pin.svg';
import check from '../assets/icons/check.svg';
import filter from '../assets/icons/filter.svg';
import download from '../assets/icons/download.svg';
import upload from '../assets/icons/upload.svg';
import tag from '../assets/icons/tag.svg';
import qr from '../assets/icons/qr.svg';
import link from '../assets/icons/link.svg';
import calendar from '../assets/icons/calendar.svg';
import store from '../assets/icons/store.svg';
import glyphDraft from '../assets/figma/foundations-overview-imgGlyph.svg';
import glyphOpened from '../assets/figma/foundations-overview-imgGlyph1.svg';
import glyphAwaiting from '../assets/figma/foundations-overview-imgGlyph2.svg';
import glyphPaid from '../assets/figma/foundations-overview-imgGlyph3.svg';

const ICONS = {
  home, box, scan, doc, chart, plus, minus, back, chevron, more, search, image, camera,
  phone, pin, check, filter, download, upload, tag, qr, link, calendar, store,
};

export type IconName = keyof typeof ICONS;
export const ICON_NAMES = Object.keys(ICONS) as IconName[];
export type Tone = 'ink' | 'ink-2' | 'ink-3' | 'seal' | 'moss' | 'ochre' | 'on-ink' | 'current';

export interface IconProps {
  name: IconName;
  size?: number;
  tone?: Tone;
  /** Only set when the icon is the sole content of a control and needs a name; otherwise it is decorative. */
  label?: string;
  className?: string;
}

/** Figma Icon/* set (1.5px line). Drawn via CSS mask so the colour follows the token. */
export function Icon({ name, size = 24, tone = 'current', label, className }: IconProps) {
  const url = `url("${ICONS[name]}")`;
  const style: CSSProperties = {
    width: size,
    height: size,
    WebkitMaskImage: url,
    maskImage: url,
    backgroundColor: tone === 'current' ? 'currentColor' : `var(--color-${tone})`,
  };
  return (
    <span
      className={cx('ui-icon', className)}
      style={style}
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
    />
  );
}

/** Seal: 6x6 square of seal red (used as marker / active tab mark / numbered heading). */
export function Seal({ size = 6, className }: { size?: number; className?: string }) {
  return <span aria-hidden className={cx('ui-seal', className)} style={{ width: size, height: size }} />;
}

export type StatusKind = 'draft' | 'opened' | 'awaiting' | 'paid';
export type StatusTone = 'ink' | 'seal' | 'moss' | 'ochre' | 'muted';

const STATUS: Record<StatusKind, { glyph: string; label: string; tone: string }> = {
  draft: { glyph: glyphDraft, label: 'ร่าง', tone: 'muted' },
  opened: { glyph: glyphOpened, label: 'ลูกค้าเปิดลิงก์แล้ว', tone: 'ink' },
  awaiting: { glyph: glyphAwaiting, label: 'รอชำระ', tone: 'ochre' },
  paid: { glyph: glyphPaid, label: 'ได้รับสลิป', tone: 'moss' },
};

export type StatusMarkProps =
  | { status: StatusKind; label?: string; className?: string }
  | { status?: undefined; tone: StatusTone; label: string; className?: string };

/** Status is always conveyed as text; the glyph is decorative. Fill level: empty/dashed, 1/4, 1/2, full. */
export function StatusMark(props: StatusMarkProps) {
  if (props.status) {
    const s = STATUS[props.status];
    return (
      <span className={cx('ui-status', `ui-status--${s.tone}`, `ui-status--${props.status}`, props.className)}>
        <img src={s.glyph} alt="" width={12} height={12} />
        <span>{props.label ?? s.label}</span>
      </span>
    );
  }
  return (
    <span className={cx('ui-status', `ui-status--${props.tone}`, 'ui-status--generic', props.className)}>
      <span aria-hidden className="ui-status__dot" />
      <span>{props.label}</span>
    </span>
  );
}

export type TagTone = 'ink' | 'seal' | 'moss' | 'ochre';

/** Stamp-style outlined label (Tag in Figma: 1px border, 2px radius). */
export function Tag({ tone = 'ink', children, className }: { tone?: TagTone; children: React.ReactNode; className?: string }) {
  return <span className={cx('ui-tag', `ui-tag--${tone}`, className)}>{children}</span>;
}
