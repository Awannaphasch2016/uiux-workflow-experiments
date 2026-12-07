import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import type { Quote, QuoteItem, QuoteService, WarehouseId } from '../../domain/types';
import { baht, dateSlash, money } from '../../lib/format';
import { actions, useAppState } from '../../store/store';
import { productsOf, qtyOf, searchProducts } from '../../store/selectors';
import { Button, Empty, Field, NumberInput, ProductRow, Screen, Seal, Segmented, Sheet, TextInput, Thumb, TopBar } from '../../ui/kit';
import { Icon } from '../../ui/Icon';
import { lineTotal } from './QuoteDocument';
import './quotes.css';

let seq = 0;
const nid = (p: string) => `${p}-${Date.now().toString(36)}${seq++}`;

interface Form {
  vat: boolean;
  withholding: boolean;
  customerName: string;
  customerAddress: string;
  customerPhone: string;
  items: QuoteItem[];
  services: QuoteService[];
  terms: string;
}

const DEFAULT_TERMS = 'มัดจำ 50% ก่อนเริ่มงาน · รับประกันงานติดตั้ง 1 ปี · ราคายืนยัน 30 วัน';

export default function QuoteEditScreen() {
  const { id } = useParams();
  const existing = useAppState((s) => (id ? s.quotes.find((q) => q.id === id) : undefined));
  if (id && !existing) {
    return (
      <Screen>
        <TopBar title="แก้ไขใบเสนอราคา" />
        <Empty>ไม่พบใบเสนอราคานี้</Empty>
      </Screen>
    );
  }
  return <Editor key={id ?? 'new'} quote={existing} />;
}

