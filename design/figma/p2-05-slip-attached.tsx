const imgGlyph = "https://www.figma.com/api/mcp/asset/0e1de530-45f7-40e7-aece-b919b04a5eba.svg";
const imgSystem = "https://www.figma.com/api/mcp/asset/23f6907f-f449-48b8-b704-6d357155541b.svg";
const imgIconBack = "https://www.figma.com/api/mcp/asset/0f3b4c46-f842-4a86-b4e4-bd87ddc7bedf.svg";
const imgIconMore = "https://www.figma.com/api/mcp/asset/19de5ca8-70f1-4424-b949-a036a4dfa96f.svg";
const imgIconImage = "https://www.figma.com/api/mcp/asset/ab4d5a20-0f7a-456f-801d-684cba7df046.svg";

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

type StatusMarkProps = {
  className?: string;
  status?: "Paid";
};

function StatusMark({ className, status = "Paid" }: StatusMarkProps) {
  return (
    <div className={className || "content-stretch flex gap-[6px] items-center relative"} data-node-id="2:102">
      <div className="relative shrink-0 size-[12px]" data-node-id="2:103" data-name="glyph">
        <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGlyph} />
      </div>
      <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/moss,#3d6047)] whitespace-nowrap" data-node-id="2:106">
        ได้รับสลิป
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

export default function P205() {
  return (
    <div className="content-stretch flex flex-col gap-[4px] items-start relative size-full" data-node-id="6:336" data-name="P2-05 สถานะ: ลูกค้าแนบสลิปแล้ว">
      <p className="[word-break:break-word] font-['IBM_Plex_Mono:Medium'] leading-[18px] not-italic relative shrink-0 text-[12.5px] text-[color:var(--color\/seal,#b03a24)] tracking-[0.125px] whitespace-nowrap" data-node-id="6:338">
        P2-05
      </p>
      <p className="[word-break:break-word] font-['Trirong:Medium'] leading-[30px] not-italic relative shrink-0 text-[20px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="6:339">
        สถานะ: ลูกค้าแนบสลิปแล้ว
      </p>
      <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Regular'] h-[36px] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink-2,#474c57)] w-[390px]" data-node-id="6:337">
        QTN-06 · สลิปเข้าระบบหลังบ้านทันที พร้อมแจ้งเตือน
      </p>
      <div className="h-[14px] relative shrink-0 w-[10px]" data-node-id="6:340" data-name="Frame" />
      <div className="bg-[var(--color\/paper,#f2ede3)] border border-[var(--color\/rule-strong,#b8ac97)] border-solid content-stretch flex flex-col h-[844px] items-start overflow-clip relative rounded-[6px] shrink-0 w-[390px]" data-node-id="6:341" data-name="Screen · P2-05">
        <StatusBar className="content-stretch flex h-[44px] items-center justify-between pl-[28px] pr-[24px] relative shrink-0 w-[390px]" />
        <div className="content-stretch flex gap-[4px] items-center overflow-clip pb-[6px] pt-[2px] px-[8px] relative shrink-0 w-full" data-node-id="6:354" data-name="header">
          <div className="content-stretch flex items-center justify-center overflow-clip relative shrink-0 size-[40px]" data-node-id="6:356" data-name="btn/back">
            <div className="relative shrink-0 size-[22px]" data-node-id="6:357" data-name="Icon/back">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconBack} />
            </div>
          </div>
          <p className="[word-break:break-word] flex-[1_0_0] font-['IBM_Plex_Mono:Medium'] leading-[18px] min-w-px not-italic relative text-[12.5px] text-[color:var(--color\/ink,#1b2130)] tracking-[0.125px]" data-node-id="6:355">
            QT-V-2569-0012
          </p>
          <div className="content-stretch flex items-center justify-center overflow-clip relative shrink-0 size-[40px]" data-node-id="6:360" data-name="btn/more">
            <div className="relative shrink-0 size-[22px]" data-node-id="6:361" data-name="Icon/more">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconMore} />
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-[1_0_0] flex-col gap-[12px] items-start min-h-px overflow-clip pb-[12px] pt-[4px] px-[20px] relative w-full" data-node-id="6:366" data-name="body">
          <div className="bg-[var(--color\/moss-tint,#e3eadf)] border-[var(--color\/moss,#3d6047)] border-l-3 border-solid content-stretch flex flex-col gap-[4px] items-start overflow-clip px-[16px] py-[14px] relative rounded-[2px] shrink-0 w-full" data-node-id="6:367" data-name="status banner">
            <StatusMark className="content-stretch flex gap-[6px] items-center relative shrink-0" />
            <p className="[word-break:break-word] font-['Trirong:Medium'] leading-[30px] not-italic relative shrink-0 text-[20px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="6:373">
              ได้รับสลิปแล้ว
            </p>
            <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[20px] not-italic relative shrink-0 text-[13px] text-[color:var(--color\/ink-2,#474c57)] whitespace-nowrap" data-node-id="6:374">
              คุณสมชายแนบสลิปเมื่อ 07 ธ.ค. 69 · 14:32
            </p>
          </div>
          <div className="bg-[var(--color\/sheet,#fbf8f2)] border border-[var(--color\/rule,#dcd3c2)] border-solid content-stretch flex gap-[14px] h-[100px] items-center overflow-clip px-[16px] py-[12px] relative rounded-[3px] shrink-0 w-full" data-node-id="6:375" data-name="sheet">
            <div className="bg-[var(--color\/sunk,#e9e2d4)] border border-[var(--color\/rule,#dcd3c2)] border-solid content-stretch flex h-[96px] items-center justify-center overflow-clip relative rounded-[2px] shrink-0 w-[72px]" data-node-id="6:376" data-name="Frame">
              <div className="relative shrink-0 size-[22px]" data-node-id="6:377" data-name="Icon/image">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconImage} />
              </div>
            </div>
            <div className="content-stretch flex flex-[1_0_0] flex-col gap-[2px] items-start min-w-px overflow-clip relative" data-node-id="6:381" data-name="Frame">
              <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:SemiBold'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="6:382">
                สลิปการโอน
              </p>
              <p className="[word-break:break-word] font-['IBM_Plex_Mono:Regular'] leading-[16px] not-italic relative shrink-0 text-[11.5px] text-[color:var(--color\/ink-2,#474c57)] tracking-[0.23px] whitespace-nowrap" data-node-id="6:383">
                slip_0712.jpg
              </p>
              <div className="h-[8px] relative shrink-0 w-[4px]" data-node-id="6:384" data-name="Frame" />
              <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink-2,#474c57)] whitespace-nowrap" data-node-id="6:385">
                ยอดในสลิป
              </p>
              <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[24px] not-italic relative shrink-0 text-[17px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="6:386">
                ฿31,800.00
              </p>
            </div>
          </div>
          <div className="bg-[var(--color\/sheet,#fbf8f2)] border border-[var(--color\/rule,#dcd3c2)] border-solid content-stretch flex flex-col items-start overflow-clip px-[16px] py-[12px] relative rounded-[3px] shrink-0 w-full" data-node-id="6:387" data-name="sheet">
            <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:SemiBold'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="6:388">
              ไทม์ไลน์
            </p>
            <div className="content-stretch flex gap-[12px] items-start overflow-clip relative shrink-0 w-full" data-node-id="6:389" data-name="Frame">
              <div className="content-stretch flex flex-col items-center overflow-clip relative self-stretch shrink-0 w-[12px]" data-node-id="6:390" data-name="Frame">
                <div className="h-[12px] relative shrink-0 w-px" data-node-id="6:391" data-name="Frame" />
                <div className="bg-[var(--color\/sheet,#fbf8f2)] border border-[var(--color\/ink-2,#474c57)] border-solid relative shrink-0 size-[7px]" data-node-id="6:392" data-name="Rectangle" />
                <div className="bg-[var(--color\/rule-strong,#b8ac97)] flex-[1_0_0] min-h-px relative w-px" data-node-id="6:393" data-name="Frame" />
              </div>
              <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] gap-[8px] items-baseline min-w-px overflow-clip py-[9px] relative" data-node-id="6:396" data-name="Frame">
                <p className="flex-[1_0_0] font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[24px] min-w-px not-italic relative text-[15px] text-[color:var(--color\/ink-2,#474c57)]" data-node-id="6:394">
                  สร้างใบเสนอราคา
                </p>
                <p className="font-['IBM_Plex_Mono:Regular'] font-normal leading-[16px] relative shrink-0 text-[11.5px] text-[color:var(--color\/ink-3,#6c695f)] tracking-[0.23px] whitespace-nowrap" data-node-id="6:395" style={{ fontVariationSettings: '"wdth" 100' }}>
                  05 ธ.ค. 10:15
                </p>
              </div>
            </div>
            <div className="content-stretch flex gap-[12px] items-start overflow-clip relative shrink-0 w-full" data-node-id="6:397" data-name="Frame">
              <div className="content-stretch flex flex-col items-center overflow-clip relative self-stretch shrink-0 w-[12px]" data-node-id="6:398" data-name="Frame">
                <div className="bg-[var(--color\/rule-strong,#b8ac97)] h-[12px] relative shrink-0 w-px" data-node-id="6:399" data-name="Frame" />
                <div className="bg-[var(--color\/sheet,#fbf8f2)] border border-[var(--color\/ink-2,#474c57)] border-solid relative shrink-0 size-[7px]" data-node-id="6:400" data-name="Rectangle" />
                <div className="bg-[var(--color\/rule-strong,#b8ac97)] flex-[1_0_0] min-h-px relative w-px" data-node-id="6:401" data-name="Frame" />
              </div>
              <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] gap-[8px] items-baseline min-w-px overflow-clip py-[9px] relative" data-node-id="6:404" data-name="Frame">
                <p className="flex-[1_0_0] font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[24px] min-w-px not-italic relative text-[15px] text-[color:var(--color\/ink-2,#474c57)]" data-node-id="6:402">
                  ส่งลิงก์ให้ลูกค้า
                </p>
                <p className="font-['IBM_Plex_Mono:Regular'] font-normal leading-[16px] relative shrink-0 text-[11.5px] text-[color:var(--color\/ink-3,#6c695f)] tracking-[0.23px] whitespace-nowrap" data-node-id="6:403" style={{ fontVariationSettings: '"wdth" 100' }}>
                  05 ธ.ค. 10:20
                </p>
              </div>
            </div>
            <div className="content-stretch flex gap-[12px] items-start overflow-clip relative shrink-0 w-full" data-node-id="6:405" data-name="Frame">
              <div className="content-stretch flex flex-col items-center overflow-clip relative self-stretch shrink-0 w-[12px]" data-node-id="6:406" data-name="Frame">
                <div className="bg-[var(--color\/rule-strong,#b8ac97)] h-[12px] relative shrink-0 w-px" data-node-id="6:407" data-name="Frame" />
                <div className="bg-[var(--color\/sheet,#fbf8f2)] border border-[var(--color\/ink-2,#474c57)] border-solid relative shrink-0 size-[7px]" data-node-id="6:408" data-name="Rectangle" />
                <div className="bg-[var(--color\/rule-strong,#b8ac97)] flex-[1_0_0] min-h-px relative w-px" data-node-id="6:409" data-name="Frame" />
              </div>
              <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] gap-[8px] items-baseline min-w-px overflow-clip py-[9px] relative" data-node-id="6:412" data-name="Frame">
                <p className="flex-[1_0_0] font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[24px] min-w-px not-italic relative text-[15px] text-[color:var(--color\/ink-2,#474c57)]" data-node-id="6:410">
                  ลูกค้าเปิดลิงก์
                </p>
                <p className="font-['IBM_Plex_Mono:Regular'] font-normal leading-[16px] relative shrink-0 text-[11.5px] text-[color:var(--color\/ink-3,#6c695f)] tracking-[0.23px] whitespace-nowrap" data-node-id="6:411" style={{ fontVariationSettings: '"wdth" 100' }}>
                  05 ธ.ค. 18:02
                </p>
              </div>
            </div>
            <div className="content-stretch flex gap-[12px] items-start overflow-clip relative shrink-0 w-full" data-node-id="6:413" data-name="Frame">
              <div className="content-stretch flex flex-col items-center overflow-clip relative self-stretch shrink-0 w-[12px]" data-node-id="6:414" data-name="Frame">
                <div className="bg-[var(--color\/rule-strong,#b8ac97)] h-[12px] relative shrink-0 w-px" data-node-id="6:415" data-name="Frame" />
                <Seal className="bg-[var(--color\/seal,#b03a24)] relative shrink-0 size-[8px]" />
                <div className="flex-[1_0_0] min-h-px relative w-px" data-node-id="6:417" data-name="Frame" />
              </div>
              <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] gap-[8px] items-baseline min-w-px overflow-clip py-[9px] relative" data-node-id="6:420" data-name="Frame">
                <p className="flex-[1_0_0] font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[22px] min-w-px not-italic relative text-[15px] text-[color:var(--color\/ink,#1b2130)]" data-node-id="6:418">
                  ลูกค้าแนบสลิป
                </p>
                <p className="font-['IBM_Plex_Mono:Regular'] font-normal leading-[16px] relative shrink-0 text-[11.5px] text-[color:var(--color\/ink-3,#6c695f)] tracking-[0.23px] whitespace-nowrap" data-node-id="6:419" style={{ fontVariationSettings: '"wdth" 100' }}>
                  07 ธ.ค. 14:32
                </p>
              </div>
            </div>
          </div>
        </div>
        <div className="bg-[var(--color\/paper,#f2ede3)] border-[var(--color\/rule,#dcd3c2)] border-solid border-t content-stretch flex gap-[10px] items-start overflow-clip pb-[20px] pt-[10px] px-[20px] relative shrink-0 w-full" data-node-id="6:421" data-name="footer">
          <Button className="bg-[var(--color\/sheet,#fbf8f2)] border border-[var(--color\/rule-strong,#b8ac97)] border-solid content-stretch flex flex-[1_0_0] h-[52px] items-center justify-center min-w-px px-[20px] relative rounded-[3px]" kind="Secondary" label="ตีกลับสลิป" />
          <Button className="bg-[var(--color\/ink,#1b2130)] content-stretch flex flex-[1_0_0] h-[52px] items-center justify-center min-w-px px-[20px] relative rounded-[3px]" label="ยืนยันรับชำระ" />
        </div>
      </div>
    </div>
  );
}
