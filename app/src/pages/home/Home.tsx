import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  fmtBaht, getHomeTiles, getMoneyReport, getStockValue, listProducts, today, WAREHOUSE_NAME, type HomeTiles,
} from '../../domain';
import { useDB, useSession } from '../../state/db';
import { DomainErrorPage } from '../../app/ErrorPages';
import { Screen } from '../../app/Screen';
import { useCtx } from '../../app/session';
import {
  EmptyState, HeroCard, Pad, ProductRow, SearchField, SectionHeader, ShortcutGrid, ShortcutTile, StatGrid, StatTile, useToast,
} from '../../ui';
import { LOW_STOCK } from '../common/util';

function TileLink({ to, children, label }: { to: string; children: React.ReactNode; label: string }) {
  return <Link to={to} aria-label={label} style={{ display: 'block', minWidth: 0 }}>{children}</Link>;
}

/** S-03 หน้าหลัก (COM-05) */
export default function Home() {
  const db = useDB();
  const ctx = useCtx();
  const s = useSession();
  const nav = useNavigate();
  const toast = useToast();
  const [q, setQ] = useState('');
  useEffect(() => {
    if (s.toast) { toast.info(s.toast); s.dismissToast(); }
  }, [s.toast]); // eslint-disable-line react-hooks/exhaustive-deps

  let tiles: HomeTiles;
  try { tiles = getHomeTiles(db, ctx); } catch (e) { return <DomainErrorPage error={e} />; }

  const admin = tiles.role === 'ADMIN';
  const todayStr = today(db);
  const dayRep = admin ? getMoneyReport(db, ctx, { kind: 'day', date: todayStr }) : null;
  const monthRep = admin ? getMoneyReport(db, ctx, { kind: 'month', month: todayStr.slice(0, 7) }) : null;
  const stock = admin ? getStockValue(db, ctx) : null;
  const all = listProducts(db, ctx, { limit: 100000 });
  const low = all.items.filter((p) => p.onHand <= LOW_STOCK).sort((a, b) => a.onHand - b.onHand).slice(0, 5);
  const qa = tiles.quickActions;

  const search = (e: FormEvent) => {
    e.preventDefault();
    nav(`/products${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''}`);
  };

  return (
    <Screen title="หน้าหลัก">
      <h1 className="sr-only">หน้าหลัก {WAREHOUSE_NAME[ctx.warehouse]}</h1>
      <Pad>
        <form role="search" onSubmit={search}>
          <SearchField label="ค้นหาสินค้า" placeholder="ค้นหาชื่อสินค้า หรือ SKU" value={q} onChange={(e) => setQ(e.target.value)} />
        </form>
      </Pad>

      <Pad>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {tiles.role === 'ADMIN' && dayRep && (
            <>
              <TileLink to="/orders" label="ยอดขายวันนี้ ดูรายการออเดอร์">
                <HeroCard label="ยอดขายวันนี้" figure={fmtBaht(tiles.gross)}
                  meta={[
                    `${tiles.orders} ออเดอร์`,
                    `รายรับสุทธิ ${fmtBaht(dayRep.totals.net)}`,
                    `กำไรสุทธิ ${tiles.netProfit === null ? '—' : fmtBaht(tiles.netProfit)}`,
                  ]} />
              </TileLink>
              {tiles.excludedText && <p className="t-caption tone-ochre">{tiles.excludedText}</p>}
              <StatGrid>
                <TileLink to="/reports" label="กำไรสุทธิเดือนนี้ ดูรายงาน">
                  <StatTile label="กำไรสุทธิเดือนนี้" figure={monthRep && monthRep.totals.profit !== null ? fmtBaht(monthRep.totals.profit) : '—'}
                    note={monthRep?.totals.excludedText ?? `${monthRep?.totals.ordersCount ?? 0} ออเดอร์`} noteTone={monthRep?.totals.excludedText ? 'ochre' : 'ink-2'} />
                </TileLink>
                <TileLink to="/reports/stock-value" label="มูลค่าสต็อก ดูรายงาน">
                  <StatTile label="มูลค่าสต็อก (ต้นทุน)" figure={stock ? fmtBaht(stock.total) : '—'} note={`${all.total} SKU`} />
                </TileLink>
                <TileLink to="/slips" label="สลิปรอตรวจ">
                  <StatTile label="สลิปรอตรวจ" figure={String(tiles.slipsToVerify)} note={tiles.slipsToVerify ? 'รอตรวจสอบ' : 'ไม่มีสลิปรอตรวจ'} noteTone={tiles.slipsToVerify ? 'seal' : 'ink-2'} />
                </TileLink>
                <TileLink to="/lots/pending" label="ล็อตรอต้นทุน">
                  <StatTile label="ล็อตรอต้นทุน" figure={String(tiles.lotsAwaitingCost)} note={tiles.lotsAwaitingCost ? 'รอใส่ต้นทุน' : 'ครบแล้ว'} noteTone={tiles.lotsAwaitingCost ? 'ochre' : 'ink-2'} />
                </TileLink>
                {tiles.workOrdersToday !== null && (
                  <TileLink to="/workorders" label="ใบงานวันนี้">
                    <StatTile label="ใบงานวันนี้" figure={String(tiles.workOrdersToday)} note="นัดหมายวันนี้" />
                  </TileLink>
                )}
              </StatGrid>
            </>
          )}
          {tiles.role === 'STAFF' && (
            <StatGrid>
              <TileLink to="/orders" label="ออเดอร์วันนี้ ดูรายการ">
                <StatTile label="ออเดอร์วันนี้" figure={String(tiles.orders)} note="ออเดอร์" />
              </TileLink>
              <TileLink to="/reports" label="ขายแล้ววันนี้ ดูสรุป">
                <StatTile label="ขายแล้ววันนี้" figure={String(tiles.unitsSold)} note="ชิ้น (หักคืน/ยกเลิก)" />
              </TileLink>
            </StatGrid>
          )}
        </div>
      </Pad>

      <div>
        <SectionHeader>ทางลัด</SectionHeader>
        <ShortcutGrid>
          {qa.scan && <ShortcutTile icon="scan" label="สแกนขาย" to="/scan?ctx=sell" />}
          {qa.receive && <ShortcutTile icon="download" label="รับเข้าล็อต" to="/lots/receive" />}
          <ShortcutTile icon="tag" label="บันทึกออเดอร์" to="/orders/new" />
          <ShortcutTile icon="qr" label="พิมพ์ QR" to="/labels" />
          {qa.newQuotation && <ShortcutTile icon="doc" label="ใบเสนอราคาใหม่" to="/quotations/new" />}
          {qa.newSurvey && <ShortcutTile icon="camera" label="บันทึกหน้างานใหม่" to="/surveys/new" />}
        </ShortcutGrid>
      </div>

      <div>
        <SectionHeader action={<Link to="/products">ดูทั้งหมด</Link>}>สินค้าใกล้หมด</SectionHeader>
        {low.length === 0 ? (
          <Pad><EmptyState title="ไม่มีสินค้าใกล้หมด" icon="box" /></Pad>
        ) : low.map((p) => (
          <ProductRow key={p.id} name={p.name} sku={p.sku} brand={p.groupName} price={fmtBaht(p.listPrice)} qty={p.onHand} low thumbSrc={p.image ?? undefined} to={`/products/${p.id}`} />
        ))}
      </div>
    </Screen>
  );
}
