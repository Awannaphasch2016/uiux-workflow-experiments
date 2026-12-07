import type { DB, User } from './types';
import { hashPassword, newId } from './hash';
import { defaultSettings } from './settings';

export const DEMO_PASSWORD = 'demo1234';

function demoUser(username: string, displayName: string, role: User['role'], warehouses: User['warehouses'], createdAt: string): User {
  return {
    id: newId(), displayName, username, role, warehouses, passwordHash: hashPassword(DEMO_PASSWORD, `salt-${username}`),
    mustChangePassword: false, active: true, failedAttempts: 0, lockedUntil: null, lastSignIn: null, sessionEpoch: 0, createdAt,
  };
}

/**
 * "Fresh staging database" (SRS §11.1): the four accounts (password `demo1234`, no forced change), COM-06 default settings
 * with issuer test data for both businesses, nothing else. Fixtures are added by fixtures.ts.
 */
export function createEmptyDB(clock: string | null = null): DB {
  const created = '2026-01-01T00:00:00.000Z';
  const settings = defaultSettings();
  settings.business.BS = {
    ...settings.business.BS, issuerName: 'บริษัท แบงค์ สตูดิโอ จำกัด', taxId: '0105556000017',
    address: '10 ถ.สุขุมวิท กรุงเทพฯ 10110', phone: '021112222',
    bankText: 'ธนาคารตัวอย่าง เลขที่บัญชี 123-4-56789-0 ชื่อบัญชี บริษัท แบงค์ สตูดิโอ จำกัด',
    terms: '', defaultValidityDays: 30,
  };
  settings.business.LM = {
    ...settings.business.LM, issuerName: 'บริษัท ลูมินอส จำกัด', taxId: '0105556000017',
    address: '20 ถ.นิมมานเหมินท์ เชียงใหม่ 50200', phone: '053334444',
    bankText: 'ธนาคารตัวอย่าง เลขที่บัญชี 987-6-54321-0 ชื่อบัญชี บริษัท ลูมินอส จำกัด',
    terms: '', defaultValidityDays: 30,
  };
  return {
    schema: 1,
    users: [
      demoUser('admin1', 'แอดมิน', 'ADMIN', ['BS', 'LM'], created),
      demoUser('staff_bs', 'พนักงาน BS', 'STAFF', ['BS'], created),
      demoUser('staff_lm', 'พนักงาน LM', 'STAFF', ['LM'], created),
      demoUser('staff_both', 'พนักงานทั้งสองคลัง', 'STAFF', ['BS', 'LM'], created),
    ],
    groups: [], settings, products: [], lots: [], movements: [], orders: [], returns: [], adjustments: [],
    quotations: [], payments: [], surveys: [], workOrders: [], audit: [], counters: {}, seq: 0, clockOverride: clock, idempotency: {},
  };
}
