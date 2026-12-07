import { useMemo, useState, type DragEvent } from 'react';
import { Link } from 'react-router-dom';
import { CRM_STAGES, type Lead } from '../../domain/types';
import { actions, useAppState } from '../../store/store';
import { Button, Field, Seal, Sheet, Tag, TextInput } from '../../ui/kit';
import './crm.css';

const TH_MONTHS = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
const TH_DAYS = ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'];
const DROPPED = -1;

const dayStart = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

function dueLabel(iso: string) {
  const d = new Date(iso);
  const diff = Math.round((dayStart(d) - dayStart(new Date())) / 86400000);
  if (diff === 0) return 'วันนี้';
  if (diff === 1) return 'พรุ่งนี้';
  return `${TH_DAYS[d.getDay()]} ${d.getDate()} ${TH_MONTHS[d.getMonth()]}`;
}

function refLink(ref?: string): { to: string; label: string } | null {
  if (!ref) return null;
  const r = ref.toLowerCase();
  if (r.startsWith('q-')) return { to: `/quotes/${ref}`, label: 'เปิดใบเสนอราคา' };
  if (r.startsWith('sv-')) return { to: `/surveys/${ref}/summary`, label: 'เปิดบันทึกหน้างาน' };
  if (r.startsWith('jb-')) return { to: `/jobs/${ref}`, label: 'เปิดใบงานติดตั้ง' };
  return null;
}

const MONO_RE = /\b(SV|QT|JB)-/;

