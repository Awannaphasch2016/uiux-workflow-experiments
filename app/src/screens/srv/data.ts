/** Typed constants + shared in-memory state for the SRV flow (survey → summary → job → close). */
import { useSyncExternalStore } from 'react'

export type Product = {
  key: string
  name: string
  /** short label used on photo tiles */
  short: string
  unit: string
  /** metres per unit (rolls only) */
  metersPerUnit?: number
  stock: number
}

export const PRODUCTS: Product[] = [
  { key: 'led', name: 'ไฟเส้น LED 2835 Warm', short: 'ไฟเส้น', unit: 'ม้วน', metersPerUnit: 5, stock: 18 },
  { key: 'ctrl', name: 'Controller WiFi 12V', short: 'Controller', unit: 'ตัว', stock: 9 },
  { key: 'psu', name: 'หม้อแปลง 12V 150W', short: 'หม้อแปลง', unit: 'ตัว', stock: 6 },
  { key: 'rail', name: 'รางอลูมิเนียมกันน้ำ 2 ม.', short: 'รางอลูมิเนียม', unit: 'เส้น', stock: 12 },
]

export type SurveyItem = {
  id: number
  productKey: string
  qty: number
  /** photo / room the item is tied to; null = none */
  room: string | null
}

export const CLIENT = {
  name: 'คุณสมชาย · บ้านพักสันทราย',
  surveyNo: 'SV-2569-018',
  address: '88/2 ม.5 ต.สันทรายหลวง อ.สันทราย เชียงใหม่',
  addressShort: 'บ้านพักสันทราย · 88/2 ม.5 ต.สันทรายหลวง',
  phone: '0812345678',
  jobNo: 'JB-2569-041',
  schedule: 'ส. 13 ธ.ค. 69 · 09:00',
}

export type Spot = { title: string; items: string; how: string }
export const SPOTS: Spot[] = [
  { title: '1 · ห้องนั่งเล่น (ฝ้าหลืบ)', items: 'ไฟเส้น 2 ม้วน · Controller 1 · หม้อแปลง 1', how: 'วิธีติดตั้ง: ซ่อนในหลืบฝ้าด้านทิศเหนือ เดินสายผ่านรางเดิมไปตู้ไฟ' },
  { title: '2 · ระเบียง (ใต้ราวกันตก)', items: 'ไฟเส้น 2 ม้วน · Controller 1 · หม้อแปลง 1', how: 'วิธีติดตั้ง: ใช้รางอลูมิเนียมกันน้ำ หม้อแปลงไว้ในกล่องกันน้ำข้างประตู' },
]
export const JOB_NOTE = 'หมายเหตุ: ลูกค้าขอให้ปรับสีเป็น Warm 3000K ทั้งหมด'

/** Catalog rows cycled by "เพิ่มรายการ" */
export const ADD_CYCLE: string[] = ['rail', 'led', 'ctrl', 'psu']

type State = {
  items: SurveyItem[]
  /** total survey photos (first 2 shown as thumbnails) */
  photoCount: number
  note: string
  afterPhotos: string[]
  closeNote: string
  closed: boolean
  nextId: number
}

let state: State = {
  items: [
    { id: 1, productKey: 'led', qty: 2, room: 'ห้องนั่งเล่น' },
    { id: 2, productKey: 'led', qty: 2, room: 'ระเบียง' },
    { id: 3, productKey: 'ctrl', qty: 2, room: null },
    { id: 4, productKey: 'psu', qty: 2, room: null },
  ],
  photoCount: 6,
  note: 'ฝ้าสูง 2.8 ม. ต้องเดินสายผ่านรางเดิม',
  afterPhotos: ['ห้องนั่งเล่น', 'ระเบียง'],
  closeNote: 'ใช้ไฟเส้นตามแผน ไม่มีของเหลือ',
  closed: false,
  nextId: 5,
}
const listeners = new Set<() => void>()
export function setState(patch: Partial<State> | ((s: State) => Partial<State>)) {
  state = { ...state, ...(typeof patch === 'function' ? patch(state) : patch) }
  listeners.forEach((l) => l())
}
export function useSrv(): State {
  return useSyncExternalStore(
    (cb) => { listeners.add(cb); return () => { listeners.delete(cb) } },
    () => state,
  )
}

export const product = (key: string) => PRODUCTS.find((p) => p.key === key)!

export type Group = { product: Product; qty: number; lines: SurveyItem[] }
/** Totals per product type, in first-seen order. */
export function groupItems(items: SurveyItem[]): Group[] {
  const out: Group[] = []
  for (const it of items) {
    let g = out.find((x) => x.product.key === it.productKey)
    if (!g) { g = { product: product(it.productKey), qty: 0, lines: [] }; out.push(g) }
    g.qty += it.qty
    g.lines.push(it)
  }
  return out
}
