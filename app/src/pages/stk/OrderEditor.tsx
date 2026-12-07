import { useEffect, useMemo, useRef, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import {
  addDays, createAndConfirmOrder, deleteOrderDraft, fmtBaht, fmtDateBE, fmtQty, getOrder, getProduct, listEnabledChannels, mulPct, mulQty,
  newId, round2, saveOrderDraft, subMoney, sumMoney, today, type Channel, type DomainError, type OrderInput, type OrderView, type ProductView,
} from '../../domain';
import { run, useDB } from '../../state/db';
import { DomainErrorPage } from '../../app/ErrorPages';
import { useCtx } from '../../app/session';
import {
  Banner, BottomActionBar, Button, DateField, Grid2, Icon, LedgerLine, NumberField, Pad, Select, Sheet, Stack, TextField, useConfirm, useToast,
} from '../../ui';
import { ErrorSummary, SaveFailedBanner, SubScreen } from '../common/parts';
import { focusFirstError, parseError, toNum, type FieldErrors } from '../common/util';
import { ProductPicker } from './_parts/ProductPicker';
import { clearLocalDraft, loadLocalDraft, saveLocalDraft } from './_parts/draft';
import { MAX_QTY } from '../../domain';

interface Line { key: string; productId: string; qty: string; price: string }

/** STK-09 บันทึกออเดอร์ขาย (new / edit draft) */
export default function OrderEditor() {
  const { id } = useParams();
  const db = useDB();
  const ctx = useCtx();
  let order: OrderView | null = null;
  if (id) {
    try { order = getOrder(db, ctx, id); } catch (e) { return <DomainErrorPage error={e} />; }
    if (order.status !== 'DRAFT') return <Navigate to={`/orders/${id}`} replace />;
  }
  return <Editor key={id ?? 'new'} order={order} />;
}

function Editor({ order }: { order: OrderView | null }) {
  const db = useDB();
  const ctx = useCtx();
  const nav = useNavigate();
  const toast = useToast();
  const confirm = useConfirm();
  const t = today(db);
  const channels: Channel[] = useMemo(() => listEnabledChannels(db, ctx), [db, ctx]);
  const admin = ctx.user.role === 'ADMIN';
  const minDate = admin ? undefined : addDays(t, -7);

  const init = useMemo(() => {
    if (order) {
      return {
        lines: order.lines.map((l) => ({ key: l.id, productId: l.productId, qty: String(l.qty), price: String(l.unitPrice) })) as Line[],
        channelId: order.channelId, feePct: String(order.feePct), externalRef: order.externalRef, orderDate: order.orderDate,
      };
    }
    const d = loadLocalDraft(ctx);
    const ch = channels.find((c) => c.id === d.channelId) ?? channels[0];
    const lines: Line[] = d.lines.flatMap((l) => {
      try {
        const p = getProduct(db, ctx, l.productId);
        return [{ key: newId(), productId: l.productId, qty: String(l.qty), price: String(l.unitPrice ?? p.listPrice) }];
      } catch { return []; }
    });
    return { lines, channelId: ch?.id ?? '', feePct: d.feePct ?? String(ch?.defaultFeePct ?? 0), externalRef: d.externalRef ?? '', orderDate: d.orderDate ?? t };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const [lines, setLines] = useState<Line[]>(init.lines);
  const [channelId, setChannelId] = useState(init.channelId);
  const [feePct, setFeePct] = useState(init.feePct);
  const [externalRef, setExternalRef] = useState(init.externalRef);
  const [orderDate, setOrderDate] = useState(init.orderDate);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [lineErrors, setLineErrors] = useState<Record<number, string>>({});
  const [failed, setFailed] = useState<'save' | 'confirm' | null>(null);
  const [busy, setBusy] = useState<'save' | 'confirm' | 'delete' | null>(null);
  const [dirty, setDirty] = useState(false);
  const done = useRef(false);
  const idemKey = useRef(newId());
  const change = () => setDirty(true);

  // keep an in-progress NEW order on the device (F-10 / DEC-22)
  useEffect(() => {
    if (order || done.current) return;
    saveLocalDraft(ctx, {
      lines: lines.map((l) => ({ productId: l.productId, qty: toNum(l.qty) || 1, unitPrice: Number.isNaN(toNum(l.price)) ? undefined : toNum(l.price) })),
      channelId, feePct, externalRef, orderDate,
    });
  }, [lines, channelId, feePct, externalRef, orderDate]); // eslint-disable-line react-hooks/exhaustive-deps

  const products = useMemo(() => {
    const m = new Map<string, ProductView>();
    for (const l of lines) {
      try { m.set(l.productId, getProduct(db, ctx, l.productId)); } catch { /* removed */ }
    }
    return m;
  }, [db, ctx, lines]);

  const addProduct = (p: ProductView) => {
    change();
    setLines((ls) => {
      const i = ls.findIndex((l) => l.productId === p.id);
      if (i >= 0) return ls.map((l, k) => (k === i ? { ...l, qty: String(round2((toNum(l.qty) || 0) + 1)) } : l));
      return [...ls, { key: newId(), productId: p.id, qty: '1', price: String(p.listPrice) }];
    });
    toast.success(`+1 ${p.name}`);
  };
  const setLine = (key: string, patch: Partial<Line>) => { change(); setLines((ls) => ls.map((l) => (l.key === key ? { ...l, ...patch } : l))); };
  const pickChannel = (cid: string) => {
    change();
    setChannelId(cid);
    const c = channels.find((x) => x.id === cid);
    if (c) setFeePct(String(c.defaultFeePct));
  };

  // totals (client preview, same helpers as the domain)
  const amounts = lines.map((l) => { const q = toNum(l.qty), p = toNum(l.price); return Number.isNaN(q) || Number.isNaN(p) ? 0 : mulQty(q, p); });
  const gross = sumMoney(amounts);
  const feeN = toNum(feePct);
  const fee = Number.isNaN(feeN) ? 0 : mulPct(gross, feeN);
  const net = subMoney(gross, fee);

  const build = (): { input: OrderInput; errs: FieldErrors } => {
    const errs: FieldErrors = {};
    if (!channelId) errs.channelId = 'กรุณาเลือกช่องทางขาย';
    const f = feePct.trim() === '' ? NaN : toNum(feePct);
    if (Number.isNaN(f)) errs.feePct = 'กรุณากรอกค่าธรรมเนียม 0–100';
    if (!orderDate) errs.orderDate = 'กรุณาเลือกวันที่ออเดอร์';
    const le: Record<number, string> = {};
    const inputLines = lines.map((l, i) => {
      const q = toNum(l.qty), p = toNum(l.price);
      if (Number.isNaN(q) || q <= 0) le[i] = 'กรุณากรอกจำนวนมากกว่า 0';
      else if (q > MAX_QTY) le[i] = 'จำนวนมากเกินไป';
      else if (Number.isNaN(p)) le[i] = 'กรุณากรอกราคา';
      return { productId: l.productId, qty: q, unitPrice: p };
    });
    setLineErrors(le);
    if (Object.keys(le).length) errs.lines = 'กรุณาตรวจสอบจำนวนและราคาของสินค้า';
    return {
      errs,
      input: {
        id: order?.id, channelId, feePct: f, externalRef, orderDate, lines: inputLines,
      },
    };
  };

  const showDomainError = (e: DomainError) => {
    const f: FieldErrors = {};
    const le: Record<number, string> = {};
    if (e.shortages?.length) {
      for (const s of e.shortages) {
        const msg = `${s.name}: ${s.message}`;
        if (s.lineIndex !== null && s.lineIndex !== undefined) le[s.lineIndex] = s.message; else f[`short-${s.productId}`] = msg;
      }
      const sf = lines.map((l, i) => (le[i] ? `${products.get(l.productId)?.name ?? ''}: ${le[i]}` : null)).filter(Boolean) as string[];
      sf.forEach((m, i) => { f[`short-${i}`] = m; });
    } else {
      const lm = /^lines\[(\d+)\]\.(.+)$/.exec(e.field ?? '');
      if (lm) { le[Number(lm[1])] = e.message; f.lines = e.message; }
      else if (e.field) f[e.field] = e.message;
      else f._ = e.message;
    }
    setLineErrors(le);
    setErrors(f);
    focusFirstError();
  };

  const finish = (o: OrderView, confirmed: boolean) => {
    done.current = true;
    if (!order) clearLocalDraft(ctx);
    setDirty(false);
    toast.success('บันทึกแล้ว');
    nav(confirmed ? `/orders/${o.id}` : '/orders', { replace: true });
  };

  const save = async () => {
    if (busy) return;
    setFailed(null);
    const { input, errs } = build();
    if (Object.keys(errs).length) { setErrors(errs); focusFirstError(); return; }
    if (!input.lines.length) { setErrors({ lines: 'กรุณาเพิ่มสินค้าอย่างน้อย 1 รายการ' }); return; }
    setErrors({}); setBusy('save');
    await new Promise((r) => window.setTimeout(r, 0));
    try {
      const o = run((d) => saveOrderDraft(d, ctx, input));
      finish(o, false);
    } catch (e) {
      const p = parseError(e);
      if (p.domain) showDomainError(e as DomainError); else setFailed('save');
    } finally { setBusy(null); }
  };

  const confirmOrderNow = async (confirmZeroPrice = false) => {
    if (busy && !confirmZeroPrice) return;
    setFailed(null);
    const { input, errs } = build();
    if (Object.keys(errs).length) { setErrors(errs); focusFirstError(); return; }
    if (!input.lines.length) { setErrors({ lines: 'กรุณาเพิ่มสินค้าอย่างน้อย 1 รายการ' }); return; }
    setErrors({}); setBusy('confirm');
    await new Promise((r) => window.setTimeout(r, 0));
    try {
      const o = run((d) => createAndConfirmOrder(d, ctx, { ...input, idempotencyKey: idemKey.current }, { confirmZeroPrice }));
      finish(o, true);
    } catch (e) {
      const p = parseError(e);
      if (p.code === 'CONFIRM') {
        setBusy(null);
        const ok = await confirm({ title: 'ราคา 0 บาท ยืนยัน?', message: 'มีรายการที่ราคา 0 บาท', confirmLabel: 'ยืนยันออเดอร์' });
        if (ok) await confirmOrderNow(true);
        return;
      }
      if (p.domain) showDomainError(e as DomainError); else setFailed('confirm');
    } finally { setBusy((b) => (b === 'confirm' ? null : b)); }
  };

  const removeDraft = async () => {
    if (!order) return;
    const ok = await confirm({ title: 'ลบร่างออเดอร์?', message: 'การลบนี้ย้อนกลับไม่ได้', names: [`ร่างออเดอร์ ${fmtDateBE(order.orderDate)}`], confirmLabel: 'ลบร่าง', danger: true });
    if (!ok) return;
    setBusy('delete');
    try { run((d) => deleteOrderDraft(d, ctx, order.id)); done.current = true; setDirty(false); toast.success('บันทึกแล้ว'); nav('/orders', { replace: true }); }
    catch (e) { toast.error(parseError(e).message); } finally { setBusy(null); }
  };

  const noChannel = channels.length === 0;
  return (
    <SubScreen title={order ? 'แก้ไขร่างออเดอร์' : 'ออเดอร์ใหม่'} backTo="/orders" dirty={dirty}>
      <div className="form-col">
        <Pad>
          <Stack gap={14}>
            <ErrorSummary errors={errors} />
            {failed && <SaveFailedBanner retrying={!!busy} onRetry={() => (failed === 'confirm' ? confirmOrderNow() : save())} />}
            {noChannel && <Banner tone="error">ยังไม่ได้เปิดช่องทางขายในคลังนี้</Banner>}

            <Sheet title="สินค้า" aria-label="รายการสินค้าในออเดอร์">
              <Stack gap={12}>
                <ProductPicker bleed={16} label="เพิ่มสินค้า" scanTo={order ? undefined : '/scan?ctx=sell'} onPick={addProduct} />
                {lines.length === 0 && <p className="t-body-s" style={{ color: 'var(--color-ink-2)' }}>ยังไม่มีรายการ ค้นหาหรือสแกนเพื่อเพิ่มสินค้า (สูงสุด 100 รายการ)</p>}
                {lines.map((l, i) => {
                  const p = products.get(l.productId);
                  const le = lineErrors[i];
                  return (
                    <div key={l.key} role="group" aria-label={p?.name ?? 'สินค้า'} style={{ borderTop: '1px solid var(--color-rule)', paddingTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <div style={{ display: 'flex', gap: 8, justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div style={{ minWidth: 0 }}>
                          <p className="t-label-m" style={{ overflowWrap: 'anywhere' }}>{p?.name ?? '—'}</p>
                          <p className="t-mono-id" style={{ color: 'var(--color-ink-3)' }}>{p?.sku}{p ? ` · คงเหลือ ${fmtQty(p.onHand)} ${p.unit}` : ''}</p>
                        </div>
                        <Button variant="ghost" onClick={() => { change(); setLines((ls) => ls.filter((x) => x.key !== l.key)); }}>
                          <Icon name="minus" size={18} />ลบ<span className="sr-only"> {p?.name}</span>
                        </Button>
                      </div>
                      <Grid2>
                        <NumberField label="จำนวน" suffix={p?.unit} value={l.qty} error={le} onChange={(v) => setLine(l.key, { qty: v })} />
                        <NumberField label="ราคาต่อหน่วย" prefix="฿" value={l.price} onChange={(v) => setLine(l.key, { price: v })} />
                      </Grid2>
                      <p className="t-body-s t-num" style={{ textAlign: 'right' }}>รวม {fmtBaht(amounts[i])}</p>
                    </div>
                  );
                })}
              </Stack>
            </Sheet>

            <Sheet title="รายละเอียดออเดอร์">
              <Stack gap={14}>
                <Select label="ช่องทางขาย" required value={channelId} placeholder="เลือกช่องทาง" error={errors.channelId}
                  options={channels.map((c) => ({ value: c.id, label: c.name }))} onChange={(e) => pickChannel(e.target.value)} />
                <NumberField label="ค่าธรรมเนียม" suffix="%" value={feePct} error={errors.feePct} hint="ตั้งต้นจากช่องทาง แก้ไขได้เฉพาะออเดอร์นี้ (0–100)"
                  onChange={(v) => { change(); setFeePct(v); }} />
                <TextField label="เลขอ้างอิงออเดอร์ (ไม่บังคับ)" mono maxLength={40} value={externalRef} error={errors.externalRef}
                  onChange={(e) => { change(); setExternalRef(e.target.value); }} />
                <DateField label="วันที่ออเดอร์" required value={orderDate} max={t} min={minDate} error={errors.orderDate}
                  hint={admin ? undefined : 'ย้อนหลังได้ไม่เกิน 7 วัน'} onChange={(e) => { change(); setOrderDate(e.target.value); }} />
              </Stack>
            </Sheet>

            <Sheet title="สรุปยอด">
              <LedgerLine label="ยอดขายรวม" value={fmtBaht(gross)} />
              <LedgerLine label={`ค่าธรรมเนียม (${Number.isNaN(feeN) ? 0 : feeN}%)`} value={`−${fmtBaht(fee)}`} variant="deduction" />
              <LedgerLine label="รายรับสุทธิ" value={fmtBaht(net)} variant="total" />
            </Sheet>
            {order && <div><Button variant="ghost" onClick={removeDraft} loading={busy === 'delete'}>ลบร่างออเดอร์</Button></div>}
          </Stack>
        </Pad>
        <BottomActionBar>
          <Button variant="secondary" onClick={save} loading={busy === 'save'} disabled={!!busy || noChannel}>บันทึกร่าง</Button>
          <Button onClick={() => confirmOrderNow()} loading={busy === 'confirm'} disabled={!!busy || noChannel}>ยืนยันออเดอร์</Button>
        </BottomActionBar>
      </div>
    </SubScreen>
  );
}
