import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { WarehouseId } from '../../domain/types';
import { baht, bahtShort, dateShort, int, monthLabel } from '../../lib/format';
import { useAppState } from '../../store/store';
import { canSeeCost, dailyRows, salesMonth, warehouses, warehouseStockValue } from '../../store/selectors';
import { IconButton, LedgerLine, PageHead, Screen, Segmented, Tabs } from '../../ui/kit';
import { Icon } from '../../ui/Icon';
import './stock-ops.css';

const firstOfMonth = (d: Date) => new Date(d.getFullYear(), d.getMonth(), 1);
const shiftMonth = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth() + n, 1);

/** STK-10/11/12: daily / monthly sales report, stock value (owner only). */
export default function ReportsScreen() {
  const s = useAppState();
  const owner = canSeeCost(s);
  const [tab, setTab] = useState<'day' | 'month'>('day');
  const [month, setMonth] = useState(() => firstOfMonth(new Date()));
  const [wid, setWid] = useState<WarehouseId>(s.currentWarehouse);

  const sum = salesMonth(s, wid, month);
  const rows = dailyRows(s, wid, month);
  const months = Array.from({ length: 6 }, (_, i) => shiftMonth(firstOfMonth(new Date()), -i));
  const thisMonth = firstOfMonth(new Date()).getTime();

  return (
    <Screen pad>
      <PageHead title="รายงาน" />
      <Segmented value={wid} onChange={setWid} options={(['bank', 'luminos'] as const).map((w) => ({ value: w, label: warehouses[w].name }))} />

      <div className="ops-month">
        <IconButton icon="back" label="เดือนก่อนหน้า" onClick={() => setMonth((m) => shiftMonth(m, -1))} />
        <span className="t-title-client">{monthLabel(month)}</span>
        <span style={{ transform: 'rotate(180deg)', display: 'inline-flex', opacity: month.getTime() >= thisMonth ? 0.35 : 1 }}>
          <IconButton icon="back" label="เดือนถัดไป" onClick={() => month.getTime() < thisMonth && setMonth((m) => shiftMonth(m, 1))} />
        </span>
      </div>

      <div className="ops-ink">
        <span className="t-caption c-ink-3">{owner ? 'รายรับสุทธิเดือนนี้' : 'ยอดขายสุทธิเดือนนี้'}</span>
        <span className="t-display-xl num" style={{ textAlign: 'left' }}>{baht(sum.net)}</span>
        <span className="t-caption c-ink-3">{int(sum.orders)} ออเดอร์ · {warehouses[wid].name}</span>
      </div>

      <div className="card">
        <LedgerLine label="จำนวนออเดอร์" value={int(sum.orders)} />
        <LedgerLine label="ราคาขาย" value={baht(sum.gross)} />
        {owner && <LedgerLine minus label="ค่าธรรมเนียม" value={`−${baht(sum.fee)}`} />}
        <LedgerLine label="รายรับสุทธิ" value={baht(sum.net)} strong />
        {owner && (
          <>
            <LedgerLine minus label="ต้นทุน" value={`−${baht(sum.cost)}`} />
            <div className="ledger-total">
              <LedgerLine strong label="กำไรสุทธิ" value={<span className={sum.profit < 0 ? 'c-seal' : 'c-moss'}>{baht(sum.profit)}</span>} />
            </div>
          </>
        )}
      </div>

      <div style={{ margin: '0 calc(var(--pad-x) * -1)' }}>
        <Tabs value={tab} onChange={setTab} options={[{ value: 'day', label: 'รายวัน' }, { value: 'month', label: 'รายเดือน' }]} />
        <div className={`ops-day ops-day--head ${owner ? '' : 'ops-day--staff'}`}>
          <span>{tab === 'day' ? 'วันที่' : 'เดือน'}</span>
          <span className="num">รายรับสุทธิ</span>
          {owner && <span className="num">กำไร</span>}
        </div>
        {tab === 'day' &&
          rows.map((r) => (
            <div key={r.date.toISOString()} className={`ops-day ${owner ? '' : 'ops-day--staff'}`}>
              <span><span className="t-label-m">{dateShort(r.date.toISOString())}</span> <span className="t-caption c-ink-3">· {r.orders} ออเดอร์</span></span>
              <span className="t-figure-s num">{baht(r.net)}</span>
              {owner && <span className={`t-figure-s num ${r.profit < 0 ? 'c-seal' : 'c-moss'}`}>{baht(r.profit)}</span>}
            </div>
          ))}
        {tab === 'day' && rows.length === 0 && <p className="empty t-body-s">ไม่มีรายการขายในเดือนนี้</p>}
        {tab === 'month' &&
          months.map((m) => {
            const r = salesMonth(s, wid, m);
            return (
              <div key={m.getTime()} className={`ops-day ${owner ? '' : 'ops-day--staff'}`}>
                <span><span className="t-label-m">{monthLabel(m)}</span> <span className="t-caption c-ink-3">· {r.orders} ออเดอร์</span></span>
                <span className="t-figure-s num">{baht(r.net)}</span>
                {owner && <span className={`t-figure-s num ${r.profit < 0 ? 'c-seal' : 'c-moss'}`}>{baht(r.profit)}</span>}
              </div>
            );
          })}
      </div>

      {owner && (
        <>
          <div className="ops-title"><span className="seal" aria-hidden /><h2>มูลค่าสต็อกคงเหลือ</h2></div>
          <div className="card">
            <LedgerLine label="Bank Studio" value={baht(warehouseStockValue(s, 'bank'))} />
            <LedgerLine label="Luminos" value={baht(warehouseStockValue(s, 'luminos'))} />
            <div className="ledger-total">
              <LedgerLine strong label="รวมทั้งหมด" value={bahtShort(warehouseStockValue(s, 'bank') + warehouseStockValue(s, 'luminos'))} />
            </div>
          </div>
        </>
      )}

      <Link to="/crm" className="card ops-link-card">
        <span>
          <span className="t-title-client">CRM Workflow (แนวคิด)</span>
          <span className="t-body-s c-ink-3" style={{ display: 'block' }}>ภาพรวมขั้นตอนดูแลลูกค้า</span>
        </span>
        <Icon name="chevron" size={20} />
      </Link>
    </Screen>
  );
}