function Editor({ quote }: { quote?: Quote }) {
  const nav = useNavigate();
  const [f, setF] = useState<Form>(() => ({
    vat: quote?.vat ?? true,
    withholding: quote?.withholding ?? true,
    customerName: quote?.customerName ?? '',
    customerAddress: quote?.customerAddress ?? '',
    customerPhone: quote?.customerPhone ?? '',
    items: quote?.items ?? [],
    services: quote?.services ?? [],
    terms: quote?.terms ?? DEFAULT_TERMS,
  }));
  const [itemSheet, setItemSheet] = useState<QuoteItem | null>(null);
  const [svcSheet, setSvcSheet] = useState<(QuoteService & { isNew?: boolean }) | null>(null);
  const [pickOpen, setPickOpen] = useState(false);
  const [wh, setWh] = useState<WarehouseId>('luminos');
  const [q, setQ] = useState('');
  const state = useAppState();
  const products = searchProducts(state, wh, q);

  const set = <K extends keyof Form>(k: K, v: Form[K]) => setF((p) => ({ ...p, [k]: v }));
  const canEditVat = !quote || quote.status === 'draft';
  const docNo = quote
    ? quote.vat === f.vat
      ? quote.docNo
      : 'ออกเลขใหม่เมื่อบันทึก'
    : 'ออกเลขเมื่อบันทึก';
  const date = quote?.date ?? new Date().toISOString();

  const addProduct = (pid: string) => {
    const p = productsOf(state, wh).find((x) => x.id === pid);
    if (!p) return;
    setF((cur) => {
      const ex = cur.items.find((i) => i.productId === pid);
      if (ex) return { ...cur, items: cur.items.map((i) => (i === ex ? { ...i, qty: i.qty + 1 } : i)) };
      return {
        ...cur,
        items: [...cur.items, { id: nid('qi'), productId: p.id, name: p.name, qty: 1, unit: p.unit, unitPrice: p.price, discountPct: 0, image: p.image }],
      };
    });
    setPickOpen(false);
    setQ('');
  };

  const save = () => {
    const patch = {
      vat: f.vat,
      withholding: f.withholding,
      customerName: f.customerName.trim(),
      customerAddress: f.customerAddress.trim() || undefined,
      customerPhone: f.customerPhone.trim() || undefined,
      items: f.items,
      services: f.services,
      terms: f.terms,
    };
    if (quote) {
      actions.updateQuote(quote.id, patch);
      nav(`/quotes/${quote.id}`);
    } else {
      const created = actions.createQuote(patch);
      nav(`/quotes/${created.id}`, { replace: true });
    }
  };

  const saveItem = (it: QuoteItem) => {
    setF((cur) => ({ ...cur, items: cur.items.map((x) => (x.id === it.id ? it : x)) }));
    setItemSheet(null);
  };

  return (
    <Screen
      footer={
        <Button block onClick={save} disabled={f.items.length === 0 && f.services.length === 0}>
          ถัดไป: สรุปยอด
        </Button>
      }
    >
      <TopBar title={quote ? 'แก้ไขใบเสนอราคา' : 'ใบเสนอราคาใหม่'} />
      <div className="qe">
        {canEditVat ? (
          <Segmented
            value={f.vat ? 'vat' : 'novat'}
            onChange={(v) => set('vat', v === 'vat')}
            options={[
              { value: 'vat', label: 'มี VAT' },
              { value: 'novat', label: 'ไม่มี VAT' },
            ]}
          />
        ) : (
          <p className="t-caption c-ink-3">เอกสารที่ส่งแล้วเปลี่ยนประเภท VAT ไม่ได้</p>
        )}
        <div className="qe__two">
          <Field label="เลขที่เอกสาร">
            <TextInput mono readOnly value={docNo} />
          </Field>
          <Field label="วันที่">
            <TextInput readOnly value={dateSlash(date)} />
          </Field>
        </div>
        <Field label="ลูกค้า">
          <TextInput value={f.customerName} onChange={(e) => set('customerName', e.target.value)} placeholder="ชื่อลูกค้า / โครงการ" />
        </Field>
        <div className="qe__two">
          <Field label="ที่อยู่">
            <TextInput value={f.customerAddress} onChange={(e) => set('customerAddress', e.target.value)} />
          </Field>
          <Field label="โทร">
            <TextInput inputMode="tel" value={f.customerPhone} onChange={(e) => set('customerPhone', e.target.value)} />
          </Field>
        </div>

        <section className="qe__part" aria-label="ค่าสินค้า">
          <div className="qe__parthead">
            <Seal />
            <span className="t-display-m">1</span>
            <span className="t-display-m">ค่าสินค้า</span>
          </div>
          {f.items.map((i) => (
            <button key={i.id} type="button" className="qe__item" onClick={() => setItemSheet(i)}>
              <Thumb src={i.image} size={36} />
              <span className="qe__item-main">
                <span className="t-label-m ellipsis">{i.name}</span>
                <span className="t-caption c-ink-2">
                  {i.qty} {i.unit} × {baht(i.unitPrice).replace('.00', '')}
                  {i.discountPct > 0 && ` · ส่วนลด ${i.discountPct}%`}
                </span>
              </span>
              <span className="t-figure-s num">{baht(lineTotal(i)).replace(/\.00$/, '')}</span>
            </button>
          ))}
          <div className="qe__add">
            <button type="button" className="dashed-btn" onClick={() => setPickOpen(true)}>
              <Icon name="box" size={18} />
              เลือกสินค้าจากสต็อก Luminos
            </button>
          </div>
        </section>

        <section className="qe__part" aria-label="ค่าติดตั้ง">
          <div className="qe__parthead">
            <Seal />
            <span className="t-display-m">2</span>
            <span className="t-display-m">ค่าติดตั้ง (บริการ)</span>
          </div>
          {f.services.map((s) => (
            <button key={s.id} type="button" className="qe__item" onClick={() => setSvcSheet(s)}>
              <span className="qe__item-main">
                <span className="t-label-m ellipsis">{s.name || 'ค่าติดตั้ง'}</span>
                {s.note && <span className="t-caption c-ink-2">{s.note}</span>}
              </span>
              <span className="t-figure-s num">{baht(s.amount).replace(/\.00$/, '')}</span>
            </button>
          ))}
          <div className="qe__add">
            <button type="button" className="dashed-btn" onClick={() => setSvcSheet({ id: nid('qs'), name: '', amount: 0, isNew: true })}>
              <Icon name="plus" size={18} />
              เพิ่มค่าบริการติดตั้ง
            </button>
          </div>
          <label className="qe__wht">
            <input type="checkbox" checked={f.withholding} onChange={(e) => set('withholding', e.target.checked)} />
            หัก ณ ที่จ่าย 3%
          </label>
          <div className="note-bar note-bar--ochre t-body-s">หัก ณ ที่จ่าย 3% คิดจากค่าติดตั้งเท่านั้น</div>
        </section>

        <Field label="เงื่อนไขแบบย่อ">
          <textarea className="input" rows={3} value={f.terms} onChange={(e) => set('terms', e.target.value)} />
        </Field>
      </div>

      {/* item editor */}
      <Sheet open={!!itemSheet} onClose={() => setItemSheet(null)} title="แก้ไขรายการ">
        {itemSheet && (
          <ItemForm
            item={itemSheet}
            onSave={saveItem}
            onRemove={() => {
              setF((c) => ({ ...c, items: c.items.filter((x) => x.id !== itemSheet.id) }));
              setItemSheet(null);
            }}
          />
        )}
      </Sheet>

      {/* service editor */}
      <Sheet open={!!svcSheet} onClose={() => setSvcSheet(null)} title="ค่าบริการติดตั้ง">
        {svcSheet && (
          <SvcForm
            svc={svcSheet}
            onSave={(s) => {
              setF((c) => ({
                ...c,
                services: svcSheet.isNew ? [...c.services, s] : c.services.map((x) => (x.id === s.id ? s : x)),
              }));
              setSvcSheet(null);
            }}
            onRemove={
              svcSheet.isNew
                ? undefined
                : () => {
                    setF((c) => ({ ...c, services: c.services.filter((x) => x.id !== svcSheet.id) }));
                    setSvcSheet(null);
                  }
            }
          />
        )}
      </Sheet>

      {/* stock picker (QTN-04) */}
      <Sheet open={pickOpen} onClose={() => setPickOpen(false)} title="เลือกสินค้าจากสต็อก">
        <Segmented
          value={wh}
          onChange={setWh}
          options={[
            { value: 'luminos', label: 'Luminos' },
            { value: 'bank', label: 'Bank Studio' },
          ]}
        />
        <div style={{ marginTop: 10 }}>
          <TextInput placeholder="ค้นหาชื่อหรือ SKU" aria-label="ค้นหาสินค้า" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div className="qe__pick">
          {products.map((p) => (
            <ProductRow key={p.id} name={p.name} sku={p.sku} price={baht(p.price)} qty={qtyOf(state, p.id)} image={p.image} onClick={() => addProduct(p.id)} />
          ))}
          {products.length === 0 && <Empty>ไม่พบสินค้า</Empty>}
        </div>
      </Sheet>
    </Screen>
  );
}

