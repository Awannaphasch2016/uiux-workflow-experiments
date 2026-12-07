const imgGlyph = "https://www.figma.com/api/mcp/asset/32991800-1686-4d74-ba59-40d7f3ba475a.svg";
const imgGlyph1 = "https://www.figma.com/api/mcp/asset/fd64bcfc-c4ea-4a63-a29d-b899fb339e7c.svg";
const imgGlyph2 = "https://www.figma.com/api/mcp/asset/4535082f-2739-4b15-b4db-62d2e7b57ae6.svg";
const imgGlyph3 = "https://www.figma.com/api/mcp/asset/14145c95-a749-4b95-a2eb-cd862fc5c21e.svg";

function Seal({ className }: { className?: string }) {
  return <div className={className || "bg-[var(--color\\/seal,#b03a24)] relative size-[6px]"} data-node-id="2:86" data-name="Seal" />;
}

type StatusMarkProps = {
  className?: string;
  status?: "Draft" | "Opened" | "Awaiting" | "Paid";
};

function StatusMark({ className, status = "Draft" }: StatusMarkProps) {
  const isAwaiting = status === "Awaiting";
  const isOpened = status === "Opened";
  const isPaid = status === "Paid";
  return (
    <div className={className || `content-stretch flex gap-[6px] items-center relative ${isAwaiting ? String.raw`bg-[var(--color\/ochre-tint,#f3e7cf)] pl-[6px] pr-[8px] py-px rounded-[2px]` : ""}`} id={isPaid ? "node-2_102" : isAwaiting ? "node-2_97" : isOpened ? "node-2_92" : "node-2_88"}>
      <div className="relative shrink-0 size-[12px]" id={isPaid ? "node-2_103" : isAwaiting ? "node-2_98" : isOpened ? "node-2_93" : "node-2_89"} data-name="glyph">
        <img alt="" className="absolute block inset-0 max-w-none size-full" src={isPaid ? imgGlyph3 : isAwaiting ? imgGlyph2 : isOpened ? imgGlyph1 : imgGlyph} />
      </div>
      <p className={`[word-break:break-word] font-["IBM_Plex_Sans_Thai_Looped:Medium"] leading-[18px] not-italic relative shrink-0 text-[12px] whitespace-nowrap ${isPaid ? String.raw`text-[color:var(--color\/moss,#3d6047)]` : isAwaiting ? String.raw`text-[color:var(--color\/ochre,#8c5a0e)]` : isOpened ? String.raw`text-[color:var(--color\/ink-2,#474c57)]` : String.raw`text-[color:var(--color\/ink-3,#6c695f)]`}`} id={isPaid ? "node-2_106" : isAwaiting ? "node-2_101" : isOpened ? "node-2_96" : "node-2_91"}>
        {isPaid ? "ได้รับสลิป" : isAwaiting ? "รอชำระ" : isOpened ? "ลูกค้าเปิดลิงก์แล้ว" : "ร่าง"}
      </p>
    </div>
  );
}

export default function LedgerOverview() {
  return (
    <div className="bg-[var(--color\/sheet,#fbf8f2)] border border-[var(--color\/rule-strong,#b8ac97)] border-solid content-stretch flex flex-col gap-[36px] items-start overflow-clip p-[56px] relative rounded-[4px] size-full" data-node-id="12:633" data-name="Ledger · Overview">
      <div className="border-[var(--color\/ink,#1b2130)] border-b-2 border-solid content-stretch flex flex-col gap-[6px] items-start overflow-clip pb-[24px] relative shrink-0 w-full" data-node-id="12:634" data-name="Frame">
        <div className="content-stretch flex gap-[10px] items-center overflow-clip relative shrink-0" data-node-id="12:635" data-name="Frame">
          <Seal className="bg-[var(--color\/seal,#b03a24)] relative shrink-0 size-[10px]" />
          <p className="[word-break:break-word] font-['IBM_Plex_Mono:Medium'] leading-[18px] not-italic relative shrink-0 text-[12.5px] text-[color:var(--color\/ink-2,#474c57)] tracking-[0.125px] whitespace-nowrap" data-node-id="12:637">
            BANK STUDIO · LUMINOS — REDESIGN 2569
          </p>
        </div>
        <p className="[word-break:break-word] font-['Trirong:Medium'] leading-[44px] not-italic relative shrink-0 text-[34px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="12:638">
          Studio Ledger
        </p>
        <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[24px] min-w-full not-italic relative shrink-0 text-[15px] text-[color:var(--color\/ink-2,#474c57)] w-[min-content]" data-node-id="12:639">
          สมุดบัญชีโครงการของสตูดิโอสถาปัตย์: กระดาษอุ่น หมึกคม ตัวเลขทุกตัวอยู่ในตำแหน่งที่คาดไว้ — ใช้กับหน้าจอสต็อก ใบเสนอราคา สำรวจหน้างาน ติดตั้ง และ CRM โดยคงข้อความ ขั้นตอน และเมนูเดิมทั้งหมด
        </p>
      </div>
      <div className="content-stretch flex gap-[40px] items-start overflow-clip relative shrink-0 w-full" data-node-id="12:640" data-name="Frame">
        <div className="content-stretch flex flex-[1_0_0] flex-col gap-[12px] items-start min-w-px overflow-clip relative" data-node-id="12:641" data-name="Frame">
          <div className="border-[var(--color\/rule,#dcd3c2)] border-b border-solid content-stretch flex items-center overflow-clip pb-[8px] relative shrink-0 w-full" data-node-id="12:642" data-name="Frame">
            <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:SemiBold'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="12:643">
              จานสี — กระดาษและหมึก
            </p>
          </div>
          <div className="content-stretch flex gap-[12px] items-center overflow-clip relative shrink-0" data-node-id="12:644" data-name="Frame">
            <div className="bg-[var(--color\/paper,#f2ede3)] border border-[var(--color\/rule,#dcd3c2)] border-solid h-[28px] relative rounded-[2px] shrink-0 w-[40px]" data-node-id="12:645" data-name="Rectangle" />
            <div className="[word-break:break-word] content-stretch flex flex-col items-start not-italic overflow-clip relative shrink-0" data-node-id="12:646" data-name="Frame">
              <p className="font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[20px] relative shrink-0 text-[13px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="12:647">
                พื้นกระดาษ
              </p>
              <p className="font-['IBM_Plex_Mono:Regular'] leading-[16px] relative shrink-0 text-[11.5px] text-[color:var(--color\/ink-3,#6c695f)] tracking-[0.23px] whitespace-pre" data-node-id="12:648">{`color/paper  #F2EDE3`}</p>
            </div>
          </div>
          <div className="content-stretch flex gap-[12px] items-center overflow-clip relative shrink-0" data-node-id="12:649" data-name="Frame">
            <div className="bg-[var(--color\/sheet,#fbf8f2)] border border-[var(--color\/rule,#dcd3c2)] border-solid h-[28px] relative rounded-[2px] shrink-0 w-[40px]" data-node-id="12:650" data-name="Rectangle" />
            <div className="[word-break:break-word] content-stretch flex flex-col items-start not-italic overflow-clip relative shrink-0" data-node-id="12:651" data-name="Frame">
              <p className="font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[20px] relative shrink-0 text-[13px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="12:652">
                แผ่นเอกสาร
              </p>
              <p className="font-['IBM_Plex_Mono:Regular'] leading-[16px] relative shrink-0 text-[11.5px] text-[color:var(--color\/ink-3,#6c695f)] tracking-[0.23px] whitespace-pre" data-node-id="12:653">{`color/sheet  #FBF8F2`}</p>
            </div>
          </div>
          <div className="content-stretch flex gap-[12px] items-center overflow-clip relative shrink-0" data-node-id="12:654" data-name="Frame">
            <div className="bg-[var(--color\/sunk,#e9e2d4)] border border-[var(--color\/rule,#dcd3c2)] border-solid h-[28px] relative rounded-[2px] shrink-0 w-[40px]" data-node-id="12:655" data-name="Rectangle" />
            <div className="[word-break:break-word] content-stretch flex flex-col items-start not-italic overflow-clip relative shrink-0" data-node-id="12:656" data-name="Frame">
              <p className="font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[20px] relative shrink-0 text-[13px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="12:657">
                ช่องกรอก / พื้นรอง
              </p>
              <p className="font-['IBM_Plex_Mono:Regular'] leading-[16px] relative shrink-0 text-[11.5px] text-[color:var(--color\/ink-3,#6c695f)] tracking-[0.23px] whitespace-pre" data-node-id="12:658">{`color/sunk  #E9E2D4`}</p>
            </div>
          </div>
          <div className="content-stretch flex gap-[12px] items-center overflow-clip relative shrink-0" data-node-id="12:659" data-name="Frame">
            <div className="bg-[var(--color\/rule,#dcd3c2)] border border-[var(--color\/rule,#dcd3c2)] border-solid h-[28px] relative rounded-[2px] shrink-0 w-[40px]" data-node-id="12:660" data-name="Rectangle" />
            <div className="[word-break:break-word] content-stretch flex flex-col items-start not-italic overflow-clip relative shrink-0" data-node-id="12:661" data-name="Frame">
              <p className="font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[20px] relative shrink-0 text-[13px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="12:662">
                เส้นบรรทัด
              </p>
              <p className="font-['IBM_Plex_Mono:Regular'] leading-[16px] relative shrink-0 text-[11.5px] text-[color:var(--color\/ink-3,#6c695f)] tracking-[0.23px] whitespace-pre" data-node-id="12:663">{`color/rule  #DCD3C2`}</p>
            </div>
          </div>
          <div className="content-stretch flex gap-[12px] items-center overflow-clip relative shrink-0" data-node-id="12:664" data-name="Frame">
            <div className="bg-[var(--color\/rule-strong,#b8ac97)] border border-[var(--color\/rule,#dcd3c2)] border-solid h-[28px] relative rounded-[2px] shrink-0 w-[40px]" data-node-id="12:665" data-name="Rectangle" />
            <div className="[word-break:break-word] content-stretch flex flex-col items-start not-italic overflow-clip relative shrink-0" data-node-id="12:666" data-name="Frame">
              <p className="font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[20px] relative shrink-0 text-[13px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="12:667">
                กรอบ / เส้นประ
              </p>
              <p className="font-['IBM_Plex_Mono:Regular'] leading-[16px] relative shrink-0 text-[11.5px] text-[color:var(--color\/ink-3,#6c695f)] tracking-[0.23px] whitespace-pre" data-node-id="12:668">{`color/rule-strong  #B8AC97`}</p>
            </div>
          </div>
          <div className="content-stretch flex gap-[12px] items-center overflow-clip relative shrink-0" data-node-id="12:669" data-name="Frame">
            <div className="bg-[var(--color\/ink,#1b2130)] border border-[var(--color\/rule,#dcd3c2)] border-solid h-[28px] relative rounded-[2px] shrink-0 w-[40px]" data-node-id="12:670" data-name="Rectangle" />
            <div className="[word-break:break-word] content-stretch flex flex-col items-start not-italic overflow-clip relative shrink-0" data-node-id="12:671" data-name="Frame">
              <p className="font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[20px] relative shrink-0 text-[13px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="12:672">
                หมึกหลัก
              </p>
              <p className="font-['IBM_Plex_Mono:Regular'] leading-[16px] relative shrink-0 text-[11.5px] text-[color:var(--color\/ink-3,#6c695f)] tracking-[0.23px] whitespace-pre" data-node-id="12:673">{`color/ink  #1B2130`}</p>
            </div>
          </div>
          <div className="content-stretch flex gap-[12px] items-center overflow-clip relative shrink-0" data-node-id="12:674" data-name="Frame">
            <div className="bg-[var(--color\/ink-2,#474c57)] border border-[var(--color\/rule,#dcd3c2)] border-solid h-[28px] relative rounded-[2px] shrink-0 w-[40px]" data-node-id="12:675" data-name="Rectangle" />
            <div className="[word-break:break-word] content-stretch flex flex-col items-start not-italic overflow-clip relative shrink-0" data-node-id="12:676" data-name="Frame">
              <p className="font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[20px] relative shrink-0 text-[13px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="12:677">
                หมึกรอง
              </p>
              <p className="font-['IBM_Plex_Mono:Regular'] leading-[16px] relative shrink-0 text-[11.5px] text-[color:var(--color\/ink-3,#6c695f)] tracking-[0.23px] whitespace-pre" data-node-id="12:678">{`color/ink-2  #474C57`}</p>
            </div>
          </div>
          <div className="content-stretch flex gap-[12px] items-center overflow-clip relative shrink-0" data-node-id="12:679" data-name="Frame">
            <div className="bg-[var(--color\/ink-3,#6c695f)] border border-[var(--color\/rule,#dcd3c2)] border-solid h-[28px] relative rounded-[2px] shrink-0 w-[40px]" data-node-id="12:680" data-name="Rectangle" />
            <div className="[word-break:break-word] content-stretch flex flex-col items-start not-italic overflow-clip relative shrink-0" data-node-id="12:681" data-name="Frame">
              <p className="font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[20px] relative shrink-0 text-[13px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="12:682">
                หมึกจาง (ข้อมูลเสริม)
              </p>
              <p className="font-['IBM_Plex_Mono:Regular'] leading-[16px] relative shrink-0 text-[11.5px] text-[color:var(--color\/ink-3,#6c695f)] tracking-[0.23px] whitespace-pre" data-node-id="12:683">{`color/ink-3  #6C695F`}</p>
            </div>
          </div>
          <div className="content-stretch flex gap-[12px] items-center overflow-clip relative shrink-0" data-node-id="12:684" data-name="Frame">
            <div className="bg-[var(--color\/seal,#b03a24)] border border-[var(--color\/rule,#dcd3c2)] border-solid h-[28px] relative rounded-[2px] shrink-0 w-[40px]" data-node-id="12:685" data-name="Rectangle" />
            <div className="[word-break:break-word] content-stretch flex flex-col items-start not-italic overflow-clip relative shrink-0" data-node-id="12:686" data-name="Frame">
              <p className="font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[20px] relative shrink-0 text-[13px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="12:687">
                ชาด — ตราเอกลักษณ์
              </p>
              <p className="font-['IBM_Plex_Mono:Regular'] leading-[16px] relative shrink-0 text-[11.5px] text-[color:var(--color\/ink-3,#6c695f)] tracking-[0.23px] whitespace-pre" data-node-id="12:688">{`color/seal  #B03A24`}</p>
            </div>
          </div>
          <div className="content-stretch flex gap-[12px] items-center overflow-clip relative shrink-0" data-node-id="12:689" data-name="Frame">
            <div className="bg-[var(--color\/moss,#3d6047)] border border-[var(--color\/rule,#dcd3c2)] border-solid h-[28px] relative rounded-[2px] shrink-0 w-[40px]" data-node-id="12:690" data-name="Rectangle" />
            <div className="[word-break:break-word] content-stretch flex flex-col items-start not-italic overflow-clip relative shrink-0" data-node-id="12:691" data-name="Frame">
              <p className="font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[20px] relative shrink-0 text-[13px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="12:692">
                ได้รับสลิป / สำเร็จ
              </p>
              <p className="font-['IBM_Plex_Mono:Regular'] leading-[16px] relative shrink-0 text-[11.5px] text-[color:var(--color\/ink-3,#6c695f)] tracking-[0.23px] whitespace-pre" data-node-id="12:693">{`color/moss  #3D6047`}</p>
            </div>
          </div>
          <div className="content-stretch flex gap-[12px] items-center overflow-clip relative shrink-0" data-node-id="12:694" data-name="Frame">
            <div className="bg-[var(--color\/ochre,#8c5a0e)] border border-[var(--color\/rule,#dcd3c2)] border-solid h-[28px] relative rounded-[2px] shrink-0 w-[40px]" data-node-id="12:695" data-name="Rectangle" />
            <div className="[word-break:break-word] content-stretch flex flex-col items-start not-italic overflow-clip relative shrink-0" data-node-id="12:696" data-name="Frame">
              <p className="font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[20px] relative shrink-0 text-[13px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="12:697">
                รอชำระ / ข้อควรระวัง
              </p>
              <p className="font-['IBM_Plex_Mono:Regular'] leading-[16px] relative shrink-0 text-[11.5px] text-[color:var(--color\/ink-3,#6c695f)] tracking-[0.23px] whitespace-pre" data-node-id="12:698">{`color/ochre  #8C5A0E`}</p>
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-[1_0_0] flex-col gap-[12px] items-start min-w-px overflow-clip relative" data-node-id="12:699" data-name="Frame">
          <div className="border-[var(--color\/rule,#dcd3c2)] border-b border-solid content-stretch flex items-center overflow-clip pb-[8px] relative shrink-0 w-full" data-node-id="12:700" data-name="Frame">
            <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:SemiBold'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="12:701">
              ตัวอักษร — ไทยมาก่อน
            </p>
          </div>
          <div className="[word-break:break-word] border-[var(--color\/rule,#dcd3c2)] border-b border-solid content-stretch flex flex-col items-start not-italic overflow-clip pb-[8px] relative shrink-0 w-full whitespace-nowrap" data-node-id="12:702" data-name="Frame">
            <p className="font-['Trirong:SemiBold'] leading-[38px] relative shrink-0 text-[26px] text-[color:var(--color\/ink,#1b2130)]" data-node-id="12:703">
              ใบเสนอราคา
            </p>
            <p className="font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[18px] relative shrink-0 text-[12px] text-[color:var(--color\/ink-3,#6c695f)]" data-node-id="12:704">
              Trirong SemiBold 26/38 · หัวเรื่อง
            </p>
          </div>
          <div className="[word-break:break-word] border-[var(--color\/rule,#dcd3c2)] border-b border-solid content-stretch flex flex-col items-start not-italic overflow-clip pb-[8px] relative shrink-0 w-full whitespace-nowrap" data-node-id="12:705" data-name="Frame">
            <p className="font-['Trirong:Medium'] leading-[26px] relative shrink-0 text-[17px] text-[color:var(--color\/ink,#1b2130)]" data-node-id="12:706">
              ร้านกาแฟ Doi Brew
            </p>
            <p className="font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[18px] relative shrink-0 text-[12px] text-[color:var(--color\/ink-3,#6c695f)]" data-node-id="12:707">
              Trirong Medium 17/26 · ชื่อลูกค้า
            </p>
          </div>
          <div className="[word-break:break-word] border-[var(--color\/rule,#dcd3c2)] border-b border-solid content-stretch flex flex-col items-start not-italic overflow-clip pb-[8px] relative shrink-0 w-full whitespace-nowrap" data-node-id="12:708" data-name="Frame">
            <p className="font-['Trirong:Medium'] leading-[44px] relative shrink-0 text-[34px] text-[color:var(--color\/ink,#1b2130)]" data-node-id="12:709">
              ฿31,800.00
            </p>
            <p className="font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[18px] relative shrink-0 text-[12px] text-[color:var(--color\/ink-3,#6c695f)]" data-node-id="12:710">
              Trirong Medium 34/44 · ยอดหลัก
            </p>
          </div>
          <div className="[word-break:break-word] border-[var(--color\/rule,#dcd3c2)] border-b border-solid content-stretch flex flex-col items-start not-italic overflow-clip pb-[8px] relative shrink-0 w-full whitespace-nowrap" data-node-id="12:711" data-name="Frame">
            <p className="font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[24px] relative shrink-0 text-[17px] text-[color:var(--color\/ink,#1b2130)]" data-node-id="12:712">
              ฿58,240.00
            </p>
            <p className="font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[18px] relative shrink-0 text-[12px] text-[color:var(--color\/ink-3,#6c695f)]" data-node-id="12:713">
              Plex Sans Thai Looped Medium 17/24 · ยอดในรายการ
            </p>
          </div>
          <div className="[word-break:break-word] border-[var(--color\/rule,#dcd3c2)] border-b border-solid content-stretch flex flex-col font-['IBM_Plex_Sans_Thai_Looped:Regular'] items-start not-italic overflow-clip pb-[8px] relative shrink-0 w-full whitespace-nowrap" data-node-id="12:714" data-name="Frame">
            <p className="leading-[24px] relative shrink-0 text-[15px] text-[color:var(--color\/ink,#1b2130)]" data-node-id="12:715">
              ค่าแรงติดตั้งไฟเส้นและเดินสาย
            </p>
            <p className="leading-[18px] relative shrink-0 text-[12px] text-[color:var(--color\/ink-3,#6c695f)]" data-node-id="12:716">
              Plex Sans Thai Looped 15/24 · เนื้อความ
            </p>
          </div>
          <div className="[word-break:break-word] border-[var(--color\/rule,#dcd3c2)] border-b border-solid content-stretch flex flex-col items-start not-italic overflow-clip pb-[8px] relative shrink-0 w-full whitespace-nowrap" data-node-id="12:717" data-name="Frame">
            <p className="font-['IBM_Plex_Mono:Regular'] leading-[16px] relative shrink-0 text-[11.5px] text-[color:var(--color\/ink,#1b2130)] tracking-[0.23px]" data-node-id="12:718">
              QT-V-2569-0012 · LOT-2412-01
            </p>
            <p className="font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[18px] relative shrink-0 text-[12px] text-[color:var(--color\/ink-3,#6c695f)]" data-node-id="12:719">
              IBM Plex Mono 11.5/16 · เลขเอกสาร
            </p>
          </div>
          <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[20px] not-italic relative shrink-0 text-[13px] text-[color:var(--color\/ink-2,#474c57)] w-full" data-node-id="12:720">
            Trirong มีหัวกลมแบบไทยดั้งเดิมและละตินแบบมีเชิงที่ออกแบบมาคู่กัน จึงอ่านชื่อลูกค้าผสมไทย-อังกฤษได้ลื่น · Plex Sans Thai Looped ชัดในขนาดเล็กบนหน้างาน · ระยะบรรทัด 1.5–1.6 เท่า เผื่อที่ให้สระบน-ล่างและวรรณยุกต์ไม่ชนกัน
          </p>
        </div>
        <div className="content-stretch flex flex-[1_0_0] flex-col gap-[12px] items-start min-w-px overflow-clip relative" data-node-id="12:721" data-name="Frame">
          <div className="border-[var(--color\/rule,#dcd3c2)] border-b border-solid content-stretch flex items-center overflow-clip pb-[8px] relative shrink-0 w-full" data-node-id="12:722" data-name="Frame">
            <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:SemiBold'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="12:723">{`สถานะ & ตราชาด`}</p>
          </div>
          <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[20px] not-italic relative shrink-0 text-[13px] text-[color:var(--color\/ink-2,#474c57)] w-full" data-node-id="12:724">
            สถานะการชำระอ่านได้จากรูปทรงแม้พิมพ์ขาวดำ: วงกลมเติมตามความคืบหน้า
          </p>
          <div className="border-[var(--color\/rule,#dcd3c2)] border-b border-solid content-stretch flex gap-[12px] items-center overflow-clip pb-[6px] relative shrink-0 w-full" data-node-id="12:725" data-name="Frame">
            <StatusMark className="content-stretch flex gap-[6px] items-center relative shrink-0" />
            <p className="[word-break:break-word] flex-[1_0_0] font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[18px] min-w-px not-italic relative text-[12px] text-[color:var(--color\/ink-3,#6c695f)] text-right" data-node-id="12:730">
              เส้นประ ว่างเปล่า
            </p>
          </div>
          <div className="border-[var(--color\/rule,#dcd3c2)] border-b border-solid content-stretch flex gap-[12px] items-center overflow-clip pb-[6px] relative shrink-0 w-full" data-node-id="12:731" data-name="Frame">
            <StatusMark className="content-stretch flex gap-[6px] items-center relative shrink-0" status="Opened" />
            <p className="[word-break:break-word] flex-[1_0_0] font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[18px] min-w-px not-italic relative text-[12px] text-[color:var(--color\/ink-3,#6c695f)] text-right" data-node-id="12:737">
              เติม ¼
            </p>
          </div>
          <div className="border-[var(--color\/rule,#dcd3c2)] border-b border-solid content-stretch flex gap-[12px] items-center overflow-clip pb-[6px] relative shrink-0 w-full" data-node-id="12:738" data-name="Frame">
            <StatusMark className="bg-[var(--color\/ochre-tint,#f3e7cf)] content-stretch flex gap-[6px] items-center pl-[6px] pr-[8px] py-px relative rounded-[2px] shrink-0" status="Awaiting" />
            <p className="[word-break:break-word] flex-[1_0_0] font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[18px] min-w-px not-italic relative text-[12px] text-[color:var(--color\/ink-3,#6c695f)] text-right" data-node-id="12:744">
              เติม ½ + พื้นสีรองรับ
            </p>
          </div>
          <div className="border-[var(--color\/rule,#dcd3c2)] border-b border-solid content-stretch flex gap-[12px] items-center overflow-clip pb-[6px] relative shrink-0 w-full" data-node-id="12:745" data-name="Frame">
            <StatusMark className="content-stretch flex gap-[6px] items-center relative shrink-0" status="Paid" />
            <p className="[word-break:break-word] flex-[1_0_0] font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[18px] min-w-px not-italic relative text-[12px] text-[color:var(--color\/ink-3,#6c695f)] text-right" data-node-id="12:751">
              เติมเต็ม + เครื่องหมายถูก
            </p>
          </div>
          <div className="bg-[var(--color\/paper,#f2ede3)] border border-[var(--color\/rule,#dcd3c2)] border-solid content-stretch flex flex-col gap-[8px] items-start overflow-clip p-[14px] relative rounded-[3px] shrink-0 w-full" data-node-id="12:752" data-name="Frame">
            <div className="content-stretch flex gap-[10px] items-center overflow-clip relative shrink-0" data-node-id="12:753" data-name="Frame">
              <Seal className="bg-[var(--color\/seal,#b03a24)] relative shrink-0 size-[14px]" />
              <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[22px] not-italic relative shrink-0 text-[15px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="12:755">
                ตราชาด — รายละเอียดเดียวที่ซ้ำ
              </p>
            </div>
            <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[20px] min-w-full not-italic relative shrink-0 text-[13px] text-[color:var(--color\/ink-2,#474c57)] w-[min-content]" data-node-id="12:756">
              สี่เหลี่ยมชาด 6 px เหมือนตราประทับบนแบบก่อสร้าง ใช้เฉพาะ: เมนูล่างที่เลือก · หัวส่วนในเอกสาร · บรรทัดยอดชำระ/ยอดวันนี้ · จุดสุดท้ายของไทม์ไลน์และคอลัมน์ Finish · โมโนแกรมแบรนด์ — ห้ามใช้เป็นสีปุ่มหรือสีสถานะ
            </p>
          </div>
        </div>
      </div>
      <div className="[word-break:break-word] border-[var(--color\/rule,#dcd3c2)] border-solid border-t content-stretch flex gap-[24px] items-start not-italic overflow-clip pt-[20px] relative shrink-0 w-full" data-node-id="12:757" data-name="Frame">
        <div className="content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-w-px overflow-clip relative" data-node-id="12:758" data-name="Frame">
          <p className="font-['IBM_Plex_Mono:Medium'] leading-[18px] relative shrink-0 text-[12.5px] text-[color:var(--color\/seal,#b03a24)] tracking-[0.125px] whitespace-nowrap" data-node-id="12:759">
            01
          </p>
          <p className="font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[22px] relative shrink-0 text-[15px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="12:760">
            รายการแบบสมุดบัญชี
          </p>
          <p className="font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[20px] min-w-full relative shrink-0 text-[13px] text-[color:var(--color\/ink-2,#474c57)] w-[min-content]" data-node-id="12:761">
            แถวเต็มความกว้างคั่นด้วยเส้นบรรทัด แทนการ์ดลอย — สแกนแนวตั้งได้เร็ว
          </p>
        </div>
        <div className="content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-w-px overflow-clip relative" data-node-id="12:762" data-name="Frame">
          <p className="font-['IBM_Plex_Mono:Medium'] leading-[18px] relative shrink-0 text-[12.5px] text-[color:var(--color\/seal,#b03a24)] tracking-[0.125px] whitespace-nowrap" data-node-id="12:763">
            02
          </p>
          <p className="font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[22px] relative shrink-0 text-[15px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="12:764">
            ตัวเลขชิดขอบขวาเดียวกัน
          </p>
          <p className="font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[20px] min-w-full relative shrink-0 text-[13px] text-[color:var(--color\/ink-2,#474c57)] w-[min-content]" data-node-id="12:765">
            ยอดเงินทุกแถวอยู่บนแนวขวาเดียว เปรียบเทียบได้ทันที
          </p>
        </div>
        <div className="content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-w-px overflow-clip relative" data-node-id="12:766" data-name="Frame">
          <p className="font-['IBM_Plex_Mono:Medium'] leading-[18px] relative shrink-0 text-[12.5px] text-[color:var(--color\/seal,#b03a24)] tracking-[0.125px] whitespace-nowrap" data-node-id="12:767">
            03
          </p>
          <p className="font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[22px] relative shrink-0 text-[15px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="12:768">
            เลขเอกสารอยู่อย่างเงียบ ๆ
          </p>
          <p className="font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[20px] min-w-full relative shrink-0 text-[13px] text-[color:var(--color\/ink-2,#474c57)] w-[min-content]" data-node-id="12:769">
            Mono ขนาดเล็กสีหมึกจาง เหนือชื่อลูกค้า
          </p>
        </div>
        <div className="content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-w-px overflow-clip relative" data-node-id="12:770" data-name="Frame">
          <p className="font-['IBM_Plex_Mono:Medium'] leading-[18px] relative shrink-0 text-[12.5px] text-[color:var(--color\/seal,#b03a24)] tracking-[0.125px] whitespace-nowrap" data-node-id="12:771">
            04
          </p>
          <p className="font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[22px] relative shrink-0 text-[15px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="12:772">
            ความหนาแน่นใช้งานจริง
          </p>
          <p className="font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[20px] min-w-full relative shrink-0 text-[13px] text-[color:var(--color\/ink-2,#474c57)] w-[min-content]" data-node-id="12:773">
            ระยะ 4 pt · แถว ~96 px · ปุ่ม 52 px สำหรับนิ้วหน้างาน
          </p>
        </div>
      </div>
    </div>
  );
}
