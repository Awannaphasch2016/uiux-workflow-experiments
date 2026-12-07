import type { ScreenRoute } from '../types'
import QtnList from './QtnList'
import QtnCreate from './QtnCreate'
import QtnSummary from './QtnSummary'
import QtnLink from './QtnLink'
import QtnSlip from './QtnSlip'

export const routes: ScreenRoute[] = [
  { code: 'P2-01', title: 'รายการใบเสนอราคา', path: '/qtn', Component: QtnList },
  { code: 'P2-02', title: 'สร้างใบเสนอราคา', path: '/qtn/new', Component: QtnCreate },
  { code: 'P2-03', title: 'สรุปยอดและส่งให้ลูกค้า', path: '/qtn/summary', Component: QtnSummary },
  { code: 'P2-04', title: 'หน้าลิงก์สำหรับลูกค้า', path: '/qtn/link', Component: QtnLink },
  { code: 'P2-05', title: 'สถานะ: ลูกค้าแนบสลิปแล้ว', path: '/qtn/slip', Component: QtnSlip },
]