function ItemForm({ item, onSave, onRemove }: { item: QuoteItem; onSave: (i: QuoteItem) => void; onRemove: () => void }) {
  const [it, setIt] = useState(item);
  return (
    <div className="qe__formrow">
      <p className="t-label-m">{it.name}</p>
      <Field label={`จำนวน (${it.unit})`}>
        <NumberInput value={it.qty} min={0} onChange={(n) => setIt({ ...it, qty: n })} />
      </Field>
      <Field label="ราคาต่อหน่วย (฿)">
        <NumberInput value={it.unitPrice} min={0} onChange={(n) => setIt({ ...it, unitPrice: n })} />
      </Field>
      <Field label="ส่วนลด (%)">
        <NumberInput value={it.discountPct} min={0} onChange={(n) => setIt({ ...it, discountPct: Math.min(100, n) })} />
      </Field>
      <p className="t-figure-m num">รวม {money(lineTotal(it))}</p>
      <div className="qe__sheetactions">
        <Button variant="secondary" onClick={onRemove}>ลบรายการ</Button>
        <Button onClick={() => onSave(it)}>บันทึก</Button>
      </div>
    </div>
  );
}

function SvcForm({ svc, onSave, onRemove }: { svc: QuoteService; onSave: (s: QuoteService) => void; onRemove?: () => void }) {
  const [s, setS] = useState(svc);
  return (
    <div className="qe__formrow">
      <Field label="รายการ">
        <TextInput value={s.name} onChange={(e) => setS({ ...s, name: e.target.value })} placeholder="เช่น ค่าแรงติดตั้งไฟ" />
      </Field>
      <Field label="หมายเหตุ">
        <TextInput value={s.note ?? ''} onChange={(e) => setS({ ...s, note: e.target.value || undefined })} placeholder="เช่น เหมาจ่าย" />
      </Field>
      <Field label="จำนวนเงิน (฿, ก่อน VAT)">
        <NumberInput value={s.amount} min={0} onChange={(n) => setS({ ...s, amount: n })} />
      </Field>
      <div className="qe__sheetactions">
        {onRemove && <Button variant="secondary" onClick={onRemove}>ลบ</Button>}
        <Button onClick={() => onSave({ id: s.id, name: s.name, note: s.note, amount: s.amount })} disabled={!s.name.trim()}>บันทึก</Button>
      </div>
    </div>
  );
}
