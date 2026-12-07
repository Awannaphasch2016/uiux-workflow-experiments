const imgSystem = "https://www.figma.com/api/mcp/asset/bfce0512-b062-498a-aa06-211f3430c479.svg";
const imgIconBack = "https://www.figma.com/api/mcp/asset/5d612557-b95e-46e7-a02a-bd74db1dd528.svg";
const imgIconMore = "https://www.figma.com/api/mcp/asset/2f311a72-bb69-4b43-baa9-744f72bbef44.svg";
const imgIconImage = "https://www.figma.com/api/mcp/asset/6e1f02cb-13c9-4d51-a653-275b6839e65e.svg";
const imgIconBox = "https://www.figma.com/api/mcp/asset/2837957b-bff0-4741-aa88-53cb4b49b27c.svg";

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

function Seal({ className }: { className?: string }) {
  return <div className={className || "bg-[var(--color\\/seal,#b03a24)] relative size-[6px]"} data-node-id="2:86" data-name="Seal" />;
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

export default function P202() {
  return (
    <div className="content-stretch flex flex-col gap-[4px] items-start relative size-full" data-node-id="4:205" data-name="P2-02 สร้างใบเสนอราคา">
      <p className="[word-break:break-word] font-['IBM_Plex_Mono:Medium'] leading-[18px] not-italic relative shrink-0 text-[12.5px] text-[color:var(--color\/seal,#b03a24)] tracking-[0.125px] whitespace-nowrap" data-node-id="4:206">
        P2-02
      </p>
      <p className="[word-break:break-word] font-['Trirong:Medium'] leading-[30px] not-italic relative shrink-0 text-[20px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="4:207">
        สร้างใบเสนอราคา
      </p>
      <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Regular'] h-[36px] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink-2,#474c57)] w-[390px]" data-node-id="4:208">
        QTN-01 · QTN-02 · QTN-04 · ดึงสินค้าจากสต็อก พร้อมรูป/ราคา/ส่วนลด
      </p>
      <div className="h-[14px] relative shrink-0 w-[10px]" data-node-id="4:209" data-name="Frame" />
      <div className="bg-[var(--color\/paper,#f2ede3)] border border-[var(--color\/rule-strong,#b8ac97)] border-solid content-stretch flex flex-col h-[844px] items-start overflow-clip relative rounded-[6px] shrink-0 w-[390px]" data-node-id="4:210" data-name="Screen · P2-02">
        <StatusBar className="content-stretch flex h-[44px] items-center justify-between pl-[28px] pr-[24px] relative shrink-0 w-[390px]" />
        <div className="content-stretch flex gap-[4px] items-center overflow-clip pb-[6px] pt-[2px] px-[8px] relative shrink-0 w-full" data-node-id="4:223" data-name="header">
          <div className="content-stretch flex items-center justify-center overflow-clip relative shrink-0 size-[40px]" data-node-id="4:225" data-name="btn/back">
            <div className="relative shrink-0 size-[22px]" data-node-id="4:226" data-name="Icon/back">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconBack} />
            </div>
          </div>
          <p className="[word-break:break-word] flex-[1_0_0] font-['Trirong:Medium'] leading-[30px] min-w-px not-italic relative text-[20px] text-[color:var(--color\/ink,#1b2130)]" data-node-id="4:224">
            ใบเสนอราคาใหม่
          </p>
          <div className="content-stretch flex items-center justify-center overflow-clip relative shrink-0 size-[40px]" data-node-id="4:229" data-name="btn/more">
            <div className="relative shrink-0 size-[22px]" data-node-id="4:230" data-name="Icon/more">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconMore} />
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-[1_0_0] flex-col gap-[10px] items-start min-h-px overflow-clip pb-[12px] px-[20px] relative w-full" data-node-id="4:235" data-name="body">
          <div className="bg-[var(--color\/sunk,#e9e2d4)] content-stretch flex items-start overflow-clip p-[3px] relative rounded-[3px] shrink-0 w-full" data-node-id="4:236" data-name="vat segmented">
            <div className="bg-[var(--color\/sheet,#fbf8f2)] border border-[var(--color\/rule-strong,#b8ac97)] border-solid content-stretch flex flex-[1_0_0] items-center justify-center min-w-px overflow-clip py-[6px] relative rounded-[2px]" data-node-id="4:237" data-name="Frame">
              <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[22px] not-italic relative shrink-0 text-[15px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="4:238">
                มี VAT
              </p>
            </div>
            <div className="content-stretch flex flex-[1_0_0] items-center justify-center min-w-px overflow-clip py-[6px] relative rounded-[2px]" data-node-id="4:239" data-name="Frame">
              <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[22px] not-italic relative shrink-0 text-[15px] text-[color:var(--color\/ink-3,#6c695f)] whitespace-nowrap" data-node-id="4:240">
                ไม่มี VAT
              </p>
            </div>
          </div>
          <div className="content-stretch flex gap-[12px] items-start overflow-clip relative shrink-0 w-full" data-node-id="4:241" data-name="Frame">
            <div className="content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-w-px overflow-clip relative" data-node-id="4:242" data-name="field/เลขที่เอกสาร">
              <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink-2,#474c57)] whitespace-nowrap" data-node-id="4:245">
                เลขที่เอกสาร
              </p>
              <div className="bg-[var(--color\/sheet,#fbf8f2)] border border-[var(--color\/rule,#dcd3c2)] border-solid content-stretch flex h-[42px] items-center overflow-clip px-[14px] relative rounded-[2px] shrink-0 w-full" data-node-id="4:243" data-name="Frame">
                <p className="[word-break:break-word] font-['IBM_Plex_Mono:Medium'] leading-[18px] not-italic relative shrink-0 text-[12.5px] text-[color:var(--color\/ink,#1b2130)] tracking-[0.125px] whitespace-nowrap" data-node-id="4:244">
                  QT-V-2569-0012
                </p>
              </div>
            </div>
            <div className="content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-w-px overflow-clip relative" data-node-id="4:246" data-name="field/วันที่">
              <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink-2,#474c57)] whitespace-nowrap" data-node-id="4:249">
                วันที่
              </p>
              <div className="bg-[var(--color\/sheet,#fbf8f2)] border border-[var(--color\/rule,#dcd3c2)] border-solid content-stretch flex h-[42px] items-center overflow-clip px-[14px] relative rounded-[2px] shrink-0 w-full" data-node-id="4:247" data-name="Frame">
                <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="4:248">
                  07/12/2569
                </p>
              </div>
            </div>
          </div>
          <div className="content-stretch flex flex-col gap-[4px] items-start overflow-clip relative shrink-0 w-full" data-node-id="4:250" data-name="field/ลูกค้า">
            <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink-2,#474c57)] whitespace-nowrap" data-node-id="4:253">
              ลูกค้า
            </p>
            <div className="bg-[var(--color\/sheet,#fbf8f2)] border border-[var(--color\/rule,#dcd3c2)] border-solid content-stretch flex h-[42px] items-center overflow-clip px-[14px] relative rounded-[2px] shrink-0 w-full" data-node-id="4:251" data-name="Frame">
              <p className="[word-break:break-word] font-['Trirong:Medium'] leading-[26px] not-italic relative shrink-0 text-[17px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="4:252">
                คุณสมชาย · บ้านพักสันทราย
              </p>
            </div>
          </div>
          <div className="bg-[var(--color\/sheet,#fbf8f2)] border border-[var(--color\/rule,#dcd3c2)] border-solid content-stretch flex flex-col items-start overflow-clip px-[16px] py-[10px] relative rounded-[3px] shrink-0 w-full" data-node-id="4:254" data-name="part 1">
            <div className="border-[var(--color\/rule,#dcd3c2)] border-b border-solid content-stretch flex gap-[8px] items-center overflow-clip pb-[6px] relative shrink-0 w-full" data-node-id="4:255" data-name="Frame">
              <Seal className="bg-[var(--color\/seal,#b03a24)] relative shrink-0 size-[6px]" />
              <p className="[word-break:break-word] font-['Trirong:Medium'] leading-[30px] not-italic relative shrink-0 text-[20px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="4:257">
                1
              </p>
              <p className="[word-break:break-word] font-['Trirong:Medium'] leading-[30px] not-italic relative shrink-0 text-[20px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="4:258">
                ค่าสินค้า
              </p>
            </div>
            <div className="border-[var(--color\/rule,#dcd3c2)] border-b border-solid content-stretch flex gap-[12px] items-center overflow-clip py-[6px] relative shrink-0 w-full" data-node-id="4:259" data-name="item">
              <div className="bg-[var(--color\/sunk,#e9e2d4)] content-stretch flex items-center justify-center overflow-clip relative rounded-[2px] shrink-0 size-[36px]" data-node-id="4:260" data-name="Frame">
                <div className="relative shrink-0 size-[18px]" data-node-id="4:261" data-name="Icon/image">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconImage} />
                </div>
              </div>
              <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col items-start min-w-px not-italic overflow-clip relative whitespace-nowrap" data-node-id="4:265" data-name="Frame">
                <p className="font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[22px] relative shrink-0 text-[15px] text-[color:var(--color\/ink,#1b2130)]" data-node-id="4:266">
                  ไฟเส้น LED 2835 Warm 5 ม.
                </p>
                <p className="font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[18px] relative shrink-0 text-[12px] text-[color:var(--color\/ink-2,#474c57)]" data-node-id="4:267">
                  4 ม้วน × ฿2,500 · ส่วนลด 0%
                </p>
              </div>
              <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="4:268">
                ฿10,000
              </p>
            </div>
            <div className="border-[var(--color\/rule,#dcd3c2)] border-b border-solid content-stretch flex gap-[12px] items-center overflow-clip py-[6px] relative shrink-0 w-full" data-node-id="4:269" data-name="item">
              <div className="bg-[var(--color\/sunk,#e9e2d4)] content-stretch flex items-center justify-center overflow-clip relative rounded-[2px] shrink-0 size-[36px]" data-node-id="4:270" data-name="Frame">
                <div className="relative shrink-0 size-[18px]" data-node-id="4:271" data-name="Icon/image">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconImage} />
                </div>
              </div>
              <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col items-start min-w-px not-italic overflow-clip relative whitespace-nowrap" data-node-id="4:275" data-name="Frame">
                <p className="font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[22px] relative shrink-0 text-[15px] text-[color:var(--color\/ink,#1b2130)]" data-node-id="4:276">
                  Controller WiFi 12V
                </p>
                <p className="font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[18px] relative shrink-0 text-[12px] text-[color:var(--color\/ink-2,#474c57)]" data-node-id="4:277">
                  2 ตัว × ฿3,000
                </p>
              </div>
              <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="4:278">
                ฿6,000
              </p>
            </div>
            <div className="border-[var(--color\/rule,#dcd3c2)] border-b border-solid content-stretch flex gap-[12px] items-center overflow-clip py-[6px] relative shrink-0 w-full" data-node-id="4:279" data-name="item">
              <div className="bg-[var(--color\/sunk,#e9e2d4)] content-stretch flex items-center justify-center overflow-clip relative rounded-[2px] shrink-0 size-[36px]" data-node-id="4:280" data-name="Frame">
                <div className="relative shrink-0 size-[18px]" data-node-id="4:281" data-name="Icon/image">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconImage} />
                </div>
              </div>
              <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col items-start min-w-px not-italic overflow-clip relative whitespace-nowrap" data-node-id="4:285" data-name="Frame">
                <p className="font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[22px] relative shrink-0 text-[15px] text-[color:var(--color\/ink,#1b2130)]" data-node-id="4:286">
                  หม้อแปลง 12V 150W
                </p>
                <p className="font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[18px] relative shrink-0 text-[12px] text-[color:var(--color\/ink-2,#474c57)]" data-node-id="4:287">
                  2 ตัว × ฿2,000
                </p>
              </div>
              <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="4:288">
                ฿4,000
              </p>
            </div>
            <div className="content-stretch flex flex-col items-start overflow-clip pt-[8px] relative shrink-0 w-full" data-node-id="4:289" data-name="Frame">
              <div className="border border-[var(--color\/rule-strong,#b8ac97)] border-dashed content-stretch flex gap-[8px] items-center justify-center overflow-clip py-[8px] relative rounded-[2px] shrink-0 w-full" data-node-id="4:290" data-name="pick from stock">
                <div className="relative shrink-0 size-[18px]" data-node-id="4:291" data-name="Icon/box">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconBox} />
                </div>
                <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[22px] not-italic relative shrink-0 text-[15px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="4:294">
                  เลือกสินค้าจากสต็อก Luminos
                </p>
              </div>
            </div>
          </div>
          <div className="bg-[var(--color\/sheet,#fbf8f2)] border border-[var(--color\/rule,#dcd3c2)] border-solid content-stretch flex flex-col items-start overflow-clip px-[16px] py-[10px] relative rounded-[3px] shrink-0 w-full" data-node-id="4:295" data-name="part 2">
            <div className="border-[var(--color\/rule,#dcd3c2)] border-b border-solid content-stretch flex gap-[8px] items-center overflow-clip pb-[6px] relative shrink-0 w-full" data-node-id="4:296" data-name="Frame">
              <Seal className="bg-[var(--color\/seal,#b03a24)] relative shrink-0 size-[6px]" />
              <p className="[word-break:break-word] font-['Trirong:Medium'] leading-[30px] not-italic relative shrink-0 text-[20px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="4:298">
                2
              </p>
              <p className="[word-break:break-word] font-['Trirong:Medium'] leading-[30px] not-italic relative shrink-0 text-[20px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="4:299">
                ค่าติดตั้ง (บริการ)
              </p>
            </div>
            <div className="[word-break:break-word] content-stretch flex gap-[12px] items-center not-italic overflow-clip py-[6px] relative shrink-0 w-full whitespace-nowrap" data-node-id="4:300" data-name="item">
              <div className="content-stretch flex flex-[1_0_0] flex-col items-start min-w-px overflow-clip relative" data-node-id="4:301" data-name="Frame">
                <p className="font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[22px] relative shrink-0 text-[15px] text-[color:var(--color\/ink,#1b2130)]" data-node-id="4:302">
                  ค่าแรงติดตั้งไฟเส้นและเดินสาย
                </p>
                <p className="font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[18px] relative shrink-0 text-[12px] text-[color:var(--color\/ink-2,#474c57)]" data-node-id="4:303">
                  เหมาจ่าย
                </p>
              </div>
              <p className="font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[20px] relative shrink-0 text-[14px] text-[color:var(--color\/ink,#1b2130)]" data-node-id="4:304">
                ฿10,000
              </p>
            </div>
            <div className="border-[var(--color\/ochre,#8c5a0e)] border-l-2 border-solid content-stretch flex items-start overflow-clip pl-[10px] py-[2px] relative shrink-0 w-full" data-node-id="4:305" data-name="margin note">
              <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[20px] not-italic relative shrink-0 text-[13px] text-[color:var(--color\/ochre,#8c5a0e)] whitespace-nowrap" data-node-id="4:306">
                หัก ณ ที่จ่าย 3% คิดจากค่าติดตั้งเท่านั้น
              </p>
            </div>
          </div>
        </div>
        <div className="bg-[var(--color\/paper,#f2ede3)] border-[var(--color\/rule,#dcd3c2)] border-solid border-t content-stretch flex flex-col items-start overflow-clip pb-[20px] pt-[10px] px-[20px] relative shrink-0 w-full" data-node-id="4:307" data-name="footer">
          <Button className="bg-[var(--color\/ink,#1b2130)] content-stretch flex h-[52px] items-center justify-center px-[20px] relative rounded-[3px] shrink-0 w-full" />
        </div>
      </div>
    </div>
  );
}
