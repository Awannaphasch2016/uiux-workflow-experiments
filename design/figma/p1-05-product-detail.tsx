const imgSystem = "https://www.figma.com/api/mcp/asset/3d78f81a-e1d7-41d2-8147-766fa371683d.svg";
const imgIconBack = "https://www.figma.com/api/mcp/asset/c09c1fa3-992d-4541-b5ff-24ac34c1c821.svg";
const imgIconMore = "https://www.figma.com/api/mcp/asset/47472487-5646-413a-92e7-737782a31440.svg";
const imgIconImage = "https://www.figma.com/api/mcp/asset/aa690313-3983-403a-87c2-52ee218a94a5.svg";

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

type TagProps = {
  className?: string;
  label?: string;
  tone?: "Neutral" | "Moss" | "Ochre";
};

function Tag({ className, label = "มี VAT", tone = "Neutral" }: TagProps) {
  const isMoss = tone === "Moss";
  const isOchre = tone === "Ochre";
  return (
    <div className={className || `border border-solid content-stretch flex items-start px-[7px] py-px relative rounded-[2px] ${isOchre ? String.raw`border-[var(--color\/ochre,#8c5a0e)]` : isMoss ? String.raw`border-[var(--color\/moss,#3d6047)]` : String.raw`border-[var(--color\/rule-strong,#b8ac97)]`}`} id={isOchre ? "node-2_116" : isMoss ? "node-2_114" : "node-2_110"}>
      {tone === "Neutral" && (
        <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink-2,#474c57)] whitespace-nowrap" data-node-id="2:111">
          {label}
        </p>
      )}
      {isMoss && (
        <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/moss,#3d6047)] whitespace-nowrap" data-node-id="2:115">
          {label}
        </p>
      )}
      {isOchre && (
        <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ochre,#8c5a0e)] whitespace-nowrap" data-node-id="2:117">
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

export default function P105() {
  return (
    <div className="content-stretch flex flex-col gap-[4px] items-start relative size-full" data-node-id="8:589" data-name="P1-05 รายละเอียดสินค้า + ล็อต">
      <p className="[word-break:break-word] font-['IBM_Plex_Mono:Medium'] leading-[18px] not-italic relative shrink-0 text-[12.5px] text-[color:var(--color\/seal,#b03a24)] tracking-[0.125px] whitespace-nowrap" data-node-id="8:591">
        P1-05
      </p>
      <p className="[word-break:break-word] font-['Trirong:Medium'] leading-[30px] not-italic relative shrink-0 text-[20px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="8:592">
        รายละเอียดสินค้า + ล็อต
      </p>
      <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Regular'] h-[36px] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink-2,#474c57)] w-[390px]" data-node-id="8:590">
        STK-03 · STK-07 · STK-08 · STK-12 (เจ้าของเห็นต้นทุน)
      </p>
      <div className="h-[14px] relative shrink-0 w-[10px]" data-node-id="8:593" data-name="Frame" />
      <div className="bg-[var(--color\/paper,#f2ede3)] border border-[var(--color\/rule-strong,#b8ac97)] border-solid content-stretch flex flex-col h-[844px] items-start overflow-clip relative rounded-[6px] shrink-0 w-[390px]" data-node-id="8:594" data-name="Screen · P1-05">
        <StatusBar className="content-stretch flex h-[44px] items-center justify-between pl-[28px] pr-[24px] relative shrink-0 w-[390px]" />
        <div className="content-stretch flex gap-[4px] items-center overflow-clip pb-[6px] pt-[2px] px-[8px] relative shrink-0 w-full" data-node-id="8:607" data-name="header">
          <div className="content-stretch flex items-center justify-center overflow-clip relative shrink-0 size-[40px]" data-node-id="8:609" data-name="btn/back">
            <div className="relative shrink-0 size-[22px]" data-node-id="8:610" data-name="Icon/back">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconBack} />
            </div>
          </div>
          <p className="[word-break:break-word] flex-[1_0_0] font-['Trirong:Medium'] leading-[30px] min-w-px not-italic relative text-[20px] text-[color:var(--color\/ink,#1b2130)]" data-node-id="8:608">
            รายละเอียดสินค้า
          </p>
          <div className="content-stretch flex items-center justify-center overflow-clip relative shrink-0 size-[40px]" data-node-id="8:613" data-name="btn/more">
            <div className="relative shrink-0 size-[22px]" data-node-id="8:614" data-name="Icon/more">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconMore} />
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-[1_0_0] flex-col gap-[12px] items-start min-h-px overflow-clip pb-[12px] pt-[2px] px-[20px] relative w-full" data-node-id="8:619" data-name="body">
          <div className="bg-[var(--color\/sunk,#e9e2d4)] border border-[var(--color\/rule,#dcd3c2)] border-solid content-stretch flex h-[168px] items-center justify-center overflow-clip relative rounded-[3px] shrink-0 w-full" data-node-id="8:620" data-name="photo">
            <div className="relative shrink-0 size-[32px]" data-node-id="8:621" data-name="Icon/image">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconImage} />
            </div>
          </div>
          <div className="bg-[var(--color\/sheet,#fbf8f2)] border border-[var(--color\/rule,#dcd3c2)] border-solid content-stretch flex flex-col gap-[4px] items-start overflow-clip px-[16px] py-[12px] relative rounded-[3px] shrink-0 w-full" data-node-id="8:625" data-name="sheet">
            <Tag className="border border-[var(--color\/rule-strong,#b8ac97)] border-solid content-stretch flex items-start px-[7px] py-px relative rounded-[2px] shrink-0" label="แบรนด์ A" />
            <p className="[word-break:break-word] font-['Trirong:Medium'] leading-[30px] not-italic relative shrink-0 text-[20px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="8:628">
              หลอด LED E27 9W Daylight
            </p>
            <p className="[word-break:break-word] font-['IBM_Plex_Mono:Regular'] leading-[16px] not-italic relative shrink-0 text-[11.5px] text-[color:var(--color\/ink-3,#6c695f)] tracking-[0.23px] whitespace-nowrap" data-node-id="8:629">
              SKU BS-E27-09W
            </p>
            <div className="border-[var(--color\/rule,#dcd3c2)] border-solid border-t content-stretch flex items-center overflow-clip pt-[6px] relative shrink-0 w-full" data-node-id="8:630" data-name="Frame">
              <p className="[word-break:break-word] flex-[1_0_0] font-['Trirong:SemiBold'] leading-[38px] min-w-px not-italic relative text-[26px] text-[color:var(--color\/ink,#1b2130)]" data-node-id="8:631">
                ฿69.00
              </p>
              <Tag className="border border-[var(--color\/moss,#3d6047)] border-solid content-stretch flex items-start px-[7px] py-px relative rounded-[2px] shrink-0" label="คงเหลือ 128 ชิ้น" tone="Moss" />
            </div>
          </div>
          <div className="bg-[var(--color\/sheet,#fbf8f2)] border border-[var(--color\/rule,#dcd3c2)] border-solid content-stretch flex flex-col items-start overflow-clip px-[16px] py-[12px] relative rounded-[3px] shrink-0 w-full" data-node-id="8:634" data-name="sheet">
            <div className="border-[var(--color\/rule,#dcd3c2)] border-b border-solid content-stretch flex items-center overflow-clip pb-[8px] relative shrink-0 w-full" data-node-id="8:635" data-name="Frame">
              <p className="[word-break:break-word] flex-[1_0_0] font-['IBM_Plex_Sans_Thai_Looped:SemiBold'] leading-[18px] min-w-px not-italic relative text-[12px] text-[color:var(--color\/ink,#1b2130)]" data-node-id="8:636">
                ล็อตสินค้า (ตัดแบบ FIFO)
              </p>
              <Tag className="border border-[var(--color\/ochre,#8c5a0e)] border-solid content-stretch flex items-start px-[7px] py-px relative rounded-[2px] shrink-0" label="เฉพาะเจ้าของ" tone="Ochre" />
            </div>
            <div className="border-[var(--color\/rule,#dcd3c2)] border-b border-solid content-stretch flex items-center overflow-clip py-[10px] relative shrink-0 w-full" data-node-id="8:639" data-name="Frame">
              <div className="content-stretch flex flex-[1_0_0] flex-col gap-[2px] items-start min-w-px overflow-clip relative" data-node-id="8:640" data-name="Frame">
                <div className="content-stretch flex gap-[8px] items-center overflow-clip relative shrink-0" data-node-id="8:641" data-name="Frame">
                  <p className="[word-break:break-word] font-['IBM_Plex_Mono:Medium'] leading-[18px] not-italic relative shrink-0 text-[12.5px] text-[color:var(--color\/ink,#1b2130)] tracking-[0.125px] whitespace-nowrap" data-node-id="8:642">
                    LOT-2412-01
                  </p>
                  <Tag className="border border-[var(--color\/rule-strong,#b8ac97)] border-solid content-stretch flex items-start px-[7px] py-px relative rounded-[2px] shrink-0" label="ตัดก่อน" />
                </div>
                <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink-2,#474c57)] whitespace-nowrap" data-node-id="8:645">
                  รับเข้า 02 ธ.ค. 69
                </p>
              </div>
              <div className="[word-break:break-word] content-stretch flex flex-col items-end not-italic overflow-clip relative shrink-0 whitespace-nowrap" data-node-id="8:646" data-name="Frame">
                <p className="font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[22px] relative shrink-0 text-[15px] text-[color:var(--color\/ink,#1b2130)]" data-node-id="8:647">
                  เหลือ 28
                </p>
                <p className="font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[18px] relative shrink-0 text-[12px] text-[color:var(--color\/ink-2,#474c57)]" data-node-id="8:648">
                  ทุน ฿32.00
                </p>
              </div>
            </div>
            <div className="content-stretch flex items-center overflow-clip py-[10px] relative shrink-0 w-full" data-node-id="8:649" data-name="Frame">
              <div className="content-stretch flex flex-[1_0_0] flex-col gap-[2px] items-start min-w-px overflow-clip relative" data-node-id="8:650" data-name="Frame">
                <div className="content-stretch flex items-center overflow-clip relative shrink-0" data-node-id="8:651" data-name="Frame">
                  <p className="[word-break:break-word] font-['IBM_Plex_Mono:Medium'] leading-[18px] not-italic relative shrink-0 text-[12.5px] text-[color:var(--color\/ink,#1b2130)] tracking-[0.125px] whitespace-nowrap" data-node-id="8:652">
                    LOT-2412-02
                  </p>
                </div>
                <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink-2,#474c57)] whitespace-nowrap" data-node-id="8:653">
                  รับเข้า 05 ธ.ค. 69
                </p>
              </div>
              <div className="[word-break:break-word] content-stretch flex flex-col items-end not-italic overflow-clip relative shrink-0 whitespace-nowrap" data-node-id="8:654" data-name="Frame">
                <p className="font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[22px] relative shrink-0 text-[15px] text-[color:var(--color\/ink,#1b2130)]" data-node-id="8:655">
                  เหลือ 100
                </p>
                <p className="font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[18px] relative shrink-0 text-[12px] text-[color:var(--color\/ink-2,#474c57)]" data-node-id="8:656">
                  ทุน ฿30.50
                </p>
              </div>
            </div>
          </div>
        </div>
        <div className="bg-[var(--color\/paper,#f2ede3)] border-[var(--color\/rule,#dcd3c2)] border-solid border-t content-stretch flex gap-[10px] items-start overflow-clip pb-[20px] pt-[10px] px-[20px] relative shrink-0 w-full" data-node-id="8:657" data-name="footer">
          <Button className="bg-[var(--color\/sheet,#fbf8f2)] border border-[var(--color\/rule-strong,#b8ac97)] border-solid content-stretch flex flex-[1_0_0] h-[52px] items-center justify-center min-w-px px-[20px] relative rounded-[3px]" kind="Secondary" label="พิมพ์ QR" />
          <Button className="bg-[var(--color\/ink,#1b2130)] content-stretch flex flex-[1_0_0] h-[52px] items-center justify-center min-w-px px-[20px] relative rounded-[3px]" label="รับเข้าล็อต" />
        </div>
      </div>
    </div>
  );
}
