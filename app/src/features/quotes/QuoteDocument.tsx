import type { Quote } from '../../domain/types';
import { quoteTotals } from '../../domain/calc';
import { baht, dateSlash, money, signed } from '../../lib/format';
import { LedgerLine, Seal } from '../../ui/kit';
import './quotes.css';

export const lineTotal = (i: Quote['items'][number]) => Math.round(i.qty * i.unitPrice * (1 - i.discountPct / 100) * 100) / 100;

export function BrandHeader({ warehouseId }: { warehouseId: Quote['warehouseId'] }) {
  const bank = warehouseId === 'bank';
  return (
    <div className="qdoc__brand">
      <span className="qdoc__logo">{bank ? 'B' : 'L'}</span>
      <span className="qdoc__brandname">{bank ? 'BANK STUDIO' : 'LUMINOS'}</span>
    </div>
  );
}

/** The quotation as the customer sees it (also used as the printed A4 document). */
export default function QuoteDocument({ quote, showDate }: { quote: Quote; showDate?: boolean }) {
  const t = quoteTotals(quote);
  const hasGoods = quote.items.length > 0;
  const hasService = quote.services.length > 0;
  return (
    <article className="qdoc">
      <BrandHeader warehouseId={quote.warehouseId} />
      <div className="qdoc__head">
        <span className="t-mono c-ink-3">{quote.docNo}</span>
        <h2 className="qdoc__title">ใบเสนอราคา</h2>
        <p className="qdoc__client t-title-client c-ink-2">{quote.customerName || 'ยังไม่ระบุลูกค้า'}</p>
        {(quote.customerAddress || quote.customerPhone) && (
          <p className="t-caption c-ink-3">{[quote.customerAddress, quote.customerPhone].filter(Boolean).join(' · ')}</p>
        )}
        {showDate && <p className="t-caption c-ink-3">วันที่ {dateSlash(quote.date)}</p>}
      </div>
      <div className="qdoc__rule" />

      {hasGoods && (
        <section className="qdoc__sec">
          <div className="qdoc__sechead t-overline"><Seal /> 1 ค่าสินค้า</div>
          {quote.items.map((i) => (
            <div key={i.id} className="qdoc__line">
              <span className="qdoc__name">{i.name}{i.discountPct > 0 && <span className="t-caption c-ink-3 qdoc__sub">ส่วนลด {i.discountPct}%</span>}</span>
              <span className="qdoc__qty c-ink-2">{i.qty} {i.unit}</span>
              <span className="qdoc__amt num">{money(lineTotal(i))}</span>
            </div>
          ))}
          <LedgerLine label={quote.vat ? 'รวม + VAT 7%' : 'รวม'} value={money(t.goodsTotal)} />
        </section>
      )}
      {hasService && (
        <section className="qdoc__sec">
          <div className="qdoc__sechead t-overline"><Seal /> {hasGoods ? '2' : '1'} ค่าติดตั้ง</div>
          {quote.services.map((s) => (
            <div key={s.id} className="qdoc__line">
              <span className="qdoc__name">{s.name}{s.note && <span className="t-caption c-ink-3 qdoc__sub">{s.note}</span>}</span>
              <span className="qdoc__amt num">{money(s.amount)}</span>
            </div>
          ))}
          <LedgerLine label={quote.vat ? 'ค่าติดตั้ง + VAT 7%' : 'ค่าติดตั้ง'} value={money(t.service + t.serviceVat)} />
          {quote.withholding && <LedgerLine minus label="หัก ณ ที่จ่าย 3%" value={signed(-t.wht)} />}
        </section>
      )}
      <div className="ledger-total qdoc__total">
        <div className="qdoc__totallabel t-label-m"><Seal /> ยอดชำระ</div>
        <div className="t-display-xl num qdoc__grand">{baht(t.grand)}</div>
      </div>
      {quote.terms && (
        <div className="qdoc__terms">
          <p className="t-overline">เงื่อนไข</p>
          <p className="t-body-s c-ink-2">{quote.terms}</p>
        </div>
      )}
    </article>
  );
}
