const imgSystem = "https://www.figma.com/api/mcp/asset/61fcfefc-31e9-4d62-840c-7ebad9078fe8.svg";

type ButtonProps = {
  className?: string;
  kind?: "Primary" | "Secondary";
  label?: string;
};

function Button({ className, kind = "Primary", label = "ถัดไป: สรุปยอด" }: ButtonProps) {
  const isSecondary = kind === "Secondary";
  return (
    <div className={className || `content-stretch flex h-[52px] items-center justify-center px-[20px] relative rounded-[3px] w-[240px] ${isSecondary ? String.raw`bg-[var(--color\/sheet,#fbf8f2)] border border-[var(--color\/rule-strong,#b8ac97)] border-solid` : String.raw`bg-[var(--color\/ink,#1b2130)]`}`} id={isSecondary ? "node-2_123" : "node-2_121"}>
      {kind === "Primary" && (
        <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[22px] not-italic relative shrink-0 text-[15px] text-[color:var(--color\/on-ink,#fbf8f2)] whitespace-nowrap" data-node-id="2:122">
          {label}
        </p>
      )}
      {isSecondary && (
        <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[22px] not-italic relative shrink-0 text-[15px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="2:124">
          {label}
        </p>
      )}
    </div>
  );
}

function Seal({ className }: { className?: string }) {
  return <div className={className || "bg-[var(--color\\/seal,#b03a24)] relative size-[6px]"} data-node-id="2:86" data-name="Seal" />;
}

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

export default function P204() {
  return (
    <div className="content-stretch flex flex-col gap-[4px] items-start relative size-full" data-node-id="6:269" data-name="P2-04 หน้าลิงก์สำหรับลูกค้า">
      <p className="[word-break:break-word] font-['IBM_Plex_Mono:Medium'] leading-[18px] not-italic relative shrink-0 text-[12.5px] text-[color:var(--color\/seal,#b03a24)] tracking-[0.125px] whitespace-nowrap" data-node-id="6:271">
        P2-04
      </p>
      <p className="[word-break:break-word] font-['Trirong:Medium'] leading-[30px] not-italic relative shrink-0 text-[20px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="6:272">
        หน้าลิงก์สำหรับลูกค้า
      </p>
      <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Regular'] h-[36px] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink-2,#474c57)] w-[390px]" data-node-id="6:270">
        QTN-01 · QTN-05 · QTN-06 · QTN-07 · มินิมอล มีโลโก้ลูกค้า ไม่ต้องล็อกอิน
      </p>
      <div className="h-[14px] relative shrink-0 w-[10px]" data-node-id="6:273" data-name="Frame" />
      <div className="bg-[var(--color\/paper,#f2ede3)] border border-[var(--color\/rule-strong,#b8ac97)] border-solid content-stretch flex flex-col h-[844px] items-start overflow-clip relative rounded-[6px] shrink-0 w-[390px]" data-node-id="6:274" data-name="Screen · P2-04">
        <StatusBar className="content-stretch flex h-[44px] items-center justify-between pl-[28px] pr-[24px] relative shrink-0 w-[390px]" />
        <div className="content-stretch flex flex-[1_0_0] flex-col gap-[14px] items-start min-h-px overflow-clip pb-[12px] pt-[8px] px-[24px] relative w-full" data-node-id="6:287" data-name="body">
          <div className="content-stretch flex gap-[10px] items-center overflow-clip relative shrink-0" data-node-id="6:288" data-name="brand">
            <div className="bg-[var(--color\/seal,#b03a24)] content-stretch flex items-center justify-center overflow-clip relative rounded-[2px] shrink-0 size-[30px]" data-node-id="6:289" data-name="seal monogram">
              <p className="[word-break:break-word] font-['Trirong:Medium'] leading-[30px] not-italic relative shrink-0 text-[20px] text-[color:var(--color\/on-ink,#fbf8f2)] whitespace-nowrap" data-node-id="6:290">
                L
              </p>
            </div>
            <p className="[word-break:break-word] font-['IBM_Plex_Mono:Medium'] leading-[18px] not-italic relative shrink-0 text-[12.5px] text-[color:var(--color\/ink,#1b2130)] tracking-[3.5px] whitespace-nowrap" data-node-id="6:291">
              LUMINOS
            </p>
          </div>
          <div className="[word-break:break-word] border-[var(--color\/ink,#1b2130)] border-b border-solid content-stretch flex flex-col gap-[2px] items-start not-italic overflow-clip pb-[12px] pt-[6px] relative shrink-0 w-full whitespace-nowrap" data-node-id="6:292" data-name="doc head">
            <p className="font-['IBM_Plex_Mono:Regular'] leading-[16px] relative shrink-0 text-[11.5px] text-[color:var(--color\/ink-2,#474c57)] tracking-[0.23px]" data-node-id="6:293">
              QT-V-2569-0012
            </p>
            <p className="font-['Trirong:SemiBold'] leading-[38px] relative shrink-0 text-[26px] text-[color:var(--color\/ink,#1b2130)]" data-node-id="6:294">
              ใบเสนอราคา
            </p>
            <p className="font-['Trirong:Medium'] leading-[26px] relative shrink-0 text-[17px] text-[color:var(--color\/ink-2,#474c57)]" data-node-id="6:295">
              คุณสมชาย · บ้านพักสันทราย
            </p>
          </div>
          <div className="content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="6:296" data-name="part 1">
            <div className="border-[var(--color\/rule,#dcd3c2)] border-b border-solid content-stretch flex gap-[8px] items-center overflow-clip pb-[6px] pt-[4px] relative shrink-0 w-full" data-node-id="6:297" data-name="part head">
              <Seal className="bg-[var(--color\/seal,#b03a24)] relative shrink-0 size-[6px]" />
              <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:SemiBold'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink,#1b2130)] whitespace-pre" data-node-id="6:299">{`1  ค่าสินค้า`}</p>
            </div>
            <div className="[word-break:break-word] border-[var(--color\/rule,#dcd3c2)] border-b border-solid content-stretch flex font-['IBM_Plex_Sans_Thai_Looped:Regular'] gap-[12px] items-baseline not-italic overflow-clip py-[7px] relative shrink-0 w-full" data-node-id="6:300" data-name="Frame">
              <p className="flex-[1_0_0] leading-[24px] min-w-px relative text-[15px] text-[color:var(--color\/ink,#1b2130)]" data-node-id="6:301">
                ไฟเส้น LED 2835 Warm 5 ม.
              </p>
              <p className="leading-[20px] relative shrink-0 text-[13px] text-[color:var(--color\/ink-2,#474c57)] text-right w-[52px]" data-node-id="6:302">
                4 ม้วน
              </p>
              <p className="leading-[20px] relative shrink-0 text-[14px] text-[color:var(--color\/ink,#1b2130)] text-right w-[64px]" data-node-id="6:303">
                10,000
              </p>
            </div>
            <div className="[word-break:break-word] border-[var(--color\/rule,#dcd3c2)] border-b border-solid content-stretch flex font-['IBM_Plex_Sans_Thai_Looped:Regular'] gap-[12px] items-baseline not-italic overflow-clip py-[7px] relative shrink-0 w-full" data-node-id="6:304" data-name="Frame">
              <p className="flex-[1_0_0] leading-[24px] min-w-px relative text-[15px] text-[color:var(--color\/ink,#1b2130)]" data-node-id="6:305">
                Controller WiFi 12V
              </p>
              <p className="leading-[20px] relative shrink-0 text-[13px] text-[color:var(--color\/ink-2,#474c57)] text-right w-[52px]" data-node-id="6:306">
                2 ตัว
              </p>
              <p className="leading-[20px] relative shrink-0 text-[14px] text-[color:var(--color\/ink,#1b2130)] text-right w-[64px]" data-node-id="6:307">
                6,000
              </p>
            </div>
            <div className="[word-break:break-word] border-[var(--color\/rule,#dcd3c2)] border-b border-solid content-stretch flex font-['IBM_Plex_Sans_Thai_Looped:Regular'] gap-[12px] items-baseline not-italic overflow-clip py-[7px] relative shrink-0 w-full" data-node-id="6:308" data-name="Frame">
              <p className="flex-[1_0_0] leading-[24px] min-w-px relative text-[15px] text-[color:var(--color\/ink,#1b2130)]" data-node-id="6:309">
                หม้อแปลง 12V 150W
              </p>
              <p className="leading-[20px] relative shrink-0 text-[13px] text-[color:var(--color\/ink-2,#474c57)] text-right w-[52px]" data-node-id="6:310">
                2 ตัว
              </p>
              <p className="leading-[20px] relative shrink-0 text-[14px] text-[color:var(--color\/ink,#1b2130)] text-right w-[64px]" data-node-id="6:311">
                4,000
              </p>
            </div>
            <LedgerLine className="[word-break:break-word] content-stretch flex font-['IBM_Plex_Sans_Thai_Looped:Regular'] gap-[12px] items-baseline not-italic py-[7px] relative shrink-0 w-full" label="รวม + VAT 7%" value="21,400.00" />
          </div>
          <div className="content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="6:315" data-name="part 2">
            <div className="border-[var(--color\/rule,#dcd3c2)] border-b border-solid content-stretch flex gap-[8px] items-center overflow-clip pb-[6px] pt-[4px] relative shrink-0 w-full" data-node-id="6:316" data-name="part head">
              <Seal className="bg-[var(--color\/seal,#b03a24)] relative shrink-0 size-[6px]" />
              <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:SemiBold'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink,#1b2130)] whitespace-pre" data-node-id="6:318">{`2  ค่าติดตั้ง`}</p>
            </div>
            <LedgerLine className="[word-break:break-word] content-stretch flex font-['IBM_Plex_Sans_Thai_Looped:Regular'] gap-[12px] items-baseline not-italic py-[7px] relative shrink-0 w-full" label="ค่าติดตั้ง + VAT 7%" value="10,700.00" />
            <div className="[word-break:break-word] content-stretch flex font-['IBM_Plex_Sans_Thai_Looped:Regular'] gap-[12px] items-baseline not-italic py-[7px] relative shrink-0 text-[color:var(--color\/ochre,#8c5a0e)] w-full" data-node-id="6:322" data-name="LedgerLine">
              <p className="flex-[1_0_0] leading-[24px] min-w-px relative text-[15px]" data-node-id="I6:322;3:85">
                หัก ณ ที่จ่าย 3%
              </p>
              <p className="leading-[20px] relative shrink-0 text-[14px] text-right whitespace-nowrap" data-node-id="I6:322;3:86">
                −300.00
              </p>
            </div>
          </div>
          <div className="content-stretch flex flex-col gap-[2px] items-start overflow-clip pt-[10px] relative shrink-0 w-full" data-node-id="6:325" data-name="grand total">
            <div className="border-[var(--color\/ink,#1b2130)] border-b border-solid border-t h-[4px] relative shrink-0 w-full" data-node-id="6:326" data-name="double rule" />
            <div className="content-stretch flex gap-[8px] items-center overflow-clip pt-[4px] relative shrink-0 w-full" data-node-id="6:327" data-name="Frame">
              <Seal className="bg-[var(--color\/seal,#b03a24)] relative shrink-0 size-[6px]" />
              <p className="[word-break:break-word] flex-[1_0_0] font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[22px] min-w-px not-italic relative text-[15px] text-[color:var(--color\/ink,#1b2130)]" data-node-id="6:328">
                ยอดชำระ
              </p>
            </div>
            <div className="content-stretch flex items-start justify-end overflow-clip relative shrink-0 w-full" data-node-id="7:268" data-name="amount">
              <p className="[word-break:break-word] font-['Trirong:Medium'] leading-[44px] not-italic relative shrink-0 text-[34px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="6:330">
                ฿31,800.00
              </p>
            </div>
          </div>
        </div>
        <div className="bg-[var(--color\/paper,#f2ede3)] border-[var(--color\/rule,#dcd3c2)] border-solid border-t content-stretch flex flex-col gap-[8px] items-start overflow-clip pb-[20px] pt-[10px] px-[20px] relative shrink-0 w-full" data-node-id="6:331" data-name="footer">
          <Button className="bg-[var(--color\/ink,#1b2130)] content-stretch flex h-[52px] items-center justify-center px-[20px] relative rounded-[3px] shrink-0 w-full" label="แนบสลิปการโอนเงิน" />
          <Button className="bg-[var(--color\/sheet,#fbf8f2)] border border-[var(--color\/rule-strong,#b8ac97)] border-solid content-stretch flex h-[52px] items-center justify-center px-[20px] relative rounded-[3px] shrink-0 w-full" kind="Secondary" label="ดาวน์โหลด PDF" />
        </div>
      </div>
    </div>
  );
}
