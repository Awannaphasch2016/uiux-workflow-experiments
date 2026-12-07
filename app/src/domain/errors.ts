/** Domain error type. Every business-rule failure is a DomainError carrying the exact Thai message. */
export type ErrorCode =
  | 'VALIDATION'
  | 'FORBIDDEN' // HTTP 403 "คุณไม่มีสิทธิ์เข้าถึงหน้านี้"
  | 'NOT_FOUND' // HTTP 404 "ไม่พบข้อมูล"
  | 'UNAUTHENTICATED' // HTTP 401
  | 'CONFLICT'
  | 'CONFIRM' // needs an explicit confirmation flag from the UI
  | 'INSUFFICIENT_STOCK'
  | 'BLOCKED'
  | 'STATE'
  | 'RATE_LIMIT';

export interface FieldError {
  field: string;
  message: string;
}

export interface Shortage {
  lineIndex: number | null;
  productId: string;
  name: string;
  unit: string;
  available: number;
  required: number;
  /** "คงเหลือ {n} {unit}" */
  message: string;
}

export class DomainError extends Error {
  code: ErrorCode;
  field?: string;
  fields?: FieldError[];
  shortages?: Shortage[];
  constructor(
    message: string,
    opts: { code?: ErrorCode; field?: string; fields?: FieldError[]; shortages?: Shortage[] } = {},
  ) {
    super(message);
    this.name = 'DomainError';
    this.code = opts.code ?? 'VALIDATION';
    this.field = opts.field;
    this.fields = opts.fields;
    this.shortages = opts.shortages;
  }
}

export const MSG = {
  forbidden: 'คุณไม่มีสิทธิ์เข้าถึงหน้านี้',
  notFound: 'ไม่พบข้อมูล',
  unauthenticated: 'กรุณาเข้าสู่ระบบ',
  password: 'รหัสผ่านอย่างน้อย 8 ตัว มีตัวอักษรและตัวเลข',
  locked: 'บัญชีถูกล็อกชั่วคราว 15 นาที',
  lastAdmin: 'ต้องมีแอดมินอย่างน้อย 1 บัญชี',
  neutralLink: 'ไม่พบเอกสาร หรือ ลิงก์หมดอายุ',
  retention: 'ต้องเก็บไว้ตามระยะเวลาทางบัญชี',
  erased: 'ลบตามคำขอ',
} as const;

export const forbidden = (): DomainError => new DomainError(MSG.forbidden, { code: 'FORBIDDEN' });
export const notFound = (): DomainError => new DomainError(MSG.notFound, { code: 'NOT_FOUND' });
export const unauthenticated = (): DomainError =>
  new DomainError(MSG.unauthenticated, { code: 'UNAUTHENTICATED' });
export const invalid = (message: string, field?: string): DomainError =>
  new DomainError(message, { code: 'VALIDATION', field });
export const blocked = (message: string, field?: string): DomainError =>
  new DomainError(message, { code: 'BLOCKED', field });
export const needsConfirm = (message: string, field?: string): DomainError =>
  new DomainError(message, { code: 'CONFIRM', field });
