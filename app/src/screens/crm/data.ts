export type StageId = 'inbound' | 'talk' | 'survey' | 'deposit' | 'schedule' | 'install' | 'care' | 'finish'

export type Stage = { id: StageId; no: string; title: string; finish?: boolean }

export const STAGES: Stage[] = [
  { id: 'inbound', no: '01', title: 'ลูกค้าทัก' },
  { id: 'talk', no: '02', title: 'พูดคุย/สนใจ' },
  { id: 'survey', no: '03', title: 'ดูหน้างาน' },
  { id: 'deposit', no: '04', title: 'มัดจำ' },
  { id: 'schedule', no: '05', title: 'นัดวันติดตั้ง' },
  { id: 'install', no: '06', title: 'ติดตั้ง' },
  { id: 'care', no: '07', title: 'ดูแลหลังติดตั้ง 30 วัน' },
  { id: 'finish', no: '08', title: 'Finish', finish: true },
]

export type Card = {
  id: string
  name: string
  detail: string
  /** Detail is a document reference (shown in mono). */
  mono?: boolean
  /** Linked document kind, used to route on click. */
  link?: 'quote' | 'survey' | 'job'
  stage: StageId
}

export const INITIAL_CARDS: Card[] = [
  { id: 'c1', name: 'คุณวิภา', detail: 'ไฟห้องนอน · LINE', stage: 'inbound' },
  { id: 'c2', name: 'ร้าน Noodle Bar', detail: 'ไฟหน้าร้าน · โทร', stage: 'inbound' },
  { id: 'c3', name: 'คุณธนพล', detail: 'ไฟสวน · Facebook', stage: 'talk' },
  { id: 'c4', name: 'คุณสมชาย', detail: 'บ้านพักสันทราย · SV-018', mono: true, link: 'survey', stage: 'survey' },
  { id: 'c5', name: 'ร้าน Doi Brew', detail: 'QT-V-0011 · ฿58,240', mono: true, link: 'quote', stage: 'deposit' },
  { id: 'c6', name: 'คุณสมชาย', detail: 'JB-041 · 13 ธ.ค.', mono: true, link: 'job', stage: 'schedule' },
  { id: 'c7', name: 'คอนโด The Nest', detail: 'เหลือ 12 วัน', stage: 'care' },
  { id: 'c8', name: 'คุณมาลี', detail: 'ไฟสวน · ปิดงาน', stage: 'finish' },
]

/** Customers who came in this month (design value; the board only shows active cards). */
export const INTAKE_THIS_MONTH = 10

/** Stages counted as "in progress" (03–06). */
export const IN_PROGRESS: StageId[] = ['survey', 'deposit', 'schedule', 'install']

export type Todo = { id: string; text: string; when: string; today?: boolean }
export const TODOS: Todo[] = [
  { id: 't1', text: 'สั่งรางอลูมิเนียม 10 เส้น', when: 'วันนี้', today: true },
  { id: 't2', text: 'ส่งของซ่อม Controller ร้าน Doi Brew', when: 'พรุ่งนี้' },
  { id: 't3', text: 'โทรนัดดูหน้างานคุณธนพล', when: 'ศ. 11 ธ.ค.' },
]

/** Where a card links to, if anywhere. */
export function cardHref(card: Card): string | undefined {
  if (card.link === 'survey') return '/srv/survey'
  if (card.link === 'quote') return card.stage === 'deposit' ? '/qtn/slip' : '/qtn/summary'
  return undefined
}
