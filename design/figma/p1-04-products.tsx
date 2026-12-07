const imgIcon = "https://www.figma.com/api/mcp/asset/89da387f-26d6-4454-b557-53dd3e9d3db4.svg";
const imgIcon1 = "https://www.figma.com/api/mcp/asset/3b7e2448-426a-4ad0-a695-147dd15843f5.svg";
const imgIcon2 = "https://www.figma.com/api/mcp/asset/365c2b11-3b2e-4b45-9a26-9ec913fd1c96.svg";
const imgIcon3 = "https://www.figma.com/api/mcp/asset/f348a049-c8b0-4032-865e-ba8d88fa2ee3.svg";
const imgIcon4 = "https://www.figma.com/api/mcp/asset/e150741a-6f77-4ea0-ae03-1f4296799ff9.svg";
const imgIconImage = "https://www.figma.com/api/mcp/asset/45712077-27ee-4d0b-9d91-38ef79ead6d0.svg";
const imgSystem = "https://www.figma.com/api/mcp/asset/f3d63837-47bd-43be-9740-09328a00aabf.svg";
const imgIconPlus = "https://www.figma.com/api/mcp/asset/1285c966-13ac-4eff-86e6-900137c61a51.svg";
const imgIconSearch = "https://www.figma.com/api/mcp/asset/1a8fe6bb-46cc-49c4-ad7d-6e8a881e6270.svg";
const imgIconFilter = "https://www.figma.com/api/mcp/asset/e2b24b83-4c0e-4ef2-87a4-83a038797b71.svg";

function Seal({ className }: { className?: string }) {
  return <div className={className || "bg-[var(--color\\/seal,#b03a24)] relative size-[6px]"} data-node-id="2:86" data-name="Seal" />;
}

type NavBarProps = {
  className?: string;
  active?: "Products";
};

function NavBar({ className, active = "Products" }: NavBarProps) {
  return (
    <div className={className || "bg-[var(--color\\/sheet,#fbf8f2)] border-[var(--color\\/rule,#dcd3c2)] border-solid border-t content-stretch flex h-[78px] items-start pb-[16px] px-[8px] relative w-[390px]"} data-node-id="2:178">
      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[4px] h-full items-center min-w-px overflow-clip relative" data-node-id="2:179" data-name="item/Home">
        <div className="content-stretch flex flex-col h-[10px] items-center overflow-clip relative shrink-0 w-[24px]" data-node-id="2:181" data-name="mark" />
        <div className="relative shrink-0 size-[24px]" data-node-id="2:182" data-name="icon">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon} />
        </div>
        <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink-3,#6c695f)] whitespace-nowrap" data-node-id="2:185">
          หน้าหลัก
        </p>
      </div>
      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[4px] h-full items-center min-w-px overflow-clip relative" data-node-id="2:186" data-name="item/Products">
        <div className="content-stretch flex flex-col h-[10px] items-center overflow-clip relative shrink-0 w-[24px]" data-node-id="2:188" data-name="mark">
          <Seal className="bg-[var(--color\/seal,#b03a24)] relative shrink-0 size-[6px]" />
        </div>
        <div className="relative shrink-0 size-[24px]" data-node-id="2:189" data-name="icon">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon1} />
        </div>
        <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="2:192">
          สินค้า
        </p>
      </div>
      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[4px] h-full items-center min-w-px overflow-clip relative" data-node-id="2:193" data-name="item/Scan">
        <div className="content-stretch flex flex-col h-[10px] items-center overflow-clip relative shrink-0 w-[24px]" data-node-id="2:195" data-name="mark" />
        <div className="relative shrink-0 size-[24px]" data-node-id="2:196" data-name="icon">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon2} />
        </div>
        <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink-3,#6c695f)] whitespace-nowrap" data-node-id="2:199">
          สแกน
        </p>
      </div>
      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[4px] h-full items-center min-w-px overflow-clip relative" data-node-id="2:200" data-name="item/Docs">
        <div className="content-stretch flex flex-col h-[10px] items-center overflow-clip relative shrink-0 w-[24px]" data-node-id="2:202" data-name="mark" />
        <div className="relative shrink-0 size-[24px]" data-node-id="2:203" data-name="icon">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon3} />
        </div>
        <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink-3,#6c695f)] whitespace-nowrap" data-node-id="2:206">
          เอกสาร
        </p>
      </div>
      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[4px] h-full items-center min-w-px overflow-clip relative" data-node-id="2:207" data-name="item/Reports">
        <div className="content-stretch flex flex-col h-[10px] items-center overflow-clip relative shrink-0 w-[24px]" data-node-id="2:209" data-name="mark" />
        <div className="relative shrink-0 size-[24px]" data-node-id="2:210" data-name="icon">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon4} />
        </div>
        <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink-3,#6c695f)] whitespace-nowrap" data-node-id="2:213">
          รายงาน
        </p>
      </div>
    </div>
  );
}

