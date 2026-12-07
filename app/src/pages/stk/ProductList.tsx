import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { can, listGroups, listProducts, searchProducts, type ProductView } from '../../domain';
import { useDB } from '../../state/db';
import { DomainErrorPage } from '../../app/ErrorPages';
import { Screen } from '../../app/Screen';
import { useCtx } from '../../app/session';
import {
  Banner, Button, ButtonLink, Dialog, EmptyState, IconButton, LoadMore, PageTitle, Pad, SearchField, Tabs, ColumnHead,
} from '../../ui';
import { useDebounced } from '../common/util';
import { ProductListRow } from './_parts/ProductListRow';
import { WAREHOUSE_NAME } from '../../domain';

const PAGE = 50;

/** S-04 รายการสินค้า (STK-03.1, STK-04) */
export default function ProductList() {
  const db = useDB();
  const ctx = useCtx();
  const nav = useNavigate();
  const [params, setParams] = useSearchParams();
  const [text, setText] = useState(params.get('q') ?? '');
  const q = useDebounced(text.trim(), 300);
  const [tab, setTab] = useState('all');
  const [pages, setPages] = useState(1);
  const [filterOpen, setFilterOpen] = useState(false);
  const [archived, setArchived] = useState(false);
  const isAdmin = can(ctx.user, 'P3');
  const [scanMsg, setScanMsg] = useState<string | null>(null);

  useEffect(() => { setPages(1); }, [q, tab, archived, ctx.warehouse]);
  useEffect(() => { setTab('all'); }, [ctx.warehouse]);
  // keep ?q in the URL in sync (shareable / back button friendly)
  useEffect(() => {
    const cur = params.get('q') ?? '';
    if (cur !== q) {
      const n = new URLSearchParams(params);
      if (q) n.set('q', q); else n.delete('q');
      setParams(n, { replace: true });
    }
  }, [q]); // eslint-disable-line react-hooks/exhaustive-deps

  // Scanner payload typed/pasted (STK-04): open the product.
  const isScan = /^NSTK:/i.test(q);
  const scanned = useMemo(() => (isScan ? searchProducts(db, ctx, q) : null), [db, ctx, q, isScan]);
  useEffect(() => {
    if (!scanned) { setScanMsg(null); return; }
    if (scanned.scan?.ok) nav(`/products/${scanned.scan.product.id}`);
    else setScanMsg(scanned.emptyMessage);
  }, [scanned]); // eslint-disable-line react-hooks/exhaustive-deps

  let groups, page;
  try {
    groups = listGroups(db, ctx);
    page = listProducts(db, ctx, {
      groupId: tab === 'all' ? null : tab, q: isScan ? '' : q, limit: pages * PAGE, includeArchived: isAdmin && archived,
    });
  } catch (e) { return <DomainErrorPage error={e} />; }

  const tabs = [
    { id: 'all', label: 'ทั้งหมด' },
    ...groups.map((g) => ({ id: g.id, label: g.name })),
    ...(isAdmin ? [{ id: '__manage', label: ctx.warehouse === 'BS' ? '+ จัดการแบรนด์' : '+ จัดการหมวดหมู่' }] : []),
  ];

  // group heads only in the "all" tab (Figma P1-04)
  const sections: { name: string; items: ProductView[] }[] = [];
  if (tab === 'all') {
    const m = new Map<string, ProductView[]>();
    for (const p of page.items) m.set(p.groupName, [...(m.get(p.groupName) ?? []), p]);
    for (const name of [...m.keys()].sort((a, b) => a.localeCompare(b, 'th'))) sections.push({ name, items: m.get(name)! });
  }
  const hasFilter = !!q || tab !== 'all' || archived;
  const clear = () => { setText(''); setTab('all'); setArchived(false); };
  const allEmpty = page.total === 0 && !hasFilter;

  const title = `สินค้า · ${WAREHOUSE_NAME[ctx.warehouse]}`;
  return (
    <Screen title="สินค้า" header={
      <PageTitle action={<>
        <IconButton icon="scan" label="สแกนค้นหาสินค้า" variant="outline" onClick={() => nav('/scan?ctx=lookup')} />
        {isAdmin && <IconButton icon="plus" label="เพิ่มสินค้าใหม่" onClick={() => nav('/products/new')} />}
      </>}>{title}</PageTitle>
    }>
      <Pad>
        <form role="search" onSubmit={(e) => { e.preventDefault(); }}>
          <SearchField label="ค้นหาสินค้า" placeholder="ค้นหาชื่อ SKU หรือกลุ่ม" value={text} onChange={(e) => setText(e.target.value)} />
        </form>
      </Pad>
      <Tabs label="กลุ่มสินค้า" idPrefix="plist" items={tabs} value={tab}
        onChange={(id) => (id === '__manage' ? nav('/groups') : setTab(id))} />
      {scanMsg && <Pad><Banner tone="error">{scanMsg}</Banner></Pad>}
      {!allEmpty && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 12px 0 20px', color: 'var(--color-ink-2)' }} className="t-body-s">
          <span role="status">{q ? `พบ ${page.total} รายการที่ตรงกับ “${q}”` : `ทั้งหมด ${page.total} รายการ`}</span>
          {isAdmin && <IconButton icon="filter" label="ตัวกรอง" onClick={() => setFilterOpen(true)} />}
        </div>
      )}
      {allEmpty ? (
        <EmptyState icon="box" title="ยังไม่มีสินค้า"
          action={isAdmin ? <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
            <ButtonLink to="/products/new">เพิ่มสินค้า</ButtonLink><ButtonLink variant="secondary" to="/import">นำเข้าไฟล์</ButtonLink></div> : undefined} />
      ) : page.total === 0 ? (
        q && !isScan ? (
          <EmptyState icon="search" title="ไม่พบสินค้า" action={isAdmin ? <ButtonLink to="/products/new">เพิ่มสินค้าใหม่</ButtonLink> : undefined} />
        ) : (
          <EmptyState icon="search" title="ไม่พบรายการตามตัวกรอง" action={<Button variant="secondary" onClick={clear}>ล้างตัวกรอง</Button>} />
        )
      ) : tab === 'all' ? (
        sections.map((s) => (
          <section key={s.name} aria-label={s.name}>
            <ColumnHead left={<strong className="t-overline" style={{ color: 'var(--color-ink)' }}>{s.name || 'ไม่มีกลุ่ม'}</strong>} />
            {s.items.map((p) => <ProductListRow key={p.id} p={p} showGroup={false} />)}
          </section>
        ))
      ) : (
        <div>{page.items.map((p) => <ProductListRow key={p.id} p={p} />)}</div>
      )}
      {page.hasMore && <LoadMore onClick={() => setPages((n) => n + 1)} />}
      <Dialog open={filterOpen} onClose={() => setFilterOpen(false)} title="ตัวกรอง"
        actions={<><Button variant="secondary" onClick={() => { setArchived(false); setFilterOpen(false); }}>ล้างตัวกรอง</Button><Button onClick={() => setFilterOpen(false)}>ตกลง</Button></>}>
        <label style={{ display: 'flex', gap: 10, alignItems: 'center', minHeight: 44 }}>
          <input type="checkbox" checked={archived} onChange={(e) => setArchived(e.target.checked)} style={{ width: 20, height: 20 }} />
          <span>แสดงสินค้าที่เก็บแล้ว</span>
        </label>
      </Dialog>
    </Screen>
  );
}
