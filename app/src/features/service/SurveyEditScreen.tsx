import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import type { Photo, SurveyItem } from '../../domain/types';
import { actions, useAppState } from '../../store/store';
import { productsOf, searchProducts } from '../../store/selectors';
import { Icon } from '../../ui/Icon';
import { Button, Empty, Field, PhotoPicker, PhotoTile, Screen, Sheet, Stepper, TextInput, toast, TopBar } from '../../ui/kit';
import { CustomerCard, NotFound, specOf, uid } from './shared';
import './service.css';

const LABELS = ['ห้องนั่งเล่น', 'ระเบียง', 'ห้องนอน', 'ห้องครัว', 'หน้าร้าน', 'สวน'];

interface Draft {
  customerName: string;
  address: string;
  phone: string;
  photos: Photo[];
  items: SurveyItem[];
  note: string;
}
const EMPTY: Draft = { customerName: '', address: '', phone: '', photos: [], items: [], note: '' };

export default function SurveyEditScreen() {
  const { id } = useParams();
  const nav = useNavigate();
  const existing = useAppState((s) => (id ? s.surveys.find((x) => x.id === id) : undefined));
  const state = useAppState();
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [loaded, setLoaded] = useState(!id);
  const [editCust, setEditCust] = useState(!id);
  const [pending, setPending] = useState<string | null>(null); // data URL waiting for a label
  const [label, setLabel] = useState('');
  const [allPhotos, setAllPhotos] = useState(false);
  const [itemSheet, setItemSheet] = useState<string | 'new' | null>(null);

  useEffect(() => {
    if (existing && !loaded) {
      setDraft({
        customerName: existing.customerName,
        address: existing.address,
        phone: existing.phone ?? '',
        photos: existing.photos,
        items: existing.items,
        note: existing.note,
      });
      setLoaded(true);
    }
  }, [existing, loaded]);

  if (id && !existing)
    return (
      <Screen>
        <TopBar title="บันทึกหน้างาน" back="/surveys" />
        <NotFound>ไม่พบหน้างานนี้</NotFound>
      </Screen>
    );

  const patch = (p: Partial<Draft>) => setDraft((d) => ({ ...d, ...p }));
  const photoLabel = (pid?: string) => draft.photos.find((p) => p.id === pid)?.label;
  const productSpec = (it: SurveyItem) => specOf(state.products.find((p) => p.id === it.productId)?.name ?? it.name);
  const setItem = (iid: string, p: Partial<SurveyItem>) => patch({ items: draft.items.map((i) => (i.id === iid ? { ...i, ...p } : i)) });

  const addPhoto = () => {
    if (!pending) return;
    patch({ photos: [...draft.photos, { id: uid('ph'), label: label.trim() || `รูปที่ ${draft.photos.length + 1}`, dataUrl: pending }] });
    setPending(null);
    setLabel('');
  };
  const removePhoto = (pid: string) =>
    patch({ photos: draft.photos.filter((p) => p.id !== pid), items: draft.items.map((i) => (i.photoId === pid ? { ...i, photoId: undefined } : i)) });

  const save = () => {
    if (!draft.customerName.trim()) {
      setEditCust(true);
      toast('กรุณาระบุชื่อลูกค้า');
      return;
    }
    const data = { ...draft, customerName: draft.customerName.trim(), address: draft.address.trim(), phone: draft.phone.trim() || undefined };
    let sid = id;
    if (sid) actions.updateSurvey(sid, data);
    else sid = actions.createSurvey(data).id;
    nav(`/surveys/${sid}/summary`);
  };

  const shown = draft.photos.length <= 3 ? draft.photos : draft.photos.slice(0, 2);
  const overflow = draft.photos.length - shown.length;
  const editing = itemSheet && itemSheet !== 'new' ? draft.items.find((i) => i.id === itemSheet) : undefined;

  return (
    <Screen
      pad
      footer={
        <Button block onClick={save}>
          บันทึกหน้างาน
        </Button>
      }
    >
      <TopBar title="บันทึกหน้างาน" back={id ? `/surveys/${id}/summary` : '/surveys'} />

      {editCust ? (
        <div className="card svc-cust__edit">
          <Field label="ชื่อลูกค้า">
            <TextInput value={draft.customerName} onChange={(e) => patch({ customerName: e.target.value })} placeholder="เช่น คุณสมชาย · บ้านพักสันทราย" />
          </Field>
          <Field label="ที่อยู่หน้างาน">
            <TextInput value={draft.address} onChange={(e) => patch({ address: e.target.value })} placeholder="บ้านเลขที่ ตำบล อำเภอ จังหวัด" />
          </Field>
          <Field label="เบอร์โทร">
            <TextInput inputMode="tel" value={draft.phone} onChange={(e) => patch({ phone: e.target.value })} placeholder="08x-xxx-xxxx" />
          </Field>
          {id && existing && (
            <button type="button" className="svc-link" style={{ alignSelf: 'flex-start' }} onClick={() => setEditCust(false)}>
              เสร็จสิ้น
            </button>
          )}
        </div>
      ) : (
        <CustomerCard
          name={draft.customerName}
          docNo={existing?.docNo}
          address={draft.address}
          right={
            <button type="button" className="svc-link" onClick={() => setEditCust(true)}>
              แก้ไข
            </button>
          }
        />
      )}

      <div className="card svc-card">
        <div className="card__head">
          <span className="t-overline">รูปหน้างาน ({draft.photos.length})</span>
          {draft.photos.length > 0 && (
            <button type="button" className="svc-head-link" onClick={() => setAllPhotos(true)}>
              ดูทั้งหมด
            </button>
          )}
        </div>
        <div className="svc-photos">
          <PhotoPicker className="svc-cam" onPick={(url) => setPending(url)}>
            <Icon name="camera" size={18} />
            ถ่ายรูป
          </PhotoPicker>
          {shown.map((p) => (
            <PhotoTile key={p.id} src={p.dataUrl} label={p.label} onClick={() => setAllPhotos(true)} />
          ))}
          {overflow > 0 && (
            <button type="button" className="svc-more-tile" onClick={() => setAllPhotos(true)}>
              +{overflow}
            </button>
          )}
        </div>
      </div>

      <div className="card svc-card">
        <div className="card__head">
          <span className="t-overline">รายการที่ต้องใช้</span>
        </div>
        {draft.items.map((it) => {
          const spec = productSpec(it);
          return (
            <div key={it.id} className="svc-line">
              <button type="button" className="svc-line__main" onClick={() => setItemSheet(it.id)} aria-label={`แก้ไข ${it.name}`}>
                <span className="t-label-m ellipsis">{it.name}</span>
                <span className="t-caption c-ink-2 ellipsis">
                  {it.unit}
                  {spec ? ` (${spec})` : ''} · รูป: {photoLabel(it.photoId) ?? '—'}
                </span>
              </button>
              <Stepper value={it.qty} min={1} label={`จำนวน ${it.name}`} onChange={(n) => setItem(it.id, { qty: n })} />
            </div>
          );
        })}
        {draft.items.length === 0 && <p className="t-body-s c-ink-3" style={{ padding: '10px 0 0' }}>ยังไม่มีรายการ</p>}
        <button type="button" className="svc-addline" onClick={() => setItemSheet('new')}>
          <Icon name="plus" size={18} />
          เพิ่มรายการ
        </button>
      </div>

      <Field label="หมายเหตุ">
        <textarea className="input" rows={3} value={draft.note} onChange={(e) => patch({ note: e.target.value })} />
      </Field>

      {/* label a freshly picked photo */}
      <Sheet open={!!pending} onClose={() => { setPending(null); setLabel(''); }} title="รูปนี้คือที่ไหน">
        <div className="svc-sheet-form">
          {pending && <img src={pending} alt="รูปที่เพิ่งถ่าย" style={{ width: '100%', maxHeight: 200, objectFit: 'cover', borderRadius: 2 }} />}
          <div className="svc-chips" style={{ margin: 0 }}>
            {LABELS.map((l) => (
              <button key={l} type="button" className="svc-chip" aria-pressed={label === l} onClick={() => setLabel(l)}>
                {l}
              </button>
            ))}
          </div>
          <Field label="หรือพิมพ์เอง">
            <TextInput value={label} onChange={(e) => setLabel(e.target.value)} placeholder="เช่น ห้องทำงาน" />
          </Field>
          <Button block onClick={addPhoto}>เพิ่มรูป</Button>
        </div>
      </Sheet>

      {/* all photos */}
      <Sheet open={allPhotos} onClose={() => setAllPhotos(false)} title={`รูปหน้างาน (${draft.photos.length})`}>
        {draft.photos.length === 0 ? (
          <Empty>ยังไม่มีรูป</Empty>
        ) : (
          <div className="svc-photo-grid">
            {draft.photos.map((p) => (
              <div key={p.id} style={{ position: 'relative' }}>
                <PhotoTile src={p.dataUrl} label={p.label} />
                <button type="button" className="svc-photo-del" aria-label={`ลบรูป ${p.label}`} onClick={() => removePhoto(p.id)}>
                  ×
                </button>
              </div>
            ))}
          </div>
        )}
      </Sheet>

      <ItemSheet
        open={itemSheet !== null}
        item={editing}
        photos={draft.photos}
        onClose={() => setItemSheet(null)}
        onAdd={(p) => {
          patch({ items: [...draft.items, { id: uid('si'), qty: 1, ...p }] });
          setItemSheet(null);
        }}
        onChange={(p) => editing && setItem(editing.id, p)}
        onDelete={() => {
          if (editing) patch({ items: draft.items.filter((i) => i.id !== editing.id) });
          setItemSheet(null);
        }}
      />
    </Screen>
  );
}

