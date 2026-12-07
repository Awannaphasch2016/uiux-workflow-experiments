const imgIconImage = "https://www.figma.com/api/mcp/asset/48dd5721-9ddb-4c71-b565-ac1df764dff2.svg";
const imgGlyph = "https://www.figma.com/api/mcp/asset/d72faedb-f02a-48e3-afa5-eb01a930aafe.svg";
const imgGlyph1 = "https://www.figma.com/api/mcp/asset/8fbb65c7-bf51-4ef8-80af-3d0b030012d9.svg";
const imgSystem = "https://www.figma.com/api/mcp/asset/041af02d-cb15-4c86-8ceb-f360277efe3d.svg";
const imgIconStore = "https://www.figma.com/api/mcp/asset/7035060f-b8ab-4db3-85d6-e523b1d81bd9.svg";
const imgIconCalendar = "https://www.figma.com/api/mcp/asset/9ba094fd-8409-4453-b098-057d1a8562be.svg";
const imgIconLink = "https://www.figma.com/api/mcp/asset/b2e6a206-d448-4d4d-9fb3-f0d6f7b25ed5.svg";
const imgIconQr = "https://www.figma.com/api/mcp/asset/fe09ffb6-8aee-4a9d-a5b9-6b902b58423f.svg";
const imgIconTag = "https://www.figma.com/api/mcp/asset/4191f9b9-1e1f-47a4-b975-7c4fd74163d6.svg";
const imgIconUpload = "https://www.figma.com/api/mcp/asset/8fd50dce-dbbc-4350-a557-2b0f2465360a.svg";
const imgIconDownload = "https://www.figma.com/api/mcp/asset/b78416f6-3028-4957-a41a-45e5bc834ded.svg";
const imgIconFilter = "https://www.figma.com/api/mcp/asset/d1a21838-5501-40bb-ad87-64652a41c0b8.svg";
const imgIconCheck = "https://www.figma.com/api/mcp/asset/3c84167f-3a68-493e-9c15-0ec3c3595948.svg";
const imgIconPin = "https://www.figma.com/api/mcp/asset/5c91a030-5715-4721-9909-9af7658a888a.svg";
const imgIconPhone = "https://www.figma.com/api/mcp/asset/6e5b7456-632c-4937-bb1e-dc468ac7f3a2.svg";
const imgIconCamera = "https://www.figma.com/api/mcp/asset/2e10949d-1fcf-4ed8-9a41-4fcf09270f0f.svg";
const imgIconImage1 = "https://www.figma.com/api/mcp/asset/153075bd-ead2-40c8-9747-76ae7f9f82f6.svg";
const imgIconSearch = "https://www.figma.com/api/mcp/asset/b6b39c13-4d97-4622-b3f2-cadb85ba6861.svg";
const imgIconMore = "https://www.figma.com/api/mcp/asset/a3a373e9-a523-4f55-accf-7ec3522a5544.svg";
const imgIconChevron = "https://www.figma.com/api/mcp/asset/ef90db32-8d75-4663-bd7f-77b0b9a5cc3b.svg";
const imgIconBack = "https://www.figma.com/api/mcp/asset/65e0d8ec-c2e9-4f55-bf1b-d98808d74e0a.svg";
const imgIconMinus = "https://www.figma.com/api/mcp/asset/67d6ee4d-fb2d-4bde-b1ad-4f03a2101022.svg";
const imgIconPlus = "https://www.figma.com/api/mcp/asset/990dc024-af40-47c8-b811-28fd0cebe458.svg";
const imgIconChart = "https://www.figma.com/api/mcp/asset/f327e697-2ebe-494a-b209-f22ca4d3b404.svg";
const imgIconDoc = "https://www.figma.com/api/mcp/asset/b3eddc98-6bc5-4d01-a619-9596d4300a3f.svg";
const imgIconScan = "https://www.figma.com/api/mcp/asset/d9d1e1d8-8e90-406b-8e05-cfe334d8a617.svg";
const imgIconBox = "https://www.figma.com/api/mcp/asset/c955427b-9140-4947-9c98-b2e526b1bad1.svg";
const imgIconHome = "https://www.figma.com/api/mcp/asset/b9311fc3-30e3-4ebf-a041-5a4007b15c66.svg";

