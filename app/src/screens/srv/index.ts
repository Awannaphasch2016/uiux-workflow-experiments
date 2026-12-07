import type { ScreenRoute } from '../types'
import Survey from './Survey'
import Summary from './Summary'
import Job from './Job'
import Close from './Close'

export const routes: ScreenRoute[] = [
  { code: 'P3-01', title: 'บันทึกหน้างาน', path: '/srv/survey', Component: Survey },
  { code: 'P3-02', title: 'สรุปหน้างาน → ใบเสนอราคา', path: '/srv/summary', Component: Summary },
  { code: 'P3-03', title: 'ใบงานติดตั้งสำหรับช่าง', path: '/srv/job', Component: Job },
  { code: 'P3-05', title: 'ปิดงาน + ตัดสต็อก Luminos', path: '/srv/close', Component: Close },
]
