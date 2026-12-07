import { useSyncExternalStore } from 'react'
import type { QuoteStatus } from '../../components/ui'
import { defaultItems, seedQuotes, type Quote } from './data'

type State = { quotes: Quote[]; currentKey: string }
let state: State = { quotes: seedQuotes(), currentKey: 'V-0012' }
const listeners = new Set<() => void>()
const set = (next: State) => { state = next; listeners.forEach((l) => l()) }

export function useQtn() {
  const s = useSyncExternalStore((cb) => { listeners.add(cb); return () => { listeners.delete(cb) } }, () => state)
  const current = s.quotes.find((q) => q.key === s.currentKey) ?? s.quotes[0]
  return { quotes: s.quotes, current }
}

export const setCurrent = (key: string) => set({ ...state, currentKey: key })

const patch = (key: string, fn: (q: Quote) => Quote) =>
  set({ ...state, quotes: state.quotes.map((q) => (q.key === key ? fn(q) : q)) })

export function createQuote() {
  const max = Math.max(...state.quotes.map((q) => Number(q.seq)))
  const seq = String(max + 1).padStart(4, '0')
  const q: Quote = {
    key: `V-${seq}`, seq, vat: true, status: 'draft', client: 'คุณสมชาย · บ้านพักสันทราย', desc: 'ค่าสินค้า + ค่าติดตั้ง',
    items: defaultItems(), installLabel: 'ค่าแรงติดตั้งไฟเส้นและเดินสาย', install: 10000,
  }
  set({ quotes: [q, ...state.quotes], currentKey: q.key })
}

export const setQty = (key: string, itemId: string, delta: number) =>
  patch(key, (q) => ({
    ...q, amountOverride: undefined,
    items: q.items.map((i) => (i.id === itemId ? { ...i, qty: Math.max(0, i.qty + delta) } : i)),
  }))

export const setVat = (key: string, vat: boolean) => patch(key, (q) => ({ ...q, vat, amountOverride: undefined }))
export const setStatus = (key: string, status: QuoteStatus) => patch(key, (q) => ({ ...q, status }))