type LedgerLineProps = {
  className?: string;
  label?: string;
  value?: string;
};

function LedgerLine({ className, label = "ค่าสินค้า", value = "20,000.00" }: LedgerLineProps) {
  return (
    <div className={className || '[word-break:break-word] content-stretch flex font-["IBM_Plex_Sans_Thai_Looped:Regular"] gap-[12px] items-baseline not-italic py-[7px] relative w-[350px]'} data-node-id="3:84" data-name="LedgerLine">
      <p className="flex-[1_0_0] leading-[24px] min-w-px relative text-[15px] text-[color:var(--color\/ink-2,#474c57)]" data-node-id="3:85">
        {label}
      </p>
      <p className="leading-[20px] relative shrink-0 text-[14px] text-[color:var(--color\/ink,#1b2130)] text-right whitespace-nowrap" data-node-id="3:86">
        {value}
      </p>
    </div>
  );
}

type ProductRowProps = {
  className?: string;
  name?: string;
  price?: string;
  qty?: string;
  sku?: string;
};

function ProductRow({ className, name = "หลอด LED E27 9W Daylight", price = "฿69.00", qty = "128", sku = "BS-E27-09W · แบรนด์ A" }: ProductRowProps) {
  return (
    <div className={className || "bg-[var(--color\\/sheet,#fbf8f2)] border-[var(--color\\/rule,#dcd3c2)] border-b border-solid content-stretch flex gap-[14px] items-center px-[20px] py-[14px] relative w-[390px]"} data-node-id="3:69" data-name="ProductRow">
      <div className="bg-[var(--color\/sunk,#e9e2d4)] content-stretch flex items-center justify-center overflow-clip relative rounded-[2px] shrink-0 size-[52px]" data-node-id="3:70" data-name="thumb">
        <div className="relative shrink-0 size-[20px]" data-node-id="3:71" data-name="Icon/image">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconImage} />
        </div>
      </div>
      <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[2px] items-start min-w-px overflow-clip relative" data-node-id="3:75" data-name="info">
        <p className="font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[22px] min-w-full not-italic relative shrink-0 text-[15px] text-[color:var(--color\/ink,#1b2130)] w-[min-content]" data-node-id="3:76">
          {name}
        </p>
        <p className="font-['IBM_Plex_Mono:Regular'] font-normal leading-[16px] relative shrink-0 text-[11.5px] text-[color:var(--color\/ink-3,#6c695f)] tracking-[0.23px] whitespace-nowrap" data-node-id="3:77" style={{ fontVariationSettings: '"wdth" 100' }}>
          {sku}
        </p>
        <p className="font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:var(--color\/ink-2,#474c57)] whitespace-nowrap" data-node-id="3:78">
          {price}
        </p>
      </div>
      <div className="[word-break:break-word] content-stretch flex flex-col items-end not-italic overflow-clip relative shrink-0 whitespace-nowrap" data-node-id="3:79" data-name="qty">
        <p className="font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[18px] relative shrink-0 text-[12px] text-[color:var(--color\/ink-3,#6c695f)]" data-node-id="3:80">
          คงเหลือ
        </p>
        <p className="font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[24px] relative shrink-0 text-[17px] text-[color:var(--color\/ink,#1b2130)]" data-node-id="3:81">
          {qty}
        </p>
      </div>
    </div>
  );
}

type StatusMarkProps = {
  className?: string;
  status?: "Draft" | "Paid";
};

