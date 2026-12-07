import { useState } from 'react';
import type { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import {
  Avatar, Banner, BottomActionBar, Button, ButtonLink, ColumnHead, DateField, Dialog, EmptyState, ErrorState, Grid2, HeroCard, Icon,
  ICON_NAMES, IconButton, LedgerLine, ListRow, LoadMore, NumberField, PageTitle, Pad, PhotoGrid, PhotoTile, ProductRow, QuoteRow,
  Rule, SearchField, Sheet, SectionHeader, Select, SegmentedToggle, Seal, ShortcutGrid, ShortcutTile, Skeleton, Stack, StatGrid,
  StatTile, StatusMark, Stepper, Tabs, Tag, TableScroll, TextArea, TextField, Timeline, TopBar, UiProvider, WarehouseSwitcher,
  useConfirm, useToast,
} from '../ui';
import { AppShell } from '../app';
import type { NavItem } from '../app';
import './kit.css';

const MORE: NavItem[] = [
  { to: '/settings/brands', label: 'จัดการแบรนด์', icon: 'tag' },
  { to: '/settings/warehouses', label: 'คลังสินค้า', icon: 'store' },
  { to: '/settings/users', label: 'ผู้ใช้งาน', icon: 'link' },
];

function Block({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section className="kit-block" aria-labelledby={`kit-${id}`}>
      <h2 id={`kit-${id}`} className="kit-block__title"><span className="t-mono-id-strong">{id}</span> <span className="t-label-m">{title}</span></h2>
      <div className="kit-block__body">{children}</div>
    </section>
  );
}

function Interactions() {
  const toast = useToast();
  const confirm = useConfirm();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  return (
    <Stack gap={12}>
      <div className="kit-wrap">
        <Button variant="secondary" onClick={() => toast.success('บันทึกใบเสนอราคาแล้ว')}>Toast สำเร็จ</Button>
        <Button variant="secondary" onClick={() => toast.error('ส่งลิงก์ไม่สำเร็จ ลองอีกครั้ง')}>Toast ข้อผิดพลาด</Button>
        <Button variant="secondary" onClick={async () => {
          const ok = await confirm({ title: 'ลบใบเสนอราคา?', message: 'การลบนี้ย้อนกลับไม่ได้', names: ['QT-N-2569-0033', 'คอนโด The Nest ห้อง 702'], confirmLabel: 'ลบใบเสนอราคา', danger: true });
          toast.info(ok ? 'ยืนยันแล้ว' : 'ยกเลิกแล้ว');
        }}>ConfirmDialog</Button>
        <Button variant="secondary" onClick={() => setOpen(true)}>Dialog</Button>
        <Button variant="secondary" loading={loading} onClick={() => { setLoading(true); window.setTimeout(() => setLoading(false), 1500); }}>โหลด 1.5 วิ</Button>
      </div>
      <Dialog open={open} onClose={() => setOpen(false)} title="เลือกคลัง"
        actions={<><Button variant="secondary" onClick={() => setOpen(false)}>ยกเลิก</Button><Button onClick={() => setOpen(false)}>ตกลง</Button></>}>
        <TextField label="ค้นหาคลัง" placeholder="Bank Studio" />
      </Dialog>
    </Stack>
  );
}

function KitBody() {
  const [tab, setTab] = useState('all');
  const [vat, setVat] = useState<'vat' | 'novat'>('vat');
  const [q, setQ] = useState(2);
  const [num, setNum] = useState('2500');
  return (
    <>
      <Block id="Tokens" title="สี และตัวอักษร">
        <Pad>
          <div className="kit-swatches">
            {['paper', 'sheet', 'sunk', 'rule', 'rule-strong', 'ink', 'ink-2', 'ink-3', 'seal', 'moss', 'ochre', 'ochre-tint'].map((c) => (
              <div key={c} className="kit-swatch"><span style={{ background: `var(--color-${c})` }} /><span className="t-caption">{c}</span></div>
            ))}
          </div>
          <div className="kit-types">
            <p className="t-display-l">Display/L ใบเสนอราคา</p>
            <p className="t-display-m">Display/M รายละเอียดสินค้า</p>
            <p className="t-figure-hero">฿18,450.00</p>
            <p className="t-title-client">Title/Client คุณสมชาย · บ้านพักสันทราย</p>
            <p className="t-body-m">Body/M เข้าสู่ระบบด้วยบัญชีที่เจ้าของร้านสร้างให้</p>
            <p className="t-body-s">Body/S ค่าสินค้า + ค่าติดตั้ง</p>
            <p className="t-label-m">Label/M ถัดไป: สรุปยอด</p>
            <p className="t-label-s">Label/S หน้าหลัก</p>
            <p className="t-overline">Overline ทางลัด</p>
            <p className="t-caption">Caption เลขที่เอกสาร</p>
            <p className="t-figure-m">Figure/M ฿31,800.00</p>
            <p className="t-figure-s">Figure/S 20,000.00</p>
            <p className="t-mono-id">Mono/ID QT-V-2569-0012</p>
            <p className="t-mono-id-strong">Mono/ID-strong LOT-2412-01</p>
          </div>
        </Pad>
      </Block>

      <Block id="Icon" title="ไอคอน · Seal · Avatar">
        <Pad>
          <div className="kit-icons">{ICON_NAMES.map((n) => <span key={n} title={n}><Icon name={n} /></span>)}</div>
          <div className="kit-wrap" style={{ marginTop: 12 }}>
            <Icon name="home" tone="ink-3" /><Icon name="check" tone="moss" /><Icon name="pin" tone="seal" /><Icon name="tag" tone="ochre" size={32} />
            <Seal /><Avatar name="Bank" /><Avatar name="ธ" size={44} />
          </div>
        </Pad>
      </Block>

      <Block id="StatusMark / Tag" title="สถานะ และป้ายกำกับ">
        <Pad>
          <div className="kit-wrap">
            <StatusMark status="draft" /><StatusMark status="opened" /><StatusMark status="awaiting" /><StatusMark status="paid" />
            <StatusMark tone="seal" label="ตีกลับสลิป" /><StatusMark tone="moss" label="นัดแล้ว" />
          </div>
          <div className="kit-wrap" style={{ marginTop: 12 }}>
            <Tag>มี VAT</Tag><Tag tone="seal">มี VAT</Tag><Tag tone="moss">คงเหลือ 128 ชิ้น</Tag><Tag tone="ochre">เฉพาะเจ้าของ</Tag>
          </div>
        </Pad>
      </Block>

      <Block id="Button" title="ปุ่ม">
        <Pad>
          <Stack gap={10}>
            <Button fullWidth>ถัดไป: สรุปยอด</Button>
            <Button variant="secondary" fullWidth>Export PDF</Button>
            <Grid2>
              <Button variant="secondary" icon="pin">เปิดแผนที่</Button>
              <Button variant="secondary" icon="phone">โทรลูกค้า</Button>
            </Grid2>
            <div className="kit-wrap">
              <Button variant="ghost">ยกเลิก</Button><Button variant="danger">ลบ</Button>
              <Button loading>กำลังบันทึก</Button><Button disabled>ปิดใช้งาน</Button>
              <IconButton icon="plus" label="เพิ่ม" variant="outline" /><IconButton icon="more" label="เพิ่มเติม" /><IconButton icon="plus" label="เพิ่ม" variant="ink" />
              <ButtonLink to="/products" variant="secondary">ลิงก์ปุ่ม</ButtonLink>
            </div>
          </Stack>
        </Pad>
      </Block>

      <Block id="WarehouseSwitcher" title="สลับคลัง + Avatar (P1-03)">
        <div className="kit-header"><WarehouseSwitcher name="Bank Studio" /><Avatar name="B" label="บัญชีผู้ใช้" /></div>
      </Block>

      <Block id="TopBar / PageTitle" title="หัวหน้าจอ (P1-05, P2-02, P2-05, P1-04)">
        <TopBar title="รายละเอียดสินค้า" onBack={() => undefined} actions={<IconButton icon="more" label="เพิ่มเติม" />} />
        <TopBar title="QT-V-2569-0012" mono onBack={() => undefined} actions={<IconButton icon="more" label="เพิ่มเติม" />} />
        <TopBar title="ใบงาน JB-2569-041" onBack={() => undefined} actions={<IconButton icon="phone" label="โทร" />} />
        <PageTitle action={<IconButton icon="plus" label="เพิ่มสินค้า" />}>สินค้า · Bank Studio</PageTitle>
      </Block>

      <Block id="Tabs / Search" title="แท็บ + ค้นหา (P1-04, P2-01)">
        <Stack gap={12}>
          <Pad><SearchField defaultValue="E27" placeholder="ค้นหาสินค้า / SKU" /></Pad>
          <Tabs label="แบรนด์" idPrefix="kit-brand" value={tab} onChange={setTab}
            items={[{ id: 'all', label: 'ทั้งหมด' }, { id: 'a', label: 'แบรนด์ A' }, { id: 'b', label: 'แบรนด์ B' }, { id: 'manage', label: '+ จัดการแบรนด์' }]} />
          <div className="kit-filterrow t-body-s"><span>พบ 6 รายการที่ตรงกับ “E27”</span><IconButton icon="filter" label="ตัวกรอง" /></div>
        </Stack>
      </Block>

      <Block id="Form" title="ฟอร์ม (P1-01, P2-02)">
        <Pad>
          <Stack gap={14}>
            <SegmentedToggle legend="ภาษีมูลค่าเพิ่ม" value={vat} onChange={setVat} options={[{ value: 'vat', label: 'มี VAT' }, { value: 'novat', label: 'ไม่มี VAT' }]} />
            <Grid2>
              <TextField label="เลขที่เอกสาร" mono defaultValue="QT-V-2569-0012" />
              <DateField label="วันที่" defaultValue="2026-12-07" />
            </Grid2>
            <TextField label="ลูกค้า" required defaultValue="คุณสมชาย · บ้านพักสันทราย" />
            <TextField label="ชื่อผู้ใช้" mono defaultValue="banky.owner" />
            <TextField label="รหัสผ่าน" type="password" required defaultValue="12345678" error="รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร" />
            <Grid2>
              <NumberField label="ราคาต่อหน่วย" prefix="฿" value={num} onChange={setNum} hint="ก่อน VAT" />
              <Select label="หน่วย" defaultValue="roll" options={[{ value: 'roll', label: 'ม้วน' }, { value: 'pc', label: 'ตัว' }, { value: 'set', label: 'ชุด' }]} />
            </Grid2>
            <TextArea label="หมายเหตุ" defaultValue="ฝ้าสูง 2.8 ม. ต้องเดินสายผ่านรางเดิม" />
          </Stack>
        </Pad>
      </Block>

      <Block id="Sheet / SectionHeader / Stepper" title="การ์ด หัวข้อ และตัวนับ (P2-02, P3-01)">
        <Pad>
          <Stack gap={12}>
            <Sheet>
              <SectionHeader variant="numbered" number={1}>ค่าสินค้า</SectionHeader>
              <ListRow inset leading={<span className="kit-thumb"><Icon name="image" size={20} tone="ink-3" /></span>} title="ไฟเส้น LED 2835 Warm 5 ม." subtitle="4 ม้วน × ฿2,500 · ส่วนลด 0%" figure="฿10,000" />
              <ListRow inset leading={<span className="kit-thumb"><Icon name="image" size={20} tone="ink-3" /></span>} title="Controller WiFi 12V" subtitle="2 ตัว × ฿3,000" figure="฿6,000" />
              <Button variant="secondary" fullWidth icon="box" className="kit-dashed">เลือกสินค้าจากสต็อก Luminos</Button>
            </Sheet>
            <Sheet title="รายการที่ต้องใช้">
              <ListRow inset title="ไฟเส้น LED 2835 Warm" subtitle="ม้วน (5 ม.) · รูป: ห้องนั่งเล่น" figure={<Stepper label="ไฟเส้น LED 2835 Warm" value={q} onChange={setQ} />} />
              <Button variant="ghost" icon="plus">เพิ่มรายการ</Button>
            </Sheet>
            <Sheet title="ล็อตสินค้า (ตัดแบบ FIFO)" titleAside={<Tag tone="ochre">เฉพาะเจ้าของ</Tag>}>
              <ListRow inset title={<><span className="t-mono-id-strong">LOT-2412-01</span> <Tag>ตัดก่อน</Tag></>} subtitle="รับเข้า 02 ธ.ค. 69" figure="เหลือ 28" figureSub="ทุน ฿32.00" />
              <ListRow inset title={<span className="t-mono-id-strong">LOT-2412-02</span>} subtitle="รับเข้า 05 ธ.ค. 69" figure="เหลือ 100" figureSub="ทุน ฿30.50" />
            </Sheet>
          </Stack>
        </Pad>
      </Block>

      <Block id="Home" title="การ์ดสรุป ทางลัด และสินค้าใกล้หมด (P1-03)">
        <Stack gap={10}>
          <Pad><HeroCard label="ยอดขายวันนี้ · ตัดรอบ 16:00" figure="฿18,450.00" meta={['42 ออเดอร์', 'รายรับสุทธิ ฿13,210']} /></Pad>
          <Pad><StatGrid><StatTile label="กำไรสุทธิเดือนนี้" figure="฿52,880" note="+12% จากเดือนก่อน" noteTone="moss" /><StatTile label="มูลค่าสต็อก (ต้นทุน)" figure="฿412,300" note="248 SKU" /></StatGrid></Pad>
          <SectionHeader>ทางลัด</SectionHeader>
          <ShortcutGrid>
            <ShortcutTile icon="scan" label="สแกนขาย" /><ShortcutTile icon="download" label="รับเข้าล็อต" />
            <ShortcutTile icon="tag" label="บันทึกออเดอร์" /><ShortcutTile icon="qr" label="พิมพ์ QR" />
          </ShortcutGrid>
          <SectionHeader action={<a href="#kit-Home">ดูทั้งหมด</a>}>สินค้าใกล้หมด</SectionHeader>
          <div>
            <ProductRow name="หลอด LED E27 12W Warm White" sku="BS-E27-12W" brand="แบรนด์ A" price="฿89.00" qty={4} low />
            <ProductRow name="ไฟเส้น LED 2835 5 เมตร" sku="BS-STR-2835" brand="แบรนด์ B" price="฿259.00" qty={2} low />
          </div>
        </Stack>
      </Block>

      <Block id="ProductRow / QuoteRow" title="รายการสินค้า และใบเสนอราคา (P1-04, P2-01)">
        <SectionHeader>แบรนด์ A</SectionHeader>
        <ProductRow name="หลอด LED E27 9W Daylight" sku="BS-E27-09W" brand="แบรนด์ A" price="฿69.00" qty={128} to="/products/1" />
        <ProductRow name="หลอด LED E27 12W Warm White" sku="BS-E27-12W" brand="แบรนด์ A" price="฿89.00" qty={4} low />
        <ColumnHead left="ลูกค้า · เลขที่เอกสาร" right="ยอดรวม (บาท)" />
        <QuoteRow docNo="QT-V-2569-0012" vatLabel="มี VAT" customer="คุณสมชาย · บ้านพักสันทราย" summary="ค่าสินค้า + ค่าติดตั้ง" total="฿31,800.00" status="paid" />
        <QuoteRow docNo="QT-V-2569-0011" vatLabel="มี VAT" customer="ร้านกาแฟ Doi Brew" summary="ค่าสินค้า + ค่าติดตั้ง" total="฿58,240.00" status="awaiting" />
        <QuoteRow docNo="QT-N-2569-0034" vatLabel="ไม่มี VAT" customer="คุณมาลี · ไฟสวน" summary="ค่าสินค้า + ค่าติดตั้ง" total="฿8,900.00" status="opened" />
        <QuoteRow docNo="QT-N-2569-0033" vatLabel="ไม่มี VAT" customer="คอนโด The Nest ห้อง 702" summary="ค่าสินค้า + ค่าติดตั้ง" total="฿14,350.00" status="draft" />
        <LoadMore onClick={() => undefined} />
      </Block>

      <Block id="LedgerLine" title="บรรทัดบัญชี (P2-03)">
        <Pad>
          <Sheet>
            <SectionHeader variant="seal" as="h3">ส่วนที่ 1: ค่าสินค้า</SectionHeader>
            <Rule />
            <LedgerLine label="ค่าสินค้า" value="20,000.00" />
            <LedgerLine label="VAT 7%" value="1,400.00" />
            <SectionHeader variant="seal" as="h3">ส่วนที่ 2: ค่าติดตั้ง</SectionHeader>
            <Rule />
            <LedgerLine label="ค่าติดตั้ง" value="10,000.00" />
            <LedgerLine label="VAT 7%" value="700.00" />
            <LedgerLine variant="deduction" label="หัก ณ ที่จ่าย 3% (ก่อน VAT)" value="−300.00" />
            <LedgerLine variant="total" label="ยอดที่ลูกค้าชำระจริง" value="฿31,800.00" />
          </Sheet>
        </Pad>
      </Block>

      <Block id="Banner / Timeline / Photo" title="แบนเนอร์ ไทม์ไลน์ และรูปภาพ (P2-05, P3-01..03)">
        <Stack gap={12} pad>
          <Banner tone="success" kicker={<StatusMark status="paid" />} heading="ได้รับสลิปแล้ว">คุณสมชายแนบสลิปเมื่อ 07 ธ.ค. 69 · 14:32</Banner>
          <Banner tone="note">หมายเหตุ: ลูกค้าขอให้ปรับสีเป็น Warm 3000K ทั้งหมด</Banner>
          <Banner tone="info">ดึงราคาจากสต็อก Luminos และสร้างส่วนค่าติดตั้งให้อัตโนมัติ</Banner>
          <Banner tone="error">ยอดสลิปไม่ตรงกับใบเสนอราคา</Banner>
          <Sheet title="ไทม์ไลน์">
            <Timeline label="ไทม์ไลน์ใบเสนอราคา" items={[
              { id: '1', label: 'สร้างใบเสนอราคา', time: '05 ธ.ค. 10:15' }, { id: '2', label: 'ส่งลิงก์ให้ลูกค้า', time: '05 ธ.ค. 10:20' },
              { id: '3', label: 'ลูกค้าเปิดลิงก์', time: '05 ธ.ค. 18:02' }, { id: '4', label: 'ลูกค้าแนบสลิป', time: '07 ธ.ค. 14:32', current: true },
            ]} />
          </Sheet>
          <Sheet title="รูปหน้างาน (6)" titleAside={<a className="t-label-s" href="#kit-Banner / Timeline / Photo">ดูทั้งหมด</a>}>
            <PhotoGrid>
              <PhotoTile kind="camera" label="ถ่ายรูป" onClick={() => undefined} /><PhotoTile label="ห้องนั่งเล่น" /><PhotoTile label="ระเบียง" /><PhotoTile kind="more" label="+3" />
            </PhotoGrid>
          </Sheet>
          <Sheet>
            <Stack gap={8}>
              <p className="t-label-s">ลิงก์สำหรับลูกค้า</p>
              <div className="kit-link"><Icon name="link" size={20} /><span className="t-mono-id-strong">luminos.app/q/QT-V-0012</span></div>
              <p className="t-caption" style={{ color: 'var(--color-ink-3)' }}>ลูกค้าดูทั้ง 2 ส่วนในหน้าเดียว</p>
            </Stack>
          </Sheet>
        </Stack>
      </Block>

      <Block id="States" title="ว่าง ผิดพลาด กำลังโหลด">
        <Stack gap={12}>
          <EmptyState title="ยังไม่มีใบเสนอราคา" description="สร้างใบเสนอราคาแรกเพื่อเริ่มติดตามสถานะ" action={<Button icon="plus">สร้างใบเสนอราคา</Button>} />
          <ErrorState description="ตรวจสอบอินเทอร์เน็ตแล้วลองอีกครั้ง" onRetry={() => undefined} />
          <Skeleton rows={2} />
        </Stack>
      </Block>

      <Block id="TableScroll" title="ตารางกว้าง เลื่อนในกรอบ">
        <Pad>
          <TableScroll label="ตารางยอดขายรายวัน">
            <table>
              <thead><tr><th>วันที่</th><th>ออเดอร์</th><th>ยอดขาย</th><th>ต้นทุน</th><th>กำไร</th><th>คลัง</th></tr></thead>
              <tbody>
                {[['07/12/69', 42, '18,450.00', '5,240.00', '13,210.00'], ['06/12/69', 38, '16,100.00', '4,900.00', '11,200.00'], ['05/12/69', 31, '12,980.00', '3,800.00', '9,180.00']].map((r) => (
                  <tr key={r[0]}>{r.map((c, i) => <td key={i} className={i > 1 ? 't-num' : undefined}>{c}</td>)}<td>Bank Studio</td></tr>
                ))}
              </tbody>
            </table>
          </TableScroll>
        </Pad>
      </Block>

      <Block id="Toast / Dialog" title="การแจ้งเตือน และกล่องยืนยัน">
        <Pad><Interactions /></Pad>
      </Block>

      <BottomActionBar>
        <Button variant="secondary">Export PDF</Button>
        <Button>ส่งลิงก์ลูกค้า</Button>
      </BottomActionBar>
    </>
  );
}

export default function KitPreview() {
  const { pathname } = useLocation();
  return (
    <UiProvider>
      <AppShell activePath={pathname === '/__kit' ? '/products' : pathname} moreItems={MORE} wide
        header={<><WarehouseSwitcher name="Bank Studio" /><Avatar name="B" label="บัญชีผู้ใช้" /></>}>
        <KitBody />
      </AppShell>
    </UiProvider>
  );
}
