// Demo data that mirrors the Figma screens. Dates are relative to "now" so the
// dashboard always has a today / this-month figure to show.
import { allocateFifo, applyDraws, lotCode } from './calc';
import type { AppState, Group, Lot, Product, Quote, SaleOrder, StockMove, Survey, Job } from './types';

const DAY = 86_400_000;

function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

export function createSeed(now = new Date()): AppState {
  const iso = (d: Date) => d.toISOString();
  const daysAgo = (n: number, h = 10, m = 0) => {
    const d = new Date(now.getTime() - n * DAY);
    d.setHours(h, m, 0, 0);
    return d;
  };

  const groups: Group[] = [
    { id: 'g-a', warehouseId: 'bank', name: 'แบรนด์ A' },
    { id: 'g-b', warehouseId: 'bank', name: 'แบรนด์ B' },
    { id: 'g-strip', warehouseId: 'luminos', name: 'ไฟเส้น' },
    { id: 'g-ctrl', warehouseId: 'luminos', name: 'Controller' },
    { id: 'g-psu', warehouseId: 'luminos', name: 'หม้อแปลง' },
    { id: 'g-acc', warehouseId: 'luminos', name: 'Accessory' },
  ];

  const P = (
    id: string,
    warehouseId: Product['warehouseId'],
    groupId: string,
    name: string,
    sku: string,
    price: number,
    unit = 'ชิ้น',
  ): Product => ({ id, warehouseId, groupId, name, sku, price, unit, lowStockAt: 5, createdAt: iso(daysAgo(90)) });

  const products: Product[] = [
    P('p-e27-9', 'bank', 'g-a', 'หลอด LED E27 9W Daylight', 'BS-E27-09W', 69),
    P('p-e27-12', 'bank', 'g-a', 'หลอด LED E27 12W Warm White', 'BS-E27-12W', 89),
    P('p-gu10', 'bank', 'g-a', 'หลอด LED GU10 5W Warm', 'BS-GU10-05', 79),
    P('p-sk-e27', 'bank', 'g-b', 'ขั้วหลอด E27 เซรามิก', 'BS-SK-E27', 35),
    P('p-st64', 'bank', 'g-b', 'หลอดวินเทจ E27 ST64 4W', 'BS-ST64-04', 159),
    P('p-strip-b', 'bank', 'g-b', 'ไฟเส้น LED 2835 5 เมตร', 'BS-STR-2835', 259),
    P('p-l-strip', 'luminos', 'g-strip', 'ไฟเส้น LED 2835 Warm 5 ม.', 'LM-STR-2835W', 2500, 'ม้วน'),
    P('p-l-strip-c', 'luminos', 'g-strip', 'ไฟเส้น COB 3000K 5 ม.', 'LM-COB-3000', 3200, 'ม้วน'),
    P('p-l-ctrl', 'luminos', 'g-ctrl', 'Controller WiFi 12V', 'LM-CTL-WF12', 3000, 'ตัว'),
    P('p-l-psu', 'luminos', 'g-psu', 'หม้อแปลง 12V 150W', 'LM-PSU-150', 2000, 'ตัว'),
    P('p-l-rail', 'luminos', 'g-acc', 'รางอลูมิเนียม 1 ม.', 'LM-ALU-1M', 180, 'เส้น'),
  ];

  // Lots: [productId, daysAgo, qtyIn, unitCost]
  const lotSpecs: [string, number, number, number][] = [
    ['p-e27-9', 60, 1200, 32],
    ['p-e27-9', 35, 1000, 30.5],
    ['p-e27-12', 50, 700, 41],
    ['p-gu10', 40, 900, 35],
    ['p-sk-e27', 55, 2600, 14],
    ['p-st64', 45, 700, 72],
    ['p-strip-b', 42, 500, 120],
    ['p-l-strip', 70, 30, 1400],
    ['p-l-strip-c', 70, 12, 1900],
    ['p-l-ctrl', 70, 14, 1650],
    ['p-l-psu', 70, 10, 1100],
    ['p-l-rail', 70, 60, 90],
  ];
  const lotCounter: Record<string, number> = {};
  let lots: Lot[] = lotSpecs.map(([productId, ago, qty, cost], i) => {
    const d = daysAgo(ago, 9);
    const key = `${d.getFullYear() % 100}${String(d.getMonth() + 1).padStart(2, '0')}`;
    lotCounter[key] = (lotCounter[key] ?? 0) + 1;
    return {
      id: `lot-${i + 1}`,
      productId,
      code: lotCode(lotCounter[key], d),
      receivedAt: iso(d),
      qtyIn: qty,
      qtyLeft: qty,
      unitCost: cost,
    };
  });

  const moves: StockMove[] = lots.map((l) => ({
    id: `mv-${l.id}`,
    productId: l.productId,
    type: 'in',
    qty: l.qtyIn,
    at: l.receivedAt,
    ref: l.code,
    by: 'u-owner',
  }));

  // Bank Studio online sales over the last 34 days, consumed FIFO.
  const rand = rng(42);
  const sales: SaleOrder[] = [];
  const sellable = ['p-e27-9', 'p-e27-12', 'p-gu10', 'p-sk-e27', 'p-st64', 'p-strip-b'];
  const targetLeft: Record<string, number> = { 'p-e27-12': 4, 'p-strip-b': 2 };
  let seq = 0;
  for (let ago = 34; ago >= 0; ago--) {
    const n = ago === 0 ? 42 : 24 + Math.floor(rand() * 20);
    for (let k = 0; k < n; k++) {
      const pid = sellable[Math.floor(rand() * sellable.length)];
      const product = products.find((p) => p.id === pid)!;
      const productLots = lots.filter((l) => l.productId === pid);
      const left = productLots.reduce((s, l) => s + l.qtyLeft, 0);
      const floor = targetLeft[pid] ?? 8;
      const qty = Math.min(1 + Math.floor(rand() * 5), left - floor);
      if (qty <= 0) continue;
      const draws = allocateFifo(productLots, qty);
      lots = applyDraws(lots, draws);
      const channel = rand() < 0.6 ? 'Shopee' : 'Lazada';
      const at = iso(daysAgo(ago, 9 + Math.floor(rand() * 7), Math.floor(rand() * 60)));
      seq++;
      sales.push({
        id: `so-${seq}`,
        warehouseId: 'bank',
        orderNo: `${channel === 'Shopee' ? 'SP' : 'LZ'}${String(240000 + seq * 37).padStart(8, '0')}`,
        channel,
        at,
        items: [{ productId: pid, qty, unitPrice: product.price, draws }],
        feePct: channel === 'Shopee' ? 28.5 : 24,
        createdBy: 'u-staff',
      });
      moves.push({ id: `mv-so-${seq}`, productId: pid, type: 'sale', qty: -qty, at, ref: sales[sales.length - 1].orderNo, by: 'u-staff' });
    }
  }

  const t = (ago: number, h: number, m: number) => iso(daysAgo(ago, h, m));

  const surveyPhotos = [
    { id: 'ph-1', label: 'ห้องนั่งเล่น' },
    { id: 'ph-2', label: 'ระเบียง' },
    { id: 'ph-3', label: 'ห้องนอน' },
    { id: 'ph-4', label: 'ฝ้า' },
    { id: 'ph-5', label: 'ตู้ไฟ' },
    { id: 'ph-6', label: 'ทางเดิน' },
  ];

  const surveys: Survey[] = [
    {
      id: 'sv-018',
      docNo: 'SV-2569-018',
      customerName: 'คุณสมชาย · บ้านพักสันทราย',
      address: '88/2 ม.5 ต.สันทรายหลวง อ.สันทราย เชียงใหม่',
      phone: '081-234-5678',
      photos: surveyPhotos,
      items: [
        { id: 'si-1', productId: 'p-l-strip', name: 'ไฟเส้น LED 2835 Warm', unit: 'ม้วน', qty: 2, photoId: 'ph-1' },
        { id: 'si-2', productId: 'p-l-strip', name: 'ไฟเส้น LED 2835 Warm', unit: 'ม้วน', qty: 2, photoId: 'ph-2' },
        { id: 'si-3', productId: 'p-l-ctrl', name: 'Controller WiFi 12V', unit: 'ตัว', qty: 2 },
        { id: 'si-4', productId: 'p-l-psu', name: 'หม้อแปลง 12V 150W', unit: 'ตัว', qty: 2 },
      ],
      note: 'ฝ้าสูง 2.8 ม. ต้องเดินสายผ่านรางเดิม',
      createdAt: t(4, 10, 0),
      quoteId: 'q-12',
      jobId: 'jb-041',
    },
  ];

  const quote = (q: Partial<Quote> & Pick<Quote, 'id' | 'docNo' | 'vat' | 'customerName' | 'status'>): Quote => ({
    token: q.id.replace('q-', 'tk') + 'x7',
    warehouseId: 'luminos',
    withholding: true,
    date: t(2, 10, 15),
    items: [],
    services: [],
    terms: 'มัดจำ 50% ก่อนเริ่มงาน · รับประกันงานติดตั้ง 1 ปี · ราคายืนยัน 30 วัน',
    events: [{ at: t(2, 10, 15), label: 'สร้างใบเสนอราคา' }],
    createdAt: t(2, 10, 15),
    ...q,
  });

  const quotes: Quote[] = [
    quote({
      id: 'q-12',
      docNo: 'QT-V-2569-0012',
      vat: true,
      customerName: 'คุณสมชาย · บ้านพักสันทราย',
      customerAddress: '88/2 ม.5 ต.สันทรายหลวง อ.สันทราย เชียงใหม่',
      customerPhone: '081-234-5678',
      status: 'paid',
      surveyId: 'sv-018',
      items: [
        { id: 'qi-1', productId: 'p-l-strip', name: 'ไฟเส้น LED 2835 Warm 5 ม.', qty: 4, unit: 'ม้วน', unitPrice: 2500, discountPct: 0 },
        { id: 'qi-2', productId: 'p-l-ctrl', name: 'Controller WiFi 12V', qty: 2, unit: 'ตัว', unitPrice: 3000, discountPct: 0 },
        { id: 'qi-3', productId: 'p-l-psu', name: 'หม้อแปลง 12V 150W', qty: 2, unit: 'ตัว', unitPrice: 2000, discountPct: 0 },
      ],
      services: [{ id: 'qs-1', name: 'ค่าแรงติดตั้งไฟเส้นและเดินสาย', note: 'เหมาจ่าย', amount: 10000 }],
      slip: { dataUrl: '', fileName: 'slip_0712.jpg', amount: 31800, at: t(0, 14, 32) },
      events: [
        { at: t(2, 10, 15), label: 'สร้างใบเสนอราคา' },
        { at: t(2, 10, 20), label: 'ส่งลิงก์ให้ลูกค้า' },
        { at: t(2, 18, 2), label: 'ลูกค้าเปิดลิงก์' },
        { at: t(0, 14, 32), label: 'ลูกค้าแนบสลิป' },
      ],
    }),
    quote({
      id: 'q-11',
      docNo: 'QT-V-2569-0011',
      vat: true,
      customerName: 'ร้านกาแฟ Doi Brew',
      status: 'pending',
      items: [
        { id: 'qi-4', productId: 'p-l-strip-c', name: 'ไฟเส้น COB 3000K 5 ม.', qty: 10, unit: 'ม้วน', unitPrice: 3200, discountPct: 0 },
        { id: 'qi-5', productId: 'p-l-ctrl', name: 'Controller WiFi 12V', qty: 4, unit: 'ตัว', unitPrice: 3000, discountPct: 0 },
        { id: 'qi-6', productId: 'p-l-psu', name: 'หม้อแปลง 12V 150W', qty: 4, unit: 'ตัว', unitPrice: 2000, discountPct: 0 },
      ],
      services: [{ id: 'qs-2', name: 'ค่าติดตั้งไฟร้านและเดินสาย', amount: 2500 }],
      events: [
        { at: t(3, 9, 0), label: 'สร้างใบเสนอราคา' },
        { at: t(3, 9, 5), label: 'ส่งลิงก์ให้ลูกค้า' },
      ],
    }),
    quote({
      id: 'q-34',
      docNo: 'QT-N-2569-0034',
      vat: false,
      withholding: false,
      customerName: 'คุณมาลี · ไฟสวน',
      status: 'opened',
      items: [{ id: 'qi-7', productId: 'p-l-strip', name: 'ไฟเส้น LED 2835 Warm 5 ม.', qty: 2, unit: 'ม้วน', unitPrice: 2500, discountPct: 0 }],
      services: [{ id: 'qs-3', name: 'ค่าติดตั้งไฟสวน', amount: 3900 }],
      events: [
        { at: t(5, 11, 0), label: 'สร้างใบเสนอราคา' },
        { at: t(5, 11, 3), label: 'ส่งลิงก์ให้ลูกค้า' },
        { at: t(4, 20, 41), label: 'ลูกค้าเปิดลิงก์' },
      ],
    }),
    quote({
      id: 'q-33',
      docNo: 'QT-N-2569-0033',
      vat: false,
      withholding: false,
      customerName: 'คอนโด The Nest ห้อง 702',
      status: 'draft',
      items: [
        { id: 'qi-8', productId: 'p-l-strip', name: 'ไฟเส้น LED 2835 Warm 5 ม.', qty: 3, unit: 'ม้วน', unitPrice: 2500, discountPct: 0 },
        { id: 'qi-9', productId: 'p-l-psu', name: 'หม้อแปลง 12V 150W', qty: 1, unit: 'ตัว', unitPrice: 2000, discountPct: 0 },
      ],
      services: [{ id: 'qs-4', name: 'ค่าติดตั้ง', amount: 4850 }],
    }),
  ];

  const in6 = new Date(now.getTime() + 6 * DAY);
  in6.setHours(9, 0, 0, 0);
  const jobs: Job[] = [
    {
      id: 'jb-041',
      docNo: 'JB-2569-041',
      surveyId: 'sv-018',
      quoteId: 'q-12',
      customerName: 'คุณสมชาย · บ้านพักสันทราย',
      address: 'บ้านพักสันทราย · 88/2 ม.5 ต.สันทรายหลวง',
      phone: '081-234-5678',
      scheduledAt: iso(in6),
      status: 'scheduled',
      points: [
        {
          id: 'pt-1',
          title: 'ห้องนั่งเล่น (ฝ้าหลืบ)',
          photoId: 'ph-1',
          items: [
            { productId: 'p-l-strip', name: 'ไฟเส้น', qty: 2, unit: 'ม้วน' },
            { productId: 'p-l-ctrl', name: 'Controller', qty: 1, unit: 'ตัว' },
            { productId: 'p-l-psu', name: 'หม้อแปลง', qty: 1, unit: 'ตัว' },
          ],
          method: 'ซ่อนในหลืบฝ้าด้านทิศเหนือ เดินสายผ่านรางเดิมไปตู้ไฟ',
        },
        {
          id: 'pt-2',
          title: 'ระเบียง (ใต้ราวกันตก)',
          photoId: 'ph-2',
          items: [
            { productId: 'p-l-strip', name: 'ไฟเส้น', qty: 2, unit: 'ม้วน' },
            { productId: 'p-l-ctrl', name: 'Controller', qty: 1, unit: 'ตัว' },
            { productId: 'p-l-psu', name: 'หม้อแปลง', qty: 1, unit: 'ตัว' },
          ],
          method: 'ใช้รางอลูมิเนียมกันน้ำ หม้อแปลงไว้ในกล่องกันน้ำข้างประตู',
        },
      ],
      note: 'ลูกค้าขอให้ปรับสีเป็น Warm 3000K ทั้งหมด',
      closePhotos: [],
    },
  ];

  return {
    version: 1,
    users: [
      { id: 'u-owner', username: 'banky.owner', password: 'ledger2569', name: 'คุณแบงค์', role: 'owner' },
      { id: 'u-staff', username: 'staff', password: 'staff2569', name: 'พนักงาน', role: 'staff' },
    ],
    currentWarehouse: 'bank',
    groups,
    products,
    lots,
    sales,
    moves,
    quotes,
    surveys,
    jobs,
    leads: [
      { id: 'ld-1', name: 'คุณวิภา', detail: 'ไฟห้องนอน · LINE', stage: 0, createdAt: t(1, 9, 0) },
      { id: 'ld-2', name: 'ร้าน Noodle Bar', detail: 'ไฟหน้าร้าน · โทร', stage: 0, createdAt: t(2, 9, 0) },
      { id: 'ld-3', name: 'คุณธนพล', detail: 'ไฟสวน · Facebook', stage: 1, createdAt: t(6, 9, 0) },
      { id: 'ld-4', name: 'คุณสมชาย', detail: 'บ้านพักสันทราย · SV-018', stage: 2, ref: 'sv-018', createdAt: t(9, 9, 0) },
      { id: 'ld-5', name: 'ร้าน Doi Brew', detail: 'QT-V-0011 · ฿58,240', stage: 3, ref: 'q-11', createdAt: t(12, 9, 0) },
      { id: 'ld-6', name: 'คุณสมชาย', detail: 'JB-041 · 13 ธ.ค.', stage: 4, ref: 'jb-041', createdAt: t(9, 9, 0) },
      { id: 'ld-7', name: 'คอนโด The Nest', detail: 'เหลือ 12 วัน', stage: 6, createdAt: t(20, 9, 0) },
      { id: 'ld-8', name: 'คุณมาลี', detail: 'ไฟสวน · ปิดงาน', stage: 7, createdAt: t(30, 9, 0) },
      { id: 'ld-9', name: 'คุณปรีชา', detail: 'ไฟโกดัง · ราคาไม่ลงตัว', stage: -1, createdAt: t(15, 9, 0) },
    ],
    todos: [
      { id: 'td-1', text: 'สั่งรางอลูมิเนียม 10 เส้น', due: t(0, 9, 0), done: false },
      { id: 'td-2', text: 'ส่งของซ่อม Controller ร้าน Doi Brew', due: t(-1, 9, 0), done: false },
      { id: 'td-3', text: 'โทรนัดดูหน้างานคุณธนพล', due: t(-4, 9, 0), done: false },
    ],
    counters: { quoteV: 12, quoteN: 34, survey: 18, job: 41, sale: seq, lot: lotCounter },
  };
}
