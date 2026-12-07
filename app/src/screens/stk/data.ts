export type Lot = { id: string; received: string; left: number; cost: string; first?: boolean }

export type Product = {
  sku: string
  name: string
  brand: string
  /** formatted, e.g. "฿69.00" */
  price: string
  qty: number
  lots: Lot[]
}

export const BRANDS = ['แบรนด์ A', 'แบรนด์ B'] as const

export const LOW_STOCK_LIMIT = 5

export const PRODUCTS: Product[] = [
  {
    sku: 'BS-E27-09W', name: 'หลอด LED E27 9W Daylight', brand: 'แบรนด์ A', price: '฿69.00', qty: 128,
    lots: [
      { id: 'LOT-2412-01', received: '02 ธ.ค. 69', left: 28, cost: '฿32.00', first: true },
      { id: 'LOT-2412-02', received: '05 ธ.ค. 69', left: 100, cost: '฿30.50' },
    ],
  },
  {
    sku: 'BS-E27-12W', name: 'หลอด LED E27 12W Warm White', brand: 'แบรนด์ A', price: '฿89.00', qty: 4,
    lots: [{ id: 'LOT-2411-07', received: '18 พ.ย. 69', left: 4, cost: '฿41.00', first: true }],
  },
  {
    sku: 'BS-SK-E27', name: 'ขั้วหลอด E27 เซรามิก', brand: 'แบรนด์ B', price: '฿35.00', qty: 310,
    lots: [
      { id: 'LOT-2411-03', received: '10 พ.ย. 69', left: 60, cost: '฿12.00', first: true },
      { id: 'LOT-2412-04', received: '03 ธ.ค. 69', left: 250, cost: '฿11.50' },
    ],
  },
  {
    sku: 'BS-ST64-04', name: 'หลอดวินเทจ E27 ST64 4W', brand: 'แบรนด์ B', price: '฿159.00', qty: 46,
    lots: [{ id: 'LOT-2412-05', received: '04 ธ.ค. 69', left: 46, cost: '฿74.00', first: true }],
  },
  {
    sku: 'BS-STR-2835', name: 'ไฟเส้น LED 2835 5 เมตร', brand: 'แบรนด์ B', price: '฿259.00', qty: 2,
    lots: [{ id: 'LOT-2410-09', received: '21 ต.ค. 69', left: 2, cost: '฿118.00', first: true }],
  },
]

export const skuLine = (p: Product) => `${p.sku} · ${p.brand}`
export const isLow = (p: Product) => p.qty <= LOW_STOCK_LIMIT

export const HOME = {
  warehouse: 'Bank Studio',
  salesToday: '฿18,450.00',
  orders: '42 ออเดอร์',
  netIncome: 'รายรับสุทธิ ฿13,210',
  profit: { label: 'กำไรสุทธิเดือนนี้', value: '฿52,880', note: '+12% จากเดือนก่อน' },
  stockValue: { label: 'มูลค่าสต็อก (ต้นทุน)', value: '฿412,300', note: '248 SKU' },
}
