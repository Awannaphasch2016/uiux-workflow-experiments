import { lazy, Suspense, type ComponentType, type LazyExoticComponent } from 'react';
import { Route, Routes } from 'react-router-dom';
import { RequireAuth } from './app/session';
import { NotFoundPage } from './app/ErrorPages';
import { Skeleton } from './ui';

const L = (f: () => Promise<{ default: ComponentType }>): LazyExoticComponent<ComponentType> => lazy(f);

// S-01/S-02
const Login = L(() => import('./pages/auth/Login'));
const ChangePassword = L(() => import('./pages/auth/ChangePassword'));
const ChooseWarehouse = L(() => import('./pages/auth/ChooseWarehouse'));
// S-03 + hubs
const Home = L(() => import('./pages/home/Home'));
const Docs = L(() => import('./pages/home/Docs'));
const More = L(() => import('./pages/home/More'));
// Stock (Phase 1)
const ProductList = L(() => import('./pages/stk/ProductList'));
const ProductDetail = L(() => import('./pages/stk/ProductDetail'));
const ProductForm = L(() => import('./pages/stk/ProductForm'));
const Groups = L(() => import('./pages/stk/Groups'));
const Import = L(() => import('./pages/stk/Import'));
const Scanner = L(() => import('./pages/stk/Scanner'));
const ReceiveLot = L(() => import('./pages/stk/ReceiveLot'));
const LotsPending = L(() => import('./pages/stk/LotsPending'));
const OrderList = L(() => import('./pages/stk/OrderList'));
const OrderEditor = L(() => import('./pages/stk/OrderEditor'));
const OrderDetail = L(() => import('./pages/stk/OrderDetail'));
const OrderReturn = L(() => import('./pages/stk/OrderReturn'));
const Adjust = L(() => import('./pages/stk/Adjust'));
const Reports = L(() => import('./pages/stk/Reports'));
const StockValue = L(() => import('./pages/stk/StockValue'));
const Labels = L(() => import('./pages/stk/Labels'));
// Admin
const Users = L(() => import('./pages/admin/Users'));
const Settings = L(() => import('./pages/admin/Settings'));
const Audit = L(() => import('./pages/admin/Audit'));
// Quotations (Phase 2)
const QuotationList = L(() => import('./pages/qtn/QuotationList'));
const QuotationEditor = L(() => import('./pages/qtn/QuotationEditor'));
const QuotationDetail = L(() => import('./pages/qtn/QuotationDetail'));
const QuotationPrint = L(() => import('./pages/qtn/QuotationPrint'));
const Slips = L(() => import('./pages/qtn/Slips'));
const SlipReview = L(() => import('./pages/qtn/SlipReview'));
const CustomerLink = L(() => import('./pages/public/CustomerLink'));
// Survey + work orders (Phase 3)
const SurveyList = L(() => import('./pages/srv/SurveyList'));
const SurveyEditor = L(() => import('./pages/srv/SurveyEditor'));
const WorkOrderList = L(() => import('./pages/srv/WorkOrderList'));
const WorkOrderEditor = L(() => import('./pages/srv/WorkOrderEditor'));
const WorkOrderDetail = L(() => import('./pages/srv/WorkOrderDetail'));
const WorkOrderPrint = L(() => import('./pages/srv/WorkOrderPrint'));
const TechnicianLink = L(() => import('./pages/public/TechnicianLink'));
// Dev
const KitPreview = L(() => import('./pages/KitPreview'));
const KitPublicPreview = L(() => import('./pages/KitPublicPreview'));

/**
 * Route map (lead-owned). Screen ids follow SRS §8.1.
 * Public token pages (S-15, S-18) and print views sit outside RequireAuth.
 */
export default function App() {
  return (
    <Suspense fallback={<div style={{ padding: 20 }}><Skeleton rows={4} /></div>}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/change-password" element={<ChangePassword />} />
        <Route path="/choose-warehouse" element={<ChooseWarehouse />} />
        <Route path="/q/:token" element={<CustomerLink />} />
        <Route path="/q/:token/print" element={<QuotationPrint />} />
        <Route path="/w/:token" element={<TechnicianLink />} />
        <Route path="/__kit" element={<KitPreview />} />
        <Route path="/__kit/public" element={<KitPublicPreview />} />

        <Route element={<RequireAuth />}>
          <Route path="/" element={<Home />} />
          <Route path="/docs" element={<Docs />} />
          <Route path="/more" element={<More />} />

          <Route path="/products" element={<ProductList />} />
          <Route path="/products/new" element={<ProductForm />} />
          <Route path="/products/:id" element={<ProductDetail />} />
          <Route path="/products/:id/edit" element={<ProductForm />} />
          <Route path="/products/:id/adjust" element={<Adjust />} />
          <Route path="/groups" element={<Groups />} />
          <Route path="/import" element={<Import />} />
          <Route path="/scan" element={<Scanner />} />
          <Route path="/lots/receive" element={<ReceiveLot />} />
          <Route path="/lots/pending" element={<LotsPending />} />
          <Route path="/orders" element={<OrderList />} />
          <Route path="/orders/new" element={<OrderEditor />} />
          <Route path="/orders/:id" element={<OrderDetail />} />
          <Route path="/orders/:id/edit" element={<OrderEditor />} />
          <Route path="/orders/:id/return" element={<OrderReturn />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/reports/stock-value" element={<StockValue />} />
          <Route path="/labels" element={<Labels />} />
          <Route path="/admin/users" element={<Users />} />
          <Route path="/admin/settings" element={<Settings />} />
          <Route path="/admin/audit" element={<Audit />} />

          <Route path="/quotations" element={<QuotationList />} />
          <Route path="/quotations/new" element={<QuotationEditor />} />
          <Route path="/quotations/:id" element={<QuotationDetail />} />
          <Route path="/quotations/:id/edit" element={<QuotationEditor />} />
          <Route path="/quotations/:id/print" element={<QuotationPrint />} />
          <Route path="/slips" element={<Slips />} />
          <Route path="/slips/:id" element={<SlipReview />} />

          <Route path="/surveys" element={<SurveyList />} />
          <Route path="/surveys/new" element={<SurveyEditor />} />
          <Route path="/surveys/:id" element={<SurveyEditor />} />
          <Route path="/workorders" element={<WorkOrderList />} />
          <Route path="/workorders/new" element={<WorkOrderEditor />} />
          <Route path="/workorders/:id" element={<WorkOrderDetail />} />
          <Route path="/workorders/:id/edit" element={<WorkOrderEditor />} />
          <Route path="/workorders/:id/print" element={<WorkOrderPrint />} />
          <Route path="/workorders/:id/dn" element={<WorkOrderPrint />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
