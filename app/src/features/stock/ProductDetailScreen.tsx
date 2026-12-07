import { useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { Icon } from '../../ui/Icon';
import { actions, useAppState } from '../../store/store';
import { canSeeCost, lotsOf, productById, qtyOf } from '../../store/selectors';
import { baht, dateShort, int } from '../../lib/format';
import { Button, IconButton, LinkButton, PhotoPicker, Screen, Sheet, Tag, toast, TopBar } from '../../ui/kit';
import './stock-core.css';

const MOVE_LABEL = { in: 'รับเข้า', sale: 'ขาย', job: 'ใช้งานหน้างาน', adjust: 'ปรับยอด' } as const;

export default function ProductDetailScreen() {
  const { id = '' } = useParams();
  const nav = useNavigate();
  const s = useAppState();
  const owner = canSeeCost(s);
  const p = productById(s, id);
  const [menu, setMenu] = useState(false);
  const [confirm, setConfirm] = useState(false);
  if (!p) return <Navigate to="/products" replace />;

  const group = s.groups.find((g) => g.id === p.groupId);
  const lots = lotsOf(s, p.id);
  const qty = qtyOf(s, p.id);
  const firstId = lots.find((l) => l.qtyLeft > 0)?.id;
  const moves = s.moves.filter((m) => m.productId === p.id).sort((a, b) => b.at.localeCompare(a.at)).slice(0, 5);

  const photo = (
    <>
      {p.image ? <img className="pd__img" src={p.image} alt={p.name} /> : <Icon name="image" size={32} />}
      {owner && <span className="pd__photo-hint">เปลี่ยนรูป</span>}
    </>
  );

  return (
    <Screen
      footer={
        <>
          <LinkButton to={`/qr?ids=${p.id}`} variant="secondary">พิมพ์ QR</LinkButton>
          <LinkButton to={`/products/${p.id}/receive`}>รับเข้าล็อต</LinkButton>
        </>
      }
    >
      <TopBar title="รายละเอียดสินค้า" back="/products" actions={<IconButton icon="more" label="เมนูเพิ่มเติม" onClick={() => setMenu(true)} />} />
      <div className="pd">
        {owner ? (
          <PhotoPicker className="pd__photo" capture={false} onPick={(url) => { actions.updateProduct(p.id, { image: url }); toast('อัปเดตรูปสินค้าแล้ว'); }}>
            {photo}
          </PhotoPicker>
        ) : (
          <div className="pd__photo">{photo}</div>
        )}

        <div className="pd__card">
          {group && <Tag>{group.name}</Tag>}
          <h2 className="t-display-m">{p.name}</h2>
          <span className="t-mono c-ink-3">SKU {p.sku}</span>
          <div className="pd__price">
            <span className="t-display-l num" style={{ textAlign: 'left' }}>{baht(p.price)}</span>
            <Tag tone="moss">คงเหลือ {int(qty)} {p.unit}</Tag>
          </div>
        </div>

        <div className="card">
          <div className="pd__lothead">
            <span className="t-overline">ล็อตสินค้า (ตัดแบบ FIFO)</span>
            {owner && <Tag tone="ochre">เฉพาะเจ้าของ</Tag>}
          </div>
          {lots.length === 0 && <p className="t-body-s c-ink-3" style={{ padding: '12px 0' }}>ยังไม่มีล็อต</p>}
          {lots.map((l) => (
            <div key={l.id} className={`pd__lot${l.qtyLeft === 0 ? ' pd__lot--empty' : ''}`}>
              <div className="pd__lot-main">
                <div className="pd__lot-code">
                  <span className="t-mono-strong">{l.code}</span>
                  {l.id === firstId && <Tag>ตัดก่อน</Tag>}
                </div>
                <span className="t-caption c-ink-2">รับเข้า {dateShort(l.receivedAt)}</span>
              </div>
              <div className="pd__lot-qty">
                <span className="t-label-m">เหลือ {int(l.qtyLeft)}</span>
                {owner && <span className="t-caption c-ink-2">ทุน {baht(l.unitCost)}</span>}
              </div>
            </div>
          ))}
        </div>

        <div className="card">
          <div className="pd__lothead"><span className="t-overline">ความเคลื่อนไหวล่าสุด</span></div>
          {moves.length === 0 && <p className="t-body-s c-ink-3" style={{ padding: '12px 0' }}>ยังไม่มีความเคลื่อนไหว</p>}
          {moves.map((m) => (
            <div key={m.id} className="pd__move">
              <span className="c-ink-3">{dateShort(m.at)}</span>
              <span>{MOVE_LABEL[m.type]}{m.ref ? ` · ${m.ref}` : ''}</span>
              <span className="num" style={{ color: m.qty < 0 ? 'var(--ochre)' : 'var(--moss)' }}>{m.qty > 0 ? '+' : '−'}{int(Math.abs(m.qty))}</span>
            </div>
          ))}
        </div>
      </div>

      <Sheet open={menu} onClose={() => setMenu(false)} title="จัดการสินค้า">
        <div className="sheet-list">
          <button type="button" onClick={() => nav(`/products/${p.id}/edit`)}>แก้ไขสินค้า</button>
          <button type="button" onClick={() => nav(`/qr?ids=${p.id}`)}>พิมพ์ QR</button>
          <button type="button" onClick={() => nav(`/sales/new?product=${p.id}`)}>บันทึกการขาย</button>
          {owner && <button type="button" className="danger" onClick={() => { setMenu(false); setConfirm(true); }}>ลบสินค้า</button>}
        </div>
      </Sheet>
      <Sheet open={confirm} onClose={() => setConfirm(false)} title="ลบสินค้านี้?">
        <p className="t-body-s c-ink-2" style={{ marginBottom: 12 }}>“{p.name}” และล็อตทั้งหมดจะถูกลบ ไม่สามารถย้อนกลับได้</p>
        <div style={{ display: 'flex', gap: 8 }}>
          <Button variant="secondary" block onClick={() => setConfirm(false)}>ยกเลิก</Button>
          <Button block onClick={() => { actions.deleteProduct(p.id); toast('ลบสินค้าแล้ว'); nav('/products', { replace: true }); }}>ลบสินค้า</Button>
        </div>
      </Sheet>
    </Screen>
  );
}
