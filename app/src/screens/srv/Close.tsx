import { useNavigate } from 'react-router-dom'
import { Button, Screen, Tag } from '../../components/ui'
import { CLIENT, groupItems, product, setState, useSrv } from './data'
import { Footer, Header, HeaderBtn, PhotoTile, SheetHead } from './parts'

export default function Close() {
  const navigate = useNavigate()
  const { items, afterPhotos, closeNote, closed } = useSrv()
  const groups = groupItems(items)

  const addPhoto = () => setState((s) => ({ afterPhotos: [...s.afterPhotos, `รูปที่ ${s.afterPhotos.length + 1}`] }))
  const closeJob = () => setState({ closed: true })

  return (
    <Screen
      footer={
        <Footer>
          {closed
            ? <Button block onClick={() => navigate('/stk/products')}>ดูสต็อกคงเหลือ</Button>
            : <Button block onClick={closeJob}>ปิดงานและตัดสต็อก</Button>}
        </Footer>
      }
    >
      <Header title={`ปิดงาน ${CLIENT.jobNo}`} right={<HeaderBtn icon="more" label="เมนูเพิ่มเติม" />} />
      <div className="srv-body">
        <section className="srv-sheet srv-sheet--gap">
          <SheetHead title="รูปหลังติดตั้ง" />
          <div className="srv-photos srv-photos--wrap">
            {afterPhotos.map((n) => <PhotoTile key={n} size="lg" label={n} />)}
            <button type="button" className="srv-photo srv-photo--lg srv-photo--fixed" onClick={addPhoto} aria-label="ถ่ายรูป">
              <img src="/screens/srv/camera-3-18.svg" width={18} height={18} alt="" />
            </button>
          </div>
        </section>

        <section className="srv-sheet">
          <SheetHead title={closed ? 'ตัดสต็อกแล้ว' : 'สินค้าที่จะตัดสต็อก'} aux={<Tag tone={closed ? 'moss' : 'neutral'}>คลัง Luminos</Tag>} />
          {groups.map((g, i) => {
            const before = product(g.product.key).stock
            const after = Math.max(0, before - g.qty)
            return (
              <div key={g.product.key} className={`srv-item srv-item--tall${i === groups.length - 1 ? ' srv-item--last' : ''}`}>
                <div className="srv-item__text">
                  <span className="t-label-m c-ink">{g.product.name}{g.product.key === 'led' ? ' 5 ม.' : ''}</span>
                  <span className="srv-mono">คงเหลือ {before} <span className="arrow">→</span> {after}</span>
                </div>
                <span className="srv-fig">−{g.qty} {g.product.unit}</span>
              </div>
            )
          })}
        </section>

        <label className="srv-field">
          <span className="t-caption c-ink-2">หมายเหตุปิดงาน</span>
          <input className="srv-input" value={closeNote} onChange={(e) => setState({ closeNote: e.target.value })} />
        </label>
      </div>
    </Screen>
  )
}
