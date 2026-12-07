import { Link } from 'react-router-dom'
import { SECTIONS } from './App'
import { Seal } from './components/ui'
import './gallery.css'

/** Landing page: index of every screen in the Figma file, grouped by section. */
export default function Gallery() {
  return (
    <main className="gallery">
      <header className="gallery__head">
        <p className="t-mono-id c-ink-2 gallery__eyebrow"><Seal /> BANK STUDIO · LUMINOS — REDESIGN 2569</p>
        <h1 className="gallery__title">Studio Ledger</h1>
        <p className="t-body-m c-ink-2">
          สมุดบัญชีโครงการของสตูดิโอสถาปัตย์: กระดาษอุ่น หมึกคม ตัวเลขทุกตัวอยู่ในตำแหน่งที่คาดไว้ —
          ใช้กับหน้าจอสต็อก ใบเสนอราคา สำรวจหน้างาน ติดตั้ง และ CRM
        </p>
      </header>
      {SECTIONS.map((s) => (
        <section key={s.code} className="gallery__section">
          <h2 className="t-overline c-ink-2 gallery__section-title">
            <span className="t-mono-id c-seal">{s.code}</span> {s.name}
          </h2>
          <ul className="gallery__list">
            {s.routes.map((r) => (
              <li key={r.path}>
                <Link to={r.path} className="gallery__item">
                  <span className="t-mono-id c-seal">{r.code}</span>
                  <span className="t-label-m c-ink">{r.title}</span>
                  <span className="t-mono-id c-ink-3">{r.path}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  )
}