type ProductRowProps = {
  className?: string;
  name?: string;
  price?: string;
  qty?: string;
  sku?: string;
};

function ProductRow({ className, name = "หลอด LED E27 9W Daylight", price = "฿69.00", qty = "128", sku = "BS-E27-09W · แบรนด์ A" }: ProductRowProps) {
  return (
    <div className={className || "bg-[var(--color\\/sheet,#fbf8f2)] border-[var(--color\\/rule,#dcd3c2)] border-b border-solid content-stretch flex gap-[14px] items-center px-[20px] py-[14px] relative w-[390px]"} data-node-id="3:69" data-name="ProductRow">
      <div className="bg-[var(--color\/sunk,#e9e2d4)] content-stretch flex items-center justify-center overflow-clip relative rounded-[2px] shrink-0 size-[52px]" data-node-id="3:70" data-name="thumb">
        <div className="relative shrink-0 size-[20px]" data-node-id="3:71" data-name="Icon/image">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconImage} />
        </div>
      </div>
      <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[2px] items-start min-w-px overflow-clip relative" data-node-id="3:75" data-name="info">
        <p className="font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[22px] min-w-full not-italic relative shrink-0 text-[15px] text-[color:var(--color\/ink,#1b2130)] w-[min-content]" data-node-id="3:76">
          {name}
        </p>
        <p className="font-['IBM_Plex_Mono:Regular'] font-normal leading-[16px] relative shrink-0 text-[11.5px] text-[color:var(--color\/ink-3,#6c695f)] tracking-[0.23px] whitespace-nowrap" data-node-id="3:77" style={{ fontVariationSettings: '"wdth" 100' }}>
          {sku}
        </p>
        <p className="font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:var(--color\/ink-2,#474c57)] whitespace-nowrap" data-node-id="3:78">
          {price}
        </p>
      </div>
      <div className="[word-break:break-word] content-stretch flex flex-col items-end not-italic overflow-clip relative shrink-0 whitespace-nowrap" data-node-id="3:79" data-name="qty">
        <p className="font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[18px] relative shrink-0 text-[12px] text-[color:var(--color\/ink-3,#6c695f)]" data-node-id="3:80">
          คงเหลือ
        </p>
        <p className="font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[24px] relative shrink-0 text-[17px] text-[color:var(--color\/ink,#1b2130)]" data-node-id="3:81">
          {qty}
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

export default function P104() {
  return (
    <div className="content-stretch flex flex-col gap-[4px] items-start relative size-full" data-node-id="8:447" data-name="P1-04 รายการสินค้า">
      <p className="[word-break:break-word] font-['IBM_Plex_Mono:Medium'] leading-[18px] not-italic relative shrink-0 text-[12.5px] text-[color:var(--color\/seal,#b03a24)] tracking-[0.125px] whitespace-nowrap" data-node-id="8:449">
        P1-04
      </p>
      <p className="[word-break:break-word] font-['Trirong:Medium'] leading-[30px] not-italic relative shrink-0 text-[20px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="8:450">
        รายการสินค้า
      </p>
      <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Regular'] h-[36px] leading-[18px] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/ink-2,#474c57)] w-[390px]" data-node-id="8:448">
        STK-02 · STK-03 · STK-04 · จัดกลุ่มแบรนด์ → สินค้า, ค้นหาข้ามแบรนด์
      </p>
      <div className="h-[14px] relative shrink-0 w-[10px]" data-node-id="8:451" data-name="Frame" />
      <div className="bg-[var(--color\/paper,#f2ede3)] border border-[var(--color\/rule-strong,#b8ac97)] border-solid content-stretch flex flex-col h-[844px] items-start overflow-clip relative rounded-[6px] shrink-0 w-[390px]" data-node-id="8:452" data-name="Screen · P1-04">
        <StatusBar className="content-stretch flex h-[44px] items-center justify-between pl-[28px] pr-[24px] relative shrink-0 w-[390px]" />
        <div className="content-stretch flex flex-[1_0_0] flex-col items-start min-h-px overflow-clip relative w-full" data-node-id="8:465" data-name="body">
          <div className="content-stretch flex items-center overflow-clip pb-[8px] pl-[20px] pr-[12px] pt-[6px] relative shrink-0 w-full" data-node-id="8:466" data-name="header">
            <p className="[word-break:break-word] flex-[1_0_0] font-['Trirong:SemiBold'] leading-[38px] min-w-px not-italic relative text-[26px] text-[color:var(--color\/ink,#1b2130)]" data-node-id="8:467">
              สินค้า · Bank Studio
            </p>
            <div className="content-stretch flex items-center justify-center overflow-clip relative shrink-0 size-[40px]" data-node-id="8:468" data-name="btn/plus">
              <div className="relative shrink-0 size-[22px]" data-node-id="8:469" data-name="Icon/plus">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconPlus} />
              </div>
            </div>
          </div>
          <div className="content-stretch flex flex-col items-start overflow-clip pb-[4px] px-[20px] relative shrink-0 w-full" data-node-id="8:472" data-name="Frame">
            <div className="content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="8:473" data-name="field/">
              <div className="bg-[var(--color\/sheet,#fbf8f2)] border border-[var(--color\/rule,#dcd3c2)] border-solid content-stretch flex gap-[10px] h-[46px] items-center overflow-clip px-[14px] relative rounded-[2px] shrink-0 w-full" data-node-id="8:474" data-name="Frame">
                <div className="relative shrink-0 size-[18px]" data-node-id="8:475" data-name="Icon/search">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconSearch} />
                </div>
                <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[24px] not-italic relative shrink-0 text-[15px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="8:479">
                  E27
                </p>
              </div>
            </div>
          </div>
          <div className="border-[var(--color\/rule,#dcd3c2)] border-b border-solid content-stretch flex gap-[22px] items-start overflow-clip px-[20px] relative shrink-0 w-full" data-node-id="8:480" data-name="brand tabs">
            <div className="border-[var(--color\/ink,#1b2130)] border-b-2 border-solid content-stretch flex flex-col items-start overflow-clip py-[10px] relative shrink-0" data-node-id="8:481" data-name="tab/ทั้งหมด">
              <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[22px] not-italic relative shrink-0 text-[15px] text-[color:var(--color\/ink,#1b2130)] whitespace-nowrap" data-node-id="8:482">
                ทั้งหมด
              </p>
            </div>
            <div className="content-stretch flex flex-col items-start overflow-clip py-[10px] relative shrink-0" data-node-id="8:483" data-name="tab/แบรนด์ A">
              <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[22px] not-italic relative shrink-0 text-[15px] text-[color:var(--color\/ink-3,#6c695f)] whitespace-nowrap" data-node-id="8:484">
                แบรนด์ A
              </p>
            </div>
            <div className="content-stretch flex flex-col items-start overflow-clip py-[10px] relative shrink-0" data-node-id="8:485" data-name="tab/แบรนด์ B">
              <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[22px] not-italic relative shrink-0 text-[15px] text-[color:var(--color\/ink-3,#6c695f)] whitespace-nowrap" data-node-id="8:486">
                แบรนด์ B
              </p>
            </div>
            <div className="content-stretch flex flex-col items-start overflow-clip py-[10px] relative shrink-0" data-node-id="8:487" data-name="tab/+ จัดการแบรนด์">
              <p className="[word-break:break-word] font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[22px] not-italic relative shrink-0 text-[15px] text-[color:var(--color\/ink-3,#6c695f)] whitespace-nowrap" data-node-id="8:488">
                + จัดการแบรนด์
              </p>
            </div>
          </div>
          <div className="content-stretch flex items-center overflow-clip pl-[20px] pr-[12px] pt-[6px] relative shrink-0 w-full" data-node-id="8:489" data-name="Frame">
            <p className="[word-break:break-word] flex-[1_0_0] font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[20px] min-w-px not-italic relative text-[13px] text-[color:var(--color\/ink-2,#474c57)]" data-node-id="8:490">
              พบ 6 รายการที่ตรงกับ “E27”
            </p>
            <div className="content-stretch flex items-center justify-center overflow-clip relative shrink-0 size-[40px]" data-node-id="8:491" data-name="btn/filter">
              <div className="relative shrink-0 size-[22px]" data-node-id="8:492" data-name="Icon/filter">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconFilter} />
              </div>
            </div>
          </div>
          <div className="content-stretch flex items-center overflow-clip pb-[8px] pt-[16px] px-[20px] relative shrink-0 w-full" data-node-id="8:495" data-name="group head">
            <p className="[word-break:break-word] flex-[1_0_0] font-['IBM_Plex_Sans_Thai_Looped:SemiBold'] leading-[18px] min-w-px not-italic relative text-[12px] text-[color:var(--color\/ink,#1b2130)]" data-node-id="8:496">
              แบรนด์ A
            </p>
          </div>
          <div className="border-[var(--color\/rule,#dcd3c2)] border-solid border-t content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="8:497" data-name="Frame">
            <ProductRow className="bg-[var(--color\/sheet,#fbf8f2)] border-[var(--color\/rule,#dcd3c2)] border-b border-solid content-stretch flex gap-[14px] items-center px-[20px] py-[14px] relative shrink-0 w-full" />
            <div className="bg-[var(--color\/sheet,#fbf8f2)] border-[var(--color\/rule,#dcd3c2)] border-b border-solid content-stretch flex gap-[14px] items-center px-[20px] py-[14px] relative shrink-0 w-full" data-node-id="8:511" data-name="ProductRow">
              <div className="bg-[var(--color\/sunk,#e9e2d4)] content-stretch flex items-center justify-center overflow-clip relative rounded-[2px] shrink-0 size-[52px]" data-node-id="I8:511;3:70" data-name="thumb">
                <div className="relative shrink-0 size-[20px]" data-node-id="I8:511;3:71" data-name="Icon/image">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconImage} />
                </div>
              </div>
              <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[2px] items-start min-w-px overflow-clip relative" data-node-id="I8:511;3:75" data-name="info">
                <p className="font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[22px] min-w-full not-italic relative shrink-0 text-[15px] text-[color:var(--color\/ink,#1b2130)] w-[min-content]" data-node-id="I8:511;3:76">
                  หลอด LED E27 12W Warm White
                </p>
                <p className="font-['IBM_Plex_Mono:Regular'] font-normal leading-[16px] relative shrink-0 text-[11.5px] text-[color:var(--color\/ink-3,#6c695f)] tracking-[0.23px] whitespace-nowrap" data-node-id="I8:511;3:77" style={{ fontVariationSettings: '"wdth" 100' }}>
                  BS-E27-12W · แบรนด์ A
                </p>
                <p className="font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:var(--color\/ink-2,#474c57)] whitespace-nowrap" data-node-id="I8:511;3:78">
                  ฿89.00
                </p>
              </div>
              <div className="[word-break:break-word] content-stretch flex flex-col items-end not-italic overflow-clip relative shrink-0 whitespace-nowrap" data-node-id="I8:511;3:79" data-name="qty">
                <p className="font-['IBM_Plex_Sans_Thai_Looped:Regular'] leading-[18px] relative shrink-0 text-[12px] text-[color:var(--color\/ink-3,#6c695f)]" data-node-id="I8:511;3:80">
                  คงเหลือ
                </p>
                <p className="font-['IBM_Plex_Sans_Thai_Looped:Medium'] leading-[24px] relative shrink-0 text-[17px] text-[color:var(--color\/ochre,#8c5a0e)]" data-node-id="I8:511;3:81">
                  4
                </p>
              </div>
            </div>
          </div>
          <div className="content-stretch flex items-center overflow-clip pb-[8px] pt-[16px] px-[20px] relative shrink-0 w-full" data-node-id="8:524" data-name="group head">
            <p className="[word-break:break-word] flex-[1_0_0] font-['IBM_Plex_Sans_Thai_Looped:SemiBold'] leading-[18px] min-w-px not-italic relative text-[12px] text-[color:var(--color\/ink,#1b2130)]" data-node-id="8:525">
              แบรนด์ B
            </p>
          </div>
          <div className="border-[var(--color\/rule,#dcd3c2)] border-solid border-t content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="8:526" data-name="Frame">
            <ProductRow className="bg-[var(--color\/sheet,#fbf8f2)] border-[var(--color\/rule,#dcd3c2)] border-b border-solid content-stretch flex gap-[14px] items-center px-[20px] py-[14px] relative shrink-0 w-full" name="ขั้วหลอด E27 เซรามิก" price="฿35.00" qty="310" sku="BS-SK-E27 · แบรนด์ B" />
            <ProductRow className="bg-[var(--color\/sheet,#fbf8f2)] border-[var(--color\/rule,#dcd3c2)] border-b border-solid content-stretch flex gap-[14px] items-center px-[20px] py-[14px] relative shrink-0 w-full" name="หลอดวินเทจ E27 ST64 4W" price="฿159.00" qty="46" sku="BS-ST64-04 · แบรนด์ B" />
          </div>
        </div>
        <NavBar className="bg-[var(--color\/sheet,#fbf8f2)] border-[var(--color\/rule,#dcd3c2)] border-solid border-t content-stretch flex h-[78px] items-start pb-[16px] px-[8px] relative shrink-0 w-[390px]" />
      </div>
    </div>
  );
}
