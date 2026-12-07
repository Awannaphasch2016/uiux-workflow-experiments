// Line icons exported from Figma (Ledger · Components › Icons). Files are used as-is.
import back from '../assets/icons/back.svg';
import box from '../assets/icons/box.svg';
import calendar from '../assets/icons/calendar.svg';
import camera from '../assets/icons/camera.svg';
import chart from '../assets/icons/chart.svg';
import check from '../assets/icons/check.svg';
import chevron from '../assets/icons/chevron.svg';
import doc from '../assets/icons/doc.svg';
import download from '../assets/icons/download.svg';
import filter from '../assets/icons/filter.svg';
import home from '../assets/icons/home.svg';
import image from '../assets/icons/image.svg';
import imageThumb from '../assets/icons/image-thumb.svg';
import link from '../assets/icons/link.svg';
import minus from '../assets/icons/minus.svg';
import more from '../assets/icons/more.svg';
import phone from '../assets/icons/phone.svg';
import pin from '../assets/icons/pin.svg';
import plus from '../assets/icons/plus.svg';
import qr from '../assets/icons/qr.svg';
import scan from '../assets/icons/scan.svg';
import search from '../assets/icons/search.svg';
import store from '../assets/icons/store.svg';
import tag from '../assets/icons/tag.svg';
import upload from '../assets/icons/upload.svg';
import navHomeOff from '../assets/icons/nav-home-off.svg';
import navBoxOff from '../assets/icons/nav-box-off.svg';
import navScanOff from '../assets/icons/nav-scan-off.svg';
import navDocOff from '../assets/icons/nav-doc-off.svg';
import navChartOff from '../assets/icons/nav-chart-off.svg';

export const ICONS = {
  back,
  box,
  calendar,
  camera,
  chart,
  check,
  chevron,
  doc,
  download,
  filter,
  home,
  image,
  imageThumb, // ink-3 image glyph used inside thumbnails (ProductRow thumb)
  link,
  minus,
  more,
  phone,
  pin,
  plus,
  qr,
  scan,
  search,
  store,
  tag,
  upload,
  // Inactive (ink-3) variants used by the bottom NavBar
  navHomeOff,
  navBoxOff,
  navScanOff,
  navDocOff,
  navChartOff,
} as const;

export type IconName = keyof typeof ICONS;

/** Decorative by default; pass `label` when the icon is the only content of a control. */
export function Icon({ name, size = 24, label, className }: { name: IconName; size?: number; label?: string; className?: string }) {
  return (
    <img
      src={ICONS[name]}
      width={size}
      height={size}
      alt={label ?? ''}
      aria-hidden={label ? undefined : true}
      className={className}
      style={{ width: size, height: size, flex: 'none' }}
      draggable={false}
    />
  );
}
