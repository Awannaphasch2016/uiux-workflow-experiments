import { useRef, useState } from 'react';
import { can, commitImport, importTemplateCsv, previewImport, type ImportPreview, type ImportResult } from '../../domain';
import { run, useDB } from '../../state/db';
import { ForbiddenPage } from '../../app/ErrorPages';
import { useCtx } from '../../app/session';
import { Banner, BottomActionBar, Button, ButtonLink, Pad, Sheet, Stack, TableScroll, Tag, useToast } from '../../ui';
import { SubScreen } from '../common/parts';
import { downloadFile, readFileText } from '../common/util';

/** STK-13 นำเข้าสินค้าจากไฟล์ CSV (Admin) */
export default function Import() {
  const db = useDB();
  const ctx = useCtx();
  const toast = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [text, setText] = useState<string | null>(null);
  const [fileName, setFileName] = useState('');
  const [preview, setPreview] = useState<ImportPreview | null>(null);
  const [fileError, setFileError] = useState('');
  const [commitError, setCommitError] = useState('');
  const [result, setResult] = useState<ImportResult | null>(null);
  const [busy, setBusy] = useState(false);
  if (!can(ctx.user, 'P3')) return <ForbiddenPage />;

  const choose = async (f: File | undefined) => {
    if (!f) return;
    setResult(null); setPreview(null); setFileError(''); setCommitError(''); setText(null); setFileName(f.name);
    if (!/\.csv$/i.test(f.name)) { setFileError('ไฟล์ไม่ถูกต้อง: รองรับเฉพาะไฟล์ CSV (UTF-8)'); return; }
    if (f.size > 5 * 1024 * 1024) { setFileError('ไฟล์ไม่ถูกต้อง: ไฟล์ใหญ่เกิน 5 MB'); return; }
    setBusy(true);
    try {
      const t = await readFileText(f);
      const p = previewImport(db, ctx, t);
      setText(t);
      setPreview(p);
    } catch (e) {
      setFileError(e instanceof Error ? e.message : 'ไฟล์ไม่ถูกต้อง');
    } finally { setBusy(false); }
  };

  const commit = async () => {
    if (!text || busy) return;
    setBusy(true); setCommitError('');
    await new Promise((r) => window.setTimeout(r, 0));
    try {
      const r = run((d) => commitImport(d, ctx, text));
      setResult(r);
      toast.success('บันทึกแล้ว');
    } catch {
      setCommitError('นำเข้าไม่สำเร็จ ไม่มีข้อมูลถูกบันทึก');
    } finally { setBusy(false); }
  };

  return (
    <SubScreen title="นำเข้าสินค้า" backTo="/products" hideNav={!!preview && !result}>
      <Pad>
        <Stack gap={14}>
          <Sheet title="1. ไฟล์ตัวอย่าง">
            <Stack gap={10}>
              <p className="t-body-s">ไฟล์ CSV (UTF-8) ไม่เกิน 5 MB และ 2,000 แถว คอลัมน์: group, name, sku, unit, price, quantity, unit_cost</p>
              <div><Button variant="secondary" icon="download" onClick={() => downloadFile('import-template.csv', importTemplateCsv())}>ดาวน์โหลดไฟล์ตัวอย่าง</Button></div>
            </Stack>
          </Sheet>
          <Sheet title="2. เลือกไฟล์">
            <Stack gap={10}>
              <input ref={fileRef} type="file" accept=".csv,text/csv" hidden aria-label="เลือกไฟล์ CSV" onChange={(e) => { void choose(e.target.files?.[0]); e.target.value = ''; }} />
              <div><Button variant="secondary" icon="upload" loading={busy && !preview} onClick={() => fileRef.current?.click()}>เลือกไฟล์ CSV</Button></div>
              {fileName && <p className="t-mono-id">{fileName}</p>}
              {fileError && <Banner tone="error">{fileError}</Banner>}
            </Stack>
          </Sheet>

          {preview && !result && (
            <Sheet title="3. ตรวจสอบก่อนนำเข้า">
              <Stack gap={10}>
                <div className="pillrow" role="status">
                  <Tag tone="moss">ถูกต้อง {preview.valid}</Tag>
                  <Tag tone="seal">ผิดพลาด {preview.error}</Tag>
                  <Tag tone="ochre">มีอยู่แล้ว {preview.exists}</Tag>
                </div>
                {preview.errors.length > 0 && (
                  <TableScroll label="รายการที่ผิดพลาด">
                    <table>
                      <thead><tr><th scope="col">แถว</th><th scope="col">เหตุผล</th></tr></thead>
                      <tbody>{preview.errors.map((er, i) => <tr key={i}><td className="t-num">{er.row}</td><td>{er.reason}</td></tr>)}</tbody>
                    </table>
                  </TableScroll>
                )}
                {preview.exists > 0 && <p className="t-body-s">SKU ที่มีอยู่แล้วจะถูกข้าม</p>}
                {commitError && <Banner tone="error">{commitError}</Banner>}
              </Stack>
            </Sheet>
          )}

          {result && (
            <Sheet title="ผลการนำเข้า">
              <Stack gap={10}>
                <Banner tone="success" heading={`นำเข้า ${result.imported} รายการแล้ว`}>
                  สร้างล็อตยอดยกมา {result.openingLots} ล็อต{result.costPendingLots ? ` (รอต้นทุน ${result.costPendingLots} ล็อต)` : ''}{result.groupsCreated ? ` · สร้างกลุ่มใหม่ ${result.groupsCreated} กลุ่ม` : ''}
                </Banner>
                {(result.preview.error > 0 || result.preview.exists > 0) && (
                  <div><Button variant="secondary" icon="download" onClick={() => downloadFile('import-result.csv', result.resultCsv)}>ดาวน์โหลดไฟล์ผลลัพธ์ (แถวที่ไม่ได้นำเข้า)</Button></div>
                )}
                <ButtonLink to="/products" variant="secondary">ไปที่รายการสินค้า</ButtonLink>
              </Stack>
            </Sheet>
          )}
        </Stack>
      </Pad>
      {preview && !result && (
        <BottomActionBar>
          <Button onClick={commit} loading={busy} disabled={busy || preview.valid === 0}>นำเข้า {preview.valid} รายการที่ถูกต้อง</Button>
        </BottomActionBar>
      )}
    </SubScreen>
  );
}