function StatusMark({ className, status = "Draft" }: StatusMarkProps) {
  const isPaid = status === "Paid";
  return (
    <div className={className || "content-stretch flex gap-[6px] items-center relative"} id={isPaid ? "node-2_102" : "node-2_88"}>
      <div className="relative shrink-0 size-[12px]" id={isPaid ? "node-2_103" : "node-2_89"} data-name="glyph">
        <img alt="" className="absolute block inset-0 max-w-none size-full" src={isPaid ? imgGlyph1 : imgGlyph} />
      </div>
      <p className={`[word-break:break-word] font-["IBM_Plex_Sans_Thai_Looped:Medium"] leading-[18px] not-italic relative shrink-0 text-[12px] whitespace-nowrap ${isPaid ? String.raw`text-[color:var(--color\/moss,#3d6047)]` : String.raw`text-[color:var(--color\/ink-3,#6c695f)]`}`} id={isPaid ? "node-2_106" : "node-2_91"}>
        {isPaid ? "ได้รับสลิป" : "ร่าง"}
      </p>
    </div>
  );
}

type QuoteRowProps = {
  className?: string;
  amount?: string;
  client?: string;
  desc?: string;
  doc?: string;
  vat?: string;
};

function QuoteRow({ className, amount = "฿31,800.00", client = "คุณสมชาย · บ้านพักสันทราย", desc = "ค่าสินค้า + ค่าติดตั้ง", doc = "QT-V-2569-0012", vat = "มี VAT" }: QuoteRowProps) {
  return (
    <div className={className || "bg-[var(--color\\/sheet,#fbf8f2)] border-[var(--color\\/rule,#dcd3c2)] border-b border-solid content-stretch flex flex-col gap-[2px] items-start px-[20px] py-[14px] relative w-[390px]"} data-node-id="3:52" data-name="QuoteRow">
      <div className="content-stretch flex items-center justify-between overflow-clip relative shrink-0 w-full" data-node-id="3:53" data-name="meta">
        <div className="[word-break:break-word] content-stretch flex gap-[8px] items-center not-italic overflow-clip relative shrink-0 whitespace-nowrap" data-node-id="3:54" data-name="doc">
          <p className="font-['IBM_Plex_Mono:Regular'] leading-[16px] relative shrink-0 text-[11.5px] text-[color:var(--color\/ink-3,#6c695f)] tracking-[0.23px]" data-node-id="3:55">
            {doc}
          </p>
          <p className="font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[18px] relative shrink-0 text-[12px] text-[color:var(--color\/rule-strong,#b8ac97)]" data-node-id="3:56">
            ·
          </p>
          <p className="font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[18px] relative shrink-0 text-[12px] text-[color:var(--color\/ink-3,#6c695f)]" data-node-id="3:57">
            {vat}
          </p>
        </div>
        <StatusMark className="content-stretch flex gap-[6px] items-center relative shrink-0" status="Paid" />
      </div>
      <div className="[word-break:break-word] content-stretch flex gap-[12px] items-baseline not-italic overflow-clip relative shrink-0 text-[17px] text-[color:var(--color\/ink,#1b2130)] w-full whitespace-nowrap" data-node-id="3:63" data-name="main">
        <p className="flex-[1_0_0] font-['Trirong:Medium'] h-[26px] leading-[26px] min-w-px overflow-hidden relative text-ellipsis" data-node-id="3:64">
          {client}
        </p>
        <p className="font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[24px] relative shrink-0 text-right" data-node-id="3:65">
          {amount}
        </p>
      </div>
      <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[20px] not-italic relative shrink-0 text-[13px] text-[color:var(--color\/ink-3,#6c695f)] whitespace-nowrap" data-node-id="3:66">
        {desc}
      </p>
    </div>
  );
}

function StatusBar({ className }: { className?: string }) {
  return (
    <div className={className || "content-stretch flex h-[44px] items-center justify-between pl-[28px] pr-[24px] relative w-[390px]"} data-node-id="2:130" data-name="StatusBar">
      <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[22px] not-italic relative shrink-0 text-[15px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="2:131">
        9:41
      </p>
      <div className="h-[12px] relative shrink-0 w-[66px]" data-node-id="2:132" data-name="system">
        <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgSystem} />
      </div>
    </div>
  );
}

function Seal({ className }: { className?: string }) {
  return <div className={className || "bg-[var(--color\\/seal,#b03a24)] relative size-[6px]"} data-node-id="2:86" data-name="Seal" />;
}

function IconStore({ className }: { className?: string }) {
  return (
    <div className={className || "relative size-[24px]"} data-node-id="2:82" data-name="Icon/store">
      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconStore} />
    </div>
  );
}

function IconCalendar({ className }: { className?: string }) {
  return (
    <div className={className || "relative size-[24px]"} data-node-id="2:79" data-name="Icon/calendar">
      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconCalendar} />
    </div>
  );
}

function IconLink({ className }: { className?: string }) {
  return (
    <div className={className || "relative size-[24px]"} data-node-id="2:76" data-name="Icon/link">
      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconLink} />
    </div>
  );
}

function IconQr({ className }: { className?: string }) {
  return (
    <div className={className || "relative size-[24px]"} data-node-id="2:73" data-name="Icon/qr">
      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconQr} />
    </div>
  );
}

function IconTag({ className }: { className?: string }) {
  return (
    <div className={className || "relative size-[24px]"} data-node-id="2:69" data-name="Icon/tag">
      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconTag} />
    </div>
  );
}

