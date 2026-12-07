const imgIcon = "https://www.figma.com/api/mcp/asset/93e4f5b6-f001-44d6-9db6-0764d52b40c9.svg";
const imgIcon1 = "https://www.figma.com/api/mcp/asset/8b3a63d7-a043-4333-94b6-841d48d2f7aa.svg";
const imgIcon2 = "https://www.figma.com/api/mcp/asset/4d94706d-5de3-47ac-89c6-246c053e898a.svg";
const imgIcon3 = "https://www.figma.com/api/mcp/asset/51f3bf05-d3b4-49f5-be48-f5f5fb7c7bea.svg";
const imgIcon4 = "https://www.figma.com/api/mcp/asset/38f576cf-4d5d-4ac2-b325-b05a6399f4ca.svg";
const imgSystem = "https://www.figma.com/api/mcp/asset/5881605d-f454-40f7-9f4b-25b1b79291fc.svg";
const imgIconStore = "https://www.figma.com/api/mcp/asset/0f7e9362-46cc-408b-ad61-33abffcf7af9.svg";
const imgIconChevron = "https://www.figma.com/api/mcp/asset/cb79991d-3181-427f-acc7-8aa697446e2c.svg";
const imgIconScan = "https://www.figma.com/api/mcp/asset/be603d30-741b-411d-bdae-2390c87ebaf6.svg";
const imgIconDownload = "https://www.figma.com/api/mcp/asset/a975e465-e6b4-4eaa-b7a8-9fa38d9d85dc.svg";
const imgIconTag = "https://www.figma.com/api/mcp/asset/f3c111b0-0080-4c01-8c3f-b69131a0a1e8.svg";
const imgIconQr = "https://www.figma.com/api/mcp/asset/105a9a5f-4894-4e10-b152-27c905db3a6c.svg";
const imgIconImage = "https://www.figma.com/api/mcp/asset/3f635e8e-9fe8-4e1b-b0e8-9138d19a9216.svg";

function Seal({ className }: { className?: string }) {
  return <div className={className || "bg-[var(--color\\/seal,#b03a24)] relative size-[6px]"} data-node-id="2:86" data-name="Seal" />;
}

type NavBarProps = {
  className?: string;
  active?: "Home";
};

function NavBar({ className, active = "Home" }: NavBarProps) {
  return (
    <div className={className || "bg-[var(--color\\/sheet,#fbf8f2)] border-[var(--color\\/rule,#dcd3c2)] border-solid border-t content-stretch flex h-[78px] items-start pb-[16px] px-[8px] relative w-[390px]"} data-node-id="2:142">
      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[4px] h-full items-center min-w-px overflow-clip relative" data-node-id="2:143" data-name="item/Home">
        <div className="content-stretch flex flex-col h-[10px] items-center overflow-clip relative shrink-0 w-[24px]" data-node-id="2:145" data-name="mark">
          <Seal className="bg-[var(--color\/seal,#b03a24)] relative shrink-0 size-[6px]" />
        </div>
        <div className="relative shrink-0 size-[24px]" data-node-id="2:146" data-name="icon">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon} />
        </div>
        <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="2:149">
          หน้าหลัก
        </p>
      </div>
      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[4px] h-full items-center min-w-px overflow-clip relative" data-node-id="2:150" data-name="item/Products">
        <div className="content-stretch flex flex-col h-[10px] items-center overflow-clip relative shrink-0 w-[24px]" data-node-id="2:152" data-name="mark" />
        <div className="relative shrink-0 size-[24px]" data-node-id="2:153" data-name="icon">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon1} />
        </div>
        <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink-3,#6c695f)] whitespace-nowrap" data-node-id="2:156">
          สินค้า
        </p>
      </div>
      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[4px] h-full items-center min-w-px overflow-clip relative" data-node-id="2:157" data-name="item/Scan">
        <div className="content-stretch flex flex-col h-[10px] items-center overflow-clip relative shrink-0 w-[24px]" data-node-id="2:159" data-name="mark" />
        <div className="relative shrink-0 size-[24px]" data-node-id="2:160" data-name="icon">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon2} />
        </div>
        <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink-3,#6c695f)] whitespace-nowrap" data-node-id="2:163">
          สแกน
        </p>
      </div>
      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[4px] h-full items-center min-w-px overflow-clip relative" data-node-id="2:164" data-name="item/Docs">
        <div className="content-stretch flex flex-col h-[10px] items-center overflow-clip relative shrink-0 w-[24px]" data-node-id="2:166" data-name="mark" />
        <div className="relative shrink-0 size-[24px]" data-node-id="2:167" data-name="icon">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon3} />
        </div>
        <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink-3,#6c695f)] whitespace-nowrap" data-node-id="2:170">
          เอกสาร
        </p>
      </div>
      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[4px] h-full items-center min-w-px overflow-clip relative" data-node-id="2:171" data-name="item/Reports">
        <div className="content-stretch flex flex-col h-[10px] items-center overflow-clip relative shrink-0 w-[24px]" data-node-id="2:173" data-name="mark" />
        <div className="relative shrink-0 size-[24px]" data-node-id="2:174" data-name="icon">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon4} />
        </div>
        <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink-3,#6c695f)] whitespace-nowrap" data-node-id="2:177">
          รายงาน
        </p>
      </div>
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

