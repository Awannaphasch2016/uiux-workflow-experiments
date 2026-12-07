import { fmtDateBE, fmtNum, type QTotals } from '../../../domain';
import { QrImage, absoluteUrl } from './common';
import './print.css';

export interface DocLine { name: string; unit: string; qty: number; unitPrice: number; discount: number; amount: number; image: string | null }
export interface DocModel {
  label: string;
  vatType: 'VAT' | 'NONVAT';
  issuer: { name: string; taxId: string; address: string; phone: string; logoLight: string | null };
  firstIssueDate: string | null;
  revisionDate: string | null;
  revision: number;
  validUntil: string | null;
  customer: { name: string; address: string; phone: string; taxId: string };
  products: DocLine[];
  installation: DocLine[];
  totals: QTotals;
  whtOn: boolean;
  deposit: number;
  terms: string | null;
  bankText: string;
  linkPath: string | null;
}

const qty = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 2 });

function PartTable({ title, lines, images }: { title: string; lines: DocLine[]; images: boolean }) {
  return (
    <section className="doc-part">
      <h3 className="doc-h3">{title}</h3>
      <div className="doc-scroll">
        <table className="doc-table">
          <thead>
            <tr>
              <th className="doc-n">#</th>
              {images && <th className="doc-img" aria-label="รูป" />}
              <th>รายการ</th>
              <th className="doc-r">จำนวน</th>
              <th>หน่วย</th>
              <th className="doc-r">ราคา/หน่วย (บาท)</th>
              <th className="doc-r">ส่วนลด (บาท)</th>
              <th className="doc-r">จำนวนเงิน (บาท)</th>
            </tr>
          </thead>
          <tbody>
            {lines.length === 0 && <tr><td colSpan={images ? 8 : 7} className="doc-empty">ไม่มีรายการ</td></tr>}
            {lines.map((l, i) => (
              <tr key={i}>
                <td className="doc-n">{i + 1}</td>
                {images && <td className="doc-img">{l.image ? <img src={l.image} alt={l.name} width={40} height={40} /> : null}</td>}
                <td>{l.name}</td>
                <td className="doc-r">{qty(l.qty)}</td>
                <td>{l.unit}</td>
                <td className="doc-r">{fmtNum(l.unitPrice)}</td>
                <td className="doc-r">{l.discount ? fmtNum(l.discount) : '-'}</td>
                <td className="doc-r">{fmtNum(l.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

/** QTN-07 document: used by the back-office and the public print routes. Contains no payment status, slips, privacy notice or internal note. */
export function QuotationDoc({ m }: { m: DocModel }) {
  const vat = m.vatType === 'VAT';
  const t = m.totals;
  const url = m.linkPath ? absoluteUrl(m.linkPath) : null;
  return (
    <article className="doc" lang="th">
      <header className="doc-head">
        <div className="doc-issuer">
          {m.issuer.logoLight ? <img className="doc-logo" src={m.issuer.logoLight} alt={m.issuer.name} /> : <span className="doc-mono" aria-hidden>{Array.from(m.issuer.name.trim())[0] ?? '·'}</span>}
          <div>
            <p className="doc-issuer__name">{m.issuer.name}</p>
            <p>{m.issuer.address}</p>
            <p>โทร {m.issuer.phone}{m.issuer.taxId ? ` · เลขประจำตัวผู้เสียภาษี ${m.issuer.taxId}` : ''}</p>
          </div>
        </div>
        <div className="doc-title">
          <h1>ใบเสนอราคา</h1>
          <p className="doc-no">{m.label}</p>
          <p>วันที่ออกครั้งแรก {fmtDateBE(m.firstIssueDate)}</p>
          {m.revision > 0 && <p>ปรับปรุงครั้งที่ {m.revision} เมื่อ {fmtDateBE(m.revisionDate)}</p>}
          <p>ใช้ได้ถึง {fmtDateBE(m.validUntil)}</p>
          <p>{vat ? 'ราคาไม่รวม VAT 7% (แสดง VAT ในสรุปยอด)' : 'เอกสารไม่มี VAT'}</p>
        </div>
      </header>

      <section className="doc-customer">
        <h2 className="doc-h2">ลูกค้า</h2>
        <p className="doc-strong">{m.customer.name}</p>
        {m.customer.address && <p>{m.customer.address}</p>}
        <p>{m.customer.phone ? `โทร ${m.customer.phone}` : ''}{m.customer.taxId ? `${m.customer.phone ? ' · ' : ''}เลขประจำตัวผู้เสียภาษี ${m.customer.taxId}` : ''}</p>
      </section>

      <PartTable title="ส่วนที่ 1: ค่าสินค้า" lines={m.products} images />
      <PartTable title="ส่วนที่ 2: ค่าติดตั้ง (บริการ)" lines={m.installation} images={false} />

      <section className="doc-totals">
        <table>
          <tbody>
            <tr><td>รวมค่าสินค้า</td><td className="doc-r">{fmtNum(t.productsSubtotal)}</td></tr>
            {vat && <tr><td>VAT 7% (ค่าสินค้า)</td><td className="doc-r">{fmtNum(t.productsVat)}</td></tr>}
            <tr><td>รวมค่าติดตั้ง</td><td className="doc-r">{fmtNum(t.installationSubtotal)}</td></tr>
            {vat && <tr><td>VAT 7% (ค่าติดตั้ง)</td><td className="doc-r">{fmtNum(t.installationVat)}</td></tr>}
            {m.whtOn && <tr><td>หัก ณ ที่จ่าย 3% (ก่อน VAT)</td><td className="doc-r">−{fmtNum(t.wht)}</td></tr>}
            <tr className="doc-grand"><td>ยอดที่ลูกค้าชำระจริง (บาท)</td><td className="doc-r">{fmtNum(t.payable)}</td></tr>
            {m.deposit > 0 && <tr><td>มัดจำ (บาท)</td><td className="doc-r">{fmtNum(m.deposit)}</td></tr>}
          </tbody>
        </table>
      </section>

      <div className="doc-foot">
        <div className="doc-notes">
          {m.terms && <section><h2 className="doc-h2">เงื่อนไข</h2><p className="doc-pre">{m.terms}</p></section>}
          {m.bankText && <section><h2 className="doc-h2">ช่องทางโอนเงิน</h2><p className="doc-pre">{m.bankText}</p></section>}
        </div>
        {url && (
          <figure className="doc-qr">
            <QrImage value={url} size={96} label="QR code ลิงก์ใบเสนอราคา" />
            <figcaption>สแกนเพื่อเปิดใบเสนอราคาออนไลน์</figcaption>
          </figure>
        )}
      </div>
    </article>
  );
}
