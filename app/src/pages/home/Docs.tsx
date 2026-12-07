import { can, listOrders, listQuotations, listSlipsToVerify, listSurveys, listWorkOrders } from '../../domain';
import { useDB } from '../../state/db';
import { Screen } from '../../app/Screen';
import { useCtx } from '../../app/session';
import { ListRow, PageTitle } from '../../ui';

/** เอกสาร tab hub: links with counts, filtered by permission (§7). */
export default function Docs() {
  const db = useDB();
  const ctx = useCtx();
  const { user, warehouse } = ctx;
  const rows: { to: string; title: string; sub: string; count: number | null; tone?: 'ochre' }[] = [];
  if (can(user, 'P6', warehouse)) {
    rows.push({ to: '/orders', title: 'ออเดอร์ขาย', sub: 'บันทึกและดูรายการขาย', count: listOrders(db, ctx, { limit: 1 }).total });
  }
  if (can(user, 'P13')) {
    rows.push({ to: '/quotations', title: 'ใบเสนอราคา', sub: 'สร้าง ออกเอกสาร และติดตามการชำระ', count: listQuotations(db, ctx, { limit: 1 }).total });
    const slips = listSlipsToVerify(db, ctx).length;
    rows.push({ to: '/slips', title: 'สลิปรอตรวจ', sub: slips ? 'มีสลิปรอตรวจสอบ' : 'ไม่มีสลิปรอตรวจ', count: slips, tone: slips ? 'ochre' : undefined });
  }
  if (warehouse === 'LM' && can(user, 'P15')) {
    rows.push({ to: '/surveys', title: 'บันทึกหน้างาน', sub: 'สำรวจหน้างานและรายการที่ต้องใช้', count: listSurveys(db, ctx, { limit: 1 }).total });
  }
  if (warehouse === 'LM' && can(user, 'P17')) {
    rows.push({ to: '/workorders', title: 'ใบงาน', sub: 'ใบงานติดตั้งและใบส่งของ', count: listWorkOrders(db, ctx, { limit: 1 }).total });
  }
  return (
    <Screen title="เอกสาร">
      <PageTitle>เอกสาร</PageTitle>
      <nav aria-label="เอกสาร">
        {rows.map((r) => (
          <ListRow key={r.to} to={r.to} title={r.title} subtitle={r.sub} figure={r.count ?? undefined} figureSub="รายการ" figureTone={r.tone ?? 'ink'} />
        ))}
      </nav>
    </Screen>
  );
}
