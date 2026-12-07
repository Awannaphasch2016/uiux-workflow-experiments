import { useState } from 'react';
import { Link } from 'react-router-dom';
import { fmtBaht, fmtQty, type ProductView } from '../../../domain';
import { Dialog, Thumb, cx } from '../../../ui';
import { LOW_STOCK } from '../../common/util';

/** Product row with an enlargeable thumbnail (STK-03.1: tapping the thumbnail enlarges it). */
export function ProductListRow({ p, showGroup = true }: { p: ProductView; showGroup?: boolean }) {
  const [open, setOpen] = useState(false);
  const low = p.onHand <= LOW_STOCK;
  return (
    <div className="ui-row ui-prow" style={{ position: 'relative' }}>
      {p.image ? (
        <button type="button" onClick={() => setOpen(true)} aria-label={`ขยายรูป ${p.name}`} style={{ flex: 'none', minWidth: 44, minHeight: 44 }}>
          <Thumb src={p.image} />
        </button>
      ) : <Thumb />}
      <Link to={`/products/${p.id}`} className="ui-prow__link" style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: 14 }}>
        <span className="ui-prow__main">
          <span className="ui-prow__name t-label-m">{p.name}</span>
          <span className="ui-prow__sku t-mono-id">{p.sku}{showGroup && p.groupName ? ` · ${p.groupName}` : ''}{p.archived ? ' · เก็บแล้ว' : ''}</span>
          <span className="t-body-s ui-prow__price t-num">{fmtBaht(p.listPrice)}</span>
        </span>
        <span className="ui-prow__qty">
          <span className="t-caption ui-prow__qtylabel">คงเหลือ</span>
          <span className={cx('t-figure-m t-num', low && 'is-low')}>{fmtQty(p.onHand)}<span className="sr-only"> {p.unit}{low ? ' (ใกล้หมด)' : ''}</span></span>
        </span>
      </Link>
      {p.image && (
        <Dialog open={open} onClose={() => setOpen(false)} title={p.name}>
          <img src={p.image} alt={p.name} style={{ width: '100%', maxHeight: '60vh', objectFit: 'contain', background: 'var(--color-sunk)' }} />
        </Dialog>
      )}
    </div>
  );
}
