import { useMemo } from 'react';
import { fmtBaht, fmtDateTimeBE, listSlipsToVerify } from '../../domain';
import { useDB } from '../../state/db';
import { useCtx } from '../../app/session';
import { Screen } from '../../app/Screen';
import { DomainErrorPage } from '../../app/ErrorPages';
import './_parts/qtn.css';
import { ColumnHead, EmptyState, ListRow, PageTitle, Pad } from '../../ui';

/** S-14 สลิปรอตรวจ: oldest first (QTN-11.1). */
export default function Slips() {
  const db = useDB();
  const ctx = useCtx();
  const r = useMemo(() => { try { return { ok: true as const, rows: listSlipsToVerify(db, ctx) }; } catch (e) { return { ok: false as const, e }; } }, [db, ctx]);
  if (!r.ok) return <DomainErrorPage error={r.e} />;
  return (
    <Screen title="สลิปรอตรวจ" header={<PageTitle>สลิปรอตรวจ</PageTitle>}>
      <ColumnHead left="ใบเสนอราคา · ลูกค้า" right="ยอดในสลิป · เวลาที่ส่ง" />
      {r.rows.length === 0 ? (
        <Pad><EmptyState title="ไม่มีสลิปรอตรวจ" icon="image" /></Pad>
      ) : (
        <div role="list" aria-label="สลิปรอตรวจ" className="qtn-list">
          {r.rows.map((s) => (
            <div role="listitem" key={s.paymentId}>
              <ListRow to={`/slips/${s.paymentId}`} meta={s.quotationNumber} title={s.customerName || '(ไม่ระบุลูกค้า)'}
                figure={fmtBaht(s.claimedAmount)} figureSub={fmtDateTimeBE(s.submittedAt)} />
            </div>
          ))}
        </div>
      )}
    </Screen>
  );
}
