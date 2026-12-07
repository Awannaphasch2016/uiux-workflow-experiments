import { useNavigate, useSearchParams } from 'react-router-dom'
import { Screen, Icon, Tag, Button } from '../../components/ui'
import { PRODUCTS } from './data'
import './stk.css'

export default function Product() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const p = PRODUCTS.find((x) => x.sku === params.get('sku')) ?? PRODUCTS[0]

  const back = () => (window.history.length > 1 ? navigate(-1) : navigate('/stk/products'))

  return (
    <Screen
      bodyClassName="stk-det__body"
      footer={
        <div className="stk-footer">
          <Button kind="secondary" onClick={() => navigate('/stk/products')}>พิมพ์ QR</Button>
          <Button>รับเข้าล็อต</Button>
        </div>
      }
    >
      <div className="stk-det__header" style={{ margin: '0 -20px' }}>
        <button type="button" className="stk-iconbtn" aria-label="ย้อนกลับ" onClick={back}><Icon name="back" size={22} /></button>
        <h1 className="stk-display-m c-ink">รายละเอียดสินค้า</h1>
        <button type="button" className="stk-iconbtn" aria-label="เพิ่มเติม"><Icon name="more" size={22} /></button>
      </div>
      <div className="stk-photo">
        <img src="/screens/stk/photo-image.svg" width={32} height={32} alt="" />
      </div>
      <div className="stk-sheet stk-sheet--info">
        <Tag>{p.brand}</Tag>
        <span className="stk-display-m c-ink">{p.name}</span>
        <span className="t-mono-id c-ink-3">SKU {p.sku}</span>
        <div className="stk-sheet__price">
          <span className="stk-display-l c-ink">{p.price}</span>
          <Tag tone="moss">คงเหลือ {p.qty} ชิ้น</Tag>
        </div>
      </div>
      <div className="stk-sheet">
        <div className="stk-lothead">
          <span className="t-overline c-ink">ล็อตสินค้า (ตัดแบบ FIFO)</span>
          <Tag tone="ochre">เฉพาะเจ้าของ</Tag>
        </div>
        {p.lots.map((l) => (
          <div className="stk-lot" key={l.id}>
            <div className="stk-lot__main">
              <div className="stk-lot__id">
                <span className="stk-mono-strong c-ink">{l.id}</span>
                {l.first && <Tag>ตัดก่อน</Tag>}
              </div>
              <span className="t-caption c-ink-2">รับเข้า {l.received}</span>
            </div>
            <div className="stk-lot__qty">
              <span className="t-label-m c-ink">เหลือ {l.left}</span>
              <span className="t-caption c-ink-2">ทุน {l.cost}</span>
            </div>
          </div>
        ))}
      </div>
    </Screen>
  )
}
