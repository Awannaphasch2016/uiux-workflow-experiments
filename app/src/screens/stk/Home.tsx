import { Link, useNavigate } from 'react-router-dom'
import { Screen, Icon, Seal, ProductRow, type IconName } from '../../components/ui'
import { HOME, PRODUCTS, isLow, skuLine } from './data'
import './stk.css'

const QUICK: { icon: IconName; label: string; to: string }[] = [
  { icon: 'scan', label: 'สแกนขาย', to: '/srv/survey' },
  { icon: 'download', label: 'รับเข้าล็อต', to: '/stk/product' },
  { icon: 'tag', label: 'บันทึกออเดอร์', to: '/qtn' },
  { icon: 'qr', label: 'พิมพ์ QR', to: '/stk/products' },
]

export default function Home() {
  const navigate = useNavigate()
  const low = PRODUCTS.filter(isLow).sort((a, b) => b.qty - a.qty)

  return (
    <Screen nav="home">
      <div className="stk-home__header">
        <button type="button" className="stk-wh" onClick={() => navigate('/stk/products')}>
          <Icon name="store" size={18} />
          <span className="t-label-m c-ink">{HOME.warehouse}</span>
          <Icon name="chevron" size={16} />
        </button>
        <span className="stk-avatar stk-display-m c-ink" aria-hidden>B</span>
      </div>

      <div className="stk-home__cards">
        <div className="stk-today">
          <span className="stk-today__label t-body-s">
            <Seal />
            ยอดขายวันนี้ · ตัดรอบ 16:00
          </span>
          <span className="stk-hero">{HOME.salesToday}</span>
          <div className="stk-today__foot t-body-s">
            <span>{HOME.orders}</span>
            <span>{HOME.netIncome}</span>
          </div>
        </div>
        <div className="stk-kpis">
          {[HOME.profit, HOME.stockValue].map((k, i) => (
            <div className="stk-kpi" key={k.label}>
              <span className="t-caption c-ink-2">{k.label}</span>
              <span className="stk-display-m c-ink">{k.value}</span>
              <span className={`t-caption ${i === 0 ? 'c-moss' : 'c-ink-2'}`}>{k.note}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="stk-grouphead"><span className="t-overline c-ink">ทางลัด</span></div>
      <div className="stk-quick">
        {QUICK.map((q) => (
          <Link key={q.label} to={q.to} className="stk-quick__item">
            <Icon name={q.icon} size={22} />
            <span className="t-label-s">{q.label}</span>
          </Link>
        ))}
      </div>

      <div className="stk-grouphead">
        <span className="t-overline c-ink">สินค้าใกล้หมด</span>
        <Link to="/stk/products" className="t-label-s stk-link">ดูทั้งหมด</Link>
      </div>
      <div className="stk-list">
        {low.map((p) => (
          <ProductRow key={p.sku} name={p.name} sku={skuLine(p)} price={p.price} qty={p.qty} low
            onClick={() => navigate(`/stk/product?sku=${p.sku}`)} />
        ))}
      </div>
    </Screen>
  )
}
