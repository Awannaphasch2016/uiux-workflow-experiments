const imgSystem = "https://www.figma.com/api/mcp/asset/6e481a6b-84c5-4268-8607-6bd0cb401667.svg";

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

export default function P101() {
  return (
    <div className="content-stretch flex flex-col gap-[4px] items-start relative size-full" data-node-id="8:268" data-name="P1-01 เข้าสู่ระบบ">
      <p className="[word-break:break-word] font-['IBM_Plex_Mono:Medium'] leading-[18px] not-italic relative shrink-0 text-[12.5px] text-[color:var(--color\/seal,#b03a24)] tracking-[0.125px] whitespace-nowrap" data-node-id="8:270">
        P1-01
      </p>
      <p className="[word-break:break-word] font-['Trirong:Medium'] leading-[30px] not-italic relative shrink-0 text-[20px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="8:271">
        เข้าสู่ระบบ
      </p>
      <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Regular'] h-[36px] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink-2,#474c57)] w-[390px]" data-node-id="8:269">
        NFR-03 · NFR-04 · สิทธิ์ 2 ระดับ (เจ้าของ/แอดมิน, พนักงาน)
      </p>
      <div className="h-[14px] relative shrink-0 w-[10px]" data-node-id="8:272" data-name="Frame" />
      <div className="bg-[var(--color\/paper,#f2ede3)] border border-[var(--color\/rule-strong,#b8ac97)] border-solid content-stretch flex flex-col h-[844px] items-start overflow-clip relative rounded-[6px] shrink-0 w-[390px]" data-node-id="8:273" data-name="Screen · P1-01">
        <StatusBar className="content-stretch flex h-[44px] items-center justify-between pl-[28px] pr-[24px] relative shrink-0 w-[390px]" />
        <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start min-h-px overflow-clip pb-[24px] pt-[56px] px-[28px] relative w-full" data-node-id="8:286" data-name="body">
          <div className="bg-[var(--color\/seal,#b03a24)] content-stretch flex items-center justify-center overflow-clip relative rounded-[3px] shrink-0 size-[52px]" data-node-id="8:287" data-name="seal monogram">
            <p className="[word-break:break-word] font-['Trirong:Medium'] leading-[30px] not-italic relative shrink-0 text-[20px] text-[color:var(--color\/on-ink,#fbf8f2)] whitespace-nowrap" data-node-id="8:288">
              BS
            </p>
          </div>
          <div className="[word-break:break-word] border-[var(--color\/ink,#1b2130)] border-b border-solid content-stretch flex flex-col items-start not-italic overflow-clip pb-[20px] relative shrink-0 w-full whitespace-nowrap" data-node-id="8:289" data-name="Frame">
            <p className="font-['IBM_Plex_Mono:Medium'] leading-[18px] relative shrink-0 text-[12.5px] text-[color:var(--color\/ink,#1b2130)] tracking-[0.125px]" data-node-id="8:290">
              Bank Studio · Luminos
            </p>
            <p className="font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[20px] relative shrink-0 text-[13px] text-[color:var(--color\/ink-2,#474c57)]" data-node-id="8:291">
              ระบบสต็อก ใบเสนอราคา และงานติดตั้ง
            </p>
          </div>
          <div className="[word-break:break-word] content-stretch flex flex-col gap-[2px] items-start not-italic overflow-clip pt-[8px] relative shrink-0 w-full whitespace-nowrap" data-node-id="8:292" data-name="Frame">
            <p className="font-['Trirong:SemiBold'] leading-[38px] relative shrink-0 text-[26px] text-[color:var(--color\/ink,#1b2130)]" data-node-id="8:293">
              ยินดีต้อนรับ
            </p>
            <p className="font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[24px] relative shrink-0 text-[15px] text-[color:var(--color\/ink-2,#474c57)]" data-node-id="8:294">
              เข้าสู่ระบบด้วยบัญชีที่เจ้าของร้านสร้างให้
            </p>
          </div>
          <div className="content-stretch flex flex-col gap-[4px] items-start overflow-clip relative shrink-0 w-full" data-node-id="8:295" data-name="field/ชื่อผู้ใช้">
            <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink-2,#474c57)] whitespace-nowrap" data-node-id="8:298">
              ชื่อผู้ใช้
            </p>
            <div className="bg-[var(--color\/sheet,#fbf8f2)] border border-[var(--color\/rule,#dcd3c2)] border-solid content-stretch flex h-[46px] items-center overflow-clip px-[14px] relative rounded-[2px] shrink-0 w-full" data-node-id="8:296" data-name="Frame">
              <p className="[word-break:break-word] font-['IBM_Plex_Mono:Medium'] leading-[18px] not-italic relative shrink-0 text-[12.5px] text-[color:var(--color\/ink,#1b2130)] tracking-[0.125px] whitespace-nowrap" data-node-id="8:297">
                banky.owner
              </p>
            </div>
          </div>
          <div className="content-stretch flex flex-col gap-[4px] items-start overflow-clip relative shrink-0 w-full" data-node-id="8:299" data-name="field/รหัสผ่าน">
            <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink-2,#474c57)] whitespace-nowrap" data-node-id="8:302">
              รหัสผ่าน
            </p>
            <div className="bg-[var(--color\/sheet,#fbf8f2)] border border-[var(--color\/rule,#dcd3c2)] border-solid content-stretch flex h-[46px] items-center overflow-clip px-[14px] relative rounded-[2px] shrink-0 w-full" data-node-id="8:300" data-name="Frame">
              <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[24px] not-italic relative shrink-0 text-[15px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="8:301">
                ••••••••
              </p>
            </div>
          </div>
          <Button className="bg-[var(--color\/ink,#1b2130)] content-stretch flex h-[52px] items-center justify-center px-[20px] relative rounded-[3px] shrink-0 w-full" label="เข้าสู่ระบบ" />
          <div className="[word-break:break-word] border-[var(--color\/rule-strong,#b8ac97)] border-l-2 border-solid content-stretch flex flex-col gap-[4px] items-start not-italic overflow-clip pl-[12px] py-[2px] relative shrink-0 w-full" data-node-id="8:305" data-name="permissions">
            <p className="font-['IBM_Plex_Sans_Thai_Looped:SemiBold'] leading-[18px] relative shrink-0 text-[12px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="8:307">
              สิทธิ์ผู้ใช้
            </p>
            <div className="font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[0] min-w-full relative shrink-0 text-[13px] text-[color:var(--color\/ink-2,#474c57)] w-[min-content]" data-node-id="8:306">
              <p className="leading-[20px] mb-0">เจ้าของ/แอดมิน: เห็นต้นทุน กำไร มูลค่าสต็อก</p>
              <p className="leading-[20px]">พนักงาน: บันทึกเข้า-ออก และยอดขายเท่านั้น</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
