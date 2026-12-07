/** Entities of the Bank Studio / Luminos back office (SRS §6.2). The whole DB is plain JSON. */

export type Warehouse = 'BS' | 'LM';
export const WAREHOUSES: readonly Warehouse[] = ['BS', 'LM'];
export const WAREHOUSE_NAME: Record<Warehouse, string> = { BS: 'Bank Studio', LM: 'Luminos' };
export type Role = 'ADMIN' | 'STAFF';
/** ISO instant (UTC) */
export type IsoTime = string;
/** Business date 'YYYY-MM-DD' (Asia/Bangkok) */
export type DateStr = string;

export interface User {
  id: string;
  displayName: string;
  /** stored lower-case */
  username: string;
  role: Role;
  warehouses: Warehouse[];
  passwordHash: string;
  mustChangePassword: boolean;
  active: boolean;
  failedAttempts: number;
  lockedUntil: IsoTime | null;
  lastSignIn: IsoTime | null;
  /** bumped on password change / deactivate to end other sessions */
  sessionEpoch: number;
  createdAt: IsoTime;
}

export interface Group {
  id: string;
  warehouse: Warehouse;
  type: 'BRAND' | 'CATEGORY';
  name: string;
}

export interface Unit {
  name: string;
  decimals: boolean;
}

export interface Channel {
  id: string;
  name: string;
  defaultFeePct: number;
  enabled: Record<Warehouse, boolean>;
}

export interface BusinessSettings {
  issuerName: string;
  taxId: string;
  address: string;
  phone: string;
  logoLight: string | null;
  logoDark: string | null;
  bankText: string;
  terms: string;
  defaultValidityDays: number;
  privacyNotice: string;
}

export interface Settings {
  business: Record<Warehouse, BusinessSettings>;
  system: { ownerRecoveryPhone: string; ownerRecoveryEmail: string };
  channels: Channel[];
  units: Unit[];
}

export interface Product {
  id: string;
  warehouse: Warehouse;
  groupId: string;
  name: string;
  sku: string;
  unit: string;
  listPrice: number;
  /** data URL */
  image: string | null;
  archived: boolean;
  createdAt: IsoTime;
}

export type LotSource = 'RECEIVE' | 'OPENING' | 'ADJUST_IN';
export interface Lot {
  id: string;
  productId: string;
  warehouse: Warehouse;
  receivedDate: DateStr;
  createdAt: IsoTime;
  /** monotonic tie-breaker for FIFO (creation order) */
  seq: number;
  qtyReceived: number;
  qtyRemaining: number;
  /** null = cost pending ("รอต้นทุน") */
  unitCost: number | null;
  source: LotSource;
  note: string;
  userId: string;
}

export type MovementType =
  | 'RECEIVE'
  | 'OPENING'
  | 'SALE'
  | 'RETURN_IN'
  | 'ADJUST_IN'
  | 'ADJUST_OUT'
  | 'JOB_OUT'
  | 'LOT_CORRECTION'
  | 'REVERSAL';
export interface Allocation {
  lotId: string;
  /** signed like the movement: negative = taken out of the lot, positive = put into the lot */
  qty: number;
}
/** Immutable. Cost is always read from the lot's current unit cost (DEC-41). */
export interface Movement {
  id: string;
  type: MovementType;
  productId: string;
  warehouse: Warehouse;
  /** signed: negative = stock out */
  qty: number;
  allocations: Allocation[];
  reference: string;
  refType: 'ORDER' | 'RETURN' | 'ADJUSTMENT' | 'WORK_ORDER' | 'LOT' | 'IMPORT';
  refId: string | null;
  userId: string;
  at: IsoTime;
  date: DateStr;
}

export type OrderStatus = 'DRAFT' | 'CONFIRMED' | 'VOIDED';
export interface OrderLine {
  id: string;
  productId: string;
  /** snapshots for history */
  productName: string;
  sku: string;
  unit: string;
  qty: number;
  unitPrice: number;
  /** FIFO allocations taken at confirm, positive qty, in allocation order */
  allocations: Allocation[];
  /** units returned so far per lot (any disposition), used for "most recently allocated first" */
  returnedByLot: Record<string, number>;
  returnedQty: number;
}
export interface Order {
  id: string;
  warehouse: Warehouse;
  number: string | null;
  channelId: string;
  channelName: string;
  feePct: number;
  externalRef: string;
  orderDate: DateStr;
  status: OrderStatus;
  lines: OrderLine[];
  createdBy: string;
  createdAt: IsoTime;
  confirmedAt: IsoTime | null;
  confirmedDate: DateStr | null;
  voidReason: string;
  voidedAt: IsoTime | null;
  voidDate: DateStr | null;
  voidedBy: string | null;
  idempotencyKey: string | null;
}

