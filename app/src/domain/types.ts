// Domain model for the Bank Studio / Luminos ledger.
// All money values are plain numbers in THB (2 decimals applied on display).

export type WarehouseId = 'bank' | 'luminos';
export type Role = 'owner' | 'staff';

export interface User {
  id: string;
  username: string;
  password: string; // prototype only: stored in the browser, not a real auth system
  name: string;
  role: Role;
}

export interface Warehouse {
  id: WarehouseId;
  name: string; // "Bank Studio" | "Luminos"
  groupKind: 'brand' | 'category'; // STK-02: Bank groups by brand, Luminos by category
  groupLabel: string; // "แบรนด์" | "หมวดหมู่"
  initial: string; // logo letter
}

export interface Group {
  id: string;
  warehouseId: WarehouseId;
  name: string;
}

export interface Product {
  id: string;
  warehouseId: WarehouseId;
  groupId: string;
  name: string;
  sku: string;
  price: number; // selling price per unit
  unit: string; // ชิ้น, ม้วน, ตัว
  image?: string; // data URL (resized on upload)
  lowStockAt?: number; // "สินค้าใกล้หมด" threshold, default 5
  createdAt: string;
}

export interface Lot {
  id: string;
  productId: string;
  code: string; // LOT-2412-01
  receivedAt: string; // ISO
  qtyIn: number;
  qtyLeft: number;
  unitCost: number;
  note?: string;
}

/** One FIFO slice: how many units came out of which lot at what cost. */
export interface LotDraw {
  lotId: string;
  lotCode: string;
  qty: number;
  unitCost: number;
}

export type SaleChannel = 'Shopee' | 'Lazada' | 'หน้าร้าน' | 'อื่น ๆ';

export interface SaleItem {
  productId: string;
  qty: number;
  unitPrice: number;
  draws: LotDraw[]; // FIFO allocation at the time of sale (STK-08)
}

export interface SaleOrder {
  id: string;
  warehouseId: WarehouseId;
  orderNo: string; // platform order number or generated SO-xxxx
  channel: SaleChannel;
  at: string; // ISO
  items: SaleItem[];
  feePct: number; // STK-09: platform fee % per order (e.g. 28.5)
  createdBy: string; // user id
}

export type StockMoveType = 'in' | 'sale' | 'job' | 'adjust';

export interface StockMove {
  id: string;
  productId: string;
  type: StockMoveType;
  qty: number; // positive = in, negative = out
  at: string;
  ref?: string; // order no / lot code / job no
  by?: string;
}

// ---------- Quotations (QTN) ----------

/**
 * Payment status, readable by shape (StatusMark):
 * draft (dashed, empty) → opened (¼, customer opened the link) → pending (½, awaiting payment)
 * → paid (full, slip received).
 * "sent" quotes start as `pending`; when the customer opens the link they become `opened`
 * until a slip arrives. `confirmed` = owner confirmed the money (shown as paid).
 */
export type QuoteStatus = 'draft' | 'pending' | 'opened' | 'paid' | 'confirmed';

export interface QuoteItem {
  id: string;
  productId?: string; // pulled from stock (QTN-04)
  name: string;
  qty: number;
  unit: string;
  unitPrice: number;
  discountPct: number;
  image?: string;
}

export interface QuoteService {
  id: string;
  name: string;
  note?: string;
  amount: number; // before VAT
}

export interface QuoteEvent {
  at: string;
  label: string; // สร้างใบเสนอราคา, ส่งลิงก์ให้ลูกค้า, ลูกค้าเปิดลิงก์, ลูกค้าแนบสลิป, ยืนยันรับชำระ
}

export interface Slip {
  dataUrl: string;
  fileName: string;
  amount?: number;
  at: string;
}

export interface Quote {
  id: string;
  token: string; // public link id, /q/:token
  docNo: string; // QT-V-2569-0012 | QT-N-2569-0034 (QTN-02 separate series)
  warehouseId: WarehouseId; // issuing business
  vat: boolean;
  withholding: boolean; // QTN-03: 3% WHT on installation only
  date: string; // ISO date
  customerName: string;
  customerAddress?: string;
  customerPhone?: string;
  items: QuoteItem[];
  services: QuoteService[];
  terms: string; // QTN-08 short terms
  status: QuoteStatus;
  slip?: Slip;
  events: QuoteEvent[];
  surveyId?: string;
  createdAt: string;
}

// ---------- Site survey & installation (SRV) ----------

export interface Photo {
  id: string;
  label: string; // ห้องนั่งเล่น, ระเบียง
  dataUrl?: string; // undefined = placeholder in seed data
}

export interface SurveyItem {
  id: string;
  productId?: string;
  name: string;
  unit: string;
  qty: number;
  photoId?: string; // SRV-02: matched to a photo
}

export interface Survey {
  id: string;
  docNo: string; // SV-2569-018
  customerName: string;
  address: string;
  phone?: string;
  photos: Photo[];
  items: SurveyItem[];
  note: string;
  createdAt: string;
  quoteId?: string;
  jobId?: string;
}

export interface InstallPoint {
  id: string;
  title: string; // ห้องนั่งเล่น (ฝ้าหลืบ)
  photoId?: string;
  items: { productId?: string; name: string; qty: number; unit: string }[];
  method: string; // วิธีติดตั้ง
}

export type JobStatus = 'scheduled' | 'in_progress' | 'done';

export interface Job {
  id: string;
  docNo: string; // JB-2569-041
  surveyId?: string;
  quoteId?: string;
  customerName: string;
  address: string;
  phone?: string;
  scheduledAt: string; // ISO datetime
  status: JobStatus;
  points: InstallPoint[];
  note?: string; // หมายเหตุ for the technician
  closePhotos: Photo[];
  closeNote?: string;
  closedAt?: string;
}

// ---------- CRM (concept, phase 5.1) ----------

export const CRM_STAGES = [
  'ลูกค้าทัก',
  'พูดคุย/สนใจ',
  'ดูหน้างาน',
  'มัดจำ',
  'นัดวันติดตั้ง',
  'ติดตั้ง',
  'ดูแลหลังติดตั้ง 30 วัน',
  'Finish',
] as const;

export interface Lead {
  id: string;
  name: string;
  detail: string; // ไฟห้องนอน · LINE
  stage: number; // 0..7 index into CRM_STAGES, -1 = dropped (ไม่ไปต่อ)
  ref?: string;
  createdAt: string;
}

export interface Todo {
  id: string;
  text: string;
  due: string; // ISO date
  done: boolean;
}

export interface Counters {
  quoteV: number;
  quoteN: number;
  survey: number;
  job: number;
  sale: number;
  lot: Record<string, number>; // per YYMM
}

export interface AppState {
  version: 1;
  users: User[];
  sessionUserId?: string;
  currentWarehouse: WarehouseId;
  groups: Group[];
  products: Product[];
  lots: Lot[];
  sales: SaleOrder[];
  moves: StockMove[];
  quotes: Quote[];
  surveys: Survey[];
  jobs: Job[];
  leads: Lead[];
  todos: Todo[];
  counters: Counters;
}
