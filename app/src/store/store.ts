// Client-side store persisted to localStorage. One module-level state object,
// read in components with useAppState(selector) and changed only through `actions`.
import { useSyncExternalStore } from 'react';
import {
  allocateFifo,
  applyDraws,
  jobDocNo,
  lotCode,
  lotKey,
  quoteDocNo,
  saleDocNo,
  surveyDocNo,
  groupSurveyItems,
} from '../domain/calc';
import { createSeed } from '../domain/seed';
import type {
  AppState,
  Group,
  Job,
  Lead,
  Lot,
  Photo,
  Product,
  Quote,
  SaleChannel,
  SaleOrder,
  Slip,
  StockMove,
  Survey,
  WarehouseId,
} from '../domain/types';

const KEY = 'studio-ledger-fermat:v1';

export const uid = (p = 'id') => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
const nowIso = () => new Date().toISOString();

function load(): AppState {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw) as AppState;
      if (s.version === 1) return s;
    }
  } catch {
    /* corrupted storage → reseed */
  }
  return createSeed();
}

let state: AppState = typeof localStorage === 'undefined' ? createSeed() : load();
const listeners = new Set<() => void>();
if (typeof localStorage !== 'undefined' && !localStorage.getItem(KEY)) queueMicrotask(() => persist());

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch (e) {
    // Quota exceeded (large photos). Keep working in memory.
    console.warn('Could not persist state', e);
  }
}

function set(fn: (s: AppState) => AppState) {
  state = fn(state);
  persist();
  listeners.forEach((l) => l());
}

// Another tab (e.g. the customer link page) changed storage → pick it up.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === KEY && e.newValue) {
      state = JSON.parse(e.newValue);
      listeners.forEach((l) => l());
    }
  });
}

export const getState = () => state;

const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
};

/**
 * Subscribe to the store. The snapshot is the (immutable) state object itself, so the
 * selector may freely build new arrays: it runs on each render, not inside the snapshot.
 */
export function useAppState(): AppState;
export function useAppState<T>(selector: (s: AppState) => T): T;
export function useAppState<T>(selector?: (s: AppState) => T) {
  const s = useSyncExternalStore(subscribe, getState);
  return selector ? selector(s) : s;
}

// ---------------------------------------------------------------------------

export interface NewSaleInput {
  warehouseId: WarehouseId;
  channel: SaleChannel;
  orderNo?: string;
  feePct: number;
  at?: string;
  items: { productId: string; qty: number; unitPrice: number }[];
}

export interface CloseJobInput {
  photos: Photo[];
  note?: string;
  cuts: { productId: string; qty: number }[];
}

export interface ImportRow {
  group: string;
  name: string;
  sku: string;
  price: number;
  unit?: string;
  qty?: number;
  cost?: number;
}

/** FIFO stock-out of one product; returns draws and the updated lots. Throws InsufficientStockError. */
function stockOut(s: AppState, productId: string, qty: number) {
  const productLots = s.lots.filter((l) => l.productId === productId);
  const draws = allocateFifo(productLots, qty);
  return { draws, lots: applyDraws(s.lots, draws) };
}

