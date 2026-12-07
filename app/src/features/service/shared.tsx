import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { Job, JobStatus } from '../../domain/types';
import { Icon } from '../../ui/Icon';
import { Tag } from '../../ui/kit';
import './service.css';

export const uid = (p: string) => `${p}-${Math.random().toString(36).slice(2, 9)}`;

/** "ไฟเส้น LED 2835 Warm 5 ม." → "5 ม." (pack spec taken from the product name). */
export const specOf = (name?: string) => name?.match(/(\d+(?:\.\d+)?)\s*ม\./)?.[0];
export const metresOf = (name?: string) => {
  const m = name?.match(/(\d+(?:\.\d+)?)\s*ม\./);
  return m ? Number(m[1]) : undefined;
};
/** First word, used for compact labels: "Controller WiFi 12V" → "Controller". */
export const shortName = (name: string) => name.trim().split(/\s+/)[0] ?? name;

export const JOB_STATUS: Record<JobStatus, { label: string; tone: 'moss' | 'ochre' | 'ink' }> = {
  scheduled: { label: 'นัดแล้ว', tone: 'moss' },
  in_progress: { label: 'กำลังติดตั้ง', tone: 'ochre' },
  done: { label: 'ปิดงานแล้ว', tone: 'ink' },
};
export const JobTag = ({ job }: { job: Job }) => <Tag tone={JOB_STATUS[job.status].tone}>{JOB_STATUS[job.status].label}</Tag>;

export function NotFound({ children }: { children: ReactNode }) {
  return (
    <div className="empty t-body-s">
      <p>{children}</p>
      <p>
        <Link to="/surveys" className="svc-link">กลับไปรายการ</Link>
      </p>
    </div>
  );
}

export function CustomerCard({ name, docNo, address, right }: { name: string; docNo?: string; address: string; right?: ReactNode }) {
  return (
    <div className="card svc-cust">
      <div className="svc-cust__top">
        <span className="svc-cust__name t-title-client">{name || 'ยังไม่ระบุลูกค้า'}</span>
        {docNo && <span className="t-mono-strong c-ink-2">{docNo}</span>}
      </div>
      <div className="svc-cust__addr">
        <Icon name="pin" size={16} />
        <p className="t-body-s c-ink-2">{address || '—'}</p>
        {right}
      </div>
    </div>
  );
}
