import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  archiveProduct, can, deleteProduct, fmtBaht, fmtDateBE, fmtQty, getProductDetail, restoreProduct, type ProductDetail as Detail,
} from '../../domain';
import { run, useDB } from '../../state/db';
import { DomainErrorPage } from '../../app/ErrorPages';
import { Screen } from '../../app/Screen';
import { useCtx } from '../../app/session';
import {
  Banner, BottomActionBar, Button, ButtonLink, Dialog, Icon, IconButton, ListRow, Pad, Sheet, Stack, Tag, TopBar, useConfirm, useToast,
} from '../../ui';
import { parseError } from '../common/util';
import { MOVEMENT_LABEL, lotCode } from './_parts/labels';
import { LOW_STOCK } from '../common/util';

/** S-04 product page (STK-03.2) */
export default function ProductDetail() {
  const { id = '' } = useParams();
  const db = useDB();
  const ctx = useCtx();
  const nav = useNavigate();
  const confirm = useConfirm();
  const toast = useToast();
  const [zoom, setZoom] = useState(false);
  const [menu, setMenu] = useState(false);
  const [busy, setBusy] = useState(false);
  const admin = can(ctx.user, 'P3');

  let d: Detail;
  try { d = getProductDetail(db, ctx, id); } catch (e) { return <DomainErrorPage error={e} />; }
  const p = d.product;
  const low = p.onHand <= LOW_STOCK;

  const act = async (fn: () => void, after?: () => void) => {
    setBusy(true);
    try { fn(); after?.(); } catch (e) { toast.error(parseError(e).message); } finally { setBusy(false); }
  };
  const archive = async () => {
    setMenu(false);
    const ok = await confirm({ title: 'เก็บสินค้า?', message: p.onHand > 0 ? `ยังมีสต็อก ${fmtQty(p.onHand)} ${p.unit} สินค้าจะถูกซ่อนจากรายการและการขายจนกว่าจะกู้คืน` : 'สินค้าจะถูกซ่อนจากรายการและการขายจนกว่าจะกู้คืน', names: [p.name], confirmLabel: 'เก็บสินค้า' });
    if (!ok) return;
    act(() => {
      const r = run((dd) => archiveProduct(dd, ctx, p.id));
      toast.success('บันทึกแล้ว');
      if (r.warning) toast.info(r.warning);
    });
  };
  const restore = () => { setMenu(false); act(() => { run((dd) => restoreProduct(dd, ctx, p.id)); toast.success('บันทึกแล้ว'); }); };
  const remove = async () => {
    setMenu(false);
    const ok = await confirm({ title: 'ลบสินค้า?', message: 'การลบนี้ย้อนกลับไม่ได้', names: [p.name], confirmLabel: 'ลบสินค้า', danger: true });
    if (!ok) return;
    act(() => { run((dd) => deleteProduct(dd, ctx, p.id)); toast.success('บันทึกแล้ว'); }, () => nav('/products', { replace: true }));
  };

  return (
    <Screen title={p.name} hideNav header={
      <TopBar title="รายละเอียดสินค้า" backTo="/products"
        actions={admin ? <IconButton icon="more" label="จัดการสินค้า" onClick={() => setMenu(true)} /> : undefined} />
    }>
      <Pad>
        <Stack gap={12}>
          {p.archived && <Banner tone="note">สินค้านี้ถูกเก็บแล้ว {admin ? 'กด “กู้คืน” เพื่อใช้งานอีกครั้ง' : ''}</Banner>}
          {p.image ? (
            <button type="button" onClick={() => setZoom(true)} aria-label={`ขยายรูป ${p.name}`}
              style={{ display: 'block', width: '100%', height: 168, background: 'var(--color-sunk)', borderRadius: 3, overflow: 'hidden', border: '1px solid var(--color-rule)' }}>
              <img src={p.image} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
            </button>
          ) : (
            <div role="img" aria-label={`ไม่มีรูป ${p.name}`} style={{ height: 168, background: 'var(--color-sunk)', borderRadius: 3, border: '1px solid var(--color-rule)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="image" size={32} tone="ink-3" />
            </div>
          )}
          <Sheet>
            <Stack gap={6}>
              <div><Tag>{p.groupName || 'ไม่มีกลุ่ม'}</Tag></div>
              <h2 className="t-display-m" style={{ overflowWrap: 'anywhere' }}>{p.name}</h2>
              <p className="t-mono-id" style={{ color: 'var(--color-ink-3)' }}>SKU {p.sku}</p>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingTop: 8, borderTop: '1px solid var(--color-rule)' }}>
                <span className="t-display-m t-num">{fmtBaht(p.listPrice)}</span>
                <Tag tone={low ? 'ochre' : 'moss'}>คงเหลือ {fmtQty(p.onHand)} {p.unit}{low ? ' (ใกล้หมด)' : ''}</Tag>
              </div>
            </Stack>
          </Sheet>

          <Sheet flush title="ล็อตสินค้า (ตัดแบบ FIFO)" titleAside={admin ? <Tag tone="ochre">เฉพาะเจ้าของ</Tag> : undefined}>
            {d.lots.length === 0 ? (
              <p className="t-body-s" style={{ padding: '12px 16px', color: 'var(--color-ink-2)' }}>ไม่มีล็อตที่เหลือ</p>
            ) : (
              <div style={{ padding: '0 16px' }}>
                {d.lots.map((l, i) => (
                  <ListRow key={l.id} inset
                    title={<span style={{ display: 'inline-flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}><span className="t-mono-id-strong">{lotCode(l.id)}</span>{i === 0 && <Tag>ตัดก่อน</Tag>}</span>}
                    subtitle={`รับเข้า ${fmtDateBE(l.receivedDate)}`}
                    figure={`เหลือ ${fmtQty(l.qtyRemaining)}`}
                    figureSub={admin ? (l.costPending || l.unitCost == null ? 'รอต้นทุน' : `ทุน ${fmtBaht(l.unitCost)}`) : undefined}
                    figureTone={admin && (l.costPending || l.unitCost == null) ? 'ochre' : 'ink'} />
                ))}
              </div>
            )}
          </Sheet>

          <Sheet flush title="ความเคลื่อนไหวล่าสุด (50 รายการ)">
            {d.movements.length === 0 ? (
              <p className="t-body-s" style={{ padding: '12px 16px', color: 'var(--color-ink-2)' }}>ยังไม่มีความเคลื่อนไหว</p>
            ) : (
              <div style={{ padding: '0 16px' }}>
                {d.movements.map((m) => (
                  <ListRow key={m.id} inset title={MOVEMENT_LABEL[m.type]}
                    subtitle={`${fmtDateBE(m.date)} · ${m.userName}${m.reference ? ` · ${m.reference}` : ''}`}
                    figure={`${m.qty > 0 ? '+' : ''}${fmtQty(m.qty)}`} figureTone={m.qty < 0 ? 'seal' : 'moss'} figureSub={p.unit} />
                ))}
              </div>
            )}
          </Sheet>
        </Stack>
      </Pad>

      <BottomActionBar>
        <ButtonLink variant="secondary" to={`/labels?product=${p.id}`}>พิมพ์ QR</ButtonLink>
        {p.archived ? <Button disabled>รับเข้าล็อต</Button> : <ButtonLink to={`/lots/receive?product=${p.id}`}>รับเข้าล็อต</ButtonLink>}
      </BottomActionBar>

      {p.image && (
        <Dialog open={zoom} onClose={() => setZoom(false)} title={p.name}>
          <img src={p.image} alt={p.name} style={{ width: '100%', maxHeight: '65vh', objectFit: 'contain', background: 'var(--color-sunk)' }} />
        </Dialog>
      )}
      <Dialog open={menu} onClose={() => setMenu(false)} title="จัดการสินค้า">
        <Stack gap={8}>
          <ButtonLink variant="secondary" fullWidth to={`/products/${p.id}/edit`}>แก้ไขสินค้า</ButtonLink>
          <ButtonLink variant="secondary" fullWidth to={`/products/${p.id}/adjust`}>ปรับสต็อก</ButtonLink>
          {p.archived
            ? <Button variant="secondary" fullWidth onClick={restore} disabled={busy}>กู้คืนสินค้า</Button>
            : <Button variant="secondary" fullWidth onClick={archive} disabled={busy}>เก็บสินค้า</Button>}
          {!p.hasMovements && <Button variant="danger" fullWidth onClick={remove} disabled={busy}>ลบสินค้า</Button>}
        </Stack>
      </Dialog>
    </Screen>
  );
}
