import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { fmtDateBE, fmtQty, getTechnicianLinkView } from '../../domain';
import { useDB } from '../../state/db';
import { PublicLayout } from '../../app/PublicLayout';
import { Banner, Icon, PhotoGrid, PhotoTile, SectionHeader, Sheet, Tag } from '../../ui';
import { PhotoViewer, useNoIndex } from '../qtn/_parts/common';
import './public.css';

const WO_STATUS = { SCHEDULED: 'นัดแล้ว', COMPLETED: 'ปิดงานแล้ว', CANCELLED: 'ยกเลิก' } as const;

/** S-18 technician link (SRV-04.4; checklist C1–C7 of §11.4). Anonymous, read-only, no prices, no technician names. */
export default function TechnicianLink() {
  const { token = '' } = useParams();
  const db = useDB();
  useNoIndex();
  const v = getTechnicianLinkView(db, token);
  const [zoom, setZoom] = useState<number | null>(null);
  const title = v.state === 'VIEW' ? `ใบงาน ${v.number}` : 'ใบงาน';
  useEffect(() => { const p = document.title; document.title = title; return () => { document.title = p; }; }, [title]);

  if (v.state === 'NOT_FOUND') {
    return (
      <PublicLayout brandMark="·" brandName="ใบงาน">
        <h1 className="t-display-m">{v.message}</h1>
        <p className="t-body-s cl-muted">ลิงก์อาจถูกยกเลิกหรือหมดอายุ กรุณาติดต่อร้านที่ส่งลิงก์ให้</p>
      </PublicLayout>
    );
  }
  const mapHref = v.mapLink || (v.address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(v.address)}` : '');
  const name = v.issuer.name || 'LUMINOS';
  return (
    <PublicLayout brandMark={Array.from(name.trim())[0]?.toUpperCase() ?? 'L'} brandName={name.toUpperCase()} footer={<span className="cl-pre cl-foot">{v.privacyNotice}</span>}>
      {v.issuer.logoLight && <img className="cl-logo" src={v.issuer.logoLight} alt={name} />}
      <div>
        <p className="t-mono-id-strong cl-docno">{v.number}</p>
        <h1 className="t-display-l">ใบงานติดตั้ง</h1>
      </div>
      {v.cancelledMessage && <Banner tone="error" heading={v.cancelledMessage} />}

      <Sheet>
        <div className="tl-row">
          <span className="t-title-client">{fmtDateBE(v.appointmentDate)}{v.appointmentTime ? ` · ${v.appointmentTime} น.` : ''}</span>
          <Tag tone={v.status === 'SCHEDULED' ? 'moss' : v.status === 'CANCELLED' ? 'seal' : 'ink'}>{WO_STATUS[v.status]}</Tag>
        </div>
        <p className="t-label-m tl-cust">{v.customer.name}</p>
        {v.customer.phone && <p className="t-body-m">โทร {v.customer.phone}</p>}
        <p className="t-body-s tl-addr"><Icon name="pin" size={16} tone="ink-3" /> <span>{v.address}</span></p>
        <div className="tl-btns">
          {mapHref && <a className="ui-btn ui-btn--secondary" href={mapHref} target="_blank" rel="noreferrer"><Icon name="pin" size={20} /><span>เปิดแผนที่</span></a>}
          {v.callHref && <a className="ui-btn ui-btn--secondary" href={v.callHref}><Icon name="phone" size={20} /><span>โทรหาลูกค้า</span></a>}
        </div>
      </Sheet>

      <SectionHeader variant="seal" as="h2">รายการติดตั้ง</SectionHeader>
      <Sheet>
        <ul className="tl-items">
          {v.items.map((i, n) => (
            <li key={n} className="tl-item">
              <span className="t-label-m">{i.name}</span>
              <span className="t-body-s">{fmtQty(i.qty)} {i.unit}</span>
              <span className="t-caption cl-muted">{i.note ? `ตำแหน่ง: ${i.note}` : 'ตำแหน่ง: —'}</span>
            </li>
          ))}
        </ul>
      </Sheet>

      {v.method && <Sheet title="วิธีติดตั้ง / เดินสาย"><p className="t-body-m cl-pre">{v.method}</p></Sheet>}
      {v.notes && <Banner tone="note">หมายเหตุ: {v.notes}</Banner>}
      {v.photos.length > 0 && (
        <Sheet title={`รูปหน้างาน (${v.photos.length})`}>
          <PhotoGrid>
            {v.photos.map((p, i) => <PhotoTile key={p.id} kind="image" src={p.dataUrl} label={`รูปหน้างาน ${i + 1}`} onClick={() => setZoom(i)} />)}
          </PhotoGrid>
          <p className="t-caption cl-muted tl-hint">แตะที่รูปเพื่อดูเต็มจอ</p>
        </Sheet>
      )}
      <PhotoViewer photos={v.photos} index={zoom} onClose={() => setZoom(null)} />
    </PublicLayout>
  );
}
