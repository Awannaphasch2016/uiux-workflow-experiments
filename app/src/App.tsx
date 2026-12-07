import { lazy, Suspense, type ReactNode } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useAppState } from './store/store';
import { currentUser } from './store/selectors';
import { NavBar, ToastHost } from './ui/kit';

import LoginScreen from './features/stock/LoginScreen';
import HomeScreen from './features/stock/HomeScreen';
import ProductsScreen from './features/stock/ProductsScreen';
import ProductDetailScreen from './features/stock/ProductDetailScreen';
import ProductFormScreen from './features/stock/ProductFormScreen';
import ReceiveLotScreen from './features/stock/ReceiveLotScreen';
import SaleScreen from './features/stock/SaleScreen';
import GroupsScreen from './features/stock/GroupsScreen';
import ImportScreen from './features/stock/ImportScreen';
import ReportsScreen from './features/stock/ReportsScreen';
import QuotesScreen from './features/quotes/QuotesScreen';
import QuoteEditScreen from './features/quotes/QuoteEditScreen';
import QuoteSummaryScreen from './features/quotes/QuoteSummaryScreen';
import CustomerQuoteScreen from './features/quotes/CustomerQuoteScreen';
import SurveysScreen from './features/service/SurveysScreen';
import SurveyEditScreen from './features/service/SurveyEditScreen';
import SurveySummaryScreen from './features/service/SurveySummaryScreen';
import JobScreen from './features/service/JobScreen';
import JobCloseScreen from './features/service/JobCloseScreen';

// Heavier screens (camera scanner, QR sheet, CRM board) load on demand.
const ScanScreen = lazy(() => import('./features/stock/ScanScreen'));
const QrPrintScreen = lazy(() => import('./features/stock/QrPrintScreen'));
const CrmScreen = lazy(() => import('./features/crm/CrmScreen'));

/** Signed-in area. `nav` shows the bottom menu (side rail on desktop); `wide` lifts the column width cap. */
function Private({ children, nav, wide }: { children: ReactNode; nav?: boolean; wide?: boolean }) {
  const user = useAppState(currentUser);
  const loc = useLocation();
  if (!user) return <Navigate to="/login" replace state={{ from: loc.pathname + loc.search }} />;
  return (
    <div className={`shell${nav ? ' has-nav' : ''}`}>
      <main className={`shell__main${wide ? ' shell__main--wide' : ''}`}>
        <Suspense fallback={null}>{children}</Suspense>
      </main>
      {nav && <NavBar />}
    </div>
  );
}

/** Public pages (login, customer link): same column, no menu. */
function Public({ children }: { children: ReactNode }) {
  return (
    <div className="shell">
      <main className="shell__main">{children}</main>
    </div>
  );
}

export default function App() {
  return (
    <>
      <Routes>
        <Route path="/login" element={<Public><LoginScreen /></Public>} />
        <Route path="/q/:token" element={<Public><CustomerQuoteScreen /></Public>} />

        {/* Phase 1 · stock */}
        <Route path="/" element={<Private nav><HomeScreen /></Private>} />
        <Route path="/products" element={<Private nav><ProductsScreen /></Private>} />
        <Route path="/products/new" element={<Private><ProductFormScreen /></Private>} />
        <Route path="/products/:id" element={<Private><ProductDetailScreen /></Private>} />
        <Route path="/products/:id/edit" element={<Private><ProductFormScreen /></Private>} />
        <Route path="/products/:id/receive" element={<Private><ReceiveLotScreen /></Private>} />
        <Route path="/receive" element={<Private><ReceiveLotScreen /></Private>} />
        <Route path="/sales/new" element={<Private><SaleScreen /></Private>} />
        <Route path="/scan" element={<Private nav><ScanScreen /></Private>} />
        <Route path="/qr" element={<Private><QrPrintScreen /></Private>} />
        <Route path="/groups" element={<Private><GroupsScreen /></Private>} />
        <Route path="/import" element={<Private><ImportScreen /></Private>} />
        <Route path="/reports" element={<Private nav><ReportsScreen /></Private>} />

        {/* Phase 2 · quotations */}
        <Route path="/docs" element={<Private nav><QuotesScreen /></Private>} />
        <Route path="/quotes/new" element={<Private><QuoteEditScreen /></Private>} />
        <Route path="/quotes/:id" element={<Private><QuoteSummaryScreen /></Private>} />
        <Route path="/quotes/:id/edit" element={<Private><QuoteEditScreen /></Private>} />

        {/* Phase 3 · site survey & installation */}
        <Route path="/surveys" element={<Private nav><SurveysScreen /></Private>} />
        <Route path="/surveys/new" element={<Private><SurveyEditScreen /></Private>} />
        <Route path="/surveys/:id" element={<Private><SurveyEditScreen /></Private>} />
        <Route path="/surveys/:id/summary" element={<Private><SurveySummaryScreen /></Private>} />
        <Route path="/jobs/:id" element={<Private><JobScreen /></Private>} />
        <Route path="/jobs/:id/close" element={<Private><JobCloseScreen /></Private>} />

        {/* Phase 5.1 concept · CRM board */}
        <Route path="/crm" element={<Private nav wide><CrmScreen /></Private>} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <ToastHost />
    </>
  );
}
