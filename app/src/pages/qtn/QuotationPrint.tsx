import { useEffect, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getCustomerLinkView, getQuotation, qLineAmount, type QRevisionView, type QuotationView } from '../../domain';
import { useDB } from '../../state/db';
import { useCtx } from '../../app/session';
import { DomainErrorPage } from '../../app/ErrorPages';
import { Button, EmptyState } from '../../ui';
import { QuotationDoc, type DocModel } from './_parts/QuotationDoc';
import { useNoIndex } from './_parts/common';

function fromBackOffice(q: QuotationView): DocModel | null {
  if (q.revision === null) return null;
  const r: QRevisionView = q.current;
  const iss = r.issuer;
  return {
    label: q.displayNumber, vatType: r.vatType,
    issuer: { name: iss?.name ?? '', taxId: iss?.taxId ?? '', address: iss?.address ?? '', phone: iss?.phone ?? '', logoLight: iss?.logoLight ?? null },
    firstIssueDate: q.firstIssueDate, revisionDate: q.revisionDate, revision: q.revision, validUntil: q.validUntil,
    customer: { name: r.customer.name, address: r.customer.address, phone: r.customer.phone, taxId: r.customer.taxId },
    products: r.products.map((l) => ({ name: l.name, unit: l.unit, qty: l.qty, unitPrice: l.unitPrice, discount: l.discount, amount: qLineAmount(l), image: l.image })),
    installation: r.installation.map((l) => ({ name: l.name, unit: l.unit, qty: l.qty, unitPrice: l.unitPrice, discount: l.discount, amount: qLineAmount(l), image: null })),
    totals: r.totals, whtOn: r.whtOn, deposit: r.deposit, terms: r.terms, bankText: iss?.bankText ?? '', linkPath: q.customerLinkPath,
  };
}

function Shell({ label, children, back }: { label: string; children: React.ReactNode; back: string }) {
  useEffect(() => {
    const prev = document.title;
    document.title = label; // QTN-07: the saved file name matches {number}[-R{n}]
    return () => { document.title = prev; };
  }, [label]);
  return (
    <div className="doc-page">
      <div className="doc-toolbar">
        <Link to={back} className="ui-btn ui-btn--secondary"><span>กลับ</span></Link>
        <Button onClick={() => window.print()}>พิมพ์ / บันทึก PDF</Button>
      </div>
      <p className="doc-hint t-caption">ในหน้าต่างพิมพ์ เลือก "บันทึกเป็น PDF" ไฟล์จะชื่อ {label}.pdf</p>
      {children}
    </div>
  );
}

function BackOfficePrint({ id }: { id: string }) {
  const db = useDB();
  const ctx = useCtx();
  const r = useMemo(() => { try { return { ok: true as const, q: getQuotation(db, ctx, id) }; } catch (e) { return { ok: false as const, e }; } }, [db, ctx, id]);
  if (!r.ok) return <DomainErrorPage error={r.e} />;
  const m = fromBackOffice(r.q);
  if (!m) return <div className="doc-page"><EmptyState title="ยังไม่ได้ออกใบเสนอราคา" description="ออกเอกสารก่อนจึงจะ Export PDF ได้" action={<Link to={`/quotations/${id}`} className="ui-btn ui-btn--primary"><span>กลับ</span></Link>} /></div>;
  return <Shell label={m.label} back={`/quotations/${id}`}><QuotationDoc m={m} /></Shell>;
}

function PublicPrint({ token }: { token: string }) {
  useNoIndex();
  const db = useDB();
  const v = getCustomerLinkView(db, token);
  if (v.state === 'NOT_FOUND') return <div className="doc-page"><EmptyState title={v.message} icon="search" /></div>;
  if (v.state === 'CANCELLED') return <div className="doc-page"><EmptyState title={v.message} description={`${v.issuerName} ${v.issuerPhone}`} /></div>;
  const m: DocModel = {
    label: v.label, vatType: v.vatType, issuer: v.issuer, firstIssueDate: v.firstIssueDate, revisionDate: v.revisionDate, revision: v.revision, validUntil: v.validUntil,
    customer: v.customer, products: v.products, installation: v.installation.map((l) => ({ ...l, image: null })), totals: v.totals, whtOn: v.whtOn, deposit: v.deposit,
    terms: v.terms, bankText: v.bankText, linkPath: v.linkPath,
  };
  return <Shell label={m.label} back={`/q/${token}`}><QuotationDoc m={m} /></Shell>;
}

/** QTN-07 A4 print view: `/quotations/:id/print` (back office) and `/q/:token/print` (public). */
export default function QuotationPrint() {
  const { id, token } = useParams();
  return token ? <PublicPrint token={token} /> : <BackOfficePrint id={id ?? ''} />;
}