function IconUpload({ className }: { className?: string }) {
  return (
    <div className={className || "relative size-[24px]"} data-node-id="2:66" data-name="Icon/upload">
      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconUpload} />
    </div>
  );
}

function IconDownload({ className }: { className?: string }) {
  return (
    <div className={className || "relative size-[24px]"} data-node-id="2:63" data-name="Icon/download">
      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconDownload} />
    </div>
  );
}

function IconFilter({ className }: { className?: string }) {
  return (
    <div className={className || "relative size-[24px]"} data-node-id="2:60" data-name="Icon/filter">
      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconFilter} />
    </div>
  );
}

function IconCheck({ className }: { className?: string }) {
  return (
    <div className={className || "relative size-[24px]"} data-node-id="2:57" data-name="Icon/check">
      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconCheck} />
    </div>
  );
}

function IconPin({ className }: { className?: string }) {
  return (
    <div className={className || "relative size-[24px]"} data-node-id="2:53" data-name="Icon/pin">
      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconPin} />
    </div>
  );
}

function IconPhone({ className }: { className?: string }) {
  return (
    <div className={className || "relative size-[24px]"} data-node-id="2:50" data-name="Icon/phone">
      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconPhone} />
    </div>
  );
}

function IconCamera({ className }: { className?: string }) {
  return (
    <div className={className || "relative size-[24px]"} data-node-id="2:46" data-name="Icon/camera">
      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconCamera} />
    </div>
  );
}

function IconImage({ className }: { className?: string }) {
  return (
    <div className={className || "relative size-[24px]"} data-node-id="2:42" data-name="Icon/image">
      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconImage1} />
    </div>
  );
}

function IconSearch({ className }: { className?: string }) {
  return (
    <div className={className || "relative size-[24px]"} data-node-id="2:38" data-name="Icon/search">
      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconSearch} />
    </div>
  );
}

function IconMore({ className }: { className?: string }) {
  return (
    <div className={className || "relative size-[24px]"} data-node-id="2:33" data-name="Icon/more">
      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconMore} />
    </div>
  );
}

function IconChevron({ className }: { className?: string }) {
  return (
    <div className={className || "relative size-[24px]"} data-node-id="2:30" data-name="Icon/chevron">
      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconChevron} />
    </div>
  );
}

function IconBack({ className }: { className?: string }) {
  return (
    <div className={className || "relative size-[24px]"} data-node-id="2:27" data-name="Icon/back">
      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconBack} />
    </div>
  );
}

function IconMinus({ className }: { className?: string }) {
  return (
    <div className={className || "relative size-[24px]"} data-node-id="2:24" data-name="Icon/minus">
      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconMinus} />
    </div>
  );
}