export type Disposition = 'RESTOCK' | 'WRITE_OFF';
export interface ReturnLine {
  lineId: string;
  productId: string;
  qty: number;
  disposition: Disposition;
  unitPrice: number;
  /** allocations put back into source lots (RESTOCK only), positive qty */
  restockAllocs: Allocation[];
}
export interface Return {
  id: string;
  orderId: string;
  warehouse: Warehouse;
  lines: ReturnLine[];
  /** returned qty × unit price */
  revenueReversed: number;
  /** round(amount × fee% / 100) before fee kept */
  feeBase: number;
  feeKept: number;
  /** feeBase − feeKept, capped so that the total over the order never exceeds the order fee */
  feeReversed: number;
  /** Admin may set the fee kept once on a return recorded by Staff */
  feeKeptLocked: boolean;
  reason: string;
  userId: string;
  at: IsoTime;
  date: DateStr;
}

export type AdjustReason = 'COUNT_CORRECTION' | 'DAMAGED' | 'LOST' | 'OTHER';
export interface Adjustment {
  id: string;
  warehouse: Warehouse;
  productId: string;
  direction: 'IN' | 'OUT';
  qty: number;
  reasonCode: AdjustReason;
  reasonText: string;
  /** IN only; null = cost pending */
  unitCost: number | null;
  userId: string;
  at: IsoTime;
  date: DateStr;
  movementId: string;
  /** IN: created lot */
  lotId: string | null;
}

// ---------- Quotations ----------
export type VatType = 'VAT' | 'NONVAT';
export type CustomerType = 'INDIVIDUAL' | 'JURISTIC';
export interface Customer {
  name: string;
  type: CustomerType | null;
  taxId: string;
  address: string;
  phone: string;
  email: string;
}
export interface QLine {
  id: string;
  kind: 'CATALOG' | 'FREE';
  productId: string | null;
  name: string;
  sku: string | null;
  unit: string;
  qty: number;
  unitPrice: number;
  /** THB discount for the line, 0 ≤ discount ≤ qty × unitPrice */
  discount: number;
  /** snapshot of the catalog image (catalog lines only) */
  image: string | null;
  /** SRV-03 flag "ต้องใส่ราคา" */
  needsPrice: boolean;
}
export interface IssuerSnapshot {
  name: string;
  taxId: string;
  address: string;
  phone: string;
  logoLight: string | null;
  logoDark: string | null;
  bankText: string;
}
export interface QTotals {
  productsSubtotal: number;
  installationSubtotal: number;
  productsVat: number;
  installationVat: number;
  wht: number;
  payable: number;
}
export interface QRevision {
  /** 0 = original issue (number without suffix) */
  revision: number;
  vatType: VatType;
  customer: Customer;
  products: QLine[];
  installation: QLine[];
  whtOn: boolean;
  deposit: number;
  validityDays: number;
  /** Admin only, never on link/PDF */
  internalNote: string;
  /** null while draft */
  revisionDate: DateStr | null;
  validUntil: DateStr | null;
  /** snapshot of terms text at issue (QTN-08); null when empty */
  terms: string | null;
  issuer: IssuerSnapshot | null;
  issuedAt: IsoTime | null;
  totals: QTotals | null;
}
export interface RefundNote {
  id: string;
  date: DateStr;
  amount: number;
  text: string;
  voided: boolean;
  createdBy: string;
  createdAt: IsoTime;
}
export interface Quotation {
  id: string;
  warehouse: Warehouse;
  /** null until first issue */
  number: string | null;
  vatType: VatType;
  createdBy: string;
  createdAt: IsoTime;
  updatedAt: IsoTime;
  firstIssueDate: DateStr | null;
  /** issued revisions R0, R1, ... */
  issued: QRevision[];
  /** editable working copy: the initial draft, or draft revision R{n+1} */
  draft: QRevision | null;
  /** null = no live link (draft, or erased) */
  token: string | null;
  revokedTokens: string[];
  cancel: { at: IsoTime; date: DateStr; reason: string; by: string } | null;
  refundNotes: RefundNote[];
  /** slip-upload attempt timestamps (rate limit 5 / 10 min per link) */
  uploadAttempts: IsoTime[];
  surveyId: string | null;
  erased: boolean;
}

