import { useState } from 'react';
import { Link } from 'react-router-dom';
import { dateLong, dateShort } from '../../lib/format';
import { useAppState } from '../../store/store';
import { Empty, IconButton, PageHead, Screen, Tabs, Tag } from '../../ui/kit';
import { JobTag } from './shared';

export default function SurveysScreen() {
  const [tab, setTab] = useState<'survey' | 'job'>('survey');
  const surveys = useAppState((s) => s.surveys);
  const jobs = useAppState((s) => s.jobs);

  return (
    <Screen>
      <PageHead title="หน้างาน & ใบงาน" action={<IconButton icon="plus" label="บันทึกหน้างานใหม่" to="/surveys/new" />} />
      <Tabs
        value={tab}
        onChange={setTab}
        options={[
          { value: 'survey', label: `หน้างาน (${surveys.length})` },
          { value: 'job', label: `ใบงานติดตั้ง (${jobs.length})` },
        ]}
      />
      <div className="ledger">
        {tab === 'survey' &&
          (surveys.length === 0 ? (
            <Empty>ยังไม่มีการบันทึกหน้างาน กด + เพื่อเริ่ม</Empty>
          ) : (
            surveys.map((sv) => (
              <Link key={sv.id} to={`/surveys/${sv.id}/summary`} className="row" style={{ flexDirection: 'column', gap: 2 }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 4, justifyContent: 'space-between', flexWrap: 'wrap' }}>
                  <span className="t-mono c-ink-3" style={{ whiteSpace: 'nowrap' }}>
                    {sv.docNo} · {dateShort(sv.createdAt)}
                  </span>
                  <span style={{ display: 'flex', gap: 6 }}>
                    {sv.quoteId && <Tag tone="moss">มีใบเสนอราคาแล้ว</Tag>}
                    {sv.jobId && <Tag tone="moss">มีใบงานแล้ว</Tag>}
                  </span>
                </span>
                <span className="t-title-client ellipsis">{sv.customerName || 'ยังไม่ระบุลูกค้า'}</span>
                <span className="t-body-s c-ink-3 ellipsis">{sv.address}</span>
              </Link>
            ))
          ))}
        {tab === 'job' &&
          (jobs.length === 0 ? (
            <Empty>ยังไม่มีใบงานติดตั้ง สร้างได้จากหน้าสรุปหน้างาน</Empty>
          ) : (
            jobs.map((j) => (
              <Link key={j.id} to={`/jobs/${j.id}`} className="row" style={{ flexDirection: 'column', gap: 2 }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 4, justifyContent: 'space-between', flexWrap: 'wrap' }}>
                  <span className="t-mono c-ink-3" style={{ whiteSpace: 'nowrap' }}>
                    {j.docNo} · {dateShort(j.scheduledAt)}
                  </span>
                  <JobTag job={j} />
                </span>
                <span className="t-title-client ellipsis">{j.customerName}</span>
                <span className="t-body-s c-ink-3 ellipsis">{dateLong(j.scheduledAt)}</span>
              </Link>
            ))
          ))}
      </div>
    </Screen>
  );
}
