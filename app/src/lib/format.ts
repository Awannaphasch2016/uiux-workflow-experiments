// Display formatting: THB money, Thai dates (Buddhist era), image resizing.

const nf2 = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const nf0 = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });

/** 31800 → "31,800.00" */
export const money = (n: number) => nf2.format(n);
/** 31800 → "฿31,800.00" ; negative → "−฿300.00" */
export const baht = (n: number) => (n < 0 ? `−฿${money(-n)}` : `฿${money(n)}`);
/** 412300 → "฿412,300" (dashboard figures) */
export const bahtShort = (n: number) => `฿${nf0.format(n)}`;
/** -300 → "−300.00" using a real minus sign, as in the design. */
export const signed = (n: number) => (n < 0 ? `−${money(-n)}` : money(n));
export const int = (n: number) => nf0.format(n);

const TH_MONTHS = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
const TH_DAYS = ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'];
const p2 = (n: number) => String(n).padStart(2, '0');

/** "07/12/2569" */
export const dateSlash = (iso: string) => {
  const d = new Date(iso);
  return `${p2(d.getDate())}/${p2(d.getMonth() + 1)}/${d.getFullYear() + 543}`;
};
/** "07 ธ.ค. 69" */
export const dateShort = (iso: string) => {
  const d = new Date(iso);
  return `${p2(d.getDate())} ${TH_MONTHS[d.getMonth()]} ${String(d.getFullYear() + 543).slice(2)}`;
};
/** "05 ธ.ค. 10:15" */
export const dateTime = (iso: string) => {
  const d = new Date(iso);
  return `${p2(d.getDate())} ${TH_MONTHS[d.getMonth()]} ${p2(d.getHours())}:${p2(d.getMinutes())}`;
};
/** "ส. 13 ธ.ค. 69 · 09:00" */
export const dateLong = (iso: string) => {
  const d = new Date(iso);
  return `${TH_DAYS[d.getDay()]} ${d.getDate()} ${TH_MONTHS[d.getMonth()]} ${String(d.getFullYear() + 543).slice(2)} · ${p2(d.getHours())}:${p2(d.getMinutes())}`;
};
export const time = (iso: string) => {
  const d = new Date(iso);
  return `${p2(d.getHours())}:${p2(d.getMinutes())}`;
};
export const monthLabel = (d: Date) => `${TH_MONTHS[d.getMonth()]} ${d.getFullYear() + 543}`;

/** Read an image file, downscale to maxSize px on the long edge, return a JPEG data URL. */
export function fileToDataUrl(file: File, maxSize = 1024, quality = 0.8): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error);
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => resolve(String(reader.result));
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * scale);
        c.height = Math.round(img.height * scale);
        c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL('image/jpeg', quality));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