export type PaymentStatus = 'SUBMITTED' | 'CONFIRMED' | 'REJECTED' | 'VOIDED';
export type PaymentMethod = 'TRANSFER' | 'CASH' | 'OTHER';
export interface PaymentFile {
  name: string;
  mime: string;
  size: number;
  dataUrl: string;
  /** sha-256 of the content */
  hash: string;
}
export interface Payment {
  id: string;
  quotationId: string;
  warehouse: Warehouse;
  source: 'SLIP' | 'ADMIN';
  method: PaymentMethod | null;
  file: PaymentFile | null;
  /** hash kept separately so it survives file deletion on erasure */
  fileHash: string | null;
  claimedAmount: number;
  confirmedAmount: number | null;
  status: PaymentStatus;
  reason: string;
  note: string;
  /** payment date (Admin entries) or upload date (slips) */
  date: DateStr;
  submittedAt: IsoTime;
  decidedAt: IsoTime | null;
  decidedBy: string | null;
}

// ---------- Surveys / work orders ----------
export interface SurveyPhoto {
  id: string;
  name: string;
  dataUrl: string;
}
export interface SurveyItem {
  id: string;
  productId: string | null;
  name: string;
  /** LM group (category) id */
  categoryId: string | null;
  qty: number;
  unit: string;
  note: string;
}
export interface Survey {
  id: string;
  warehouse: Warehouse;
  number: string;
  customerName: string;
  phone: string;
  address: string;
  mapLink: string;
  visitDate: DateStr;
  photos: SurveyPhoto[];
  items: SurveyItem[];
  tags: { photoId: string; itemId: string }[];
  notes: string;
  status: 'DRAFT' | 'CONVERTED';
  createdBy: string;
  createdAt: IsoTime;
  updatedAt: IsoTime;
  quotationIds: string[];
  workOrderId: string | null;
  erased: boolean;
}

export interface WOItem {
  id: string;
  productId: string | null;
  name: string;
  unit: string;
  qty: number;
  note: string;
}
export interface JobEvent {
  kind: 'COMPLETE' | 'REOPEN';
  at: IsoTime;
  date: DateStr;
  productRevenue: number;
  installRevenue: number;
  /** JOB_OUT movements (COMPLETE) or REVERSAL movements (REOPEN) */
  movementIds: string[];
}
export interface WorkOrder {
  id: string;
  warehouse: Warehouse;
  number: string;
  quotationId: string | null;
  surveyId: string | null;
  /** latest issued revision of the quotation when items were last taken from it */
  quotationRevision: number | null;
  customerName: string;
  phone: string;
  address: string;
  mapLink: string;
  appointmentDate: DateStr;
  appointmentTime: string | null;
  technicians: string;
  items: WOItem[];
  method: string;
  photos: SurveyPhoto[];
  notes: string;
  status: 'SCHEDULED' | 'COMPLETED' | 'CANCELLED';
  token: string | null;
  revokedTokens: string[];
  /** link valid through this date (completion/cancel date + 30 days); null while SCHEDULED */
  tokenExpiryDate: DateStr | null;
  completedAt: IsoTime | null;
  completionDate: DateStr | null;
  completedBy: string | null;
  cancelledAt: IsoTime | null;
  cancelReason: string;
  cancelledBy: string | null;
  /** revenue snapshot of the current completion (pre-VAT subtotals) */
  revenueSnapshot: { productRevenue: number; installRevenue: number; date: DateStr } | null;
  events: JobEvent[];
  dnNumber: string | null;
  createdBy: string;
  createdAt: IsoTime;
  updatedAt: IsoTime;
  erased: boolean;
}

export type AuditEntity =
  | 'user' | 'settings' | 'channel' | 'unit' | 'group' | 'product' | 'lot' | 'order' | 'return'
  | 'adjustment' | 'import' | 'quotation' | 'payment' | 'refundNote' | 'survey' | 'workOrder'
  | 'erasure' | 'system';
export interface AuditEntry {
  id: string;
  at: IsoTime;
  date: DateStr;
  userId: string | null;
  /** user display name, or "system" / "customer link" */
  userName: string;
  entity: AuditEntity;
  entityId: string;
  action: string;
  before: Record<string, unknown> | null;
  after: Record<string, unknown> | null;
  warehouse: Warehouse | null;
}

export interface DB {
  schema: 1;
  users: User[];
  groups: Group[];
  settings: Settings;
  products: Product[];
  lots: Lot[];
  movements: Movement[];
  orders: Order[];
  returns: Return[];
  adjustments: Adjustment[];
  quotations: Quotation[];
  payments: Payment[];
  surveys: Survey[];
  workOrders: WorkOrder[];
  audit: AuditEntry[];
  /** document-number counters, key e.g. "SO:BS:2569" */
  counters: Record<string, number>;
  /** monotonic sequence used for FIFO tie-breaks */
  seq: number;
  /** ISO instant that replaces "now" (SRS test clock) or null */
  clockOverride: string | null;
  /** idempotency key → order id (F-03) */
  idempotency: Record<string, string>;
}

/** Calling context: who acts and which warehouse is currently selected. */
export interface Ctx {
  user: User;
  warehouse: Warehouse;
}
