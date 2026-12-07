import { useNavigate, useParams } from 'react-router-dom';
import { groupSurveyItems } from '../../domain/calc';
import { useAppState, actions } from '../../store/store';
import { Button, Screen, TopBar } from '../../ui/kit';
import { PhotoTile } from '../../ui/kit';
import { CustomerCard, NotFound, metresOf, shortName } from './shared';
import './service.css';

export default function SurveySummaryScreen() {
  const { id } = useParams();
  const nav = useNavigate();
  const sv = useAppState((s) => s.surveys.find((x) => x.id === id));
  const products = useAppState((s) => s.products);

  if (!sv)
    return (
      <Screen>
        <TopBar title="สรุปหน้างาน" back="/surveys" />
        <NotFound>ไม่พบหน้างานนี้</NotFound>
      </Screen>
    );

  const groups = groupSurveyItems(sv.items);
  const photoOf = (pid?: string) => sv.photos.find((p) => p.id === pid);

  const describe = (g: (typeof groups)[number]) => {
    const parts: string[] = [];
    const product = g.productId ? products.find((p) => p.id === g.productId) : undefined;
    const m = g.unit === 'ม้วน' ? metresOf(product?.name ?? g.name) : undefined;
    if (m) parts.push(`รวม ${g.qty * m} ม.`);
    const matched = g.lines.filter((l) => photoOf(l.photoId));
    if (matched.length) {
      const split = new Map<string, number>();
      for (const l of g.lines) {
        const k = photoOf(l.photoId)?.label ?? 'อื่น ๆ';
        split.set(k, (split.get(k) ?? 0) + l.qty);
      }
      parts.push([...split.entries()].map(([k, q]) => `${k} ${q}`).join(' + '));
    }
    return parts.length ? parts.join(' · ') : `จาก ${g.lines.length} รายการ`;
  };

  const toJob = () => {
    const j = actions.surveyToJob(sv.id);
    nav(`/jobs/${j.id}`);
  };
  const toQuote = () => {
    const q = actions.surveyToQuote(sv.id);
    nav(`/quotes/${q.id}/edit`);
  };

  return (
    <Screen
      pad
      footer={
        <>
          <Button variant="secondary" onClick={toJob}>
            {sv.jobId ? 'เปิดใบงาน' : 'สร้างใบงาน'}
          </Button>
          <Button onClick={toQuote} disabled={sv.items.length === 0}>
            {sv.quoteId ? 'เปิดใบเสนอราคา' : 'แปลงเป็นใบเสนอราคา'}
          </Button>
        </>
      }
    >
      <TopBar title="สรุปหน้างาน" back="/surveys" actions={<Button variant="ghost" onClick={() => nav(`/surveys/${sv.id}`)}>แก้ไข</Button>} />
      <CustomerCard name={sv.customerName} docNo={sv.docNo} address={sv.address} />

      <div className="card svc-card">
        <div className="card__head">
          <span className="t-overline">รวมตามประเภท (อัตโนมัติ)</span>
          <span className="t-label-s c-ink-2">{groups.length} ประเภท</span>
        </div>
        {groups.length === 0 && <p className="t-body-s c-ink-3" style={{ padding: '12px 0' }}>ยังไม่มีรายการ กด “แก้ไข” เพื่อเพิ่มรายการ</p>}
        {groups.map((g) => (
          <div key={g.key} className="svc-group">
            <div className="svc-group__main">
              <span className="t-label-m">{g.name}</span>
              <span className="t-caption c-ink-2">{describe(g)}</span>
            </div>
            <span className="t-figure-m num">
              {g.qty} {g.unit}
            </span>
          </div>
        ))}
      </div>

      {sv.items.length > 0 && (
        <div className="card svc-card">
          <div className="card__head">
            <span className="t-overline">รูปที่จับคู่กับรายการ</span>
          </div>
          <div className="svc-match">
            {sv.items.map((it) => {
              const ph = photoOf(it.photoId);
              return <PhotoTile key={it.id} src={ph?.dataUrl} label={ph ? `${shortName(it.name)} ×${it.qty}` : shortName(it.name)} />;
            })}
          </div>
        </div>
      )}

      <div className="note-bar" style={{ fontSize: 13, lineHeight: '20px', borderLeftColor: 'var(--ink)' }}>
        ดึงราคาจากสต็อก Luminos และสร้างส่วนค่าติดตั้งให้อัตโนมัติ
      </div>
    </Screen>
  );
}
