const imgIcon = "https://www.figma.com/api/mcp/asset/765b732f-f469-4151-9ed8-eda27eae0c77.svg";
const imgIcon1 = "https://www.figma.com/api/mcp/asset/0b95a293-c320-49cb-882e-8768ec6ef268.svg";
const imgIcon2 = "https://www.figma.com/api/mcp/asset/4e2e2b3f-f687-4953-b6f7-6886389e6175.svg";
const imgIcon3 = "https://www.figma.com/api/mcp/asset/6637606e-05dc-4695-9ec5-dd7da6d494f8.svg";
const imgIcon4 = "https://www.figma.com/api/mcp/asset/8c432cf2-5092-4c6e-99c9-2f1967e638a9.svg";
const imgGlyph = "https://www.figma.com/api/mcp/asset/a9fad15e-3fdd-4c6d-957c-c09dd7cc9319.svg";
const imgGlyph1 = "https://www.figma.com/api/mcp/asset/f9580742-045e-4070-84a3-a65e8477ab31.svg";
const imgSystem = "https://www.figma.com/api/mcp/asset/3454c6e5-55b5-4962-b2b0-59e488b06aeb.svg";
const imgIconPlus = "https://www.figma.com/api/mcp/asset/2bac2db5-fb15-469b-bf82-cb41dee44fb4.svg";
const imgGlyph2 = "https://www.figma.com/api/mcp/asset/a6934198-9078-49f4-bdb7-cb018b61cb9b.svg";
const imgGlyph3 = "https://www.figma.com/api/mcp/asset/d29165af-31c8-48e2-8bbc-a1c9bbd66859.svg";

function Seal({ className }: { className?: string }) {
  return <div className={className || "bg-[var(--color\\/seal,#b03a24)] relative size-[6px]"} data-node-id="2:86" data-name="Seal" />;
}

type NavBarProps = {
  className?: string;
  active?: "Docs";
};

function NavBar({ className, active = "Docs" }: NavBarProps) {
  return (
    <div className={className || "bg-[var(--color\\/sheet,#fbf8f2)] border-[var(--color\\/rule,#dcd3c2)] border-solid border-t content-stretch flex h-[78px] items-start pb-[16px] px-[8px] relative w-[390px]"} data-node-id="2:250">
      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[4px] h-full items-center min-w-px overflow-clip relative" data-node-id="2:251" data-name="item/Home">
        <div className="content-stretch flex flex-col h-[10px] items-center overflow-clip relative shrink-0 w-[24px]" data-node-id="2:253" data-name="mark" />
        <div className="relative shrink-0 size-[24px]" data-node-id="2:254" data-name="icon">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon} />
        </div>
        <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink-3,#6c695f)] whitespace-nowrap" data-node-id="2:257">
          หน้าหลัก
        </p>
      </div>
      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[4px] h-full items-center min-w-px overflow-clip relative" data-node-id="2:258" data-name="item/Products">
        <div className="content-stretch flex flex-col h-[10px] items-center overflow-clip relative shrink-0 w-[24px]" data-node-id="2:260" data-name="mark" />
        <div className="relative shrink-0 size-[24px]" data-node-id="2:261" data-name="icon">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon1} />
        </div>
        <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink-3,#6c695f)] whitespace-nowrap" data-node-id="2:264">
          สินค้า
        </p>
      </div>
      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[4px] h-full items-center min-w-px overflow-clip relative" data-node-id="2:265" data-name="item/Scan">
        <div className="content-stretch flex flex-col h-[10px] items-center overflow-clip relative shrink-0 w-[24px]" data-node-id="2:267" data-name="mark" />
        <div className="relative shrink-0 size-[24px]" data-node-id="2:268" data-name="icon">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon2} />
        </div>
        <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink-3,#6c695f)] whitespace-nowrap" data-node-id="2:271">
          สแกน
        </p>
      </div>
      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[4px] h-full items-center min-w-px overflow-clip relative" data-node-id="2:272" data-name="item/Docs">
        <div className="content-stretch flex flex-col h-[10px] items-center overflow-clip relative shrink-0 w-[24px]" data-node-id="2:274" data-name="mark">
          <Seal className="bg-[var(--color\/seal,#b03a24)] relative shrink-0 size-[6px]" />
        </div>
        <div className="relative shrink-0 size-[24px]" data-node-id="2:275" data-name="icon">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon3} />
        </div>
        <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="2:278">
          เอกสาร
        </p>
      </div>
      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[4px] h-full items-center min-w-px overflow-clip relative" data-node-id="2:279" data-name="item/Reports">
        <div className="content-stretch flex flex-col h-[10px] items-center overflow-clip relative shrink-0 w-[24px]" data-node-id="2:281" data-name="mark" />
        <div className="relative shrink-0 size-[24px]" data-node-id="2:282" data-name="icon">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon4} />
        </div>
        <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink-3,#6c695f)] whitespace-nowrap" data-node-id="2:285">
          รายงาน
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

