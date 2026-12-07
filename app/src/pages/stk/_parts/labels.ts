import type { MovementType, OrderStatus } from '../../../domain';

export const MOVEMENT_LABEL: Record<MovementType, string> = {
  RECEIVE: 'รับเข้า',
  OPENING: 'ยอดยกมา',
  SALE: 'ขาย',
  RETURN_IN: 'คืนสินค้า',
  ADJUST_IN: 'ปรับสต็อกเข้า',
  ADJUST_OUT: 'ปรับสต็อกออก',
  JOB_OUT: 'ตัดสต็อกงานติดตั้ง',
  LOT_CORRECTION: 'แก้ไขล็อต',
  REVERSAL: 'ยกเลิกรายการ',
};

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  DRAFT: 'ร่าง',
  CONFIRMED: 'ยืนยันแล้ว',
  VOIDED: 'ยกเลิกแล้ว',
};

export const lotCode = (id: string): string => `LOT-${id.replace(/-/g, '').slice(0, 6).toUpperCase()}`;
