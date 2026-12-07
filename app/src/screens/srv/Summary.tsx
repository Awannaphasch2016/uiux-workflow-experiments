import { useNavigate } from 'react-router-dom'
import { Button, Screen } from '../../components/ui'
import { CLIENT, groupItems, product, useSrv } from './data'
import { Footer, Header, HeaderBtn, PhotoTile, SheetHead } from './parts'

export default function Summary() {
  const navigate = useNavigate()
  const { items } = useSrv()
  const groups = groupItems(items)
  const rooms = (g: ReturnType<typeof groupItems>[number]) => g.lines.filter((l) => l.room)

  return (
    <Screen
      footer={
        <Footer>
          <Button kind="secondary" onClick={() => navigate('/srv/job')}>สร้างใบงาน</Button>
          <Button onClick={() => navigate('/qtn/new')}>แปลงเป็นใบเสนอราคา</Button>
        </Footer>
      }
    >
      <Header title="สรุปหน้างาน" right={<HeaderBtn icon="more" label="เมนูเพิ่มเติม" />} />
      <div className="srv-body">
        <section className="srv-sheet srv-sheet--gap4">
          <div className="srv-row">
            <span className="srv-clientname">{CLIENT.name}</span>
            <span className="srv-id">{CLIENT.surveyNo}</span>
          </div>
          <div className="srv-addr">
            <img src="/screens/srv/pin-3-16.svg" width={16} height={16} alt="" />
            <span className="t-body-s c-ink-2">{CLIENT.address}</span>
          </div>
        </section>

        <section className="srv-sheet">
          <SheetHead title="รวมตามประเภท (อัตโนมัติ)" aux={<span className="c-ink-2">{groups.length} ประเภท</span>} />
          {groups.map((g, i) => {
            const meters = g.product.metersPerUnit ? g.qty * g.product.metersPerUnit : 0
            const sub = meters && rooms(g).length
              ? `รวม ${meters} ม. · ${rooms(g).map((l) => `${l.room} ${l.qty}`).join(' + ')}`
              : `จาก ${g.lines.length} รายการ`
            return (
              <div key={g.product.key} className={`srv-item srv-item--tall${i === groups.length - 1 ? ' srv-item--last' : ''}`}>
                <div className="srv-item__text">
                  <span className="t-label-m c-ink">{g.product.name}</span>
                  <span className="t-caption c-ink-2">{sub}</span>
                </div>
                <span className="srv-fig">{g.qty} {g.product.unit}</span>
              </div>
            )
          })}
        </section>

        <section className="srv-sheet srv-sheet--gap">
          <SheetHead title="รูปที่จับคู่กับรายการ" />
          <div className="srv-photos">
            {items.map((it) => {
              const p = product(it.productKey)
              return <PhotoTile key={it.id} size="md" label={p.key === 'led' ? `${p.short} ×${it.qty}` : p.short} />
            })}
          </div>
        </section>

        <div className="srv-margin t-body-s c-ink-2">ดึงราคาจากสต็อก Luminos และสร้างส่วนค่าติดตั้งให้อัตโนมัติ</div>
      </div>
    </Screen>
  )
}
