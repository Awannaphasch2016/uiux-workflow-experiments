import { StatusMark } from '../../../ui';

export type WoStatus = 'SCHEDULED' | 'COMPLETED' | 'CANCELLED';
export const WO_LABEL: Record<WoStatus, string> = { SCHEDULED: 'นัดแล้ว', COMPLETED: 'ปิดงานแล้ว', CANCELLED: 'ยกเลิก' };
export function WoMark({ status }: { status: WoStatus }) {
  return <StatusMark tone={status === 'SCHEDULED' ? 'ochre' : status === 'COMPLETED' ? 'moss' : 'seal'} label={WO_LABEL[status]} />;
}
export const timeText = (t: string | null) => (t ? ` ${t} น.` : '');