function IconPlus({ className }: { className?: string }) {
  return (
    <div className={className || "relative size-[24px]"} data-node-id="2:21" data-name="Icon/plus">
      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconPlus} />
    </div>
  );
}

function IconChart({ className }: { className?: string }) {
  return (
    <div className={className || "relative size-[24px]"} data-node-id="2:18" data-name="Icon/chart">
      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconChart} />
    </div>
  );
}

function IconDoc({ className }: { className?: string }) {
  return (
    <div className={className || "relative size-[24px]"} data-node-id="2:15" data-name="Icon/doc">
      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconDoc} />
    </div>
  );
}

function IconScan({ className }: { className?: string }) {
  return (
    <div className={className || "relative size-[24px]"} data-node-id="2:12" data-name="Icon/scan">
      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconScan} />
    </div>
  );
}

function IconBox({ className }: { className?: string }) {
  return (
    <div className={className || "relative size-[24px]"} data-node-id="2:9" data-name="Icon/box">
      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconBox} />
    </div>
  );
}

function IconHome({ className }: { className?: string }) {
  return (
    <div className={className || "relative size-[24px]"} data-node-id="2:6" data-name="Icon/home">
      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconHome} />
    </div>
  );
}

export default function LedgerComponents() {
  return (
    <div className="bg-[var(--color\/paper,#f2ede3)] content-stretch flex flex-col gap-[40px] items-start overflow-clip p-[48px] relative rounded-[4px] size-full" data-node-id="2:2" data-name="Ledger · Components">
      <div className="content-stretch flex flex-col gap-[14px] items-start overflow-clip relative shrink-0" data-node-id="2:4" data-name="Icons">
        <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:SemiBold'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink-2,#474c57)] whitespace-nowrap" data-node-id="2:5">
          ไอคอนเส้น 1.5 px · มุมโค้งปลายมน
        </p>
        <div className="content-stretch flex gap-[16px] items-start overflow-clip relative shrink-0" data-node-id="2:3" data-name="Icons">
          <IconHome className="relative shrink-0 size-[24px]" />
          <IconBox className="relative shrink-0 size-[24px]" />
          <IconScan className="relative shrink-0 size-[24px]" />
          <IconDoc className="relative shrink-0 size-[24px]" />
          <IconChart className="relative shrink-0 size-[24px]" />
          <IconPlus className="relative shrink-0 size-[24px]" />
          <IconMinus className="relative shrink-0 size-[24px]" />
          <IconBack className="relative shrink-0 size-[24px]" />
          <IconChevron className="relative shrink-0 size-[24px]" />
          <IconMore className="relative shrink-0 size-[24px]" />
          <IconSearch className="relative shrink-0 size-[24px]" />
          <IconImage className="relative shrink-0 size-[24px]" />
          <IconCamera className="relative shrink-0 size-[24px]" />
          <IconPhone className="relative shrink-0 size-[24px]" />
          <IconPin className="relative shrink-0 size-[24px]" />
          <IconCheck className="relative shrink-0 size-[24px]" />
          <IconFilter className="relative shrink-0 size-[24px]" />
          <IconDownload className="relative shrink-0 size-[24px]" />
          <IconUpload className="relative shrink-0 size-[24px]" />
          <IconTag className="relative shrink-0 size-[24px]" />
          <IconQr className="relative shrink-0 size-[24px]" />
          <IconLink className="relative shrink-0 size-[24px]" />
          <IconCalendar className="relative shrink-0 size-[24px]" />
          <IconStore className="relative shrink-0 size-[24px]" />
        </div>
      </div>
      <div className="content-stretch flex flex-col gap-[14px] items-start overflow-clip relative shrink-0" data-node-id="2:85" data-name="Seal">
        <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:SemiBold'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink-2,#474c57)] whitespace-nowrap" data-node-id="2:87">
          ตราชาด (Seal) — 6×6 px
        </p>
        <Seal className="bg-[var(--color\/seal,#b03a24)] relative shrink-0 size-[6px]" />
      </div>
      <div className="content-stretch flex flex-col items-start overflow-clip relative shrink-0" data-node-id="2:107" data-name="StatusMark">
        <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:SemiBold'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink-2,#474c57)] whitespace-nowrap" data-node-id="2:108">
          สถานะการชำระ — อ่านได้จากรูปทรงแม้ไม่มีสี: ว่าง (เส้นประ) → ¼ → ½ → เต็ม
        </p>
      </div>
      <div className="content-stretch flex flex-col items-start overflow-clip relative shrink-0" data-node-id="2:118" data-name="Tag">
        <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:SemiBold'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink-2,#474c57)] whitespace-nowrap" data-node-id="2:119">
          ป้ายกำกับ — เส้นกรอบบาง แบบตรายางบนเอกสาร
        </p>
      </div>
      <div className="content-stretch flex flex-col items-start overflow-clip relative shrink-0" data-node-id="2:125" data-name="Button">
        <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:SemiBold'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink-2,#474c57)] whitespace-nowrap" data-node-id="2:126">
          ปุ่ม — มุม 3 px หมึกเข้ม / กรอบเส้นบาง
        </p>
      </div>
      <div className="content-stretch flex flex-col gap-[14px] items-start overflow-clip relative shrink-0" data-node-id="2:128" data-name="StatusBar">
        <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:SemiBold'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink-2,#474c57)] whitespace-nowrap" data-node-id="2:129">
          แถบสถานะ
        </p>
        <StatusBar className="content-stretch flex h-[44px] items-center justify-between pl-[28px] pr-[24px] relative shrink-0 w-[390px]" />
      </div>
      <div className="content-stretch flex flex-col items-start overflow-clip relative shrink-0" data-node-id="2:322" data-name="NavBar">
        <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:SemiBold'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink-2,#474c57)] whitespace-nowrap" data-node-id="2:323">
          เมนูล่าง — แท็บที่เลือกมีตราชาดกำกับด้านบน
        </p>
      </div>
      <div className="content-stretch flex flex-col gap-[14px] items-start overflow-clip relative shrink-0" data-node-id="3:67" data-name="QuoteRow">
        <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:SemiBold'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink-2,#474c57)] whitespace-nowrap" data-node-id="3:68">
          แถวใบเสนอราคา (QuoteRow)
        </p>
        <QuoteRow className="bg-[var(--color\/sheet,#fbf8f2)] border-[var(--color\/rule,#dcd3c2)] border-b border-solid content-stretch flex flex-col gap-[2px] items-start px-[20px] py-[14px] relative shrink-0 w-[390px]" />
      </div>
      <div className="content-stretch flex flex-col gap-[14px] items-start overflow-clip relative shrink-0" data-node-id="3:82" data-name="ProductRow">
        <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:SemiBold'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink-2,#474c57)] whitespace-nowrap" data-node-id="3:83">
          แถวสินค้า (ProductRow)
        </p>
        <ProductRow className="bg-[var(--color\/sheet,#fbf8f2)] border-[var(--color\/rule,#dcd3c2)] border-b border-solid content-stretch flex gap-[14px] items-center px-[20px] py-[14px] relative shrink-0 w-[390px]" />
      </div>
      <div className="content-stretch flex flex-col gap-[14px] items-start overflow-clip relative shrink-0" data-node-id="3:87" data-name="LedgerLine">
        <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:SemiBold'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink-2,#474c57)] whitespace-nowrap" data-node-id="3:88">
          บรรทัดบัญชี (LedgerLine) — ป้ายซ้าย ตัวเลขชิดขวา
        </p>
        <LedgerLine className="[word-break:break-word] content-stretch flex font-['IBM_Plex_Sans_Thai_Looped:Regular'] gap-[12px] items-baseline not-italic py-[7px] relative shrink-0 w-[350px]" />
      </div>
    </div>
  );
}
