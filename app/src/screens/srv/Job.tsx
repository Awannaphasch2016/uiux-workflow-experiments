import { useNavigate } from 'react-router-dom'
import { Button, Icon, Screen, Seal, Tag } from '../../components/ui'
import { CLIENT, JOB_NOTE, SPOTS } from './data'
import { Footer, Header, HeaderBtn, PhotoTile } from './parts'

export default function Job() {
  const navigate = useNavigate()
  return (
    <Screen footer={<Footer><Button block onClick={() => navigate('/srv/close')}>เริ่มงาน</Button></Footer>}>
      <Header title={`ใบงาน ${CLIENT.jobNo}`} right={<HeaderBtn icon="phone" label="โทรลูกค้า" href={`tel:${CLIENT.phone}`} />} />
      <div className="srv-body">
        <section className="srv-sheet srv-sheet--gap6">
          <div className="srv-row">
            <span className="srv-date">{CLIENT.schedule}</span>
            <Tag tone="moss">นัดแล้ว</Tag>
          </div>
          <div className="srv-addr">
            <img src="/screens/srv/pin-3-16.svg" width={16} height={16} alt="" />
            <span className="t-body-s c-ink-2">{CLIENT.addressShort}</span>
          </div>
          <div className="srv-btnrow">
            <a className="t-label-m" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CLIENT.address)}`} target="_blank" rel="noreferrer">
              <Icon name="pin" size={18} />เปิดแผนที่
            </a>
            <a className="t-label-m" href={`tel:${CLIENT.phone}`}>
              <Icon name="phone" size={18} />โทรลูกค้า
            </a>
          </div>
        </section>

        <div className="srv-spotlabel t-overline"><Seal />จุดติดตั้ง</div>

        {SPOTS.map((s) => (
          <section className="srv-sheet srv-sheet--gap" key={s.title}>
            <div className="srv-spot">
              <PhotoTile size="sq" />
              <div className="srv-spot__text">
                <span className="t-label-m c-ink">{s.title}</span>
                <span className="t-body-s c-ink-2">{s.items}</span>
              </div>
            </div>
            <div className="srv-callout t-body-s c-ink">{s.how}</div>
          </section>
        ))}

        <div className="srv-margin srv-margin--ochre t-body-s c-ochre">{JOB_NOTE}</div>
      </div>
    </Screen>
  )
}
