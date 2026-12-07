const imgSystem = "https://www.figma.com/api/mcp/asset/c0f81253-9ca3-470d-a9a7-a11a5da08a5f.svg";
const imgIconBack = "https://www.figma.com/api/mcp/asset/4e4f48b3-6f1e-40a7-b6f1-9e7389bad1bd.svg";
const imgIconMore = "https://www.figma.com/api/mcp/asset/7e149d03-eed4-4541-b373-a39312d1372c.svg";
const imgIconLink = "https://www.figma.com/api/mcp/asset/ff8fa63e-cc06-4f11-9108-b3fc707a6f44.svg";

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

export default function P203() {
  return (
    <div className="content-stretch flex flex-col gap-[4px] items-start relative size-full" data-node-id="6:191" data-name="P2-03 สรุปยอดและส่งให้ลูกค้า">
      <p className="[word-break:break-word] font-['IBM_Plex_Mono:Medium'] leading-[18px] not-italic relative shrink-0 text-[12.5px] text-[color:var(--color\/seal,#b03a24)] tracking-[0.125px] whitespace-nowrap" data-node-id="6:193">
        P2-03
      </p>
      <p className="[word-break:break-word] font-['Trirong:Medium'] leading-[30px] not-italic relative shrink-0 text-[20px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="6:194">
        สรุปยอดและส่งให้ลูกค้า
      </p>
      <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Regular'] h-[36px] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink-2,#474c57)] w-[390px]" data-node-id="6:192">
        QTN-03 · QTN-05 · QTN-07 · QTN-08 · VAT 7% และหัก ณ ที่จ่าย 3% เฉพาะค่าติดตั้ง
      </p>
      <div className="h-[14px] relative shrink-0 w-[10px]" data-node-id="6:195" data-name="Frame" />
      <div className="bg-[var(--color\/paper,#f2ede3)] border border-[var(--color\/rule-strong,#b8ac97)] border-solid content-stretch flex flex-col h-[844px] items-start overflow-clip relative rounded-[6px] shrink-0 w-[390px]" data-node-id="6:196" data-name="Screen · P2-03">
        <StatusBar className="content-stretch flex h-[44px] items-center justify-between pl-[28px] pr-[24px] relative shrink-0 w-[390px]" />
        <div className="content-stretch flex gap-[4px] items-center overflow-clip pb-[6px] pt-[2px] px-[8px] relative shrink-0 w-full" data-node-id="6:209" data-name="header">
          <div className="content-stretch flex items-center justify-center overflow-clip relative shrink-0 size-[40px]" data-node-id="6:211" data-name="btn/back">
            <div className="relative shrink-0 size-[22px]" data-node-id="6:212" data-name="Icon/back">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconBack} />
            </div>
          </div>
          <p className="[word-break:break-word] flex-[1_0_0] font-['Trirong:Medium'] leading-[30px] min-w-px not-italic relative text-[20px] text-[color:var(--color\/ink,#1b2130)]" data-node-id="6:210">
            สรุปใบเสนอราคา
          </p>
          <div className="content-stretch flex items-center justify-center overflow-clip relative shrink-0 size-[40px]" data-node-id="6:215" data-name="btn/more">
            <div className="relative shrink-0 size-[22px]" data-node-id="6:216" data-name="Icon/more">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconMore} />
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-[1_0_0] flex-col gap-[12px] items-start min-h-px overflow-clip pb-[12px] pt-[4px] px-[20px] relative w-full" data-node-id="6:221" data-name="body">
          <div className="bg-[var(--color\/sheet,#fbf8f2)] border border-[var(--color\/rule,#dcd3c2)] border-solid content-stretch flex flex-col items-start overflow-clip px-[16px] py-[12px] relative rounded-[3px] shrink-0 w-full" data-node-id="6:222" data-name="sheet">
            <div className="border-[var(--color\/rule,#dcd3c2)] border-b border-solid content-stretch flex gap-[8px] items-center overflow-clip pb-[6px] pt-[4px] relative shrink-0 w-full" data-node-id="6:223" data-name="part head">
              <Seal className="bg-[var(--color\/seal,#b03a24)] relative shrink-0 size-[6px]" />
              <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:SemiBold'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="6:225">
                ส่วนที่ 1: ค่าสินค้า
              </p>
            </div>
            <LedgerLine className="[word-break:break-word] content-stretch flex font-['IBM_Plex_Sans_Thai_Looped:Regular'] gap-[12px] items-baseline not-italic py-[7px] relative shrink-0 w-full" />
            <LedgerLine className="[word-break:break-word] content-stretch flex font-['IBM_Plex_Sans_Thai_Looped:Regular'] gap-[12px] items-baseline not-italic py-[7px] relative shrink-0 w-full" label="VAT 7%" value="1,400.00" />
            <div className="h-[8px] relative shrink-0 w-[10px]" data-node-id="6:232" data-name="Frame" />
            <div className="border-[var(--color\/rule,#dcd3c2)] border-b border-solid content-stretch flex gap-[8px] items-center overflow-clip pb-[6px] pt-[4px] relative shrink-0 w-full" data-node-id="6:233" data-name="part head">
              <Seal className="bg-[var(--color\/seal,#b03a24)] relative shrink-0 size-[6px]" />
              <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:SemiBold'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="6:235">
                ส่วนที่ 2: ค่าติดตั้ง
              </p>
            </div>
            <LedgerLine className="[word-break:break-word] content-stretch flex font-['IBM_Plex_Sans_Thai_Looped:Regular'] gap-[12px] items-baseline not-italic py-[7px] relative shrink-0 w-full" label="ค่าติดตั้ง" value="10,000.00" />
            <LedgerLine className="[word-break:break-word] content-stretch flex font-['IBM_Plex_Sans_Thai_Looped:Regular'] gap-[12px] items-baseline not-italic py-[7px] relative shrink-0 w-full" label="VAT 7%" value="700.00" />
            <div className="[word-break:break-word] content-stretch flex font-['IBM_Plex_Sans_Thai_Looped:Regular'] gap-[12px] items-baseline not-italic py-[7px] relative shrink-0 text-[color:var(--color\/ochre,#8c5a0e)] w-full" data-node-id="6:242" data-name="LedgerLine">
              <p className="flex-[1_0_0] leading-[24px] min-w-px relative text-[15px]" data-node-id="I6:242;3:85">
                หัก ณ ที่จ่าย 3% (ก่อน VAT)
              </p>
              <p className="leading-[20px] relative shrink-0 text-[14px] text-right whitespace-nowrap" data-node-id="I6:242;3:86">
                −300.00
              </p>
            </div>
            <div className="content-stretch flex flex-col gap-[2px] items-start overflow-clip pt-[10px] relative shrink-0 w-full" data-node-id="6:245" data-name="grand total">
              <div className="border-[var(--color\/ink,#1b2130)] border-b border-solid border-t h-[4px] relative shrink-0 w-full" data-node-id="6:246" data-name="double rule" />
              <div className="content-stretch flex gap-[8px] items-center overflow-clip pt-[4px] relative shrink-0 w-full" data-node-id="6:247" data-name="Frame">
                <Seal className="bg-[var(--color\/seal,#b03a24)] relative shrink-0 size-[6px]" />
                <p className="[word-break:break-word] flex-[1_0_0] font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[22px] min-w-px not-italic relative text-[15px] text-[color:var(--color\/ink,#1b2130)]" data-node-id="6:248">
                  ยอดที่ลูกค้าชำระจริง
                </p>
              </div>
              <div className="content-stretch flex items-start justify-end overflow-clip relative shrink-0 w-full" data-node-id="7:267" data-name="amount">
                <p className="[word-break:break-word] font-['Trirong:Medium'] leading-[44px] not-italic relative shrink-0 text-[34px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="6:250">
                  ฿31,800.00
                </p>
              </div>
            </div>
          </div>
          <div className="[word-break:break-word] bg-[var(--color\/sheet,#fbf8f2)] border border-[var(--color\/rule,#dcd3c2)] border-solid content-stretch flex flex-col items-start not-italic overflow-clip px-[16px] py-[12px] relative rounded-[3px] shrink-0 w-full" data-node-id="6:251" data-name="sheet">
            <div className="content-stretch flex items-center leading-[18px] overflow-clip pb-[4px] relative shrink-0 text-[12px] text-[color:var(--color\/ink,#1b2130)] w-full" data-node-id="6:252" data-name="Frame">
              <p className="flex-[1_0_0] font-['IBM_Plex_Sans_Thai_Looped:SemiBold'] min-w-px relative" data-node-id="6:253">
                เงื่อนไขแบบย่อ
              </p>
              <p className="font-['IBM_Plex_Sans_Thai_Looped:Medium'] relative shrink-0 whitespace-nowrap" data-node-id="6:254">
                แก้ไข
              </p>
            </div>
            <p className="font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[20px] relative shrink-0 text-[13px] text-[color:var(--color\/ink-2,#474c57)] w-full" data-node-id="6:255">
              มัดจำ 50% ก่อนเริ่มงาน · รับประกันงานติดตั้ง 1 ปี · ราคายืนยัน 30 วัน
            </p>
          </div>
          <div className="bg-[var(--color\/sheet,#fbf8f2)] border border-[var(--color\/rule,#dcd3c2)] border-solid content-stretch flex flex-col gap-[4px] items-start overflow-clip px-[16px] py-[12px] relative rounded-[3px] shrink-0 w-full" data-node-id="6:256" data-name="sheet">
            <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:SemiBold'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="6:257">
              ลิงก์สำหรับลูกค้า
            </p>
            <div className="bg-[var(--color\/paper,#f2ede3)] border border-[var(--color\/rule,#dcd3c2)] border-solid content-stretch flex gap-[8px] items-center overflow-clip px-[10px] py-[8px] relative rounded-[2px] shrink-0 w-full" data-node-id="6:258" data-name="Frame">
              <div className="relative shrink-0 size-[18px]" data-node-id="6:259" data-name="Icon/link">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconLink} />
              </div>
              <p className="[word-break:break-word] font-['IBM_Plex_Mono:Medium'] leading-[18px] not-italic relative shrink-0 text-[12.5px] text-[color:var(--color\/ink,#1b2130)] tracking-[0.125px] whitespace-nowrap" data-node-id="6:262">
                luminos.app/q/QT-V-0012
              </p>
            </div>
            <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink-2,#474c57)] whitespace-nowrap" data-node-id="6:263">
              ลูกค้าดูทั้ง 2 ส่วนในหน้าเดียว
            </p>
          </div>
        </div>
        <div className="bg-[var(--color\/paper,#f2ede3)] border-[var(--color\/rule,#dcd3c2)] border-solid border-t content-stretch flex gap-[10px] items-start overflow-clip pb-[20px] pt-[10px] px-[20px] relative shrink-0 w-full" data-node-id="6:264" data-name="footer">
          <Button className="bg-[var(--color\/sheet,#fbf8f2)] border border-[var(--color\/rule-strong,#b8ac97)] border-solid content-stretch flex flex-[1_0_0] h-[52px] items-center justify-center min-w-px px-[20px] relative rounded-[3px]" kind="Secondary" label="Export PDF" />
          <Button className="bg-[var(--color\/ink,#1b2130)] content-stretch flex flex-[1_0_0] h-[52px] items-center justify-center min-w-px px-[20px] relative rounded-[3px]" label="ส่งลิงก์ลูกค้า" />
        </div>
      </div>
    </div>
  );
}