export default function P201() {
  return (
    <div className="content-stretch flex flex-col gap-[4px] items-start relative size-full" data-node-id="4:60" data-name="P2-01 รายการใบเสนอราคา">
      <p className="[word-break:break-word] font-['IBM_Plex_Mono:Medium'] leading-[18px] not-italic relative shrink-0 text-[12.5px] text-[color:var(--color\/seal,#b03a24)] tracking-[0.125px] whitespace-nowrap" data-node-id="4:61">
        P2-01
      </p>
      <p className="[word-break:break-word] font-['Trirong:Medium'] leading-[30px] not-italic relative shrink-0 text-[20px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="4:62">
        รายการใบเสนอราคา
      </p>
      <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Regular'] h-[36px] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink-2,#474c57)] w-[390px]" data-node-id="4:63">
        QTN-02 · QTN-06 · เลขเอกสารแยกชุด VAT / ไม่มี VAT · ติดตามสถานะชำระ
      </p>
      <div className="h-[14px] relative shrink-0 w-[10px]" data-node-id="4:64" data-name="Frame" />
      <div className="bg-[var(--color\/paper,#f2ede3)] border border-[var(--color\/rule-strong,#b8ac97)] border-solid content-stretch flex flex-col h-[844px] items-start overflow-clip relative rounded-[6px] shrink-0 w-[390px]" data-node-id="4:65" data-name="Screen · P2-01">
        <StatusBar className="content-stretch flex h-[44px] items-center justify-between pl-[28px] pr-[24px] relative shrink-0 w-[390px]" />
        <div className="content-stretch flex flex-[1_0_0] flex-col items-start min-h-px overflow-clip relative w-full" data-node-id="4:78" data-name="body">
          <div className="content-stretch flex items-center overflow-clip pb-[10px] pl-[20px] pr-[12px] pt-[6px] relative shrink-0 w-full" data-node-id="4:79" data-name="header">
            <p className="[word-break:break-word] flex-[1_0_0] font-['Trirong:SemiBold'] leading-[38px] min-w-px not-italic relative text-[26px] text-[color:var(--color\/ink,#1b2130)]" data-node-id="4:80">
              ใบเสนอราคา
            </p>
            <div className="content-stretch flex items-center justify-center overflow-clip relative shrink-0 size-[40px]" data-node-id="4:81" data-name="btn/plus">
              <div className="relative shrink-0 size-[22px]" data-node-id="4:82" data-name="Icon/plus">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconPlus} />
              </div>
            </div>
          </div>
          <div className="border-[var(--color\/rule,#dcd3c2)] border-b border-solid content-stretch flex gap-[24px] items-start overflow-clip px-[20px] relative shrink-0 w-full" data-node-id="4:85" data-name="filter tabs">
            <div className="border-[var(--color\/ink,#1b2130)] border-b-2 border-solid content-stretch flex flex-col items-start overflow-clip pb-[10px] pt-[8px] relative shrink-0" data-node-id="4:86" data-name="tab/ทั้งหมด">
              <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[22px] not-italic relative shrink-0 text-[15px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="4:87">
                ทั้งหมด
              </p>
            </div>
            <div className="content-stretch flex flex-col items-start overflow-clip pb-[10px] pt-[8px] relative shrink-0" data-node-id="4:88" data-name="tab/รอชำระ">
              <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[22px] not-italic relative shrink-0 text-[15px] text-[color:var(--color\/ink-3,#6c695f)] whitespace-nowrap" data-node-id="4:89">
                รอชำระ
              </p>
            </div>
            <div className="content-stretch flex flex-col items-start overflow-clip pb-[10px] pt-[8px] relative shrink-0" data-node-id="4:90" data-name="tab/ได้รับสลิป">
              <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[22px] not-italic relative shrink-0 text-[15px] text-[color:var(--color\/ink-3,#6c695f)] whitespace-nowrap" data-node-id="4:91">
                ได้รับสลิป
              </p>
            </div>
            <div className="content-stretch flex flex-col items-start overflow-clip pb-[10px] pt-[8px] relative shrink-0" data-node-id="4:92" data-name="tab/ร่าง">
              <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[22px] not-italic relative shrink-0 text-[15px] text-[color:var(--color\/ink-3,#6c695f)] whitespace-nowrap" data-node-id="4:93">
                ร่าง
              </p>
            </div>
          </div>
          <div className="[word-break:break-word] content-stretch flex font-['IBM_Plex_Sans_Thai_Looped:SemiBold'] items-start leading-[18px] not-italic overflow-clip pb-[6px] pt-[14px] px-[20px] relative shrink-0 text-[12px] text-[color:var(--color\/ink-3,#6c695f)] w-full" data-node-id="4:94" data-name="column heads">
            <p className="flex-[1_0_0] min-w-px relative" data-node-id="4:95">
              ลูกค้า · เลขที่เอกสาร
            </p>
            <p className="relative shrink-0 whitespace-nowrap" data-node-id="4:96">
              ยอดรวม (บาท)
            </p>
          </div>
          <div className="bg-[var(--color\/sheet,#fbf8f2)] border-[var(--color\/rule,#dcd3c2)] border-solid border-t content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="4:97" data-name="ledger">
            <QuoteRow className="bg-[var(--color\/sheet,#fbf8f2)] border-[var(--color\/rule,#dcd3c2)] border-b border-solid content-stretch flex flex-col gap-[2px] items-start px-[20px] py-[14px] relative shrink-0 w-full" />
            <div className="bg-[var(--color\/sheet,#fbf8f2)] border-[var(--color\/rule,#dcd3c2)] border-b border-solid content-stretch flex flex-col gap-[2px] items-start px-[20px] py-[14px] relative shrink-0 w-full" data-node-id="4:113" data-name="QuoteRow">
              <div className="content-stretch flex items-center justify-between overflow-clip relative shrink-0 w-full" data-node-id="I4:113;3:53" data-name="meta">
                <div className="[word-break:break-word] content-stretch flex gap-[8px] items-center not-italic overflow-clip relative shrink-0 whitespace-nowrap" data-node-id="I4:113;3:54" data-name="doc">
                  <p className="font-['IBM_Plex_Mono:Regular'] leading-[16px] relative shrink-0 text-[11.5px] text-[color:var(--color\/ink-3,#6c695f)] tracking-[0.23px]" data-node-id="I4:113;3:55">
                    QT-V-2569-0011
                  </p>
                  <p className="font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[18px] relative shrink-0 text-[12px] text-[color:var(--color\/rule-strong,#b8ac97)]" data-node-id="I4:113;3:56">
                    ·
                  </p>
                  <p className="font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[18px] relative shrink-0 text-[12px] text-[color:var(--color\/ink-3,#6c695f)]" data-node-id="I4:113;3:57">
                    มี VAT
                  </p>
                </div>
                <div className="bg-[var(--color\/ochre-tint,#f3e7cf)] content-stretch flex gap-[6px] items-center pl-[6px] pr-[8px] py-px relative rounded-[2px] shrink-0" data-node-id="I4:113;3:58" data-name="Status">
                  <div className="relative shrink-0 size-[12px]" data-node-id="I4:113;3:58;2:98" data-name="glyph">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGlyph2} />
                  </div>
                  <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ochre,#8c5a0e)] whitespace-nowrap" data-node-id="I4:113;3:58;2:101">
                    รอชำระ
                  </p>
                </div>
              </div>
              <div className="[word-break:break-word] content-stretch flex gap-[12px] items-baseline not-italic overflow-clip relative shrink-0 text-[17px] text-[color:var(--color\/ink,#1b2130)] w-full whitespace-nowrap" data-node-id="I4:113;3:63" data-name="main">
                <p className="flex-[1_0_0] font-['Trirong:Medium'] h-[26px] leading-[26px] min-w-px overflow-hidden relative text-ellipsis" data-node-id="I4:113;3:64">
                  ร้านกาแฟ Doi Brew
                </p>
                <p className="font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[24px] relative shrink-0 text-right" data-node-id="I4:113;3:65">
                  ฿58,240.00
                </p>
              </div>
              <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[20px] not-italic relative shrink-0 text-[13px] text-[color:var(--color\/ink-3,#6c695f)] whitespace-nowrap" data-node-id="I4:113;3:66">
                ค่าสินค้า + ค่าติดตั้ง
              </p>
            </div>
            <div className="bg-[var(--color\/sheet,#fbf8f2)] border-[var(--color\/rule,#dcd3c2)] border-b border-solid content-stretch flex flex-col gap-[2px] items-start px-[20px] py-[14px] relative shrink-0 w-full" data-node-id="4:132" data-name="QuoteRow">
              <div className="content-stretch flex items-center justify-between overflow-clip relative shrink-0 w-full" data-node-id="I4:132;3:53" data-name="meta">
                <div className="[word-break:break-word] content-stretch flex gap-[8px] items-center not-italic overflow-clip relative shrink-0 whitespace-nowrap" data-node-id="I4:132;3:54" data-name="doc">
                  <p className="font-['IBM_Plex_Mono:Regular'] leading-[16px] relative shrink-0 text-[11.5px] text-[color:var(--color\/ink-3,#6c695f)] tracking-[0.23px]" data-node-id="I4:132;3:55">
                    QT-N-2569-0034
                  </p>
                  <p className="font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[18px] relative shrink-0 text-[12px] text-[color:var(--color\/rule-strong,#b8ac97)]" data-node-id="I4:132;3:56">
                    ·
                  </p>
                  <p className="font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[18px] relative shrink-0 text-[12px] text-[color:var(--color\/ink-3,#6c695f)]" data-node-id="I4:132;3:57">
                    ไม่มี VAT
                  </p>
                </div>
                <div className="content-stretch flex gap-[6px] items-center relative shrink-0" data-node-id="I4:132;3:58" data-name="Status">
                  <div className="relative shrink-0 size-[12px]" data-node-id="I4:132;3:58;2:93" data-name="glyph">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGlyph3} />
                  </div>
                  <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink-2,#474c57)] whitespace-nowrap" data-node-id="I4:132;3:58;2:96">
                    ลูกค้าเปิดลิงก์แล้ว
                  </p>
                </div>
              </div>
              <div className="[word-break:break-word] content-stretch flex gap-[12px] items-baseline not-italic overflow-clip relative shrink-0 text-[17px] text-[color:var(--color\/ink,#1b2130)] w-full whitespace-nowrap" data-node-id="I4:132;3:63" data-name="main">
                <p className="flex-[1_0_0] font-['Trirong:Medium'] h-[26px] leading-[26px] min-w-px overflow-hidden relative text-ellipsis" data-node-id="I4:132;3:64">
                  คุณมาลี · ไฟสวน
                </p>
                <p className="font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[24px] relative shrink-0 text-right" data-node-id="I4:132;3:65">
                  ฿8,900.00
                </p>
              </div>
              <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[20px] not-italic relative shrink-0 text-[13px] text-[color:var(--color\/ink-3,#6c695f)] whitespace-nowrap" data-node-id="I4:132;3:66">
                ค่าสินค้า + ค่าติดตั้ง
              </p>
            </div>
            <div className="bg-[var(--color\/sheet,#fbf8f2)] border-[var(--color\/rule,#dcd3c2)] border-b border-solid content-stretch flex flex-col gap-[2px] items-start px-[20px] py-[14px] relative shrink-0 w-full" data-node-id="4:151" data-name="QuoteRow">
              <div className="content-stretch flex items-center justify-between overflow-clip relative shrink-0 w-full" data-node-id="I4:151;3:53" data-name="meta">
                <div className="[word-break:break-word] content-stretch flex gap-[8px] items-center not-italic overflow-clip relative shrink-0 whitespace-nowrap" data-node-id="I4:151;3:54" data-name="doc">
                  <p className="font-['IBM_Plex_Mono:Regular'] leading-[16px] relative shrink-0 text-[11.5px] text-[color:var(--color\/ink-3,#6c695f)] tracking-[0.23px]" data-node-id="I4:151;3:55">
                    QT-N-2569-0033
                  </p>
                  <p className="font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[18px] relative shrink-0 text-[12px] text-[color:var(--color\/rule-strong,#b8ac97)]" data-node-id="I4:151;3:56">
                    ·
                  </p>
                  <p className="font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[18px] relative shrink-0 text-[12px] text-[color:var(--color\/ink-3,#6c695f)]" data-node-id="I4:151;3:57">
                    ไม่มี VAT
                  </p>
                </div>
                <div className="content-stretch flex gap-[6px] items-center relative shrink-0" data-node-id="I4:151;3:58" data-name="Status">
                  <div className="relative shrink-0 size-[12px]" data-node-id="I4:151;3:58;2:89" data-name="glyph">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGlyph} />
                  </div>
                  <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink-3,#6c695f)] whitespace-nowrap" data-node-id="I4:151;3:58;2:91">
                    ร่าง
                  </p>
                </div>
              </div>
              <div className="[word-break:break-word] content-stretch flex gap-[12px] items-baseline not-italic overflow-clip relative shrink-0 text-[17px] text-[color:var(--color\/ink,#1b2130)] w-full whitespace-nowrap" data-node-id="I4:151;3:63" data-name="main">
                <p className="flex-[1_0_0] font-['Trirong:Medium'] h-[26px] leading-[26px] min-w-px overflow-hidden relative text-ellipsis" data-node-id="I4:151;3:64">
                  คอนโด The Nest ห้อง 702
                </p>
                <p className="font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[24px] relative shrink-0 text-right" data-node-id="I4:151;3:65">
                  ฿14,350.00
                </p>
              </div>
              <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[20px] not-italic relative shrink-0 text-[13px] text-[color:var(--color\/ink-3,#6c695f)] whitespace-nowrap" data-node-id="I4:151;3:66">
                ค่าสินค้า + ค่าติดตั้ง
              </p>
            </div>
          </div>
        </div>
        <NavBar className="bg-[var(--color\/sheet,#fbf8f2)] border-[var(--color\/rule,#dcd3c2)] border-solid border-t content-stretch flex h-[78px] items-start pb-[16px] px-[8px] relative shrink-0 w-[390px]" />
      </div>
    </div>
  );
}
