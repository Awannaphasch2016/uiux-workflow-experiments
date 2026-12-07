import { useEffect, useState } from 'react';
import { fmtBaht, fmtQty, searchProducts, type ProductView } from '../../../domain';
import { useDB } from '../../../state/db';
import { useCtx } from '../../../app/session';
import { Banner, IconButton, ProductRow, SearchField } from '../../../ui';
import { useNavigate } from 'react-router-dom';
import { useDebounced } from '../../common/util';

/** Search box + results (STK-04 behaviour: 300 ms debounce, NSTK payload accepted) used by receive / labels / order lines. */
export function ProductPicker({
  onPick, scanTo, label = 'ค้นหาสินค้า', autoFocus, bleed = 20,
}: { onPick: (p: ProductView) => void; scanTo?: string; label?: string; autoFocus?: boolean; bleed?: number }) {
  const db = useDB();
  const ctx = useCtx();
  const nav = useNavigate();
  const [text, setText] = useState('');
  const q = useDebounced(text.trim(), 300);
  const res = q ? searchProducts(db, ctx, q) : null;
  useEffect(() => {
    if (res?.scan?.ok) onPick(res.scan.product);
  }, [q]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <SearchField label={label} placeholder="ชื่อสินค้า SKU หรือวาง NSTK:…" value={text} autoFocus={autoFocus} onChange={(e) => setText(e.target.value)} />
        </div>
        {scanTo && <IconButton icon="scan" label="สแกน QR" variant="outline" onClick={() => nav(scanTo)} />}
      </div>
      {res && res.scan && !res.scan.ok && <Banner tone="error">{res.scan.message}</Banner>}
      {res && !res.scan && res.items.length === 0 && <p className="t-body-s" role="status">{res.emptyMessage}</p>}
      {res && !res.scan && res.items.length > 0 && (
        <div style={{ margin: `0 -${bleed}px` }}>
          {res.items.map((p) => (
            <ProductRow key={p.id} name={p.name} sku={p.sku} brand={p.groupName} price={fmtBaht(p.listPrice)} qty={fmtQty(p.onHand)} thumbSrc={p.image ?? undefined}
              onClick={() => { setText(''); onPick(p); }} />
          ))}
        </div>
      )}
    </div>
  );
}
