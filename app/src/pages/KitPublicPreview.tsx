import { Button, LedgerLine, Sheet, SectionHeader, StatusMark } from '../ui';
import { PublicLayout } from '../app';

/** Preview of the public (customer link) layout, P2-04. */
export default function KitPublicPreview() {
  return (
    <PublicLayout footer="Luminos · ใบเสนอราคานี้ใช้ได้ 30 วัน">
      <p className="t-mono-id-strong">QT-V-2569-0012</p>
      <h1 className="t-display-l">ใบเสนอราคา</h1>
      <p className="t-title-client">คุณสมชาย · บ้านพักสันทราย</p>
      <StatusMark status="awaiting" />
      <Sheet>
        <SectionHeader variant="seal" as="h3">ส่วนที่ 1: ค่าสินค้า</SectionHeader>
        <LedgerLine label="ค่าสินค้า" value="20,000.00" />
        <LedgerLine label="VAT 7%" value="1,400.00" />
        <LedgerLine variant="total" label="ยอดที่ลูกค้าชำระจริง" value="฿31,800.00" />
      </Sheet>
      <Button fullWidth>แนบสลิปการโอนเงิน</Button>
      <Button variant="secondary" fullWidth>ดาวน์โหลด PDF</Button>
    </PublicLayout>
  );
}
