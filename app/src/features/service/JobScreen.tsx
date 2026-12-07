import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import type { Job, InstallPoint } from '../../domain/types';
import { dateLong, dateShort } from '../../lib/format';
import { actions, useAppState } from '../../store/store';
import { Icon } from '../../ui/Icon';
import { Button, Field, IconButton, PhotoTile, Screen, Seal, Sheet, TextInput, toast, TopBar } from '../../ui/kit';
import { JobTag, NotFound } from './shared';
import './service.css';

const pad = (n: number) => String(n).padStart(2, '0');
const toLocalInput = (iso: string) => {
  const d = new Date(iso);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};
const itemsSummary = (p: InstallPoint) => p.items.map((i) => `${i.name} ${i.qty}${i.unit === 'ม้วน' ? ' ม้วน' : ''}`).join(' · ');

export default function JobScreen() {
  const { id } = useParams();
  const nav = useNavigate();
  const job = useAppState((s) => s.jobs.find((j) => j.id === id));
  const survey = useAppState((s) => s.surveys.find((x) => x.id === job?.surveyId));
  const [method, setMethod] = useState<{ pointId: string; text: string } | null>(null);
  const [edit, setEdit] = useState<{ at: string; note: string } | null>(null);

  if (!job)
    return (
      <Screen>
        <TopBar title="ใบงาน" back="/surveys" />
        <NotFound>ไม่พบใบงานนี้</NotFound>
      </Screen>
    );

  const photoOf = (p: InstallPoint) => survey?.photos.find((x) => x.id === p.photoId);
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(job.address)}`;
  const tel = job.phone ? `tel:${job.phone.replace(/[^\d+]/g, '')}` : undefined;
  const mutable = job.status !== 'done';

  const saveMethod = () => {
    if (!method) return;
    actions.updateJob(job.id, { points: job.points.map((p) => (p.id === method.pointId ? { ...p, method: method.text } : p)) });
    setMethod(null);
  };
  const saveEdit = () => {
    if (!edit) return;
    const d = new Date(edit.at);
    if (isNaN(d.getTime())) return toast('วันเวลาไม่ถูกต้อง');
    actions.updateJob(job.id, { scheduledAt: d.toISOString(), note: edit.note });
    setEdit(null);
  };

  const footer =
    job.status === 'scheduled' ? (
      <Button block onClick={() => actions.updateJob(job.id, { status: 'in_progress' } as Partial<Job>)}>เริ่มงาน</Button>
    ) : job.status === 'in_progress' ? (
      <Button block onClick={() => nav(`/jobs/${job.id}/close`)}>ปิดงาน</Button>
    ) : (
      <Button block disabled>ปิดงานแล้ว · {job.closedAt ? dateShort(job.closedAt) : ''}</Button>
    );

  return (
    <Screen
      pad
      footer={footer}
    >
      <TopBar
        title={`ใบงาน ${job.docNo}`}
        back="/surveys"
        actions={
          <>
            {tel && (
              <a href={tel} className="icon-btn" aria-label="โทรลูกค้า" title="โทรลูกค้า">
                <Icon name="phone" size={22} />
              </a>
            )}
            {mutable && <IconButton icon="more" label="แก้ไขนัดหมาย" onClick={() => setEdit({ at: toLocalInput(job.scheduledAt), note: job.note ?? '' })} />}
          </>
        }
      />
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 6, padding: '12px 16px' }}>
        <div className="svc-when">
          <span className="svc-when__txt t-display-m">{dateLong(job.scheduledAt)}</span>
          <JobTag job={job} />
        </div>
        <div className="svc-cust__addr">
          <Icon name="pin" size={16} />
          <p className="t-body-s c-ink-2">{job.address}</p>
        </div>
        <div className="svc-actions">
          <a className="btn btn--secondary" href={mapUrl} target="_blank" rel="noreferrer">
            <Icon name="pin" size={18} />
            เปิดแผนที่
          </a>
          {tel ? (
            <a className="btn btn--secondary" href={tel}>
              <Icon name="phone" size={18} />
              โทรลูกค้า
            </a>
          ) : (
            <button type="button" className="btn btn--secondary" disabled>
              <Icon name="phone" size={18} />
              โทรลูกค้า
            </button>
          )}
        </div>
      </div>

      <div className="svc-sect">
        <Seal />
        <span className="t-overline">จุดติดตั้ง</span>
      </div>
      {job.points.map((p, i) => {
        const ph = photoOf(p);
        return (
          <div key={p.id} className="card svc-point">
            <div className="svc-point__top">
              <div className="svc-point__thumb">
                <PhotoTile src={ph?.dataUrl} />
              </div>
              <div className="svc-point__body">
                <span className="t-label-m">
                  {i + 1} · {p.title}
                </span>
                <span className="t-body-s c-ink-2">{itemsSummary(p)}</span>
              </div>
            </div>
            <button type="button" className="svc-method" disabled={!mutable} onClick={() => setMethod({ pointId: p.id, text: p.method })} aria-label={`แก้ไขวิธีติดตั้ง จุดที่ ${i + 1}`}>
              วิธีติดตั้ง: {p.method || <span className="c-ink-3">แตะเพื่อเพิ่มวิธีติดตั้ง</span>}
            </button>
          </div>
        );
      })}
      {job.note && (
        <div className="note-bar note-bar--ochre" style={{ fontSize: 13, lineHeight: '20px' }}>
          หมายเหตุ: {job.note}
        </div>
      )}

      <Sheet open={!!method} onClose={() => setMethod(null)} title="วิธีติดตั้ง">
        <div className="svc-sheet-form">
          <textarea className="input" rows={4} aria-label="วิธีติดตั้ง" value={method?.text ?? ''} onChange={(e) => method && setMethod({ ...method, text: e.target.value })} />
          <Button block onClick={saveMethod}>บันทึก</Button>
        </div>
      </Sheet>
      <Sheet open={!!edit} onClose={() => setEdit(null)} title="แก้ไขนัดหมาย">
        <div className="svc-sheet-form">
          <Field label="วันและเวลานัด">
            <TextInput type="datetime-local" value={edit?.at ?? ''} onChange={(e) => edit && setEdit({ ...edit, at: e.target.value })} />
          </Field>
          <Field label="หมายเหตุถึงช่าง">
            <textarea className="input" rows={3} value={edit?.note ?? ''} onChange={(e) => edit && setEdit({ ...edit, note: e.target.value })} />
          </Field>
          <Button block onClick={saveEdit}>บันทึก</Button>
        </div>
      </Sheet>
    </Screen>
  );
}
