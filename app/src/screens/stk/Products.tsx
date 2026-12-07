import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Screen, Icon, ProductRow } from '../../components/ui'
import { BRANDS, PRODUCTS, isLow, skuLine } from './data'
import './stk.css'

export default function Products() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('E27')
  const [brand, setBrand] = useState<string>('ทั้งหมด')

  const q = query.trim().toLowerCase()
  const shown = useMemo(
    () =>
      PRODUCTS.filter(
        (p) => (brand === 'ทั้งหมด' || p.brand === brand) && (!q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q)),
      ),
    [q, brand],
  )
  const groups = BRANDS.map((b) => ({ brand: b, items: shown.filter((p) => p.brand === b) })).filter((g) => g.items.length)

  return (
    <Screen nav="products">
      <div className="stk-prod__header">
        <h1 className="stk-display-l c-ink">สินค้า · Bank Studio</h1>
        <button type="button" className="stk-iconbtn" aria-label="เพิ่มสินค้า" onClick={() => navigate('/stk/product')}>
          <Icon name="plus" size={22} />
        </button>
      </div>
      <div className="stk-search">
        <label className="stk-search__box">
          <Icon name="search" size={18} />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ค้นหาชื่อหรือ SKU" aria-label="ค้นหาสินค้า" />
        </label>
      </div>
      <div className="stk-tabs" role="tablist">
        {['ทั้งหมด', ...BRANDS].map((b) => (
          <button key={b} type="button" role="tab" aria-selected={brand === b} className="stk-tab t-label-m" onClick={() => setBrand(b)}>
            {b}
          </button>
        ))}
        <button type="button" className="stk-tab t-label-m">+ จัดการแบรนด์</button>
      </div>
      <div className="stk-count">
        <span className="t-body-s c-ink-2">{q ? `พบ ${shown.length} รายการที่ตรงกับ “${query.trim()}”` : `${shown.length} รายการ`}</span>
        <button type="button" className="stk-iconbtn" aria-label="ตัวกรอง"><Icon name="filter" size={22} /></button>
      </div>
      {groups.length === 0 && <p className="stk-empty t-body-m c-ink-3">ไม่พบสินค้า</p>}
      {groups.map((g) => (
        <section key={g.brand}>
          <div className="stk-grouphead"><span className="t-overline c-ink">{g.brand}</span></div>
          <div className="stk-list">
            {g.items.map((p) => (
              <ProductRow key={p.sku} name={p.name} sku={skuLine(p)} price={p.price} qty={p.qty} low={isLow(p)}
                onClick={() => navigate(`/stk/product?sku=${p.sku}`)} />
            ))}
          </div>
        </section>
      ))}
    </Screen>
  )
}