export default function CrmScreen() {
  const leads = useAppState((s) => s.leads);
  const todos = useAppState((s) => s.todos);
  const [dragId, setDragId] = useState<string | null>(null);
  const [overStage, setOverStage] = useState<number | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDetail, setNewDetail] = useState('');
  const [todoText, setTodoText] = useState('');
  const [todoDue, setTodoDue] = useState(() => new Date().toISOString().slice(0, 10));

  const stats = useMemo(() => {
    const now = new Date();
    const month = leads.filter((l) => {
      const d = new Date(l.createdAt);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    }).length;
    const progress = leads.filter((l) => l.stage >= 1 && l.stage <= 6).length;
    const closed = leads.filter((l) => l.stage === 7).length;
    const pct = leads.length ? Math.round((closed / leads.length) * 100) : 0;
    return { month, progress, closed, pct };
  }, [leads]);

  const sortedTodos = useMemo(() => [...todos].sort((a, b) => a.due.localeCompare(b.due)), [todos]);
  const open = leads.find((l) => l.id === openId) ?? null;
  const dropped = leads.filter((l) => l.stage === DROPPED);

  const onDragStart = (e: DragEvent, id: string) => {
    setDragId(id);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', id);
  };
  const dropTo = (e: DragEvent, stage: number) => {
    e.preventDefault();
    const id = e.dataTransfer.getData('text/plain') || dragId;
    if (id) actions.moveLead(id, stage);
    setDragId(null);
    setOverStage(null);
  };
  const dropProps = (stage: number) => ({
    onDragOver: (e: DragEvent) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      if (overStage !== stage) setOverStage(stage);
    },
    onDragLeave: () => setOverStage((s) => (s === stage ? null : s)),
    onDrop: (e: DragEvent) => dropTo(e, stage),
  });

  const submitLead = () => {
    const name = newName.trim();
    if (!name) return;
    actions.addLead(name, newDetail.trim());
    setNewName('');
    setNewDetail('');
    setAdding(false);
  };
  const submitTodo = () => {
    const text = todoText.trim();
    if (!text || !todoDue) return;
    actions.addTodo(text, new Date(`${todoDue}T09:00:00`).toISOString());
    setTodoText('');
  };

  const Card = ({ l }: { l: Lead }) => (
    <button
      type="button"
      className={`crm-card${dragId === l.id ? ' is-drag' : ''}`}
      draggable
      onDragStart={(e) => onDragStart(e, l.id)}
      onDragEnd={() => { setDragId(null); setOverStage(null); }}
      onClick={() => setOpenId(l.id)}
    >
      <span className="t-title-client crm-card__name">{l.name}</span>
      <span className={`crm-card__detail ${MONO_RE.test(l.detail) ? 't-mono' : 't-caption'}`}>{l.detail}</span>
    </button>
  );

  return (
    <div className="crm">
      <header className="crm__head">
        <div className="crm__headmain">
          <div className="crm__titlerow">
            <h1 className="t-display-l crm__title">5.1 Workflow ติดตามลูกค้า (CRM)</h1>
            <Tag tone="ochre">นอกขอบเขต 30 MD · แนวคิด</Tag>
          </div>
          <p className="t-body-s c-ink-2">บอร์ดแบบลากวาง โทนสีส้ม · การ์ดเชื่อมกับใบเสนอราคา บันทึกหน้างาน และใบงานติดตั้ง (เฟส 2–3)</p>
        </div>
        <div className="crm__stats">
          <div className="crm__stat"><div className="t-figure-m crm__fig num">{stats.month}</div><div className="t-caption c-ink-2">ลูกค้าเข้ามาเดือนนี้</div></div>
          <div className="crm__stat"><div className="t-figure-m crm__fig num">{stats.progress}</div><div className="t-caption c-ink-2">อยู่ระหว่างดำเนินการ</div></div>
          <div className="crm__stat"><div className="t-figure-m crm__fig num">{stats.closed}</div><div className="t-caption c-ink-2">ปิดเป็นงานจริง · {stats.pct}%</div></div>
        </div>
      </header>

      <div className="crm__board" role="list">
        {CRM_STAGES.map((name, i) => {
          const items = leads.filter((l) => l.stage === i);
          const finish = i === CRM_STAGES.length - 1;
          return (
            <section
              key={name}
              role="listitem"
              aria-label={name}
              className={`crm-col${overStage === i ? ' is-over' : ''}`}
              {...dropProps(i)}
            >
              <div className={`crm-col__head${finish ? ' crm-col__head--finish' : ''}`}>
                {finish && <Seal />}
                <span className="t-mono c-ink-3">{String(i + 1).padStart(2, '0')}</span>
                <span className="t-label-m crm-col__name">{name}</span>
                <span className="t-figure-s c-ink-2 num">{items.length}</span>
              </div>
              {items.map((l) => <Card key={l.id} l={l} />)}
              {i === 0 && (
                adding ? (
                  <form className="crm-add" onSubmit={(e) => { e.preventDefault(); submitLead(); }}>
                    <TextInput aria-label="ชื่อลูกค้า" placeholder="ชื่อลูกค้า" value={newName} onChange={(e) => setNewName(e.target.value)} autoFocus />
                    <TextInput aria-label="รายละเอียด" placeholder="รายละเอียด เช่น ไฟห้องนอน · LINE" value={newDetail} onChange={(e) => setNewDetail(e.target.value)} />
                    <div className="crm-add__btns">
                      <Button type="submit" disabled={!newName.trim()}>เพิ่ม</Button>
                      <Button type="button" variant="ghost" onClick={() => setAdding(false)}>ยกเลิก</Button>
                    </div>
                  </form>
                ) : (
                  <button type="button" className="crm-addbtn" onClick={() => setAdding(true)}>+ เพิ่มลูกค้า</button>
                )
              )}
              <div className="crm-slot t-caption c-ink-3">ลากการ์ดมาวาง</div>
            </section>
          );
        })}
      </div>

      <div className={`crm-exit${overStage === DROPPED ? ' is-over' : ''}`} {...dropProps(DROPPED)}>
        <div className="crm-exit__text">
          <span className="t-label-m">ไม่ไปต่อ (ปิดลง)</span>
          <span className="t-body-s c-ink-2">ออกจาก Flow ได้ทุกขั้น · ลูกค้าที่จบงานกลายเป็นฐานลูกค้าเดิม (Potential Customer) และกลับเข้ารอบใหม่ได้</span>
        </div>
        {dropped.length > 0 && (
          <div className="crm-exit__chips">
            {dropped.map((l) => (
              <button key={l.id} type="button" className="crm-chip" draggable onDragStart={(e) => onDragStart(e, l.id)} onDragEnd={() => setDragId(null)} onClick={() => setOpenId(l.id)}>
                {l.name}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="crm__bottom">
        <section className="crm-panel">
          <div className="crm-panel__head">
            <h2 className="t-display-m">5.2 To-do รายวันและปฏิทิน</h2>
            <Tag>รอออกแบบ</Tag>
          </div>
          <ul className="crm-todos">
            {sortedTodos.map((t, i) => {
              const label = dueLabel(t.due);
              return (
                <li key={t.id} className="crm-todo">
                  <input type="checkbox" className="crm-check" checked={t.done} onChange={() => actions.toggleTodo(t.id)} aria-label={t.text} />
                  <span className={`t-body-m crm-todo__text${t.done ? ' is-done' : ''}`}>{t.text}</span>
                  <span className={`t-label-s${i === 0 || label === 'วันนี้' ? '' : ' c-ink-3'}`}>{label}</span>
                  <button type="button" className="crm-todo__rm" aria-label={`ลบ ${t.text}`} onClick={() => actions.removeTodo(t.id)}>×</button>
                </li>
              );
            })}
          </ul>
          <form className="crm-todoadd" onSubmit={(e) => { e.preventDefault(); submitTodo(); }}>
            <TextInput aria-label="งานที่ต้องทำ" placeholder="เพิ่มงาน…" value={todoText} onChange={(e) => setTodoText(e.target.value)} />
            <TextInput aria-label="วันที่ครบกำหนด" type="date" value={todoDue} onChange={(e) => setTodoDue(e.target.value)} className="crm-todoadd__date" />
            <Button type="submit" variant="secondary" disabled={!todoText.trim() || !todoDue}>เพิ่ม</Button>
          </form>
        </section>
        <section className="crm-panel">
          <div className="crm-panel__head"><h2 className="t-display-m">5.3 เชื่อมข้อมูล Shopee / Lazada</h2></div>
          <p className="t-body-m c-ink-2">ดึงรายการสินค้า ราคา และจำนวนจากแพลตฟอร์มอัตโนมัติ — ตกลงให้เป็นขั้นตอนถัดไป ในเฟส 1 ใช้การนำเข้าไฟล์ Excel/CSV แทน (STK-13)</p>
        </section>
      </div>

      <Sheet open={!!open} onClose={() => setOpenId(null)} title={open?.name ?? ''}>
        {open && <LeadEditor key={open.id} lead={open} onDone={() => setOpenId(null)} />}
      </Sheet>
    </div>
  );
}

function LeadEditor({ lead, onDone }: { lead: Lead; onDone: () => void }) {
  const [name, setName] = useState(lead.name);
  const [detail, setDetail] = useState(lead.detail);
  const link = refLink(lead.ref);
  const dirty = name.trim() !== lead.name || detail !== lead.detail;
  return (
    <div className="crm-sheet">
      <div className="t-label-s c-ink-2">ย้ายไปขั้นตอน</div>
      <div className="crm-sheet__stages">
        {CRM_STAGES.map((s, i) => (
          <button key={s} type="button" className={`crm-stagebtn${lead.stage === i ? ' is-on' : ''}`} aria-pressed={lead.stage === i} onClick={() => { actions.moveLead(lead.id, i); onDone(); }}>
            <span className="t-mono">{String(i + 1).padStart(2, '0')}</span> {s}
          </button>
        ))}
        <button type="button" className={`crm-stagebtn crm-stagebtn--drop${lead.stage === DROPPED ? ' is-on' : ''}`} aria-pressed={lead.stage === DROPPED} onClick={() => { actions.moveLead(lead.id, DROPPED); onDone(); }}>
          ไม่ไปต่อ (ปิดลง)
        </button>
      </div>
      <Field label="ชื่อลูกค้า"><TextInput value={name} onChange={(e) => setName(e.target.value)} /></Field>
      <Field label="รายละเอียด"><TextInput value={detail} onChange={(e) => setDetail(e.target.value)} /></Field>
      {link && <Link to={link.to} className="crm-sheet__link t-label-m">{link.label} ({lead.ref}) →</Link>}
      <Button block disabled={!dirty || !name.trim()} onClick={() => { actions.updateLead(lead.id, { name: name.trim(), detail }); onDone(); }}>บันทึก</Button>
    </div>
  );
}