export default function P103BankStudio() {
  return (
    <div className="content-stretch flex flex-col gap-[4px] items-start relative size-full" data-node-id="8:308" data-name="P1-03 หน้าหลัก — Bank Studio">
      <p className="[word-break:break-word] font-['IBM_Plex_Mono:Medium'] leading-[18px] not-italic relative shrink-0 text-[12.5px] text-[color:var(--color\/seal,#b03a24)] tracking-[0.125px] whitespace-nowrap" data-node-id="8:310">
        P1-03
      </p>
      <p className="[word-break:break-word] font-['Trirong:Medium'] leading-[30px] not-italic relative shrink-0 text-[20px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="8:311">
        หน้าหลัก — Bank Studio
      </p>
      <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Regular'] h-[36px] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink-2,#474c57)] w-[390px]" data-node-id="8:309">
        STK-10 · STK-11 · สรุปรายวัน/รายเดือน แยกตามคลัง
      </p>
      <div className="h-[14px] relative shrink-0 w-[10px]" data-node-id="8:312" data-name="Frame" />
      <div className="bg-[var(--color\/paper,#f2ede3)] border border-[var(--color\/rule-strong,#b8ac97)] border-solid content-stretch flex flex-col h-[844px] items-start overflow-clip relative rounded-[6px] shrink-0 w-[390px]" data-node-id="8:313" data-name="Screen · P1-03">
        <StatusBar className="content-stretch flex h-[44px] items-center justify-between pl-[28px] pr-[24px] relative shrink-0 w-[390px]" />
        <div className="content-stretch flex flex-[1_0_0] flex-col items-start min-h-px overflow-clip relative w-full" data-node-id="8:326" data-name="body">
          <div className="content-stretch flex items-center overflow-clip pb-[12px] pt-[4px] px-[20px] relative shrink-0 w-full" data-node-id="8:327" data-name="header">
            <div className="bg-[var(--color\/sheet,#fbf8f2)] border border-[var(--color\/rule-strong,#b8ac97)] border-solid content-stretch flex gap-[8px] items-center overflow-clip pl-[10px] pr-[6px] py-[6px] relative rounded-[3px] shrink-0" data-node-id="8:328" data-name="warehouse switch">
              <div className="relative shrink-0 size-[18px]" data-node-id="8:329" data-name="Icon/store">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconStore} />
              </div>
              <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[22px] not-italic relative shrink-0 text-[15px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="8:332">
                Bank Studio
              </p>
              <div className="relative shrink-0 size-[16px]" data-node-id="8:333" data-name="Icon/chevron">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconChevron} />
              </div>
            </div>
            <div className="flex-[1_0_0] h-[100px] min-w-px relative" data-node-id="8:336" data-name="Frame" />
            <div className="border border-[var(--color\/ink,#1b2130)] border-solid content-stretch flex items-center justify-center overflow-clip relative rounded-[18px] shrink-0 size-[36px]" data-node-id="8:337" data-name="Frame">
              <p className="[word-break:break-word] font-['Trirong:Medium'] leading-[30px] not-italic relative shrink-0 text-[20px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="8:338">
                B
              </p>
            </div>
          </div>
          <div className="content-stretch flex flex-col gap-[10px] items-start overflow-clip px-[20px] relative shrink-0 w-full" data-node-id="8:339" data-name="Frame">
            <div className="bg-[var(--color\/ink,#1b2130)] content-stretch flex flex-col gap-[2px] items-start overflow-clip px-[18px] py-[16px] relative rounded-[3px] shrink-0 w-full" data-node-id="8:340" data-name="today (ink)">
              <div className="content-stretch flex gap-[8px] items-center overflow-clip relative shrink-0" data-node-id="8:341" data-name="Frame">
                <Seal className="bg-[var(--color\/seal,#b03a24)] relative shrink-0 size-[6px]" />
                <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[20px] not-italic relative shrink-0 text-[13px] text-[color:var(--color\/on-ink,#fbf8f2)] whitespace-nowrap" data-node-id="8:343">
                  ยอดขายวันนี้ · ตัดรอบ 16:00
                </p>
              </div>
              <p className="[word-break:break-word] font-['Trirong:Medium'] leading-[44px] not-italic relative shrink-0 text-[34px] text-[color:var(--color\/on-ink,#fbf8f2)] whitespace-nowrap" data-node-id="8:347">
                ฿18,450.00
              </p>
              <div className="[word-break:break-word] border-[var(--color\/ink-2,#474c57)] border-solid border-t content-stretch flex font-['IBM_Plex_Sans_Thai_Looped:Regular'] gap-[16px] items-start leading-[20px] not-italic overflow-clip pt-[6px] relative shrink-0 text-[13px] text-[color:var(--color\/on-ink,#fbf8f2)] w-full whitespace-nowrap" data-node-id="8:344" data-name="Frame">
                <p className="relative shrink-0" data-node-id="8:345">
                  42 ออเดอร์
                </p>
                <p className="relative shrink-0" data-node-id="8:346">
                  รายรับสุทธิ ฿13,210
                </p>
              </div>
            </div>
            <div className="[word-break:break-word] content-stretch flex gap-[10px] items-start not-italic overflow-clip relative shrink-0 w-full whitespace-nowrap" data-node-id="8:348" data-name="Frame">
              <div className="bg-[var(--color\/sheet,#fbf8f2)] border border-[var(--color\/rule,#dcd3c2)] border-solid content-stretch flex flex-[1_0_0] flex-col gap-[2px] items-start min-w-px overflow-clip px-[14px] py-[12px] relative rounded-[3px]" data-node-id="8:349" data-name="Frame">
                <p className="font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[18px] relative shrink-0 text-[12px] text-[color:var(--color\/ink-2,#474c57)]" data-node-id="8:350">
                  กำไรสุทธิเดือนนี้
                </p>
                <p className="font-['Trirong:Medium'] leading-[30px] relative shrink-0 text-[20px] text-[color:var(--color\/ink,#1b2130)]" data-node-id="8:351">
                  ฿52,880
                </p>
                <p className="font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[18px] relative shrink-0 text-[12px] text-[color:var(--color\/moss,#3d6047)]" data-node-id="8:352">
                  +12% จากเดือนก่อน
                </p>
              </div>
              <div className="bg-[var(--color\/sheet,#fbf8f2)] border border-[var(--color\/rule,#dcd3c2)] border-solid content-stretch flex flex-[1_0_0] flex-col gap-[2px] items-start min-w-px overflow-clip px-[14px] py-[12px] relative rounded-[3px]" data-node-id="8:353" data-name="Frame">
                <p className="font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[18px] relative shrink-0 text-[12px] text-[color:var(--color\/ink-2,#474c57)]" data-node-id="8:354">
                  มูลค่าสต็อก (ต้นทุน)
                </p>
                <p className="font-['Trirong:Medium'] leading-[30px] relative shrink-0 text-[20px] text-[color:var(--color\/ink,#1b2130)]" data-node-id="8:355">
                  ฿412,300
                </p>
                <p className="font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[18px] relative shrink-0 text-[12px] text-[color:var(--color\/ink-2,#474c57)]" data-node-id="8:356">
                  248 SKU
                </p>
              </div>
            </div>
          </div>
          <div className="content-stretch flex items-center overflow-clip pb-[8px] pt-[16px] px-[20px] relative shrink-0 w-full" data-node-id="8:357" data-name="group head">
            <p className="[word-break:break-word] flex-[1_0_0] font-['IBM_Plex_Sans_Thai_Looped:SemiBold'] leading-[18px] min-w-px not-italic relative text-[12px] text-[color:var(--color\/ink,#1b2130)]" data-node-id="8:358">
              ทางลัด
            </p>
          </div>
          <div className="content-stretch flex gap-[8px] items-start overflow-clip px-[20px] relative shrink-0 w-full" data-node-id="8:359" data-name="Frame">
            <div className="bg-[var(--color\/sheet,#fbf8f2)] border border-[var(--color\/rule,#dcd3c2)] border-solid content-stretch flex flex-[1_0_0] flex-col gap-[6px] items-center min-w-px overflow-clip pb-[10px] pt-[12px] relative rounded-[3px]" data-node-id="8:360" data-name="Frame">
              <div className="relative shrink-0 size-[22px]" data-node-id="8:361" data-name="Icon/scan">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconScan} />
              </div>
              <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="8:364">
                สแกนขาย
              </p>
            </div>
            <div className="bg-[var(--color\/sheet,#fbf8f2)] border border-[var(--color\/rule,#dcd3c2)] border-solid content-stretch flex flex-[1_0_0] flex-col gap-[6px] items-center min-w-px overflow-clip pb-[10px] pt-[12px] relative rounded-[3px]" data-node-id="8:365" data-name="Frame">
              <div className="relative shrink-0 size-[22px]" data-node-id="8:366" data-name="Icon/download">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconDownload} />
              </div>
              <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="8:369">
                รับเข้าล็อต
              </p>
            </div>
            <div className="bg-[var(--color\/sheet,#fbf8f2)] border border-[var(--color\/rule,#dcd3c2)] border-solid content-stretch flex flex-[1_0_0] flex-col gap-[6px] items-center min-w-px overflow-clip pb-[10px] pt-[12px] relative rounded-[3px]" data-node-id="8:370" data-name="Frame">
              <div className="relative shrink-0 size-[22px]" data-node-id="8:371" data-name="Icon/tag">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconTag} />
              </div>
              <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="8:375">
                บันทึกออเดอร์
              </p>
            </div>
            <div className="bg-[var(--color\/sheet,#fbf8f2)] border border-[var(--color\/rule,#dcd3c2)] border-solid content-stretch flex flex-[1_0_0] flex-col gap-[6px] items-center min-w-px overflow-clip pb-[10px] pt-[12px] relative rounded-[3px]" data-node-id="8:376" data-name="Frame">
              <div className="relative shrink-0 size-[22px]" data-node-id="8:377" data-name="Icon/qr">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconQr} />
              </div>
              <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="8:380">
                พิมพ์ QR
              </p>
            </div>
          </div>
          <div className="[word-break:break-word] content-stretch flex items-center leading-[18px] not-italic overflow-clip pb-[8px] pt-[16px] px-[20px] relative shrink-0 text-[12px] text-[color:var(--color\/ink,#1b2130)] w-full" data-node-id="8:381" data-name="group head">
            <p className="flex-[1_0_0] font-['IBM_Plex_Sans_Thai_Looped:SemiBold'] min-w-px relative" data-node-id="8:382">
              สินค้าใกล้หมด
            </p>
            <p className="font-['IBM_Plex_Sans_Thai_Looped:Medium'] relative shrink-0 whitespace-nowrap" data-node-id="8:383">
              ดูทั้งหมด
            </p>
          </div>
          <div className="border-[var(--color\/rule,#dcd3c2)] border-solid border-t content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="8:384" data-name="Frame">
            <div className="bg-[var(--color\/sheet,#fbf8f2)] border-[var(--color\/rule,#dcd3c2)] border-b border-solid content-stretch flex gap-[14px] items-center px-[20px] py-[14px] relative shrink-0 w-full" data-node-id="8:385" data-name="ProductRow">
              <div className="bg-[var(--color\/sunk,#e9e2d4)] content-stretch flex items-center justify-center overflow-clip relative rounded-[2px] shrink-0 size-[52px]" data-node-id="I8:385;3:70" data-name="thumb">
                <div className="relative shrink-0 size-[20px]" data-node-id="I8:385;3:71" data-name="Icon/image">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconImage} />
                </div>
              </div>
              <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[2px] items-start min-w-px overflow-clip relative" data-node-id="I8:385;3:75" data-name="info">
                <p className="font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[22px] min-w-full not-italic relative shrink-0 text-[15px] text-[color:var(--color\/ink,#1b2130)] w-[min-content]" data-node-id="I8:385;3:76">
                  หลอด LED E27 12W Warm White
                </p>
                <p className="font-['IBM_Plex_Mono:Regular'] font-normal leading-[16px] relative shrink-0 text-[11.5px] text-[color:var(--color\/ink-3,#6c695f)] tracking-[0.23px] whitespace-nowrap" data-node-id="I8:385;3:77" style={{ fontVariationSettings: '"wdth" 100' }}>
                  BS-E27-12W · แบรนด์ A
                </p>
                <p className="font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:var(--color\/ink-2,#474c57)] whitespace-nowrap" data-node-id="I8:385;3:78">
                  ฿89.00
                </p>
              </div>
              <div className="[word-break:break-word] content-stretch flex flex-col items-end not-italic overflow-clip relative shrink-0 whitespace-nowrap" data-node-id="I8:385;3:79" data-name="qty">
                <p className="font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[18px] relative shrink-0 text-[12px] text-[color:var(--color\/ink-3,#6c695f)]" data-node-id="I8:385;3:80">
                  คงเหลือ
                </p>
                <p className="font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[24px] relative shrink-0 text-[17px] text-[color:var(--color\/ochre,#8c5a0e)]" data-node-id="I8:385;3:81">
                  4
                </p>
              </div>
            </div>
            <div className="bg-[var(--color\/sheet,#fbf8f2)] border-[var(--color\/rule,#dcd3c2)] border-b border-solid content-stretch flex gap-[14px] items-center px-[20px] py-[14px] relative shrink-0 w-full" data-node-id="8:398" data-name="ProductRow">
              <div className="bg-[var(--color\/sunk,#e9e2d4)] content-stretch flex items-center justify-center overflow-clip relative rounded-[2px] shrink-0 size-[52px]" data-node-id="I8:398;3:70" data-name="thumb">
                <div className="relative shrink-0 size-[20px]" data-node-id="I8:398;3:71" data-name="Icon/image">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconImage} />
                </div>
              </div>
              <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[2px] items-start min-w-px overflow-clip relative" data-node-id="I8:398;3:75" data-name="info">
                <p className="font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[22px] min-w-full not-italic relative shrink-0 text-[15px] text-[color:var(--color\/ink,#1b2130)] w-[min-content]" data-node-id="I8:398;3:76">
                  ไฟเส้น LED 2835 5 เมตร
                </p>
                <p className="font-['IBM_Plex_Mono:Regular'] font-normal leading-[16px] relative shrink-0 text-[11.5px] text-[color:var(--color\/ink-3,#6c695f)] tracking-[0.23px] whitespace-nowrap" data-node-id="I8:398;3:77" style={{ fontVariationSettings: '"wdth" 100' }}>
                  BS-STR-2835 · แบรนด์ B
                </p>
                <p className="font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:var(--color\/ink-2,#474c57)] whitespace-nowrap" data-node-id="I8:398;3:78">
                  ฿259.00
                </p>
              </div>
              <div className="[word-break:break-word] content-stretch flex flex-col items-end not-italic overflow-clip relative shrink-0 whitespace-nowrap" data-node-id="I8:398;3:79" data-name="qty">
                <p className="font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[18px] relative shrink-0 text-[12px] text-[color:var(--color\/ink-3,#6c695f)]" data-node-id="I8:398;3:80">
                  คงเหลือ
                </p>
                <p className="font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[24px] relative shrink-0 text-[17px] text-[color:var(--color\/ochre,#8c5a0e)]" data-node-id="I8:398;3:81">
                  2
                </p>
              </div>
            </div>
          </div>
        </div>
        <NavBar className="bg-[var(--color\/sheet,#fbf8f2)] border-[var(--color\/rule,#dcd3c2)] border-solid border-t content-stretch flex h-[78px] items-start pb-[16px] px-[8px] relative shrink-0 w-[390px]" />
      </div>
    </div>
  );
}
