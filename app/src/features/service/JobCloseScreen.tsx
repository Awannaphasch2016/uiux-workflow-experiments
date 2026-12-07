import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { InsufficientStockError } from '../../domain/calc';
import type { Photo } from '../../domain/types';
import { actions, useAppState } from '../../store/store';
import { qtyOf } from '../../store/selectors';
import { Icon } from '../../ui/Icon';
import { Button, Field, PhotoPicker, PhotoTile, Screen, Stepper, Tag, toast, TopBar } from '../../ui/kit';
import { NotFound, uid } from './shared';
import './service.css';

export default function JobCloseScreen() {
  const { id } = useParams();
  const nav = useNavigate();
  const state = useAppState();
  const job = state.jobs.find((j) => j.id === id);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [note, setNote] = useState('');
  const [adj, setAdj] = useState<Record<string, number>>({});
  const [busy, setBusy] = useState(false);

  // planned usage per product, aggregated from the job points
  const planned = useMemo(() => {
    const m = new Map<string, { productId: string; name: string; unit: string; qty: number }>();
    for (const p of job?.points ?? [])
      for (const it of p.items) {
        if (!it.productId) continue;
        const cur = m.get(it.productId);
        if (cur) cur.qty += it.qty;
        else m.set(it.productId, { productId: it.productId, name: it.name, unit: it.unit, qty: it.qty });
      }
    return [...m.values()];
  }, [job]);

  if (!job)
    return (
      <Screen>
        <TopBar title="ปิดงาน" back="/surveys" />
        <NotFound>ไม่พบใบงานนี้</NotFound>
      </Screen>
    );

  const done = job.status === 'done';
  const rows = planned.map((r) => {
    const product = state.products.find((p) => p.id === r.productId);
    return { ...r, name: product?.name ?? r.name, unit: product?.unit ?? r.unit, onHand: qtyOf(state, r.productId), use: adj[r.productId] ?? r.qty };
  });

  const submit = () => {
    setBusy(true);
    try {
      actions.closeJob(job.id, { photos, note: note.trim() || undefined, cuts: rows.map((r) => ({ productId: r.productId, qty: r.use })) });
      toast('ปิดงานและตัดสต็อกแล้ว');
      nav(`/jobs/${job.id}`);
    } catch (e) {
      if (e instanceof InsufficientStockError) toast(e.message);
      else throw e;
      setBusy(false);
    }
  };

  return (
    <Screen
      pad
      footer={
        <Button block onClick={submit} disabled={busy || done}>
          {done ? 'ปิดงานแล้ว' : 'ปิดงานและตัดสต็อก'}
        </Button>
      }
    >
      <TopBar title={`ปิดงาน ${job.docNo}`} back={`/jobs/${job.id}`} />
      <div className="card svc-card">
        <div className="card__head">
          <span className="t-overline">รูปหลังติดตั้ง</span>
        </div>
        <div className="svc-photos svc-photos--tall">
          {photos.map((p) => (
            <PhotoTile
              key={p.id}
              src={p.dataUrl}
              label={p.label}
              onClick={() => window.confirm('ลบรูปนี้?') && setPhotos((x) => x.filter((y) => y.id !== p.id))}
            />
          ))}
          <PhotoPicker
            className={`svc-cam svc-cam--light`}
            onPick={(url) => setPhotos((x) => [...x, { id: uid('ph'), label: `รูปที่ ${x.length + 1}`, dataUrl: url }])}
          >
            <Icon name="camera" size={18} />
            {photos.length === 0 && <span>ถ่ายรูป</span>}
          </PhotoPicker>
        </div>
      </div>

      <div className="card svc-card">
        <div className="card__head">
          <span className="t-overline">สินค้าที่จะตัดสต็อก</span>
          <Tag>คลัง Luminos</Tag>
        </div>
        {rows.length === 0 && <p className="t-body-s c-ink-3" style={{ padding: '10px 0' }}>ใบงานนี้ไม่มีสินค้าจากคลัง</p>}
        {rows.map((r) => (
          <div key={r.productId} className="svc-cut">
            <div className="svc-cut__main">
              <span className="t-label-m">{r.name}</span>
              <span className={`t-mono ${r.use > r.onHand ? 'svc-warn' : 'c-ink-2'}`}>
                คงเหลือ {r.onHand} → {r.onHand - r.use}
              </span>
            </div>
            <div className="svc-cut__right">
              <span className="t-figure-m num">
                −{r.use} {r.unit}
              </span>
              {!done && <Stepper value={r.use} min={0} label={`จำนวนที่ใช้จริง ${r.name}`} onChange={(n) => setAdj((a) => ({ ...a, [r.productId]: n }))} />}
            </div>
          </div>
        ))}
      </div>

      <Field label="หมายเหตุปิดงาน">
        <textarea className="input" rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="เช่น ใช้ไฟเส้นตามแผน ไม่มีของเหลือ" />
      </Field>
    </Screen>
  );
}