function ItemSheet({
  open,
  item,
  photos,
  onClose,
  onAdd,
  onChange,
  onDelete,
}: {
  open: boolean;
  item?: SurveyItem;
  photos: Photo[];
  onClose: () => void;
  onAdd: (p: Pick<SurveyItem, 'name' | 'unit' | 'productId'>) => void;
  onChange: (p: Partial<SurveyItem>) => void;
  onDelete: () => void;
}) {
  const state = useAppState();
  const [q, setQ] = useState('');
  const [free, setFree] = useState('');
  useEffect(() => {
    if (open) {
      setQ('');
      setFree('');
    }
  }, [open]);
  const list = q.trim() ? searchProducts(state, 'luminos', q) : productsOf(state, 'luminos');

  return (
    <Sheet open={open} onClose={onClose} title={item ? 'แก้ไขรายการ' : 'เพิ่มรายการ'}>
      <div className="svc-sheet-form">
        {item && (
          <>
            <Field label="ชื่อรายการ">
              <TextInput value={item.name} onChange={(e) => onChange({ name: e.target.value, productId: undefined })} />
            </Field>
            <Field label="หน่วย">
              <TextInput value={item.unit} onChange={(e) => onChange({ unit: e.target.value })} />
            </Field>
            <Field label="รูปที่จับคู่">
              <select className="input" value={item.photoId ?? ''} onChange={(e) => onChange({ photoId: e.target.value || undefined })}>
                <option value="">— ไม่ระบุ —</option>
                {photos.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </Field>
          </>
        )}
        <Field label={item ? 'เปลี่ยนเป็นสินค้า Luminos' : 'ค้นหาสินค้า Luminos'}>
          <TextInput type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="ชื่อหรือ SKU" />
        </Field>
        <div className="svc-pick">
          {list.length === 0 && <Empty>ไม่พบสินค้า</Empty>}
          {list.map((p) => (
            <button
              key={p.id}
              type="button"
              className="row"
              aria-pressed={item?.productId === p.id}
              onClick={() => (item ? onChange({ productId: p.id, name: p.name, unit: p.unit }) : onAdd({ productId: p.id, name: p.name, unit: p.unit }))}
            >
              <span className="t-label-m">{p.name}</span>
              <span className="t-caption c-ink-3">{p.unit}</span>
            </button>
          ))}
        </div>
        {!item && (
          <Field label="หรือพิมพ์รายการเอง">
            <div style={{ display: 'flex', gap: 8 }}>
              <TextInput value={free} onChange={(e) => setFree(e.target.value)} placeholder="เช่น สายไฟ 2 แกน" />
              <Button variant="secondary" disabled={!free.trim()} onClick={() => onAdd({ name: free.trim(), unit: 'ชิ้น' })}>
                เพิ่ม
              </Button>
            </div>
          </Field>
        )}
        {item && (
          <div style={{ display: 'flex', gap: 8 }}>
            <Button variant="secondary" onClick={onDelete}>ลบรายการ</Button>
            <Button block onClick={onClose}>เสร็จสิ้น</Button>
          </div>
        )}
      </div>
    </Sheet>
  );
}
