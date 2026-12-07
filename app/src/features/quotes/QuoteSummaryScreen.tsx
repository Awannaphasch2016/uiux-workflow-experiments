import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { quoteTotals } from '../../domain/calc';
import type { Quote } from '../../domain/types';
import { baht, dateTime, dateShort, money, signed, time } from '../../lib/format';
import { actions, useAppState } from '../../store/store';
import { Button, Empty, IconButton, LedgerLine, Screen, Seal, Sheet, StatusMark, toast, TopBar } from '../../ui/kit';
import { Icon } from '../../ui/Icon';
import QuoteDocument from './QuoteDocument';
import './quotes.css';

const linkOf = (q: Quote) => `${location.origin}/q/${q.token}`;

async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast('คัดลอกลิงก์แล้ว');
  } catch {
    toast('คัดลอกไม่สำเร็จ ลองกดค้างที่ลิงก์เพื่อคัดลอก');
  }
}

export default function QuoteSummaryScreen() {
  const { id } = useParams();
  const quote = useAppState((s) => s.quotes.find((q) => q.id === id));
  if (!quote)
    return (
      <Screen>
        <TopBar title="ใบเสนอราคา" back="/docs" />
        <Empty>ไม่พบใบเสนอราคานี้</Empty>
      </Screen>
    );
  return quote.slip && (quote.status === 'paid' || quote.status === 'confirmed') ? <SlipLayout quote={quote} /> : <SummaryLayout quote={quote} />;
}

// ---------------- P2-03 ----------------
function SummaryLayout({ quote }: { quote: Quote }) {
  const nav = useNavigate();
  const [menu, setMenu] = useState(false);
  const t = quoteTotals(quote);
  const link = linkOf(quote);
  const hasGoods = quote.items.length > 0;
  const hasService = quote.services.length > 0;

  const send = async () => {
    actions.sendQuote(quote.id);
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: `ใบเสนอราคา ${quote.docNo}`, text: `ใบเสนอราคา ${quote.docNo}`, url: link });
        toast('ส่งลิงก์แล้ว');
        return;
      } catch {
        /* cancelled: fall through to copy */
      }
    }
    await copy(link);
  };

  return (
    <>
      <Screen
        footer={
          <>
            <Button variant="secondary" onClick={() => window.print()}>Export PDF</Button>
            <Button onClick={send}>ส่งลิงก์ลูกค้า</Button>
          </>
        }
      >
        <TopBar title="สรุปใบเสนอราคา" back="/docs" actions={<IconButton icon="more" label="เมนูเพิ่มเติม" onClick={() => setMenu(true)} />} />
        <div className="qs print-hide">
          <div className="qs__sheet">
            <div className="t-caption c-ink-3" style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: 6 }}>
              <span className="t-mono">{quote.docNo}</span>
              <StatusMark status={quote.status} />
            </div>
            {hasGoods && (
              <>
                <div className="qs__parthead t-overline"><Seal /> ส่วนที่ 1: ค่าสินค้า</div>
                <LedgerLine label="ค่าสินค้า" value={money(t.goods)} />
                {quote.vat && <LedgerLine label="VAT 7%" value={money(t.goodsVat)} />}
                <div className="qs__gap" />
              </>
            )}
            {hasService && (
              <>
                <div className="qs__parthead t-overline"><Seal /> {hasGoods ? 'ส่วนที่ 2' : 'ส่วนที่ 1'}: ค่าติดตั้ง</div>
                <LedgerLine label="ค่าติดตั้ง" value={money(t.service)} />
                {quote.vat && <LedgerLine label="VAT 7%" value={money(t.serviceVat)} />}
                {quote.withholding && <LedgerLine minus label="หัก ณ ที่จ่าย 3% (ก่อน VAT)" value={signed(-t.wht)} />}
              </>
            )}
            <div className="qs__grand">
              <div className="qs__rule" />
              <div className="qs__grandlabel t-label-m"><Seal /> ยอดที่ลูกค้าชำระจริง</div>
              <div className="qs__amount t-display-xl num">{baht(t.grand)}</div>
            </div>
          </div>

          <div className="qs__sheet">
            <div className="qs__cardhead t-overline">
              <span>เงื่อนไขแบบย่อ</span>
              <button type="button" className="t-label-s" onClick={() => nav(`/quotes/${quote.id}/edit`)}>แก้ไข</button>
            </div>
            <p className="t-body-s c-ink-2">{quote.terms || '—'}</p>
          </div>

          <div className="qs__sheet" style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <p className="t-overline">ลิงก์สำหรับลูกค้า</p>
            <div className="qs__linkfield">
              <Icon name="link" size={18} />
              <span className="t-mono-strong">{link}</span>
              <IconButton icon="doc" label="คัดลอกลิงก์" size={18} onClick={() => copy(link)} />
            </div>
            <p className="t-caption c-ink-2">ลูกค้าดูทั้ง 2 ส่วนในหน้าเดียว</p>
            <div className="qs__qr">
              <QRCodeSVG value={link} size={132} bgColor="transparent" fgColor="#1b2130" title={`QR ลิงก์ ${quote.docNo}`} />
            </div>
          </div>
        </div>
        <div className="print-only">
          <QuoteDocument quote={quote} showDate />
        </div>
      </Screen>

      <Sheet open={menu} onClose={() => setMenu(false)} title="เมนู">
        <div className="qs__menu">
          <Button variant="ghost" onClick={() => nav(`/quotes/${quote.id}/edit`)}>แก้ไข</Button>
          <Button variant="ghost" onClick={() => { window.open(`/q/${quote.token}`, '_blank'); setMenu(false); }}>เปิดหน้าลูกค้า</Button>
          {quote.status === 'draft' && (
            <Button
              variant="ghost"
              style={{ color: 'var(--seal)' }}
              onClick={() => {
                if (!window.confirm('ลบใบเสนอราคาฉบับร่างนี้?')) return;
                actions.deleteQuote(quote.id);
                toast('ลบแล้ว');
                nav('/docs', { replace: true });
              }}
            >
              ลบ
            </Button>
          )}
        </div>
      </Sheet>
    </>
  );
}

