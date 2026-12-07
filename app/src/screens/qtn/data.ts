import type { QuoteStatus } from '../../components/ui'

export type LineItem = { id: string; name: string; unit: string; price: number; qty: number; discount: number }

export type Quote = {
  key: string
  seq: string
  vat: boolean
  status: QuoteStatus
  client: string
  desc: string
  items: LineItem[]
  installLabel: string
  install: number
  /** Seeded quotes show a fixed amount until edited. */
  amountOverride?: number
}

export const VAT_RATE = 0.07
export const WHT_RATE = 0.03

export const defaultItems = (): LineItem[] => [
  { id: 'led', name: 'ไฟเส้น LED 2835 Warm 5 ม.', unit: 'ม้วน', price: 2500, qty: 4, discount: 0 },
  { id: 'ctl', name: 'Controller WiFi 12V', unit: 'ตัว', price: 3000, qty: 2, discount: 0 },
  { id: 'trf', name: 'หม้อแปลง 12V 150W', unit: 'ตัว', price: 2000, qty: 2, discount: 0 },
]

const seed = (seq: string, vat: boolean, status: QuoteStatus, client: string, amount: number): Quote => ({
  key: `${vat ? 'V' : 'N'}-${seq}`,
  seq,
  vat,
  status,
  client,
  desc: 'ค่าสินค้า + ค่าติดตั้ง',
  items: defaultItems(),
  installLabel: 'ค่าแรงติดตั้งไฟเส้นและเดินสาย',
  install: 10000,
  amountOverride: amount,
})

export const seedQuotes = (): Quote[] => [
  seed('0012', true, 'paid', 'คุณสมชาย · บ้านพักสันทราย', 31800),
  seed('0011', true, 'awaiting', 'ร้านกาแฟ Doi Brew', 58240),
  seed('0034', false, 'opened', 'คุณมาลี · ไฟสวน', 8900),
  seed('0033', false, 'draft', 'คอนโด The Nest ห้อง 702', 14350),
]

export const docNo = (q: Quote) => `QT-${q.vat ? 'V' : 'N'}-2569-${q.seq}`

export type Totals = { goods: number; goodsVat: number; install: number; installVat: number; wht: number; net: number }

export function totals(q: Quote): Totals {
  const goods = q.items.reduce((s, i) => s + i.qty * i.price * (1 - i.discount / 100), 0)
  const goodsVat = q.vat ? goods * VAT_RATE : 0
  const installVat = q.vat ? q.install * VAT_RATE : 0
  const wht = q.install * WHT_RATE
  const net = goods + goodsVat + q.install + installVat - wht
  return { goods, goodsVat, install: q.install, installVat, wht, net: q.amountOverride ?? net }
}

export const fmt = (n: number) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
export const baht = (n: number) => `฿${fmt(n)}`
export const bahtInt = (n: number) => `฿${n.toLocaleString('en-US')}`

export type Filter = 'all' | 'pending' | 'paid' | 'draft'
export const FILTERS: { key: Filter; label: string; match: (s: QuoteStatus) => boolean }[] = [
  { key: 'all', label: 'ทั้งหมด', match: () => true },
  { key: 'pending', label: 'รอชำระ', match: (s) => s === 'awaiting' || s === 'opened' },
  { key: 'paid', label: 'ได้รับสลิป', match: (s) => s === 'paid' },
  { key: 'draft', label: 'ร่าง', match: (s) => s === 'draft' },
]
