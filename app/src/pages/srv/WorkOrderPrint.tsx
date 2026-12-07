import { useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { fmtDateBE, fmtQty, getSettings, getWorkOrder, printDeliveryNote, type DeliveryNoteView } from '../../domain';
import { run, useDB } from '../../state/db';
import { useCtx } from '../../app/session';
import { DomainErrorPage } from '../../app/ErrorPages';
import { Banner, Button } from '../../ui';
import { parseError } from '../qtn/_parts/common';
import '../qtn/_parts/print.css';
import './_parts/srv.css';

function Shell({ label, back, children }: { label: string; back: string; children: ReactNode }) {
  useEffect(() => { const p = document.title; document.title = label; return () => { document.title = p; }; }, [label]);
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

function Issuer({ name, address, phone, logo }: { name: string; address: string; phone: string; logo: string | null }) {
  return (
    <div className="doc-issuer">
      {logo ? <img className="doc-logo" src={logo} alt={name} /> : <span className="doc-mono" aria-hidden>{Array.from(name.trim())[0] ?? '·'}</span>}
      <div><p className="doc-issuer__name">{name}</p><p>{address}</p><p>โทร {phone}</p></div>
    </div>
  );
}

/** SRV-04.5 WO PDF (`/workorders/:id/print`) and SRV-05 delivery note (`/workorders/:id/dn`). Never shows prices. */
export default function WorkOrderPrint() {
  const { id = '' } = useParams();
  const dn = useLocation().pathname.endsWith('/dn');
  const db = useDB();
  const ctx = useCtx();
  const [note, setNote] = useState<DeliveryNoteView | null>(null);
  const [dnError, setDnError] = useState('');
  const done = useRef(false);
  useEffect(() => {
    if (!dn || done.current) return;
    done.current = true;
    try { setNote(run((d) => printDeliveryNote(d, ctx, id))); } catch (e) { setDnError(parseError(e).message); }
  }, [dn, ctx, id]);

  const r = useMemo(() => {
    try { return { ok: true as const, w: getWorkOrder(db, ctx, id), s: getSettings(db, ctx).business.LM }; } catch (e) { return { ok: false as const, e }; }
  }, [db, ctx, id]);
  if (!r.ok) return <DomainErrorPage error={r.e} />;
  const { w, s } = r;
  const back = `/workorders/${id}`;

  if (dn) {
    if (dnError) return <div className="doc-page"><Banner tone="error">{dnError}</Banner><p><Link to={back} className="ui-btn ui-btn--secondary"><span>กลับ</span></Link></p></div>;
    if (!note) return <div className="doc-page"><p role="status">กำลังสร้างใบส่งของ</p></div>;
    return (
      <Shell label={note.dnNumber} back={back}>
        <article className="doc" lang="th">
          <header className="doc-head">
            <Issuer name={note.issuer.name} address={note.issuer.address} phone={note.issuer.phone} logo={note.issuer.logoLight} />
            <div className="doc-title"><h1>ใบส่งของ</h1><p className="doc-no">{note.dnNumber}</p><p>อ้างอิงใบงาน {note.workOrderNumber}</p><p>วันที่ {fmtDateBE(note.date)}</p></div>
          </header>
          <section className="doc-customer">
            <h2 className="doc-h2">ลูกค้าและสถานที่ส่ง</h2>
            <p className="doc-strong">{note.customerName}</p>
            <p>{note.address}</p>
            {note.phone && <p>โทร {note.phone}</p>}
          </section>
          <div className="doc-scroll">
            <table className="doc-table">
              <thead><tr><th className="doc-n">#</th><th>รายการ</th><th className="doc-r">จำนวน</th><th>หน่วย</th></tr></thead>
              <tbody>{note.items.map((i, n) => <tr key={n}><td className="doc-n">{n + 1}</td><td>{i.name}</td><td className="doc-r">{fmtQty(i.qty)}</td><td>{i.unit}</td></tr>)}</tbody>
            </table>
          </div>
          <div className="doc-sign">{note.signatureLines.map((l) => <div key={l}>{l}<br />วันที่ ____/____/________</div>)}</div>
        </article>
      </Shell>
    );
  }

  return (
    <Shell label={w.number} back={back}>
      <article className="doc" lang="th">
        <header className="doc-head">
          <Issuer name={s.issuerName} address={s.address} phone={s.phone} logo={s.logoLight} />
          <div className="doc-title"><h1>ใบงานติดตั้ง</h1><p className="doc-no">{w.number}</p><p>นัด {fmtDateBE(w.appointmentDate)}{w.appointmentTime ? ` ${w.appointmentTime} น.` : ''}</p></div>
        </header>
        <section className="doc-customer">
          <h2 className="doc-h2">ลูกค้าและหน้างาน</h2>
          <p className="doc-strong">{w.customerName}</p>
          <p>{w.address}</p>
          {w.phone && <p>โทร {w.phone}</p>}
          {w.mapLink && <p>แผนที่: {w.mapLink}</p>}
        </section>
        <h3 className="doc-h3">รายการ</h3>
        <div className="doc-scroll">
          <table className="doc-table">
            <thead><tr><th className="doc-n">#</th><th>รายการ</th><th className="doc-r">จำนวน</th><th>หน่วย</th><th>ตำแหน่ง / หมายเหตุ</th></tr></thead>
            <tbody>{w.items.map((i, n) => <tr key={i.id}><td className="doc-n">{n + 1}</td><td>{i.name}</td><td className="doc-r">{fmtQty(i.qty)}</td><td>{i.unit}</td><td>{i.note}</td></tr>)}</tbody>
          </table>
        </div>
        {w.method && <section><h3 className="doc-h3">วิธีติดตั้ง / เดินสาย</h3><p className="doc-pre">{w.method}</p></section>}
        {w.notes && <section><h3 className="doc-h3">บันทึกทั่วไป</h3><p className="doc-pre">{w.notes}</p></section>}
        {w.photos.length > 0 && <section><h3 className="doc-h3">รูปหน้างาน</h3><div className="doc-photos">{w.photos.map((p, i) => <img key={p.id} src={p.dataUrl} alt={`รูปหน้างาน ${i + 1}`} />)}</div></section>}
      </article>
    </Shell>
  );
}
