import { Navigate, Route, Routes } from 'react-router-dom'
import { routes as stk } from './screens/stk'
import { routes as qtn } from './screens/qtn'
import { routes as srv } from './screens/srv'
import { routes as crm } from './screens/crm'
import Gallery from './Gallery'

export const SECTIONS = [
  { code: '01', name: 'สต็อก (STK)', routes: stk },
  { code: '02', name: 'ใบเสนอราคา (QTN)', routes: qtn },
  { code: '03', name: 'สำรวจหน้างาน & ติดตั้ง (SRV)', routes: srv },
  { code: '05', name: 'CRM Workflow', routes: crm },
]

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Gallery />} />
      {SECTIONS.flatMap((s) => s.routes).map((r) => (
        <Route key={r.path} path={r.path} element={<r.Component />} />
      ))}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
