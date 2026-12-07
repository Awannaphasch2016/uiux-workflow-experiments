import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { actions, useAppState, type ImportRow } from '../../store/store';
import { baht, int } from '../../lib/format';
import { Button, Empty, Screen, toast, TopBar } from '../../ui/kit';
import './stock-core.css';

function splitCsv(line: string): string[] {
  const out: string[] = [];
  let cur = '';
  let q = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (q) {
      if (c === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (c === '"') q = false;
      else cur += c;
    } else if (c === '"') q = true;
    else if (c === ',') { out.push(cur.trim()); cur = ''; }
    else cur += c;
  }
  out.push(cur.trim());
  return out;
}

export function parseCsv(text: string): ImportRow[] {
  const lines = text.replace(/^﻿/, '').split(/\r?\n/).filter((l) => l.trim());
  const rows: ImportRow[] = [];
  lines.forEach((l, i) => {
    const c = splitCsv(l);
    if (i === 0 && c[0].toLowerCase() === 'group') return; // header
    const num = (v?: string) => (v && v !== '' && Number.isFinite(Number(v)) ? Number(v) : undefined);
    if (!c[1]) return;
    rows.push({ group: c[0] || 'ทั่วไป', name: c[1], sku: c[2] ?? '', price: num(c[3]) ?? 0, unit: c[4] || undefined, qty: num(c[5]), cost: num(c[6]) });
  });
  return rows;
}

const EXAMPLE = 'group,name,sku,price,unit,qty,cost\nแบรนด์ A,หลอด LED E27 5W,BS-E27-05W,59,ชิ้น,100,28';

export default function ImportScreen() {
  const nav = useNavigate();
  const w = useAppState((s) => s.currentWarehouse);
  const [text, setText] = useState('');
  const rows = useMemo(() => parseCsv(text), [text]);

  return (
    <Screen>
      <TopBar title="นำเข้าสินค้า" back="/products" />
      <div className="form imp">
        <div className="note-bar">
          รูปแบบคอลัมน์: <span className="t-mono">group,name,sku,price,unit,qty,cost</span> (แถวหัวตารางไม่บังคับ) · qty/cost ใช้สร้างล็อตเริ่มต้น
        </div>
        <textarea className="input" aria-label="ข้อมูล CSV" placeholder={EXAMPLE} value={text} onChange={(e) => setText(e.target.value)} />
        <label className="btn btn--secondary" style={{ cursor: 'pointer' }}>
          เลือกไฟล์ .csv
          <input type="file" accept=".csv,text/csv" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (f) setText(await f.text()); e.target.value = ''; }} />
        </label>
        {text.trim() && rows.length === 0 && <Empty>อ่านข้อมูลไม่ได้ ตรวจรูปแบบอีกครั้ง</Empty>}
        {rows.length > 0 && (
          <div className="imp__table-wrap">
            <table className="imp__table">
              <thead><tr><th>กลุ่ม</th><th>ชื่อ</th><th>SKU</th><th className="num">ราคา</th><th>หน่วย</th><th className="num">จำนวน</th><th className="num">ทุน</th></tr></thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={i}>
                    <td>{r.group}</td><td>{r.name}</td><td>{r.sku}</td>
                    <td className="num">{baht(r.price)}</td><td>{r.unit ?? 'ชิ้น'}</td>
                    <td className="num">{r.qty !== undefined ? int(r.qty) : '–'}</td>
                    <td className="num">{r.cost !== undefined ? baht(r.cost) : '–'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Button block style={{ minHeight: 52 }} disabled={rows.length === 0} onClick={() => { const n = actions.importProducts(w, rows); toast(`นำเข้าแล้ว ${n} รายการ`); nav('/products'); }}>
          นำเข้า {rows.length} รายการ
        </Button>
      </div>
    </Screen>
  );
}
