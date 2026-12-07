import { useState } from 'react';
import type { ReactNode } from 'react';
import { listGroups, listUnits, newId, type ProductView } from '../../../domain';
import { useDB } from '../../../state/db';
import { useCtx } from '../../../app/session';
import { Button, Dialog, NumberField, Select, Stack, Stepper, TextField } from '../../../ui';
import { ProductPicker, numStr, parseNum, type FieldErrors } from '../../qtn/_parts/common';
import './srv.css';

export interface ItemForm {
  id: string;
  productId: string | null;
  name: string;
  categoryId: string | null;
  unit: string;
  qty: string;
  note: string;
}
export const newItem = (p: Partial<ItemForm>): ItemForm => ({ id: newId(), productId: null, name: '', categoryId: null, unit: 'ชิ้น', qty: '1', note: '', ...p });
export const itemFromProduct = (p: ProductView): ItemForm => newItem({ productId: p.id, name: p.name, categoryId: p.groupId, unit: p.unit });

/** Items list for surveys and work orders (catalog or free text, qty, position note). `extra` renders per-item content (photo tags). */
export function ItemsEditor({ items, onChange, disabled, withCategory, errors = {}, extra, title = 'รายการที่ต้องใช้' }: {
  items: ItemForm[]; onChange: (items: ItemForm[]) => void; disabled?: boolean; withCategory?: boolean; errors?: FieldErrors;
  extra?: (it: ItemForm) => ReactNode; title?: string;
}) {
  const db = useDB();
  const ctx = useCtx();
  const units = listUnits(db);
  const groups = withCategory ? listGroups(db, ctx) : [];
  const [picker, setPicker] = useState(false);
  const [free, setFree] = useState<null | { name: string; categoryId: string; unit: string; err: string }>(null);
  const upd = (id: string, p: Partial<ItemForm>) => onChange(items.map((i) => (i.id === id ? { ...i, ...p } : i)));
  const submitFree = () => {
    if (!free) return;
    if (!free.name.trim()) { setFree({ ...free, err: 'กรุณากรอกชื่อรายการ' }); return; }
    if (withCategory && !free.categoryId) { setFree({ ...free, err: 'กรุณาเลือกหมวด' }); return; }
    onChange([...items, newItem({ name: free.name.trim(), categoryId: withCategory ? free.categoryId : null, unit: free.unit })]);
    setFree(null);
  };
  return (
    <section className="ui-sheet srv-items" aria-label={title}>
      <h2 className="t-overline">{title}</h2>
      {errors.items && <p className="ui-field__error t-caption">{errors.items}</p>}
      <ul className="srv-itemlist">
        {items.map((it, i) => {
          const decimals = units.find((u) => u.name === it.unit)?.decimals;
          const f = `items[${i}]`;
          return (
            <li key={it.id} className="srv-item">
              <div className="srv-item__top">
                <div className="srv-item__name">
                  <span className="t-label-m">{it.name}</span>
                  <span className="t-caption srv-muted">{it.unit}{it.categoryId && withCategory ? ` · ${groups.find((g) => g.id === it.categoryId)?.name ?? ''}` : ''}{it.productId ? '' : ' · พิมพ์เอง'}</span>
                </div>
                {decimals ? (
                  <NumberField label="จำนวน" value={it.qty} disabled={disabled} suffix={it.unit} error={errors[`${f}.qty`]} onChange={(v) => upd(it.id, { qty: v })} className="srv-item__qty" />
                ) : (
                  <Stepper label={it.name} value={Number.isFinite(parseNum(it.qty)) ? parseNum(it.qty) : 0} min={0} max={99999} onChange={(n) => !disabled && upd(it.id, { qty: numStr(n) })} />
                )}
              </div>
              {!decimals && errors[`${f}.qty`] && <p className="ui-field__error t-caption">{errors[`${f}.qty`]}</p>}
              <TextField label="ตำแหน่ง / หมายเหตุ" value={it.note} maxLength={200} disabled={disabled} error={errors[`${f}.note`]} onChange={(e) => upd(it.id, { note: e.target.value })} />
              {errors[`${f}.productId`] && <p className="ui-field__error t-caption">{errors[`${f}.productId`]}</p>}
              {extra?.(it)}
              {!disabled && <button type="button" className="srv-linkbtn t-label-s" onClick={() => onChange(items.filter((x) => x.id !== it.id))} aria-label={`ลบรายการ ${it.name}`}>ลบรายการ</button>}
            </li>
          );
        })}
      </ul>
      {!disabled && (
        <div className="srv-add">
          <button type="button" className="srv-dashed t-label-m" onClick={() => setPicker(true)}>+ เลือกสินค้าจากสต็อก</button>
          <button type="button" className="srv-dashed t-label-m" onClick={() => setFree({ name: '', categoryId: '', unit: units.find((u) => u.name === 'ชิ้น')?.name ?? units[0]?.name ?? '', err: '' })}>+ เพิ่มรายการพิมพ์เอง</button>
        </div>
      )}
      <ProductPicker open={picker} onClose={() => setPicker(false)} onPick={(p) => onChange([...items, itemFromProduct(p)])} />
      <Dialog open={!!free} onClose={() => setFree(null)} title="เพิ่มรายการพิมพ์เอง"
        actions={<><Button variant="secondary" onClick={() => setFree(null)}>ยกเลิก</Button><Button onClick={submitFree}>เพิ่มรายการ</Button></>}>
        {free && (
          <Stack gap={12}>
            <TextField label="ชื่อรายการ" required maxLength={120} value={free.name} data-autofocus error={free.err && !free.name.trim() ? free.err : undefined} onChange={(e) => setFree({ ...free, name: e.target.value, err: '' })} />
            {withCategory && <Select label="หมวด" required placeholder="เลือกหมวด" value={free.categoryId} error={free.err && free.name.trim() ? free.err : undefined}
              options={groups.map((g) => ({ value: g.id, label: g.name }))} onChange={(e) => setFree({ ...free, categoryId: e.target.value, err: '' })} />}
            <Select label="หน่วย" required value={free.unit} options={units.map((u) => ({ value: u.name, label: u.name }))} onChange={(e) => setFree({ ...free, unit: e.target.value })} />
          </Stack>
        )}
      </Dialog>
    </section>
  );
}
