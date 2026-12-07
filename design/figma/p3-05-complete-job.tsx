const imgSystem = "https://www.figma.com/api/mcp/asset/416397b3-40cd-4122-98c3-33144642f723.svg";
const imgIconBack = "https://www.figma.com/api/mcp/asset/ee6757b3-8277-4312-92b4-16454160dc1d.svg";
const imgIconMore = "https://www.figma.com/api/mcp/asset/4a918f4e-00a4-41d7-91c6-419819ac8bbe.svg";
const imgIconImage = "https://www.figma.com/api/mcp/asset/6a950641-2cb2-4f5d-895e-a4832c03795f.svg";
const imgIconCamera = "https://www.figma.com/api/mcp/asset/13e83a3e-e835-453c-a063-7fc4a56e8161.svg";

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

type TagProps = {
  className?: string;
  label?: string;
  tone?: "Neutral";
};

function Tag({ className, label = "มี VAT", tone = "Neutral" }: TagProps) {
  return (
    <div className={className || "border border-[var(--color\\/rule-strong,#b8ac97)] border-solid content-stretch flex items-start px-[7px] py-px relative rounded-[2px]"} data-node-id="2:110">
      <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink-2,#474c57)] whitespace-nowrap" data-node-id="2:111">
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

export default function P305Luminos() {
  return (
    <div className="content-stretch flex flex-col gap-[4px] items-start relative size-full" data-node-id="9:812" data-name="P3-05 ปิดงาน + ตัดสต็อก Luminos">
      <p className="[word-break:break-word] font-['IBM_Plex_Mono:Medium'] leading-[18px] not-italic relative shrink-0 text-[12.5px] text-[color:var(--color\/seal,#b03a24)] tracking-[0.125px] whitespace-nowrap" data-node-id="9:814">
        P3-05
      </p>
      <p className="[word-break:break-word] font-['Trirong:Medium'] leading-[30px] not-italic relative shrink-0 text-[20px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="9:815">
        ปิดงาน + ตัดสต็อก Luminos
      </p>
      <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Regular'] h-[36px] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink-2,#474c57)] w-[390px]" data-node-id="9:813">
        SRV-06 · ตัดสต็อกอัตโนมัติจากสินค้าในใบงานเมื่อติดตั้งเสร็จ
      </p>
      <div className="h-[14px] relative shrink-0 w-[10px]" data-node-id="9:816" data-name="Frame" />
      <div className="bg-[var(--color\/paper,#f2ede3)] border border-[var(--color\/rule-strong,#b8ac97)] border-solid content-stretch flex flex-col h-[844px] items-start overflow-clip relative rounded-[6px] shrink-0 w-[390px]" data-node-id="9:817" data-name="Screen · P3-05">
        <StatusBar className="content-stretch flex h-[44px] items-center justify-between pl-[28px] pr-[24px] relative shrink-0 w-[390px]" />
        <div className="content-stretch flex gap-[4px] items-center overflow-clip pb-[6px] pt-[2px] px-[8px] relative shrink-0 w-full" data-node-id="9:830" data-name="header">
          <div className="content-stretch flex items-center justify-center overflow-clip relative shrink-0 size-[40px]" data-node-id="9:832" data-name="btn/back">
            <div className="relative shrink-0 size-[22px]" data-node-id="9:833" data-name="Icon/back">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconBack} />
            </div>
          </div>
          <p className="[word-break:break-word] flex-[1_0_0] font-['Trirong:Medium'] leading-[30px] min-w-px not-italic relative text-[20px] text-[color:var(--color\/ink,#1b2130)]" data-node-id="9:831">
            ปิดงาน JB-2569-041
          </p>
          <div className="content-stretch flex items-center justify-center overflow-clip relative shrink-0 size-[40px]" data-node-id="9:836" data-name="btn/more">
            <div className="relative shrink-0 size-[22px]" data-node-id="9:837" data-name="Icon/more">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconMore} />
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-[1_0_0] flex-col gap-[10px] items-start min-h-px overflow-clip pb-[10px] px-[20px] relative w-full" data-node-id="9:842" data-name="body">
          <div className="bg-[var(--color\/sheet,#fbf8f2)] border border-[var(--color\/rule,#dcd3c2)] border-solid content-stretch flex flex-col gap-[10px] items-start overflow-clip px-[16px] py-[12px] relative rounded-[3px] shrink-0 w-full" data-node-id="9:843" data-name="sheet">
            <div className="border-[var(--color\/rule,#dcd3c2)] border-b border-solid content-stretch flex items-center overflow-clip pb-[8px] relative shrink-0 w-full" data-node-id="9:844" data-name="sheet head">
              <p className="[word-break:break-word] flex-[1_0_0] font-['IBM_Plex_Sans_Thai_Looped:SemiBold'] leading-[18px] min-w-px not-italic relative text-[12px] text-[color:var(--color\/ink,#1b2130)]" data-node-id="9:845">
                รูปหลังติดตั้ง
              </p>
            </div>
            <div className="content-stretch flex gap-[8px] items-start overflow-clip relative shrink-0 w-full" data-node-id="9:846" data-name="Frame">
              <div className="bg-[var(--color\/sunk,#e9e2d4)] border border-[var(--color\/rule,#dcd3c2)] border-solid content-stretch flex flex-[1_0_0] flex-col gap-[4px] h-[96px] items-center justify-center min-w-px overflow-clip relative rounded-[2px]" data-node-id="9:847" data-name="photo">
                <div className="relative shrink-0 size-[18px]" data-node-id="9:848" data-name="Icon/image">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconImage} />
                </div>
                <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink-2,#474c57)] whitespace-nowrap" data-node-id="9:852">
                  ห้องนั่งเล่น
                </p>
              </div>
              <div className="bg-[var(--color\/sunk,#e9e2d4)] border border-[var(--color\/rule,#dcd3c2)] border-solid content-stretch flex flex-[1_0_0] flex-col gap-[4px] h-[96px] items-center justify-center min-w-px overflow-clip relative rounded-[2px]" data-node-id="9:853" data-name="photo">
                <div className="relative shrink-0 size-[18px]" data-node-id="9:854" data-name="Icon/image">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconImage} />
                </div>
                <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink-2,#474c57)] whitespace-nowrap" data-node-id="9:858">
                  ระเบียง
                </p>
              </div>
              <div className="bg-[var(--color\/sunk,#e9e2d4)] border border-[var(--color\/rule,#dcd3c2)] border-solid content-stretch flex flex-col gap-[4px] h-[96px] items-center justify-center overflow-clip relative rounded-[2px] shrink-0 w-[56px]" data-node-id="9:859" data-name="photo">
                <div className="relative shrink-0 size-[18px]" data-node-id="9:860" data-name="Icon/camera">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconCamera} />
                </div>
                <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink-2,#474c57)] whitespace-nowrap" data-node-id="9:864">
                  ​
                </p>
              </div>
            </div>
          </div>
          <div className="bg-[var(--color\/sheet,#fbf8f2)] border border-[var(--color\/rule,#dcd3c2)] border-solid content-stretch flex flex-col items-start overflow-clip px-[16px] py-[12px] relative rounded-[3px] shrink-0 w-full" data-node-id="9:865" data-name="sheet">
            <div className="border-[var(--color\/rule,#dcd3c2)] border-b border-solid content-stretch flex items-center overflow-clip pb-[8px] relative shrink-0 w-full" data-node-id="9:868" data-name="sheet head">
              <p className="[word-break:break-word] flex-[1_0_0] font-['IBM_Plex_Sans_Thai_Looped:SemiBold'] leading-[18px] min-w-px not-italic relative text-[12px] text-[color:var(--color\/ink,#1b2130)]" data-node-id="9:869">
                สินค้าที่จะตัดสต็อก
              </p>
              <Tag className="border border-[var(--color\/rule-strong,#b8ac97)] border-solid content-stretch flex items-start px-[7px] py-px relative rounded-[2px] shrink-0" label="คลัง Luminos" />
            </div>
            <div className="[word-break:break-word] border-[var(--color\/rule,#dcd3c2)] border-b border-solid content-stretch flex gap-[10px] items-center overflow-clip py-[9px] relative shrink-0 w-full whitespace-nowrap" data-node-id="9:870" data-name="Frame">
              <div className="content-stretch flex flex-[1_0_0] flex-col items-start min-w-px overflow-clip relative" data-node-id="9:871" data-name="Frame">
                <p className="font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[22px] not-italic relative shrink-0 text-[15px] text-[color:var(--color\/ink,#1b2130)]" data-node-id="9:872">
                  ไฟเส้น LED 2835 Warm 5 ม.
                </p>
                <p className="font-['IBM_Plex_Mono:Regular'] font-normal leading-[16px] relative shrink-0 text-[11.5px] text-[color:var(--color\/ink-2,#474c57)] tracking-[0.23px]" data-node-id="9:873" style={{ fontVariationSettings: '"wdth" 100' }}>
                  คงเหลือ 18 → 14
                </p>
              </div>
              <p className="font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[24px] not-italic relative shrink-0 text-[17px] text-[color:var(--color\/ink,#1b2130)]" data-node-id="9:874">
                −4 ม้วน
              </p>
            </div>
            <div className="[word-break:break-word] border-[var(--color\/rule,#dcd3c2)] border-b border-solid content-stretch flex gap-[10px] items-center overflow-clip py-[9px] relative shrink-0 w-full whitespace-nowrap" data-node-id="9:875" data-name="Frame">
              <div className="content-stretch flex flex-[1_0_0] flex-col items-start min-w-px overflow-clip relative" data-node-id="9:876" data-name="Frame">
                <p className="font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[22px] not-italic relative shrink-0 text-[15px] text-[color:var(--color\/ink,#1b2130)]" data-node-id="9:877">
                  Controller WiFi 12V
                </p>
                <p className="font-['IBM_Plex_Mono:Regular'] font-normal leading-[16px] relative shrink-0 text-[11.5px] text-[color:var(--color\/ink-2,#474c57)] tracking-[0.23px]" data-node-id="9:878" style={{ fontVariationSettings: '"wdth" 100' }}>
                  คงเหลือ 9 → 7
                </p>
              </div>
              <p className="font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[24px] not-italic relative shrink-0 text-[17px] text-[color:var(--color\/ink,#1b2130)]" data-node-id="9:879">
                −2 ตัว
              </p>
            </div>
            <div className="[word-break:break-word] content-stretch flex gap-[10px] items-center overflow-clip py-[9px] relative shrink-0 w-full whitespace-nowrap" data-node-id="9:880" data-name="Frame">
              <div className="content-stretch flex flex-[1_0_0] flex-col items-start min-w-px overflow-clip relative" data-node-id="9:881" data-name="Frame">
                <p className="font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[22px] not-italic relative shrink-0 text-[15px] text-[color:var(--color\/ink,#1b2130)]" data-node-id="9:882">
                  หม้อแปลง 12V 150W
                </p>
                <p className="font-['IBM_Plex_Mono:Regular'] font-normal leading-[16px] relative shrink-0 text-[11.5px] text-[color:var(--color\/ink-2,#474c57)] tracking-[0.23px]" data-node-id="9:883" style={{ fontVariationSettings: '"wdth" 100' }}>
                  คงเหลือ 6 → 4
                </p>
              </div>
              <p className="font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[24px] not-italic relative shrink-0 text-[17px] text-[color:var(--color\/ink,#1b2130)]" data-node-id="9:884">
                −2 ตัว
              </p>
            </div>
          </div>
          <div className="content-stretch flex flex-col gap-[4px] items-start overflow-clip relative shrink-0 w-full" data-node-id="9:885" data-name="Frame">
            <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink-2,#474c57)] whitespace-nowrap" data-node-id="9:888">
              หมายเหตุปิดงาน
            </p>
            <div className="bg-[var(--color\/sheet,#fbf8f2)] border border-[var(--color\/rule,#dcd3c2)] border-solid content-stretch flex items-start overflow-clip px-[14px] py-[10px] relative rounded-[2px] shrink-0 w-full" data-node-id="9:886" data-name="Frame">
              <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[24px] not-italic relative shrink-0 text-[15px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="9:887">
                ใช้ไฟเส้นตามแผน ไม่มีของเหลือ
              </p>
            </div>
          </div>
        </div>
        <div className="bg-[var(--color\/paper,#f2ede3)] border-[var(--color\/rule,#dcd3c2)] border-solid border-t content-stretch flex items-start overflow-clip pb-[20px] pt-[10px] px-[20px] relative shrink-0 w-full" data-node-id="9:889" data-name="footer">
          <Button className="bg-[var(--color\/ink,#1b2130)] content-stretch flex flex-[1_0_0] h-[52px] items-center justify-center min-w-px px-[20px] relative rounded-[3px]" label="ปิดงานและตัดสต็อก" />
        </div>
      </div>
    </div>
  );
}