export const actions = {
  // ---- session ----
  login(username: string, password: string): boolean {
    const u = state.users.find((x) => x.username === username.trim() && x.password === password);
    if (!u) return false;
    set((s) => ({ ...s, sessionUserId: u.id }));
    return true;
  },
  logout() {
    set((s) => ({ ...s, sessionUserId: undefined }));
  },
  setWarehouse(id: WarehouseId) {
    set((s) => ({ ...s, currentWarehouse: id }));
  },
  resetDemo() {
    const keepSession = state.sessionUserId;
    state = createSeed();
    state.sessionUserId = keepSession;
    persist();
    listeners.forEach((l) => l());
  },

  // ---- groups (brands / categories) ----
  addGroup(warehouseId: WarehouseId, name: string): Group {
    const g = { id: uid('g'), warehouseId, name: name.trim() };
    set((s) => ({ ...s, groups: [...s.groups, g] }));
    return g;
  },
  renameGroup(id: string, name: string) {
    set((s) => ({ ...s, groups: s.groups.map((g) => (g.id === id ? { ...g, name: name.trim() } : g)) }));
  },
  /** Only empty groups can be deleted. Returns false if products still use it. */
  deleteGroup(id: string): boolean {
    if (state.products.some((p) => p.groupId === id)) return false;
    set((s) => ({ ...s, groups: s.groups.filter((g) => g.id !== id) }));
    return true;
  },

  // ---- products & lots ----
  addProduct(p: Omit<Product, 'id' | 'createdAt'>): Product {
    const product: Product = { ...p, id: uid('p'), createdAt: nowIso() };
    set((s) => ({ ...s, products: [...s.products, product] }));
    return product;
  },
  updateProduct(id: string, patch: Partial<Product>) {
    set((s) => ({ ...s, products: s.products.map((p) => (p.id === id ? { ...p, ...patch, id } : p)) }));
  },
  deleteProduct(id: string) {
    set((s) => ({
      ...s,
      products: s.products.filter((p) => p.id !== id),
      lots: s.lots.filter((l) => l.productId !== id),
    }));
  },
  /** STK-07: receive stock as a lot with its own unit cost. */
  receiveLot(productId: string, qty: number, unitCost: number, note?: string, at = new Date()): Lot {
    const key = lotKey(at);
    const seq = (state.counters.lot[key] ?? 0) + 1;
    const lot: Lot = {
      id: uid('lot'),
      productId,
      code: lotCode(seq, at),
      receivedAt: at.toISOString(),
      qtyIn: qty,
      qtyLeft: qty,
      unitCost,
      note,
    };
    const move: StockMove = { id: uid('mv'), productId, type: 'in', qty, at: lot.receivedAt, ref: lot.code, by: state.sessionUserId };
    set((s) => ({
      ...s,
      lots: [...s.lots, lot],
      moves: [...s.moves, move],
      counters: { ...s.counters, lot: { ...s.counters.lot, [key]: seq } },
    }));
    return lot;
  },
  /** STK-06/08/09: record a sale, consuming lots FIFO. Throws InsufficientStockError. */
  recordSale(input: NewSaleInput): SaleOrder {
    let lots = state.lots;
    const at = input.at ?? nowIso();
    const seq = state.counters.sale + 1;
    const orderNo = input.orderNo?.trim() || saleDocNo(seq);
    const items = input.items.map((it) => {
      const { draws, lots: next } = stockOut({ ...state, lots }, it.productId, it.qty);
      lots = next;
      return { ...it, draws };
    });
    const order: SaleOrder = {
      id: uid('so'),
      warehouseId: input.warehouseId,
      orderNo,
      channel: input.channel,
      at,
      items,
      feePct: input.feePct,
      createdBy: state.sessionUserId ?? 'unknown',
    };
    const moves: StockMove[] = items.map((i) => ({
      id: uid('mv'),
      productId: i.productId,
      type: 'sale',
      qty: -i.qty,
      at,
      ref: orderNo,
      by: state.sessionUserId,
    }));
    set((s) => ({ ...s, lots, sales: [...s.sales, order], moves: [...s.moves, ...moves], counters: { ...s.counters, sale: seq } }));
    return order;
  },
  /** STK-13: import products (and optional opening lot) from CSV rows. Returns count. */
  importProducts(warehouseId: WarehouseId, rows: ImportRow[]): number {
    let n = 0;
    for (const r of rows) {
      if (!r.name) continue;
      let g = state.groups.find((x) => x.warehouseId === warehouseId && x.name === r.group);
      if (!g) g = actions.addGroup(warehouseId, r.group || 'ทั่วไป');
      const p = actions.addProduct({
        warehouseId,
        groupId: g.id,
        name: r.name,
        sku: r.sku,
        price: r.price || 0,
        unit: r.unit || 'ชิ้น',
        lowStockAt: 5,
      });
      if (r.qty && r.qty > 0) actions.receiveLot(p.id, r.qty, r.cost ?? 0, 'นำเข้าจากไฟล์');
      n++;
    }
    return n;
  },

  // ---- quotations ----
  createQuote(input: Partial<Quote> & { vat: boolean }): Quote {
    const vat = input.vat;
    const seq = (vat ? state.counters.quoteV : state.counters.quoteN) + 1;
    const at = nowIso();
    const q: Quote = {
      id: uid('q'),
      token: Math.random().toString(36).slice(2, 10),
      docNo: quoteDocNo(vat, seq),
      warehouseId: 'luminos',
      withholding: true,
      date: at,
      customerName: '',
      items: [],
      services: [],
      terms: 'มัดจำ 50% ก่อนเริ่มงาน · รับประกันงานติดตั้ง 1 ปี · ราคายืนยัน 30 วัน',
      status: 'draft',
      events: [{ at, label: 'สร้างใบเสนอราคา' }],
      createdAt: at,
      ...input,
    };
    set((s) => ({
      ...s,
      quotes: [q, ...s.quotes],
      counters: { ...s.counters, [vat ? 'quoteV' : 'quoteN']: seq },
    }));
    return q;
  },
  /** Switching VAT ↔ non-VAT on a draft re-issues the number from the other series (QTN-02). */
  updateQuote(id: string, patch: Partial<Quote>) {
    const cur = state.quotes.find((q) => q.id === id);
    if (!cur) return;
    let extra: Partial<Quote> = {};
    let counters = state.counters;
    if (patch.vat !== undefined && patch.vat !== cur.vat && cur.status === 'draft') {
      const seq = (patch.vat ? counters.quoteV : counters.quoteN) + 1;
      extra = { docNo: quoteDocNo(patch.vat, seq) };
      counters = { ...counters, [patch.vat ? 'quoteV' : 'quoteN']: seq };
    }
    set((s) => ({ ...s, counters, quotes: s.quotes.map((q) => (q.id === id ? { ...q, ...patch, ...extra, id } : q)) }));
  },
  deleteQuote(id: string) {
    set((s) => ({ ...s, quotes: s.quotes.filter((q) => q.id !== id) }));
  },
  /** QTN-05: send link → awaiting payment. */
  sendQuote(id: string) {
    set((s) => ({
      ...s,
      quotes: s.quotes.map((q) =>
        q.id === id
          ? {
              ...q,
              status: q.status === 'draft' ? 'pending' : q.status,
              events: q.events.some((e) => e.label === 'ส่งลิงก์ให้ลูกค้า')
                ? q.events
                : [...q.events, { at: nowIso(), label: 'ส่งลิงก์ให้ลูกค้า' }],
            }
          : q,
      ),
    }));
  },
  /** Called by the public link page. */
  markOpened(token: string) {
    const q = state.quotes.find((x) => x.token === token);
    if (!q || q.events.some((e) => e.label === 'ลูกค้าเปิดลิงก์')) return;
    set((s) => ({
      ...s,
      quotes: s.quotes.map((x) =>
        x.token === token
          ? {
              ...x,
              status: x.status === 'pending' || x.status === 'draft' ? 'opened' : x.status,
              events: [...x.events, { at: nowIso(), label: 'ลูกค้าเปิดลิงก์' }],
            }
          : x,
      ),
    }));
  },
  /** QTN-06: customer attaches a transfer slip from the link. */
  attachSlip(token: string, slip: Omit<Slip, 'at'>) {
    const at = nowIso();
    set((s) => ({
      ...s,
      quotes: s.quotes.map((x) =>
        x.token === token ? { ...x, status: 'paid', slip: { ...slip, at }, events: [...x.events, { at, label: 'ลูกค้าแนบสลิป' }] } : x,
      ),
    }));
  },
  confirmPayment(id: string) {
    set((s) => ({
      ...s,
      quotes: s.quotes.map((x) =>
        x.id === id ? { ...x, status: 'confirmed', events: [...x.events, { at: nowIso(), label: 'ยืนยันรับชำระ' }] } : x,
      ),
    }));
  },
  /** ตีกลับสลิป: slip rejected, back to awaiting payment. */
  rejectSlip(id: string) {
    set((s) => ({
      ...s,
      quotes: s.quotes.map((x) =>
        x.id === id ? { ...x, status: 'pending', slip: undefined, events: [...x.events, { at: nowIso(), label: 'ตีกลับสลิป' }] } : x,
      ),
    }));
  },

  // ---- surveys & jobs ----
  createSurvey(input: Partial<Survey>): Survey {
    const seq = state.counters.survey + 1;
    const sv: Survey = {
      id: uid('sv'),
      docNo: surveyDocNo(seq),
      customerName: '',
      address: '',
      photos: [],
      items: [],
      note: '',
      createdAt: nowIso(),
      ...input,
    };
    set((s) => ({ ...s, surveys: [sv, ...s.surveys], counters: { ...s.counters, survey: seq } }));
    return sv;
  },
  updateSurvey(id: string, patch: Partial<Survey>) {
    set((s) => ({ ...s, surveys: s.surveys.map((x) => (x.id === id ? { ...x, ...patch, id } : x)) }));
  },
  /** SRV-03: one click → quotation, prices pulled from Luminos stock. */
  surveyToQuote(surveyId: string, vat = true): Quote {
    const sv = state.surveys.find((x) => x.id === surveyId)!;
    if (sv.quoteId && state.quotes.some((q) => q.id === sv.quoteId)) return state.quotes.find((q) => q.id === sv.quoteId)!;
    const groupsOf = groupSurveyItems(sv.items);
    const q = actions.createQuote({
      vat,
      customerName: sv.customerName,
      customerAddress: sv.address,
      customerPhone: sv.phone,
      surveyId,
      items: groupsOf.map((g) => {
        const p = g.productId ? state.products.find((x) => x.id === g.productId) : undefined;
        return {
          id: uid('qi'),
          productId: g.productId,
          name: p?.name ?? g.name,
          qty: g.qty,
          unit: g.unit,
          unitPrice: p?.price ?? 0,
          discountPct: 0,
          image: p?.image,
        };
      }),
      services: [{ id: uid('qs'), name: 'ค่าแรงติดตั้งและเดินสาย', note: 'เหมาจ่าย', amount: 0 }],
    });
    actions.updateSurvey(surveyId, { quoteId: q.id });
    return q;
  },
  /** SRV-04: create an installation job sheet from a survey. */
  surveyToJob(surveyId: string): Job {
    const sv = state.surveys.find((x) => x.id === surveyId)!;
    if (sv.jobId && state.jobs.some((j) => j.id === sv.jobId)) return state.jobs.find((j) => j.id === sv.jobId)!;
    const seq = state.counters.job + 1;
    const byPhoto = new Map<string, typeof sv.items>();
    for (const it of sv.items) {
      const k = it.photoId ?? '_';
      byPhoto.set(k, [...(byPhoto.get(k) ?? []), it]);
    }
    const when = new Date(Date.now() + 3 * 86_400_000);
    when.setHours(9, 0, 0, 0);
    const job: Job = {
      id: uid('jb'),
      docNo: jobDocNo(seq),
      surveyId,
      quoteId: sv.quoteId,
      customerName: sv.customerName,
      address: sv.address,
      phone: sv.phone,
      scheduledAt: when.toISOString(),
      status: 'scheduled',
      points: [...byPhoto.entries()].map(([photoId, items]) => ({
        id: uid('pt'),
        title: sv.photos.find((p) => p.id === photoId)?.label ?? 'จุดติดตั้ง',
        photoId: photoId === '_' ? undefined : photoId,
        items: items.map((i) => ({ productId: i.productId, name: i.name, qty: i.qty, unit: i.unit })),
        method: '',
      })),
      note: sv.note,
      closePhotos: [],
    };
    set((s) => ({
      ...s,
      jobs: [job, ...s.jobs],
      surveys: s.surveys.map((x) => (x.id === surveyId ? { ...x, jobId: job.id } : x)),
      counters: { ...s.counters, job: seq },
    }));
    return job;
  },
  updateJob(id: string, patch: Partial<Job>) {
    set((s) => ({ ...s, jobs: s.jobs.map((j) => (j.id === id ? { ...j, ...patch, id } : j)) }));
  },
  /** SRV-06: close the job and cut Luminos stock FIFO. Throws InsufficientStockError. */
  closeJob(id: string, input: CloseJobInput) {
    const job = state.jobs.find((j) => j.id === id)!;
    let lots = state.lots;
    const at = nowIso();
    const moves: StockMove[] = [];
    for (const c of input.cuts) {
      if (c.qty <= 0) continue;
      const r = stockOut({ ...state, lots }, c.productId, c.qty);
      lots = r.lots;
      moves.push({ id: uid('mv'), productId: c.productId, type: 'job', qty: -c.qty, at, ref: job.docNo, by: state.sessionUserId });
    }
    set((s) => ({
      ...s,
      lots,
      moves: [...s.moves, ...moves],
      jobs: s.jobs.map((j) =>
        j.id === id ? { ...j, status: 'done', closePhotos: input.photos, closeNote: input.note, closedAt: at } : j,
      ),
    }));
  },

  // ---- CRM ----
  addLead(name: string, detail: string): Lead {
    const l: Lead = { id: uid('ld'), name, detail, stage: 0, createdAt: nowIso() };
    set((s) => ({ ...s, leads: [...s.leads, l] }));
    return l;
  },
  moveLead(id: string, stage: number) {
    set((s) => ({ ...s, leads: s.leads.map((l) => (l.id === id ? { ...l, stage } : l)) }));
  },
  updateLead(id: string, patch: Partial<Lead>) {
    set((s) => ({ ...s, leads: s.leads.map((l) => (l.id === id ? { ...l, ...patch, id } : l)) }));
  },
  addTodo(text: string, due: string) {
    set((s) => ({ ...s, todos: [...s.todos, { id: uid('td'), text, due, done: false }] }));
  },
  toggleTodo(id: string) {
    set((s) => ({ ...s, todos: s.todos.map((t) => (t.id === id ? { ...t, done: !t.done } : t)) }));
  },
  removeTodo(id: string) {
    set((s) => ({ ...s, todos: s.todos.filter((t) => t.id !== id) }));
  },
};