// ---------------- P2-05 ----------------
function SlipLayout({ quote }: { quote: Quote }) {
  const [full, setFull] = useState(false);
  const slip = quote.slip!;
  const confirmed = quote.status === 'confirmed';
  const t = quoteTotals(quote);
  const events = [...quote.events].sort((a, b) => a.at.localeCompare(b.at));

  return (
    <>
      <Screen
        footer={
          confirmed ? undefined : (
            <>
              <Button variant="secondary" onClick={() => { actions.rejectSlip(quote.id); toast('ตีกลับสลิปแล้ว'); }}>ตีกลับสลิป</Button>
              <Button onClick={() => { actions.confirmPayment(quote.id); toast('ยืนยันรับชำระแล้ว'); }}>ยืนยันรับชำระ</Button>
            </>
          )
        }
      >
        <TopBar title={quote.docNo} mono back="/docs" actions={<IconButton icon="more" label="เมนูเพิ่มเติม" />} />
        <div className="qs">
          <div className="qs__banner">
            <StatusMark status={confirmed ? 'confirmed' : 'paid'} />
            <p className="qs__bannertitle">{confirmed ? 'ยืนยันรับชำระแล้ว' : 'ได้รับสลิปแล้ว'}</p>
            <p className="t-body-s c-ink-2">
              {quote.customerName || 'ลูกค้า'}แนบสลิปเมื่อ {dateShort(slip.at)} · {time(slip.at)}
            </p>
          </div>

          <div className="qs__slip">
            <button type="button" className="qs__slipthumb" onClick={() => setFull(true)} aria-label="ดูสลิปขนาดเต็ม">
              {slip.dataUrl ? <img src={slip.dataUrl} alt="สลิป" /> : <Icon name="imageThumb" size={20} />}
            </button>
            <div className="qs__slipinfo">
              <span className="t-overline">สลิปการโอน</span>
              <span className="t-mono c-ink-3 ellipsis">{slip.fileName}</span>
              <span className="t-caption c-ink-2" style={{ marginTop: 4 }}>ยอดในสลิป</span>
              <span className="t-figure-m num" style={{ textAlign: 'left' }}>{baht(slip.amount ?? t.grand)}</span>
            </div>
          </div>

          <div className="qs__sheet">
            <p className="t-overline">ไทม์ไลน์</p>
            <ol className="qs__timeline">
              {events.map((e, i) => (
                <li key={i} className={`qs__tl${i === events.length - 1 ? ' qs__tl--last' : ''}`}>
                  <span className="qs__tl-label">{e.label}</span>
                  <span className="qs__tl-time">{dateTime(e.at)}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </Screen>
      <Sheet open={full} onClose={() => setFull(false)} title="สลิปการโอน">
        {slip.dataUrl ? <img className="qs__fullslip" src={slip.dataUrl} alt="สลิปการโอน" /> : <Empty>ไม่มีรูปสลิป (ข้อมูลตัวอย่าง)</Empty>}
      </Sheet>
    </>
  );
}
