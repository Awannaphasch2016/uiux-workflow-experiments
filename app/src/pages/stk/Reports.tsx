import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  REPORT_KIND_LABEL, can, exportReportCsv, fmtBaht, fmtDateBE, fmtMonthBE, fmtNum, fmtQty, getMoneyReport, getQuantitySummary, today,
  type MoneyReport, type QuantitySummary, type ReportPeriod, type ReportRow,
} from '../../domain';
import { useDB } from '../../state/db';
import { DomainErrorPage } from '../../app/ErrorPages';
import { Screen } from '../../app/Screen';
import { useCtx } from '../../app/session';
import { Banner, Button, ButtonLink, DateField, EmptyState, LedgerLine, PageTitle, Pad, SegmentedToggle, Select, Sheet, Stack, StatGrid, StatTile, TableScroll, useToast } from '../../ui';
import { downloadFile, parseError, recentMonths } from '../common/util';

function rowLink(db: ReturnType<typeof useDB>, r: ReportRow): string | null {
  switch (r.kind) {
    case 'ORDER': case 'VOID': return `/orders/${r.refId}`;
    case 'RETURN': { const ret = db.returns.find((x) => x.id === r.refId); return ret ? `/orders/${ret.orderId}` : null; }
    case 'WRITE_OFF': { const a = db.adjustments.find((x) => x.id === r.refId); return a ? `/products/${a.productId}` : null; }
    case 'JOB': case 'JOB_REOPEN': return `/workorders/${r.refId}`;
    default: return null;
  }
}
const cell = (n: number | null): string => (n === null ? '—' : fmtNum(n));

