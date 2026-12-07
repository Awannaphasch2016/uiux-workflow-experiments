import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Seal, Tag } from '../../components/ui'
import { INITIAL_CARDS, INTAKE_THIS_MONTH, IN_PROGRESS, STAGES, TODOS, cardHref, type Card, type StageId } from './data'
import './crm.css'

export default function CrmBoard() {
  const navigate = useNavigate()
  const [cards, setCards] = useState<Card[]>(INITIAL_CARDS)
  const [dragId, setDragId] = useState<string | null>(null)
  const [overStage, setOverStage] = useState<StageId | null>(null)
  const [done, setDone] = useState<Record<string, boolean>>({})

  const countIn = (ids: StageId[]) => cards.filter((c) => ids.includes(c.stage)).length
  const inProgress = countIn(IN_PROGRESS)
  const finished = countIn(['finish'])
  const pct = Math.round((finished / INTAKE_THIS_MONTH) * 100)

  const drop = (stage: StageId) => {
    if (dragId) {
      setCards((cs) => {
        const moving = cs.find((c) => c.id === dragId)
        if (!moving || moving.stage === stage) return cs
        return [...cs.filter((c) => c.id !== dragId), { ...moving, stage }]
      })
    }
    setDragId(null)
    setOverStage(null)
  }

  return (
    <div className="crm">
      <header className="crm__title">
        <Link to="/" className="crm__back t-caption c-ink-3">← หน้าแรก</Link>
        <h1 className="crm__page-title">
          <span className="crm__next">NEXT</span>
          <span className="crm__page-name">CRM Workflow Board (concept)</span>
        </h1>
      </header>

      <div className="crm__scroll">
        <div className="crm__board">
          <div className="crm__head">
            <div className="crm__head-main">
              <div className="crm__head-title">
                <h2 className="crm__h2">5.1 Workflow ติดตามลูกค้า (CRM)</h2>
                <Tag tone="ochre">นอกขอบเขต 30 MD · แนวคิด</Tag>
              </div>
              <p className="t-body-s c-ink-2">บอร์ดแบบลากวาง โทนสีส้ม · การ์ดเชื่อมกับใบเสนอราคา บันทึกหน้างาน และใบงานติดตั้ง (เฟส 2–3)</p>
            </div>
            <Stat value={INTAKE_THIS_MONTH} label="ลูกค้าเข้ามาเดือนนี้" />
            <Stat value={inProgress} label="อยู่ระหว่างดำเนินการ" />
            <Stat value={finished} label={`ปิดเป็นงานจริง · ${pct}%`} />
          </div>

          <div className="crm__stages">
            {STAGES.map((s) => {
              const list = cards.filter((c) => c.stage === s.id)
              return (
                <section
                  key={s.id}
                  className={['crm__stage', overStage === s.id && 'crm__stage--over'].filter(Boolean).join(' ')}
                  onDragOver={(e) => { e.preventDefault(); if (overStage !== s.id) setOverStage(s.id) }}
                  onDrop={(e) => { e.preventDefault(); drop(s.id) }}
                >
                  <div className={['crm__stage-head', s.finish && 'crm__stage-head--finish'].filter(Boolean).join(' ')}>
                    {s.finish && <Seal />}
                    <span className="t-mono-id c-ink-3">{s.no}</span>
                    <span className="crm__stage-title t-label-m c-ink">{s.title}</span>
                    <span className="t-figure-s c-ink-2">{list.length}</span>
                  </div>
                  {list.map((c) => {
                    const href = cardHref(c)
                    return (
                      <div
                        key={c.id}
                        className={['crm__card', href && 'crm__card--link', dragId === c.id && 'crm__card--drag'].filter(Boolean).join(' ')}
                        draggable
                        role={href ? 'link' : undefined}
                        tabIndex={href ? 0 : undefined}
                        onDragStart={(e) => { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', c.id); setDragId(c.id) }}
                        onDragEnd={() => { setDragId(null); setOverStage(null) }}
                        onClick={() => href && navigate(href)}
                        onKeyDown={(e) => { if (href && e.key === 'Enter') navigate(href) }}
                      >
                        <span className="t-title-client c-ink">{c.name}</span>
                        <span className={c.mono ? 't-mono-id c-ink-2' : 't-caption c-ink-2'}>{c.detail}</span>
                      </div>
                    )
                  })}
                  <div className="crm__drop t-caption c-ink-3">ลากการ์ดมาวาง</div>
                </section>
              )
            })}
          </div>

          <div className="crm__exit">
            <span className="t-label-m c-ink">ไม่ไปต่อ (ปิดลง)</span>
            <span className="t-body-s c-ink-2">ออกจาก Flow ได้ทุกขั้น · ลูกค้าที่จบงานกลายเป็นฐานลูกค้าเดิม (Potential Customer) และกลับเข้ารอบใหม่ได้</span>
          </div>

          <div className="crm__panels">
            <section className="crm__panel">
              <div className="crm__panel-head">
                <h3 className="crm__h3">5.2 To-do รายวันและปฏิทิน</h3>
                <Tag>รอออกแบบ</Tag>
              </div>
              {TODOS.map((t) => (
                <label key={t.id} className="crm__todo">
                  <input
                    type="checkbox"
                    className="crm__check"
                    checked={!!done[t.id]}
                    onChange={() => setDone((d) => ({ ...d, [t.id]: !d[t.id] }))}
                  />
                  <span className={['crm__todo-text t-body-m c-ink', done[t.id] && 'crm__todo-text--done'].filter(Boolean).join(' ')}>{t.text}</span>
                  <span className={['t-label-s', t.today ? 'c-ink' : 'c-ink-3'].join(' ')}>{t.when}</span>
                </label>
              ))}
            </section>
            <section className="crm__panel crm__panel--gap">
              <div className="crm__panel-head">
                <h3 className="crm__h3">5.3 เชื่อมข้อมูล Shopee / Lazada</h3>
              </div>
              <p className="t-body-m c-ink-2">ดึงรายการสินค้า ราคา และจำนวนจากแพลตฟอร์มอัตโนมัติ — ตกลงให้เป็นขั้นตอนถัดไป ในเฟส 1 ใช้การนำเข้าไฟล์ Excel/CSV แทน (STK-13)</p>
            </section>
          </div>
        </div>
      </div>
    </div>
  )
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div className="crm__stat">
      <span className="crm__stat-value">{value}</span>
      <span className="t-caption c-ink-2">{label}</span>
    </div>
  )
}
