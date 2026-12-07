const imgSystem = "https://www.figma.com/api/mcp/asset/5175d2d6-dbfe-40df-af62-32574762bf35.svg";
const imgIconBack = "https://www.figma.com/api/mcp/asset/80242885-d4ce-4b3a-88a0-8ec0b61ec9e1.svg";
const imgIconMore = "https://www.figma.com/api/mcp/asset/2f0fa378-6d76-416d-8b06-ecabd1b87196.svg";
const imgIconPin = "https://www.figma.com/api/mcp/asset/184006f3-38ac-44e5-83dc-5c4e04858cb8.svg";
const imgIconCamera = "https://www.figma.com/api/mcp/asset/4141904b-5cd7-4752-9c74-dfca11cc2aa3.svg";
const imgIconImage = "https://www.figma.com/api/mcp/asset/c93832ea-1988-4b8e-87e0-2027377a051c.svg";
const imgIconMinus = "https://www.figma.com/api/mcp/asset/484191f5-af29-4d34-8b27-3524d4085d26.svg";
const imgIconPlus = "https://www.figma.com/api/mcp/asset/adad6110-bb64-43a3-b802-54a6839aaeda.svg";
const imgIconPlus1 = "https://www.figma.com/api/mcp/asset/4ffa92d3-7862-4ad1-95d8-1b2339c90376.svg";

type ButtonProps = {
  className?: string;
  kind?: "Primary";
  label?: string;
};

