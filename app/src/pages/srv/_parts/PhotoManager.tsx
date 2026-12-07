import { useRef, useState } from 'react';
import { newId } from '../../../domain';
import { Icon, PhotoGrid, PhotoTile } from '../../../ui';
import { IMAGE_UNSUPPORTED, PhotoViewer, resizeToJpeg } from '../../qtn/_parts/common';
import './srv.css';

export interface PhotoForm { id: string; name: string; dataUrl: string }
export const MAX_PHOTOS = 30;

/** Photos: camera or gallery, resized on the device to <= 2048 px JPEG (SRV-01); <= 30. */
export function PhotoManager({ photos, onChange, disabled, title = 'รูปหน้างาน', error, renderTag }: {
  photos: PhotoForm[]; onChange: (p: PhotoForm[]) => void; disabled?: boolean; title?: string; error?: string;
  renderTag?: (p: PhotoForm, index: number) => React.ReactNode;
}) {
  const cam = useRef<HTMLInputElement>(null);
  const gal = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(0);
  const [msg, setMsg] = useState('');
  const [zoom, setZoom] = useState<number | null>(null);
  const photosRef = useRef(photos);
  photosRef.current = photos;

  const add = async (files: FileList | null) => {
    if (!files || !files.length) return;
    setMsg('');
    const list = Array.from(files);
    let room = MAX_PHOTOS - photosRef.current.length;
    if (list.length > room) setMsg('สูงสุด 30 รูปต่อบันทึก');
    const take = list.slice(0, Math.max(0, room));
    if (!take.length) return;
    setBusy((n) => n + take.length);
    const added: PhotoForm[] = [];
    for (const f of take) {
      if (f.size > 10 * 1024 * 1024) { setMsg('รูปต้องไม่เกิน 10 MB'); setBusy((n) => n - 1); continue; }
      try {
        added.push({ id: newId(), name: f.name, dataUrl: await resizeToJpeg(f, 2048, 1024 * 1024) });
      } catch (e) {
        setMsg(e instanceof Error ? e.message : IMAGE_UNSUPPORTED);
      }
      setBusy((n) => n - 1);
    }
    room = MAX_PHOTOS - photosRef.current.length;
    if (added.length) onChange([...photosRef.current, ...added.slice(0, room)]);
  };

  return (
    <section className="ui-sheet" aria-label={title}>
      <div className="ui-sheet__head"><h2 className="t-overline">{title} ({photos.length})</h2></div>
      {error && <p className="ui-field__error t-caption">{error}</p>}
      <PhotoGrid>
        {!disabled && <PhotoTile kind="camera" label="ถ่ายรูป" onClick={() => cam.current?.click()} />}
        {photos.map((p, i) => <PhotoTile key={p.id} kind="image" src={p.dataUrl} label={`รูปหน้างาน ${i + 1}`} onClick={() => setZoom(i)} />)}
      </PhotoGrid>
      {busy > 0 && <p className="t-caption srv-muted" role="status">กำลังประมวลผล {busy} รูป…</p>}
      {msg && <p className="ui-field__error t-caption" role="alert">{msg}</p>}
      {!disabled && (
        <button type="button" className="srv-dashed t-label-m srv-galbtn" onClick={() => gal.current?.click()} disabled={photos.length >= MAX_PHOTOS}>
          <Icon name="image" size={18} /> เลือกรูปจากแกลเลอรี
        </button>
      )}
      <input ref={cam} type="file" accept="image/*" capture="environment" className="sr-only" tabIndex={-1} aria-label="ถ่ายรูป" onChange={(e) => { void add(e.target.files); e.target.value = ''; }} />
      <input ref={gal} type="file" accept="image/jpeg,image/png,image/heic,image/heif" multiple className="sr-only" tabIndex={-1} aria-label="เลือกรูปจากแกลเลอรี" onChange={(e) => { void add(e.target.files); e.target.value = ''; }} />
      {renderTag && photos.length > 0 && (
        <ul className="srv-phototags">{photos.map((p, i) => <li key={p.id}>{renderTag(p, i)}</li>)}</ul>
      )}
      <PhotoViewer photos={photos} index={zoom} onClose={() => setZoom(null)} />
      {!disabled && (
        <div className="sr-only" aria-hidden />
      )}
      {photos.length > 0 && !disabled && (
        <ul className="srv-photorm">
          {photos.map((p, i) => (
            <li key={p.id}><button type="button" className="srv-linkbtn t-label-s" onClick={() => onChange(photos.filter((x) => x.id !== p.id))} aria-label={`ลบรูปหน้างาน ${i + 1}`}>ลบรูป {i + 1}</button></li>
          ))}
        </ul>
      )}
    </section>
  );
}
