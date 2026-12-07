import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { quoteTotals } from '../../domain/calc';
import { actions, useAppState } from '../../store/store';
import { quoteByToken } from '../../store/selectors';
import { Button, PhotoPicker, StatusMark, toast } from '../../ui/kit';
import QuoteDocument from './QuoteDocument';
import './quotes.css';

export default function CustomerQuoteScreen() {
  const { token = '' } = useParams();
  const quote = useAppState((s) => quoteByToken(s, token));
  const found = !!quote && quote.status !== 'draft';

  useEffect(() => {
    if (found) actions.markOpened(token);
  }, [found, token]);

  const [busy, setBusy] = useState(false);

  if (!quote || quote.status === 'draft')
    return (
      <div className="qpub__notfound">
        <h1 className="t-display-m">ไม่พบใบเสนอราคา</h1>
        <p className="t-body-s c-ink-2">ลิงก์นี้อาจไม่ถูกต้องหรือหมดอายุ กรุณาติดต่อร้านเพื่อขอลิงก์ใหม่</p>
      </div>
    );

  const grand = quoteTotals(quote).grand;
  const received = quote.status === 'paid' || quote.status === 'confirmed';

  return (
    <div className="screen">
      <div className="screen__body">
        <QuoteDocument quote={quote} />
      </div>
      <div className="qpub__footer no-print">
        {received ? (
          <div className="qpub__done">
            <StatusMark status="paid" />
            <p className="t-display-m">ส่งสลิปแล้ว ขอบคุณค่ะ</p>
            <p className="t-body-s c-ink-2">ร้านจะตรวจสอบยอดและยืนยันให้อีกครั้ง</p>
          </div>
        ) : (
          <PhotoPicker
            capture={false}
            className="btn btn--primary btn--block"
            onPick={(dataUrl, file) => {
              if (busy) return;
              setBusy(true);
              actions.attachSlip(token, { dataUrl, fileName: file.name, amount: grand });
              toast('ส่งสลิปแล้ว');
              setBusy(false);
            }}
          >
            แนบสลิปการโอนเงิน
          </PhotoPicker>
        )}
        <Button variant="secondary" block onClick={() => window.print()}>ดาวน์โหลด PDF</Button>
      </div>
    </div>
  );
}
