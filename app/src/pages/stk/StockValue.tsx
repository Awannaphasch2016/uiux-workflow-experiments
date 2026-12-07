import { can, fmtBaht, fmtDateBE, fmtQty, getStockValue, type StockValue as SV } from '../../domain';
import { useDB } from '../../state/db';
import { DomainErrorPage, ForbiddenPage } from '../../app/ErrorPages';
import { Screen } from '../../app/Screen';
import { useCtx } from '../../app/session';
import { Banner, ButtonLink, EmptyState, LedgerLine, ListRow, Pad, Sheet, Stack, TopBar } from '../../ui';
import { lotCode } from './_parts/labels';

/** STK-11 มูลค่าสต็อก (Admin) */
export default function StockValue() {
  const db = useDB();
  const ctx = useCtx();
  if (!can(ctx.user, 'P11')) return <ForbiddenPage />;
  let v: SV;
  try { v = getStockValue(db, ctx); } catch (e) { return <DomainErrorPage error={e} />; }
  return (
    <Screen title="มูลค่าสต็อก" header={<TopBar title="มูลค่าสต็อก" backTo="/reports" />}>
      <Pad>
        <Stack gap={12}>
          <Sheet title="มูลค่าสต็อกรวม (ต้นทุน)">
            <LedgerLine label="รวมทั้งคลัง" value={fmtBaht(v.total)} variant="total" />
          </Sheet>
          {v.pending.message && (
            <Banner tone="note">
              {v.pending.message}
              <div><ButtonLink variant="ghost" to="/lots/pending">ใส่ต้นทุนล็อต</ButtonLink></div>
            </Banner>
          )}
          <Sheet title="แยกตามกลุ่ม">
            {v.byGroup.length === 0 ? <EmptyState icon="box" title="ยังไม่มีสต็อกที่มีต้นทุน" /> : v.byGroup.map((g) => (
              <LedgerLine key={g.groupId} label={g.groupName || 'ไม่มีกลุ่ม'} value={fmtBaht(g.value)} />
            ))}
          </Sheet>
          {v.pending.lots.length > 0 && (
            <Sheet flush title="ล็อตที่ยังไม่มีต้นทุน">
              <div style={{ padding: '0 16px' }}>
                {v.pending.lots.map((l) => (
                  <ListRow key={l.id} inset title={l.productName} meta={lotCode(l.id)} subtitle={`รับเข้า ${fmtDateBE(l.receivedDate)}`} figure={fmtQty(l.qtyRemaining)} figureSub={l.unit} />
                ))}
              </div>
            </Sheet>
          )}
        </Stack>
      </Pad>
    </Screen>
  );
}
