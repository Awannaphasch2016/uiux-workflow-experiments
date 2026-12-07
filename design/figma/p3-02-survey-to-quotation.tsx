const imgSystem = "https://www.figma.com/api/mcp/asset/ebb788eb-c400-40fe-8080-749d61c44876.svg";
const imgIconBack = "https://www.figma.com/api/mcp/asset/402b42f9-0ee6-4d4a-8425-18f3ebbd8b27.svg";
const imgIconMore = "https://www.figma.com/api/mcp/asset/6f0476c9-7c82-4b3f-9d5a-cf7b4d502374.svg";
const imgIconPin = "https://www.figma.com/api/mcp/asset/9387a259-4e1e-43e3-add9-f7e942f71fc9.svg";
const imgIconImage = "https://www.figma.com/api/mcp/asset/0bd93c16-8e52-4892-9f24-3c31794174d6.svg";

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

export default function P302() {
  return (
    <div className="content-stretch flex flex-col gap-[4px] items-start relative size-full" data-node-id="9:631" data-name="P3-02 สรุปหน้างาน → ใบเสนอราคา">
      <p className="[word-break:break-word] font-['IBM_Plex_Mono:Medium'] leading-[18px] not-italic relative shrink-0 text-[12.5px] text-[color:var(--color\/seal,#b03a24)] tracking-[0.125px] whitespace-nowrap" data-node-id="9:633">
        P3-02
      </p>
      <p className="[word-break:break-word] font-['Trirong:Medium'] leading-[30px] not-italic relative shrink-0 text-[20px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="9:634">
        สรุปหน้างาน → ใบเสนอราคา
      </p>
      <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Regular'] h-[36px] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink-2,#474c57)] w-[390px]" data-node-id="9:632">
        SRV-02 · SRV-03 · รวมจำนวนตามประเภทอัตโนมัติ แปลงเป็นใบเสนอราคาในคลิกเดียว
      </p>
      <div className="h-[14px] relative shrink-0 w-[10px]" data-node-id="9:635" data-name="Frame" />
      <div className="bg-[var(--color\/paper,#f2ede3)] border border-[var(--color\/rule-strong,#b8ac97)] border-solid content-stretch flex flex-col h-[844px] items-start overflow-clip relative rounded-[6px] shrink-0 w-[390px]" data-node-id="9:636" data-name="Screen · P3-02">
        <StatusBar className="content-stretch flex h-[44px] items-center justify-between pl-[28px] pr-[24px] relative shrink-0 w-[390px]" />
        <div className="content-stretch flex gap-[4px] items-center overflow-clip pb-[6px] pt-[2px] px-[8px] relative shrink-0 w-full" data-node-id="9:649" data-name="header">
          <div className="content-stretch flex items-center justify-center overflow-clip relative shrink-0 size-[40px]" data-node-id="9:651" data-name="btn/back">
            <div className="relative shrink-0 size-[22px]" data-node-id="9:652" data-name="Icon/back">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconBack} />
            </div>
          </div>
          <p className="[word-break:break-word] flex-[1_0_0] font-['Trirong:Medium'] leading-[30px] min-w-px not-italic relative text-[20px] text-[color:var(--color\/ink,#1b2130)]" data-node-id="9:650">
            สรุปหน้างาน
          </p>
          <div className="content-stretch flex items-center justify-center overflow-clip relative shrink-0 size-[40px]" data-node-id="9:655" data-name="btn/more">
            <div className="relative shrink-0 size-[22px]" data-node-id="9:656" data-name="Icon/more">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconMore} />
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-[1_0_0] flex-col gap-[10px] items-start min-h-px overflow-clip pb-[10px] px-[20px] relative w-full" data-node-id="9:661" data-name="body">
          <div className="bg-[var(--color\/sheet,#fbf8f2)] border border-[var(--color\/rule,#dcd3c2)] border-solid content-stretch flex flex-col gap-[4px] items-start overflow-clip px-[16px] py-[12px] relative rounded-[3px] shrink-0 w-full" data-node-id="9:662" data-name="sheet">
            <div className="[word-break:break-word] content-stretch flex gap-[8px] items-center not-italic overflow-clip relative shrink-0 w-full" data-node-id="9:663" data-name="Frame">
              <p className="flex-[1_0_0] font-['Trirong:Medium'] leading-[26px] min-w-px relative text-[17px] text-[color:var(--color\/ink,#1b2130)]" data-node-id="9:664">
                คุณสมชาย · บ้านพักสันทราย
              </p>
              <p className="font-['IBM_Plex_Mono:Medium'] leading-[18px] relative shrink-0 text-[12.5px] text-[color:var(--color\/ink-2,#474c57)] tracking-[0.125px] whitespace-nowrap" data-node-id="9:665">
                SV-2569-018
              </p>
            </div>
            <div className="content-stretch flex gap-[6px] items-center overflow-clip relative shrink-0 w-full" data-node-id="9:666" data-name="Frame">
              <div className="relative shrink-0 size-[16px]" data-node-id="9:668" data-name="Icon/pin">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconPin} />
              </div>
              <p className="[word-break:break-word] flex-[1_0_0] font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[20px] min-w-px not-italic relative text-[13px] text-[color:var(--color\/ink-2,#474c57)]" data-node-id="9:667">
                88/2 ม.5 ต.สันทรายหลวง อ.สันทราย เชียงใหม่
              </p>
            </div>
          </div>
          <div className="[word-break:break-word] bg-[var(--color\/sheet,#fbf8f2)] border border-[var(--color\/rule,#dcd3c2)] border-solid content-stretch flex flex-col items-start not-italic overflow-clip px-[16px] py-[12px] relative rounded-[3px] shrink-0 w-full" data-node-id="9:672" data-name="sheet">
            <div className="border-[var(--color\/rule,#dcd3c2)] border-b border-solid content-stretch flex items-center leading-[18px] overflow-clip pb-[8px] relative shrink-0 text-[12px] w-full" data-node-id="9:673" data-name="sheet head">
              <p className="flex-[1_0_0] font-['IBM_Plex_Sans_Thai_Looped:SemiBold'] min-w-px relative text-[color:var(--color\/ink,#1b2130)]" data-node-id="9:674">
                รวมตามประเภท (อัตโนมัติ)
              </p>
              <p className="font-['IBM_Plex_Sans_Thai_Looped:Medium'] relative shrink-0 text-[color:var(--color\/ink-2,#474c57)] whitespace-nowrap" data-node-id="9:675">
                3 ประเภท
              </p>
            </div>
            <div className="border-[var(--color\/rule,#dcd3c2)] border-b border-solid content-stretch flex gap-[10px] items-center overflow-clip py-[9px] relative shrink-0 w-full whitespace-nowrap" data-node-id="9:676" data-name="Frame">
              <div className="content-stretch flex flex-[1_0_0] flex-col items-start min-w-px overflow-clip relative" data-node-id="9:677" data-name="Frame">
                <p className="font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[22px] relative shrink-0 text-[15px] text-[color:var(--color\/ink,#1b2130)]" data-node-id="9:678">
                  ไฟเส้น LED 2835 Warm
                </p>
                <p className="font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[18px] relative shrink-0 text-[12px] text-[color:var(--color\/ink-2,#474c57)]" data-node-id="9:679">
                  รวม 20 ม. · ห้องนั่งเล่น 2 + ระเบียง 2
                </p>
              </div>
              <p className="font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[24px] relative shrink-0 text-[17px] text-[color:var(--color\/ink,#1b2130)]" data-node-id="9:680">
                4 ม้วน
              </p>
            </div>
            <div className="border-[var(--color\/rule,#dcd3c2)] border-b border-solid content-stretch flex gap-[10px] items-center overflow-clip py-[9px] relative shrink-0 w-full whitespace-nowrap" data-node-id="9:681" data-name="Frame">
              <div className="content-stretch flex flex-[1_0_0] flex-col items-start min-w-px overflow-clip relative" data-node-id="9:682" data-name="Frame">
                <p className="font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[22px] relative shrink-0 text-[15px] text-[color:var(--color\/ink,#1b2130)]" data-node-id="9:683">
                  Controller WiFi 12V
                </p>
                <p className="font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[18px] relative shrink-0 text-[12px] text-[color:var(--color\/ink-2,#474c57)]" data-node-id="9:684">
                  จาก 1 รายการ
                </p>
              </div>
              <p className="font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[24px] relative shrink-0 text-[17px] text-[color:var(--color\/ink,#1b2130)]" data-node-id="9:685">
                2 ตัว
              </p>
            </div>
            <div className="content-stretch flex gap-[10px] items-center overflow-clip py-[9px] relative shrink-0 w-full whitespace-nowrap" data-node-id="9:686" data-name="Frame">
              <div className="content-stretch flex flex-[1_0_0] flex-col items-start min-w-px overflow-clip relative" data-node-id="9:687" data-name="Frame">
                <p className="font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[22px] relative shrink-0 text-[15px] text-[color:var(--color\/ink,#1b2130)]" data-node-id="9:688">
                  หม้อแปลง 12V 150W
                </p>
                <p className="font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[18px] relative shrink-0 text-[12px] text-[color:var(--color\/ink-2,#474c57)]" data-node-id="9:689">
                  จาก 1 รายการ
                </p>
              </div>
              <p className="font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[24px] relative shrink-0 text-[17px] text-[color:var(--color\/ink,#1b2130)]" data-node-id="9:690">
                2 ตัว
              </p>
            </div>
          </div>
          <div className="bg-[var(--color\/sheet,#fbf8f2)] border border-[var(--color\/rule,#dcd3c2)] border-solid content-stretch flex flex-col gap-[10px] items-start overflow-clip px-[16px] py-[12px] relative rounded-[3px] shrink-0 w-full" data-node-id="9:691" data-name="sheet">
            <div className="border-[var(--color\/rule,#dcd3c2)] border-b border-solid content-stretch flex items-center overflow-clip pb-[8px] relative shrink-0 w-full" data-node-id="9:692" data-name="sheet head">
              <p className="[word-break:break-word] flex-[1_0_0] font-['IBM_Plex_Sans_Thai_Looped:SemiBold'] leading-[18px] min-w-px not-italic relative text-[12px] text-[color:var(--color\/ink,#1b2130)]" data-node-id="9:693">
                รูปที่จับคู่กับรายการ
              </p>
            </div>
            <div className="content-stretch flex gap-[8px] items-start overflow-clip relative shrink-0 w-full" data-node-id="9:694" data-name="Frame">
              <div className="bg-[var(--color\/sunk,#e9e2d4)] border border-[var(--color\/rule,#dcd3c2)] border-solid content-stretch flex flex-[1_0_0] flex-col gap-[4px] h-[70px] items-center justify-center min-w-px overflow-clip relative rounded-[2px]" data-node-id="9:695" data-name="photo">
                <div className="relative shrink-0 size-[18px]" data-node-id="9:696" data-name="Icon/image">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconImage} />
                </div>
                <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink-2,#474c57)] whitespace-nowrap" data-node-id="9:700">
                  ไฟเส้น ×2
                </p>
              </div>
              <div className="bg-[var(--color\/sunk,#e9e2d4)] border border-[var(--color\/rule,#dcd3c2)] border-solid content-stretch flex flex-[1_0_0] flex-col gap-[4px] h-[70px] items-center justify-center min-w-px overflow-clip relative rounded-[2px]" data-node-id="9:701" data-name="photo">
                <div className="relative shrink-0 size-[18px]" data-node-id="9:702" data-name="Icon/image">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconImage} />
                </div>
                <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink-2,#474c57)] whitespace-nowrap" data-node-id="9:706">
                  ไฟเส้น ×2
                </p>
              </div>
              <div className="bg-[var(--color\/sunk,#e9e2d4)] border border-[var(--color\/rule,#dcd3c2)] border-solid content-stretch flex flex-[1_0_0] flex-col gap-[4px] h-[70px] items-center justify-center min-w-px overflow-clip relative rounded-[2px]" data-node-id="9:707" data-name="photo">
                <div className="relative shrink-0 size-[18px]" data-node-id="9:708" data-name="Icon/image">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconImage} />
                </div>
                <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink-2,#474c57)] whitespace-nowrap" data-node-id="9:712">
                  Controller
                </p>
              </div>
              <div className="bg-[var(--color\/sunk,#e9e2d4)] border border-[var(--color\/rule,#dcd3c2)] border-solid content-stretch flex flex-[1_0_0] flex-col gap-[4px] h-[70px] items-center justify-center min-w-px overflow-clip relative rounded-[2px]" data-node-id="9:713" data-name="photo">
                <div className="relative shrink-0 size-[18px]" data-node-id="9:714" data-name="Icon/image">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconImage} />
                </div>
                <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink-2,#474c57)] whitespace-nowrap" data-node-id="9:718">
                  หม้อแปลง
                </p>
              </div>
            </div>
          </div>
          <div className="border-[var(--color\/ink,#1b2130)] border-l-2 border-solid content-stretch flex items-start overflow-clip pl-[10px] py-[2px] relative shrink-0 w-full" data-node-id="9:719" data-name="margin note">
            <p className="[word-break:break-word] flex-[1_0_0] font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[20px] min-w-px not-italic relative text-[13px] text-[color:var(--color\/ink-2,#474c57)]" data-node-id="9:720">
              ดึงราคาจากสต็อก Luminos และสร้างส่วนค่าติดตั้งให้อัตโนมัติ
            </p>
          </div>
        </div>
        <div className="bg-[var(--color\/paper,#f2ede3)] border-[var(--color\/rule,#dcd3c2)] border-solid border-t content-stretch flex gap-[10px] items-start overflow-clip pb-[20px] pt-[10px] px-[20px] relative shrink-0 w-full" data-node-id="9:721" data-name="footer">
          <Button className="bg-[var(--color\/sheet,#fbf8f2)] border border-[var(--color\/rule-strong,#b8ac97)] border-solid content-stretch flex flex-[1_0_0] h-[52px] items-center justify-center min-w-px px-[20px] relative rounded-[3px]" kind="Secondary" label="สร้างใบงาน" />
          <Button className="bg-[var(--color\/ink,#1b2130)] content-stretch flex flex-[1_0_0] h-[52px] items-center justify-center min-w-px px-[20px] relative rounded-[3px]" label="แปลงเป็นใบเสนอราคา" />
        </div>
      </div>
    </div>
  );
}
