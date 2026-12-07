const imgSystem = "https://www.figma.com/api/mcp/asset/1bd1c39e-8cea-484e-a877-981bca089785.svg";
const imgIconBack = "https://www.figma.com/api/mcp/asset/fae7f966-c75a-4734-af58-0f2288164d52.svg";
const imgIconPhone = "https://www.figma.com/api/mcp/asset/90c5189c-d532-4da0-9291-b35ee4c8e97b.svg";
const imgIconPin = "https://www.figma.com/api/mcp/asset/b005f5a8-0b9b-4c01-bc5b-f6ea80a71afd.svg";
const imgIconPin1 = "https://www.figma.com/api/mcp/asset/0ea76474-6849-486a-bfcf-97ad744c7b01.svg";
const imgIconPhone1 = "https://www.figma.com/api/mcp/asset/68058fe6-b0cf-47e5-9ec1-9269f775df5b.svg";
const imgIconImage = "https://www.figma.com/api/mcp/asset/cc42d9fd-4a54-42ff-8b5f-1fb5a4ead3d6.svg";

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

type TagProps = {
  className?: string;
  label?: string;
  tone?: "Moss";
};

function Tag({ className, label = "มี VAT", tone = "Moss" }: TagProps) {
  return (
    <div className={className || "border border-[var(--color\\/moss,#3d6047)] border-solid content-stretch flex items-start px-[7px] py-px relative rounded-[2px]"} data-node-id="2:114">
      <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/moss,#3d6047)] whitespace-nowrap" data-node-id="2:115">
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

export default function P303() {
  return (
    <div className="content-stretch flex flex-col gap-[4px] items-start relative size-full" data-node-id="9:726" data-name="P3-03 ใบงานติดตั้งสำหรับช่าง">
      <p className="[word-break:break-word] font-['IBM_Plex_Mono:Medium'] leading-[18px] not-italic relative shrink-0 text-[12.5px] text-[color:var(--color\/seal,#b03a24)] tracking-[0.125px] whitespace-nowrap" data-node-id="9:728">
        P3-03
      </p>
      <p className="[word-break:break-word] font-['Trirong:Medium'] leading-[30px] not-italic relative shrink-0 text-[20px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="9:729">
        ใบงานติดตั้งสำหรับช่าง
      </p>
      <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Regular'] h-[36px] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink-2,#474c57)] w-[390px]" data-node-id="9:727">
        SRV-04 · รูปหน้างาน สินค้า ตำแหน่ง วิธีติดตั้ง/เดินสาย — ช่างทำงานได้โดยไม่ต้องโทรถาม
      </p>
      <div className="h-[14px] relative shrink-0 w-[10px]" data-node-id="9:730" data-name="Frame" />
      <div className="bg-[var(--color\/paper,#f2ede3)] border border-[var(--color\/rule-strong,#b8ac97)] border-solid content-stretch flex flex-col h-[844px] items-start overflow-clip relative rounded-[6px] shrink-0 w-[390px]" data-node-id="9:731" data-name="Screen · P3-03">
        <StatusBar className="content-stretch flex h-[44px] items-center justify-between pl-[28px] pr-[24px] relative shrink-0 w-[390px]" />
        <div className="content-stretch flex gap-[4px] items-center overflow-clip pb-[6px] pt-[2px] px-[8px] relative shrink-0 w-full" data-node-id="9:744" data-name="header">
          <div className="content-stretch flex items-center justify-center overflow-clip relative shrink-0 size-[40px]" data-node-id="9:746" data-name="btn/back">
            <div className="relative shrink-0 size-[22px]" data-node-id="9:747" data-name="Icon/back">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconBack} />
            </div>
          </div>
          <p className="[word-break:break-word] flex-[1_0_0] font-['Trirong:Medium'] leading-[30px] min-w-px not-italic relative text-[20px] text-[color:var(--color\/ink,#1b2130)]" data-node-id="9:745">
            ใบงาน JB-2569-041
          </p>
          <div className="content-stretch flex items-center justify-center overflow-clip relative shrink-0 size-[40px]" data-node-id="9:750" data-name="btn/phone">
            <div className="relative shrink-0 size-[22px]" data-node-id="9:751" data-name="Icon/phone">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconPhone} />
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-[1_0_0] flex-col gap-[10px] items-start min-h-px overflow-clip pb-[10px] px-[20px] relative w-full" data-node-id="9:754" data-name="body">
          <div className="bg-[var(--color\/sheet,#fbf8f2)] border border-[var(--color\/rule,#dcd3c2)] border-solid content-stretch flex flex-col gap-[6px] items-start overflow-clip px-[16px] py-[12px] relative rounded-[3px] shrink-0 w-full" data-node-id="9:755" data-name="sheet">
            <div className="content-stretch flex items-center overflow-clip relative shrink-0 w-full" data-node-id="9:756" data-name="Frame">
              <p className="[word-break:break-word] flex-[1_0_0] font-['Trirong:Medium'] leading-[30px] min-w-px not-italic relative text-[20px] text-[color:var(--color\/ink,#1b2130)]" data-node-id="9:757">
                ส. 13 ธ.ค. 69 · 09:00
              </p>
              <Tag className="border border-[var(--color\/moss,#3d6047)] border-solid content-stretch flex items-start px-[7px] py-px relative rounded-[2px] shrink-0" label="นัดแล้ว" />
            </div>
            <div className="content-stretch flex gap-[6px] items-center overflow-clip relative shrink-0" data-node-id="9:760" data-name="Frame">
              <div className="relative shrink-0 size-[16px]" data-node-id="9:761" data-name="Icon/pin">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconPin} />
              </div>
              <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[20px] not-italic relative shrink-0 text-[13px] text-[color:var(--color\/ink-2,#474c57)] whitespace-nowrap" data-node-id="9:765">
                บ้านพักสันทราย · 88/2 ม.5 ต.สันทรายหลวง
              </p>
            </div>
            <div className="content-stretch flex gap-[8px] items-start overflow-clip pt-[4px] relative shrink-0 w-full" data-node-id="9:766" data-name="Frame">
              <div className="border border-[var(--color\/rule-strong,#b8ac97)] border-solid content-stretch flex flex-[1_0_0] gap-[6px] items-center justify-center min-w-px overflow-clip py-[8px] relative rounded-[2px]" data-node-id="9:767" data-name="Frame">
                <div className="relative shrink-0 size-[18px]" data-node-id="9:768" data-name="Icon/pin">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconPin1} />
                </div>
                <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[22px] not-italic relative shrink-0 text-[15px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="9:772">
                  เปิดแผนที่
                </p>
              </div>
              <div className="border border-[var(--color\/rule-strong,#b8ac97)] border-solid content-stretch flex flex-[1_0_0] gap-[6px] items-center justify-center min-w-px overflow-clip py-[8px] relative rounded-[2px]" data-node-id="9:773" data-name="Frame">
                <div className="relative shrink-0 size-[18px]" data-node-id="9:774" data-name="Icon/phone">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconPhone1} />
                </div>
                <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[22px] not-italic relative shrink-0 text-[15px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="9:777">
                  โทรลูกค้า
                </p>
              </div>
            </div>
          </div>
          <div className="content-stretch flex gap-[8px] items-center overflow-clip pt-[6px] relative shrink-0" data-node-id="9:778" data-name="Frame">
            <Seal className="bg-[var(--color\/seal,#b03a24)] relative shrink-0 size-[6px]" />
            <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:SemiBold'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="9:780">
              จุดติดตั้ง
            </p>
          </div>
          <div className="bg-[var(--color\/sheet,#fbf8f2)] border border-[var(--color\/rule,#dcd3c2)] border-solid content-stretch flex flex-col gap-[10px] items-start overflow-clip px-[16px] py-[12px] relative rounded-[3px] shrink-0 w-full" data-node-id="9:781" data-name="sheet">
            <div className="content-stretch flex gap-[12px] items-start overflow-clip relative shrink-0 w-full" data-node-id="9:782" data-name="Frame">
              <div className="bg-[var(--color\/sunk,#e9e2d4)] border border-[var(--color\/rule,#dcd3c2)] border-solid content-stretch flex flex-col gap-[4px] items-center justify-center overflow-clip relative rounded-[2px] shrink-0 size-[64px]" data-node-id="9:783" data-name="photo">
                <div className="relative shrink-0 size-[18px]" data-node-id="9:784" data-name="Icon/image">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconImage} />
                </div>
                <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink-2,#474c57)] whitespace-nowrap" data-node-id="9:788">
                  ​
                </p>
              </div>
              <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[2px] items-start min-w-px not-italic overflow-clip relative" data-node-id="9:789" data-name="Frame">
                <p className="font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[22px] relative shrink-0 text-[15px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="9:791">
                  1 · ห้องนั่งเล่น (ฝ้าหลืบ)
                </p>
                <p className="font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[20px] min-w-full relative shrink-0 text-[13px] text-[color:var(--color\/ink-2,#474c57)] w-[min-content]" data-node-id="9:790">
                  ไฟเส้น 2 ม้วน · Controller 1 · หม้อแปลง 1
                </p>
              </div>
            </div>
            <div className="bg-[var(--color\/paper,#f2ede3)] border-[var(--color\/rule-strong,#b8ac97)] border-l-2 border-solid content-stretch flex items-start overflow-clip px-[10px] py-[8px] relative shrink-0 w-full" data-node-id="9:792" data-name="Frame">
              <p className="[word-break:break-word] flex-[1_0_0] font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[20px] min-w-px not-italic relative text-[13px] text-[color:var(--color\/ink,#1b2130)]" data-node-id="9:793">
                วิธีติดตั้ง: ซ่อนในหลืบฝ้าด้านทิศเหนือ เดินสายผ่านรางเดิมไปตู้ไฟ
              </p>
            </div>
          </div>
          <div className="bg-[var(--color\/sheet,#fbf8f2)] border border-[var(--color\/rule,#dcd3c2)] border-solid content-stretch flex flex-col gap-[10px] items-start overflow-clip px-[16px] py-[12px] relative rounded-[3px] shrink-0 w-full" data-node-id="9:794" data-name="sheet">
            <div className="content-stretch flex gap-[12px] items-start overflow-clip relative shrink-0 w-full" data-node-id="9:795" data-name="Frame">
              <div className="bg-[var(--color\/sunk,#e9e2d4)] border border-[var(--color\/rule,#dcd3c2)] border-solid content-stretch flex flex-col gap-[4px] items-center justify-center overflow-clip relative rounded-[2px] shrink-0 size-[64px]" data-node-id="9:796" data-name="photo">
                <div className="relative shrink-0 size-[18px]" data-node-id="9:797" data-name="Icon/image">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconImage} />
                </div>
                <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink-2,#474c57)] whitespace-nowrap" data-node-id="9:801">
                  ​
                </p>
              </div>
              <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[2px] items-start min-w-px not-italic overflow-clip relative" data-node-id="9:802" data-name="Frame">
                <p className="font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[22px] relative shrink-0 text-[15px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="9:804">
                  2 · ระเบียง (ใต้ราวกันตก)
                </p>
                <p className="font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[20px] min-w-full relative shrink-0 text-[13px] text-[color:var(--color\/ink-2,#474c57)] w-[min-content]" data-node-id="9:803">
                  ไฟเส้น 2 ม้วน · Controller 1 · หม้อแปลง 1
                </p>
              </div>
            </div>
            <div className="bg-[var(--color\/paper,#f2ede3)] border-[var(--color\/rule-strong,#b8ac97)] border-l-2 border-solid content-stretch flex items-start overflow-clip px-[10px] py-[8px] relative shrink-0 w-full" data-node-id="9:805" data-name="Frame">
              <p className="[word-break:break-word] flex-[1_0_0] font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[20px] min-w-px not-italic relative text-[13px] text-[color:var(--color\/ink,#1b2130)]" data-node-id="9:806">
                วิธีติดตั้ง: ใช้รางอลูมิเนียมกันน้ำ หม้อแปลงไว้ในกล่องกันน้ำข้างประตู
              </p>
            </div>
          </div>
          <div className="border-[var(--color\/ochre,#8c5a0e)] border-l-2 border-solid content-stretch flex items-start overflow-clip pl-[10px] py-[2px] relative shrink-0 w-full" data-node-id="9:807" data-name="margin note">
            <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[20px] not-italic relative shrink-0 text-[13px] text-[color:var(--color\/ochre,#8c5a0e)] whitespace-nowrap" data-node-id="9:808">
              หมายเหตุ: ลูกค้าขอให้ปรับสีเป็น Warm 3000K ทั้งหมด
            </p>
          </div>
        </div>
        <div className="bg-[var(--color\/paper,#f2ede3)] border-[var(--color\/rule,#dcd3c2)] border-solid border-t content-stretch flex items-start overflow-clip pb-[20px] pt-[10px] px-[20px] relative shrink-0 w-full" data-node-id="9:809" data-name="footer">
          <Button className="bg-[var(--color\/ink,#1b2130)] content-stretch flex flex-[1_0_0] h-[52px] items-center justify-center min-w-px px-[20px] relative rounded-[3px]" label="เริ่มงาน" />
        </div>
      </div>
    </div>
  );
}