function Button({ className, kind = "Primary", label = "ถัดไป: สรุปยอด" }: ButtonProps) {
  return (
    <div className={className || "bg-[var(--color\\/ink,#1b2130)] content-stretch flex h-[52px] items-center justify-center px-[20px] relative rounded-[3px] w-[240px]"} data-node-id="2:121">
      <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[22px] not-italic relative shrink-0 text-[15px] text-[color:var(--color\/on-ink,#fbf8f2)] whitespace-nowrap" data-node-id="2:122">
        {label}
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

export default function P301() {
  return (
    <div className="content-stretch flex flex-col gap-[4px] items-start relative size-full" data-node-id="9:490" data-name="P3-01 บันทึกหน้างาน">
      <p className="[word-break:break-word] font-['IBM_Plex_Mono:Medium'] leading-[18px] not-italic relative shrink-0 text-[12.5px] text-[color:var(--color\/seal,#b03a24)] tracking-[0.125px] whitespace-nowrap" data-node-id="9:492">
        P3-01
      </p>
      <p className="[word-break:break-word] font-['Trirong:Medium'] leading-[30px] not-italic relative shrink-0 text-[20px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="9:493">
        บันทึกหน้างาน
      </p>
      <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Regular'] h-[36px] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink-2,#474c57)] w-[390px]" data-node-id="9:491">
        SRV-01 · ถ่าย/แนบรูป จดรายการและจำนวน แทนการจดมือ
      </p>
      <div className="h-[14px] relative shrink-0 w-[10px]" data-node-id="9:494" data-name="Frame" />
      <div className="bg-[var(--color\/paper,#f2ede3)] border border-[var(--color\/rule-strong,#b8ac97)] border-solid content-stretch flex flex-col h-[844px] items-start overflow-clip relative rounded-[6px] shrink-0 w-[390px]" data-node-id="9:495" data-name="Screen · P3-01">
        <StatusBar className="content-stretch flex h-[44px] items-center justify-between pl-[28px] pr-[24px] relative shrink-0 w-[390px]" />
        <div className="content-stretch flex gap-[4px] items-center overflow-clip pb-[6px] pt-[2px] px-[8px] relative shrink-0 w-full" data-node-id="9:508" data-name="header">
          <div className="content-stretch flex items-center justify-center overflow-clip relative shrink-0 size-[40px]" data-node-id="9:510" data-name="btn/back">
            <div className="relative shrink-0 size-[22px]" data-node-id="9:511" data-name="Icon/back">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconBack} />
            </div>
          </div>
          <p className="[word-break:break-word] flex-[1_0_0] font-['Trirong:Medium'] leading-[30px] min-w-px not-italic relative text-[20px] text-[color:var(--color\/ink,#1b2130)]" data-node-id="9:509">
            บันทึกหน้างาน
          </p>
          <div className="content-stretch flex items-center justify-center overflow-clip relative shrink-0 size-[40px]" data-node-id="9:514" data-name="btn/more">
            <div className="relative shrink-0 size-[22px]" data-node-id="9:515" data-name="Icon/more">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconMore} />
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-[1_0_0] flex-col gap-[10px] items-start min-h-px overflow-clip pb-[10px] px-[20px] relative w-full" data-node-id="9:520" data-name="body">
          <div className="bg-[var(--color\/sheet,#fbf8f2)] border border-[var(--color\/rule,#dcd3c2)] border-solid content-stretch flex flex-col gap-[4px] items-start overflow-clip px-[16px] py-[12px] relative rounded-[3px] shrink-0 w-full" data-node-id="9:521" data-name="sheet">
            <div className="[word-break:break-word] content-stretch flex gap-[8px] items-center not-italic overflow-clip relative shrink-0 w-full" data-node-id="9:522" data-name="Frame">
              <p className="flex-[1_0_0] font-['Trirong:Medium'] leading-[26px] min-w-px relative text-[17px] text-[color:var(--color\/ink,#1b2130)]" data-node-id="9:523">
                คุณสมชาย · บ้านพักสันทราย
              </p>
              <p className="font-['IBM_Plex_Mono:Medium'] leading-[18px] relative shrink-0 text-[12.5px] text-[color:var(--color\/ink-2,#474c57)] tracking-[0.125px] whitespace-nowrap" data-node-id="9:524">
                SV-2569-018
              </p>
            </div>
            <div className="content-stretch flex gap-[6px] items-center overflow-clip relative shrink-0 w-full" data-node-id="9:525" data-name="Frame">
              <div className="relative shrink-0 size-[16px]" data-node-id="9:527" data-name="Icon/pin">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconPin} />
              </div>
              <p className="[word-break:break-word] flex-[1_0_0] font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[20px] min-w-px not-italic relative text-[13px] text-[color:var(--color\/ink-2,#474c57)]" data-node-id="9:526">
                88/2 ม.5 ต.สันทรายหลวง อ.สันทราย เชียงใหม่
              </p>
            </div>
          </div>
          <div className="bg-[var(--color\/sheet,#fbf8f2)] border border-[var(--color\/rule,#dcd3c2)] border-solid content-stretch flex flex-col gap-[10px] items-start overflow-clip px-[16px] py-[12px] relative rounded-[3px] shrink-0 w-full" data-node-id="9:531" data-name="sheet">
            <div className="[word-break:break-word] border-[var(--color\/rule,#dcd3c2)] border-b border-solid content-stretch flex items-center leading-[18px] not-italic overflow-clip pb-[8px] relative shrink-0 text-[12px] text-[color:var(--color\/ink,#1b2130)] w-full" data-node-id="9:532" data-name="sheet head">
              <p className="flex-[1_0_0] font-['IBM_Plex_Sans_Thai_Looped:SemiBold'] min-w-px relative" data-node-id="9:533">
                รูปหน้างาน (6)
              </p>
              <p className="font-['IBM_Plex_Sans_Thai_Looped:Medium'] relative shrink-0 whitespace-nowrap" data-node-id="9:534">
                ดูทั้งหมด
              </p>
            </div>
            <div className="content-stretch flex gap-[8px] items-start overflow-clip relative shrink-0 w-full" data-node-id="9:535" data-name="Frame">
              <div className="bg-[var(--color\/ink,#1b2130)] content-stretch flex flex-[1_0_0] flex-col gap-[4px] h-[64px] items-center justify-center min-w-px overflow-clip relative rounded-[2px]" data-node-id="9:536" data-name="photo">
                <div className="relative shrink-0 size-[18px]" data-node-id="9:537" data-name="Icon/camera">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconCamera} />
                </div>
                <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/on-ink,#fbf8f2)] whitespace-nowrap" data-node-id="9:541">
                  ถ่ายรูป
                </p>
              </div>
              <div className="bg-[var(--color\/sunk,#e9e2d4)] border border-[var(--color\/rule,#dcd3c2)] border-solid content-stretch flex flex-[1_0_0] flex-col gap-[4px] h-[64px] items-center justify-center min-w-px overflow-clip relative rounded-[2px]" data-node-id="9:542" data-name="photo">
                <div className="relative shrink-0 size-[18px]" data-node-id="9:543" data-name="Icon/image">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconImage} />
                </div>
                <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink-2,#474c57)] whitespace-nowrap" data-node-id="9:547">
                  ห้องนั่งเล่น
                </p>
              </div>
              <div className="bg-[var(--color\/sunk,#e9e2d4)] border border-[var(--color\/rule,#dcd3c2)] border-solid content-stretch flex flex-[1_0_0] flex-col gap-[4px] h-[64px] items-center justify-center min-w-px overflow-clip relative rounded-[2px]" data-node-id="9:548" data-name="photo">
                <div className="relative shrink-0 size-[18px]" data-node-id="9:549" data-name="Icon/image">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconImage} />
                </div>
                <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink-2,#474c57)] whitespace-nowrap" data-node-id="9:553">
                  ระเบียง
                </p>
              </div>
              <div className="bg-[var(--color\/sunk,#e9e2d4)] border border-[var(--color\/rule,#dcd3c2)] border-solid content-stretch flex flex-[1_0_0] flex-col h-[64px] items-center justify-center min-w-px overflow-clip relative rounded-[2px]" data-node-id="9:554" data-name="photo">
                <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink-2,#474c57)] whitespace-nowrap" data-node-id="9:555">
                  +3
                </p>
              </div>
            </div>
          </div>
          <div className="bg-[var(--color\/sheet,#fbf8f2)] border border-[var(--color\/rule,#dcd3c2)] border-solid content-stretch flex flex-col items-start overflow-clip px-[16px] py-[12px] relative rounded-[3px] shrink-0 w-full" data-node-id="9:556" data-name="sheet">
            <div className="border-[var(--color\/rule,#dcd3c2)] border-b border-solid content-stretch flex items-center overflow-clip pb-[8px] relative shrink-0 w-full" data-node-id="9:557" data-name="sheet head">
              <p className="[word-break:break-word] flex-[1_0_0] font-['IBM_Plex_Sans_Thai_Looped:SemiBold'] leading-[18px] min-w-px not-italic relative text-[12px] text-[color:var(--color\/ink,#1b2130)]" data-node-id="9:558">
                รายการที่ต้องใช้
              </p>
            </div>
            <div className="border-[var(--color\/rule,#dcd3c2)] border-b border-solid content-stretch flex gap-[10px] items-center overflow-clip py-[7px] relative shrink-0 w-full" data-node-id="9:559" data-name="Frame">
              <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col items-start min-w-px not-italic overflow-clip relative whitespace-nowrap" data-node-id="9:560" data-name="Frame">
                <p className="font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[22px] relative shrink-0 text-[15px] text-[color:var(--color\/ink,#1b2130)]" data-node-id="9:561">
                  ไฟเส้น LED 2835 Warm
                </p>
                <p className="font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[18px] relative shrink-0 text-[12px] text-[color:var(--color\/ink-2,#474c57)]" data-node-id="9:562">
                  ม้วน (5 ม.) · รูป: ห้องนั่งเล่น
                </p>
              </div>
              <div className="bg-[var(--color\/paper,#f2ede3)] border border-[var(--color\/rule-strong,#b8ac97)] border-solid content-stretch flex items-center overflow-clip relative rounded-[2px] shrink-0" data-node-id="9:563" data-name="stepper">
                <div className="content-stretch flex items-center justify-center overflow-clip relative shrink-0 size-[30px]" data-node-id="9:569" data-name="Frame">
                  <div className="relative shrink-0 size-[16px]" data-node-id="9:566" data-name="Icon/minus">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconMinus} />
                  </div>
                </div>
                <div className="border-[var(--color\/rule,#dcd3c2)] border-l border-r border-solid content-stretch flex items-center justify-center overflow-clip relative shrink-0 size-[30px]" data-node-id="9:565" data-name="Frame">
                  <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[22px] not-italic relative shrink-0 text-[15px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="9:564">
                    2
                  </p>
                </div>
                <div className="content-stretch flex items-center justify-center overflow-clip relative shrink-0 size-[30px]" data-node-id="9:573" data-name="Frame">
                  <div className="relative shrink-0 size-[16px]" data-node-id="9:570" data-name="Icon/plus">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconPlus} />
                  </div>
                </div>
              </div>
            </div>
            <div className="border-[var(--color\/rule,#dcd3c2)] border-b border-solid content-stretch flex gap-[10px] items-center overflow-clip py-[7px] relative shrink-0 w-full" data-node-id="9:574" data-name="Frame">
              <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col items-start min-w-px not-italic overflow-clip relative whitespace-nowrap" data-node-id="9:575" data-name="Frame">
                <p className="font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[22px] relative shrink-0 text-[15px] text-[color:var(--color\/ink,#1b2130)]" data-node-id="9:576">
                  ไฟเส้น LED 2835 Warm
                </p>
                <p className="font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[18px] relative shrink-0 text-[12px] text-[color:var(--color\/ink-2,#474c57)]" data-node-id="9:577">
                  ม้วน (5 ม.) · รูป: ระเบียง
                </p>
              </div>
              <div className="bg-[var(--color\/paper,#f2ede3)] border border-[var(--color\/rule-strong,#b8ac97)] border-solid content-stretch flex items-center overflow-clip relative rounded-[2px] shrink-0" data-node-id="9:578" data-name="stepper">
                <div className="content-stretch flex items-center justify-center overflow-clip relative shrink-0 size-[30px]" data-node-id="9:584" data-name="Frame">
                  <div className="relative shrink-0 size-[16px]" data-node-id="9:581" data-name="Icon/minus">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconMinus} />
                  </div>
                </div>
                <div className="border-[var(--color\/rule,#dcd3c2)] border-l border-r border-solid content-stretch flex items-center justify-center overflow-clip relative shrink-0 size-[30px]" data-node-id="9:580" data-name="Frame">
                  <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[22px] not-italic relative shrink-0 text-[15px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="9:579">
                    2
                  </p>
                </div>
                <div className="content-stretch flex items-center justify-center overflow-clip relative shrink-0 size-[30px]" data-node-id="9:588" data-name="Frame">
                  <div className="relative shrink-0 size-[16px]" data-node-id="9:585" data-name="Icon/plus">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconPlus} />
                  </div>
                </div>
              </div>
            </div>
            <div className="border-[var(--color\/rule,#dcd3c2)] border-b border-solid content-stretch flex gap-[10px] items-center overflow-clip py-[7px] relative shrink-0 w-full" data-node-id="9:589" data-name="Frame">
              <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col items-start min-w-px not-italic overflow-clip relative whitespace-nowrap" data-node-id="9:590" data-name="Frame">
                <p className="font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[22px] relative shrink-0 text-[15px] text-[color:var(--color\/ink,#1b2130)]" data-node-id="9:591">
                  Controller WiFi 12V
                </p>
                <p className="font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[18px] relative shrink-0 text-[12px] text-[color:var(--color\/ink-2,#474c57)]" data-node-id="9:592">
                  ตัว · รูป: —
                </p>
              </div>
              <div className="bg-[var(--color\/paper,#f2ede3)] border border-[var(--color\/rule-strong,#b8ac97)] border-solid content-stretch flex items-center overflow-clip relative rounded-[2px] shrink-0" data-node-id="9:593" data-name="stepper">
                <div className="content-stretch flex items-center justify-center overflow-clip relative shrink-0 size-[30px]" data-node-id="9:599" data-name="Frame">
                  <div className="relative shrink-0 size-[16px]" data-node-id="9:596" data-name="Icon/minus">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconMinus} />
                  </div>
                </div>
                <div className="border-[var(--color\/rule,#dcd3c2)] border-l border-r border-solid content-stretch flex items-center justify-center overflow-clip relative shrink-0 size-[30px]" data-node-id="9:595" data-name="Frame">
                  <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[22px] not-italic relative shrink-0 text-[15px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="9:594">
                    2
                  </p>
                </div>
                <div className="content-stretch flex items-center justify-center overflow-clip relative shrink-0 size-[30px]" data-node-id="9:603" data-name="Frame">
                  <div className="relative shrink-0 size-[16px]" data-node-id="9:600" data-name="Icon/plus">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconPlus} />
                  </div>
                </div>
              </div>
            </div>
            <div className="border-[var(--color\/rule,#dcd3c2)] border-b border-solid content-stretch flex gap-[10px] items-center overflow-clip py-[7px] relative shrink-0 w-full" data-node-id="9:604" data-name="Frame">
              <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col items-start min-w-px not-italic overflow-clip relative whitespace-nowrap" data-node-id="9:605" data-name="Frame">
                <p className="font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[22px] relative shrink-0 text-[15px] text-[color:var(--color\/ink,#1b2130)]" data-node-id="9:606">
                  หม้อแปลง 12V 150W
                </p>
                <p className="font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[18px] relative shrink-0 text-[12px] text-[color:var(--color\/ink-2,#474c57)]" data-node-id="9:607">
                  ตัว · รูป: —
                </p>
              </div>
              <div className="bg-[var(--color\/paper,#f2ede3)] border border-[var(--color\/rule-strong,#b8ac97)] border-solid content-stretch flex items-center overflow-clip relative rounded-[2px] shrink-0" data-node-id="9:608" data-name="stepper">
                <div className="content-stretch flex items-center justify-center overflow-clip relative shrink-0 size-[30px]" data-node-id="9:614" data-name="Frame">
                  <div className="relative shrink-0 size-[16px]" data-node-id="9:611" data-name="Icon/minus">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconMinus} />
                  </div>
                </div>
                <div className="border-[var(--color\/rule,#dcd3c2)] border-l border-r border-solid content-stretch flex items-center justify-center overflow-clip relative shrink-0 size-[30px]" data-node-id="9:610" data-name="Frame">
                  <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[22px] not-italic relative shrink-0 text-[15px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="9:609">
                    2
                  </p>
                </div>
                <div className="content-stretch flex items-center justify-center overflow-clip relative shrink-0 size-[30px]" data-node-id="9:618" data-name="Frame">
                  <div className="relative shrink-0 size-[16px]" data-node-id="9:615" data-name="Icon/plus">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconPlus} />
                  </div>
                </div>
              </div>
            </div>
            <div className="content-stretch flex gap-[6px] items-center overflow-clip pt-[10px] relative shrink-0" data-node-id="9:619" data-name="Frame">
              <div className="relative shrink-0 size-[18px]" data-node-id="9:620" data-name="Icon/plus">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconPlus1} />
              </div>
              <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[22px] not-italic relative shrink-0 text-[15px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="9:623">
                เพิ่มรายการ
              </p>
            </div>
          </div>
          <div className="content-stretch flex flex-col gap-[4px] items-start overflow-clip relative shrink-0 w-full" data-node-id="9:624" data-name="Frame">
            <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink-2,#474c57)] whitespace-nowrap" data-node-id="9:627">
              หมายเหตุ
            </p>
            <div className="bg-[var(--color\/sheet,#fbf8f2)] border border-[var(--color\/rule,#dcd3c2)] border-solid content-stretch flex items-start overflow-clip px-[14px] py-[10px] relative rounded-[2px] shrink-0 w-full" data-node-id="9:625" data-name="Frame">
              <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[24px] not-italic relative shrink-0 text-[15px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="9:626">
                ฝ้าสูง 2.8 ม. ต้องเดินสายผ่านรางเดิม
              </p>
            </div>
          </div>
        </div>
        <div className="bg-[var(--color\/paper,#f2ede3)] border-[var(--color\/rule,#dcd3c2)] border-solid border-t content-stretch flex items-start overflow-clip pb-[20px] pt-[10px] px-[20px] relative shrink-0 w-full" data-node-id="9:628" data-name="footer">
          <Button className="bg-[var(--color\/ink,#1b2130)] content-stretch flex flex-[1_0_0] h-[52px] items-center justify-center min-w-px px-[20px] relative rounded-[3px]" label="บันทึกหน้างาน" />
        </div>
      </div>
    </div>
  );
}
