import { useNavigate } from 'react-router-dom'
import { Button, Icon, Screen } from '../../components/ui'
import { ADD_CYCLE, CLIENT, product, setState, useSrv } from './data'
import { Footer, Header, HeaderBtn, PhotoTile, SheetHead, Stepper } from './parts'

export default function Survey() {
  const navigate = useNavigate()
  const { items, photoCount, note } = useSrv()
  const photoNames = ['ห้องนั่งเล่น', 'ระเบียง']
  const extra = Math.max(0, photoCount - 3)

  const setQty = (id: number, qty: number) =>
    setState((s) => ({ items: s.items.map((i) => (i.id === id ? { ...i, qty } : i)) }))
  const addItem = () =>
    setState((s) => ({
      items: [...s.items, { id: s.nextId, productKey: ADD_CYCLE[s.items.length % ADD_CYCLE.length], qty: 1, room: null }],
      nextId: s.nextId + 1,
    }))

  return (
    <Screen
      footer={<Footer><Button block onClick={() => navigate('/srv/summary')}>บันทึกหน้างาน</Button></Footer>}
    >
      <Header title="บันทึกหน้างาน" right={<HeaderBtn icon="more" label="เมนูเพิ่มเติม" />} />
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

        <section className="srv-sheet srv-sheet--gap">
          <SheetHead title={`รูปหน้างาน (${photoCount})`} aux={<span className="srv-head__link">ดูทั้งหมด</span>} />
          <div className="srv-photos">
            <button type="button" className="srv-photo srv-photo--ink srv-photo--sm" onClick={() => setState({ photoCount: photoCount + 1 })}>
              <img src="/screens/srv/camera-light-18.svg" width={18} height={18} alt="" />
              <span className="t-caption">ถ่ายรูป</span>
            </button>
            {photoNames.map((n) => <PhotoTile key={n} label={n} size="sm" />)}
            <div className="srv-photo srv-photo--sm"><span className="t-caption">+{extra}</span></div>
          </div>
        </section>

        <section className="srv-sheet">
          <SheetHead title="รายการที่ต้องใช้" />
          {items.map((it) => {
            const p = product(it.productKey)
            return (
              <div className="srv-item" key={it.id}>
                <div className="srv-item__text">
                  <span className="t-label-m c-ink">{p.name}</span>
                  <span className="t-caption c-ink-2">
                    {p.unit}{p.metersPerUnit ? ` (${p.metersPerUnit} ม.)` : ''} · รูป: {it.room ?? '—'}
                  </span>
                </div>
                <Stepper value={it.qty} onChange={(v) => setQty(it.id, v)} label={p.name} />
              </div>
            )
          })}
          <button type="button" className="srv-add t-label-m" onClick={addItem}>
            <Icon name="plus" size={18} />เพิ่มรายการ
          </button>
        </section>

        <label className="srv-field">
          <span className="t-caption c-ink-2">หมายเหตุ</span>
          <input className="srv-input" value={note} onChange={(e) => setState({ note: e.target.value })} />
        </label>
      </div>
    </Screen>
  )
}
