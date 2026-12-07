import type { ScreenRoute } from '../types'
import CrmBoard from './CrmBoard'

export const routes: ScreenRoute[] = [
  { code: 'CRM', title: 'CRM Workflow Board (concept)', path: '/crm', Component: CrmBoard },
]