/** S-10 รายงาน (STK-10): money report for Admin, quantity summary for Staff. */
export default function Reports() {
  const db = useDB();
  const ctx = useCtx();
  const toast = useToast();
  const t = today(db);
  const [kind, setKind] = useState<'day' | 'month'>('day');
  const [date, setDate] = useState(t);
  const [month, setMonth] = useState(t.slice(0, 7));
  const admin = can(ctx.user, 'P11');
  const period: ReportPeriod = kind === 'day' ? { kind: 'day', date: date || t } : { kind: 'month', month };

  let money: MoneyReport | null = null;
  let qtySum: QuantitySummary | null = null;
  try {
    if (admin) money = getMoneyReport(db, ctx, period); else qtySum = getQuantitySummary(db, ctx, period);
  } catch (e) { return <DomainErrorPage error={e} />; }

  const months = recentMonths(t.slice(0, 7), 36);
  if (!months.includes(month)) months.unshift(month);
  const label = kind === 'day' ? fmtDateBE(date) : fmtMonthBE(month);

  const exportCsv = () => {
    try {
      const csv = exportReportCsv(db, ctx, period);
      downloadFile(`report-${ctx.warehouse}-${kind === 'day' ? date : month}.csv`, csv);
    } catch (e) { toast.error(parseError(e).message); }
  };

  return (
    <Screen title="รายงาน" wide>
      <PageTitle action={admin ? <ButtonLink to="/reports/stock-value" variant="secondary">มูลค่าสต็อก</ButtonLink> : undefined}>รายงาน</PageTitle>
      <Pad>
        <Stack gap={12}>
          <SegmentedToggle<'day' | 'month'> legend="ช่วงเวลา" name="rep-kind" value={kind} onChange={setKind}
            options={[{ value: 'day', label: 'รายวัน' }, { value: 'month', label: 'รายเดือน (พ.ศ.)' }]} />
          {kind === 'day'
            ? <DateField label="วันที่" value={date} onChange={(e) => setDate(e.target.value)} hint={`วันที่ ${fmtDateBE(date || t)}`} />
            : <Select label="เดือน (พ.ศ.)" value={month} options={months.map((m) => ({ value: m, label: fmtMonthBE(m) }))} onChange={(e) => setMonth(e.target.value)} />}
        </Stack>
      </Pad>

      {money && (
        <Pad>
          <Stack gap={12}>
            <StatGrid>
              <StatTile label="ออเดอร์" figure={String(money.totals.ordersCount)} note={`ยกเลิก ${money.totals.voidsCount}`} />
              <StatTile label="กำไรสุทธิ" figure={money.totals.profit === null ? '—' : fmtBaht(money.totals.profit)} />
            </StatGrid>
            <Sheet title={`สรุป ${label}`}>
              <LedgerLine label="ยอดขาย" value={fmtNum(money.totals.gross)} />
              <LedgerLine label="ค่าธรรมเนียม" value={`−${fmtNum(money.totals.fee)}`} variant="deduction" />
              <LedgerLine label="รายได้สุทธิ" value={fmtNum(money.totals.net)} />
              <LedgerLine label="ต้นทุนขาย (COGS)" value={fmtNum(money.totals.cogs)} />
              <LedgerLine label="ตัดจำหน่ายสต็อก" value={fmtNum(money.totals.writeOff)} />
              {ctx.warehouse === 'LM' && (
                <>
                  <LedgerLine label="รายได้งานติดตั้ง · สินค้า" value={fmtNum(money.totals.job.productRevenue)} />
                  <LedgerLine label="รายได้งานติดตั้ง · ค่าติดตั้ง" value={fmtNum(money.totals.job.installRevenue)} />
                </>
              )}
              <LedgerLine label="กำไรสุทธิ (บาท)" value={money.totals.profit === null ? '—' : fmtNum(money.totals.profit)} variant="total" />
              {money.totals.excludedText && <p className="t-caption tone-ochre">{money.totals.excludedText}</p>}
              {money.totals.notIncludedText && <p className="t-caption tone-ochre">{money.totals.notIncludedText}</p>}
            </Sheet>
            {money.rows.length === 0 ? (
              <EmptyState icon="doc" title="ไม่มีรายการในช่วงเวลานี้" />
            ) : (
              <TableScroll label="รายการในรายงาน">
                <table>
                  <thead>
                    <tr>
                      <th scope="col">วันที่</th><th scope="col">ประเภท</th><th scope="col">เลขที่</th>
                      <th scope="col" style={{ textAlign: 'right' }}>ยอดขาย</th><th scope="col" style={{ textAlign: 'right' }}>ค่าธรรมเนียม</th>
                      <th scope="col" style={{ textAlign: 'right' }}>สุทธิ</th><th scope="col" style={{ textAlign: 'right' }}>ต้นทุน</th>
                      <th scope="col" style={{ textAlign: 'right' }}>ตัดจำหน่าย</th><th scope="col" style={{ textAlign: 'right' }}>กำไร</th>
                    </tr>
                  </thead>
                  <tbody>
                    {money.rows.map((r, i) => {
                      const to = rowLink(db, r);
                      return (
                        <tr key={`${r.refId}-${r.kind}-${i}`}>
                          <td>{fmtDateBE(r.date)}</td>
                          <td>{REPORT_KIND_LABEL[r.kind]}{r.costPending ? ' (ต้นทุนไม่ครบ)' : ''}</td>
                          <td className="t-mono-id">{to ? <Link to={to} style={{ textDecoration: 'underline' }}>{r.ref}</Link> : r.ref}</td>
                          <td className="t-num" style={{ textAlign: 'right' }}>{fmtNum(r.gross)}</td>
                          <td className="t-num" style={{ textAlign: 'right' }}>{fmtNum(r.fee)}</td>
                          <td className="t-num" style={{ textAlign: 'right' }}>{fmtNum(r.net)}</td>
                          <td className="t-num" style={{ textAlign: 'right' }}>{cell(r.cogs)}</td>
                          <td className="t-num" style={{ textAlign: 'right' }}>{cell(r.writeOff)}</td>
                          <td className="t-num" style={{ textAlign: 'right' }}>{cell(r.profit)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </TableScroll>
            )}
            <div><Button variant="secondary" icon="download" onClick={exportCsv}>ดาวน์โหลด CSV</Button></div>
          </Stack>
        </Pad>
      )}

      {qtySum && (
        <Pad>
          <Stack gap={12}>
            <Banner tone="info">สรุปจำนวนสินค้า {label} (ไม่แสดงตัวเลขเงิน)</Banner>
            <StatGrid>
              <StatTile label="ออเดอร์" figure={String(qtySum.ordersCount)} />
              <StatTile label="ออเดอร์ที่ยกเลิก" figure={String(qtySum.voidsCount)} />
            </StatGrid>
            {qtySum.units.length === 0 ? (
              <EmptyState icon="doc" title="ไม่มีรายการขายในช่วงเวลานี้" />
            ) : (
              <TableScroll label="จำนวนที่ขายแยกตามสินค้า">
                <table>
                  <thead><tr><th scope="col">สินค้า</th><th scope="col">SKU</th><th scope="col" style={{ textAlign: 'right' }}>จำนวนที่ขาย</th></tr></thead>
                  <tbody>
                    {qtySum.units.map((u) => (
                      <tr key={u.productId}><td>{u.name}</td><td className="t-mono-id">{u.sku}</td><td className="t-num" style={{ textAlign: 'right' }}>{fmtQty(u.qty)} {u.unit}</td></tr>
                    ))}
                    <tr><th scope="row">รวม</th><td /><td className="t-num" style={{ textAlign: 'right', fontWeight: 600 }}>{fmtQty(qtySum.totalUnits)}</td></tr>
                  </tbody>
                </table>
              </TableScroll>
            )}
          </Stack>
        </Pad>
      )}
    </Screen>
  );
}
