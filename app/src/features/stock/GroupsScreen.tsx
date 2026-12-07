import { useState } from 'react';
import { Link } from 'react-router-dom';
import { actions, useAppState } from '../../store/store';
import { groupsOf, warehouses } from '../../store/selectors';
import { Button, Empty, Screen, TextInput, toast, TopBar } from '../../ui/kit';
import './stock-core.css';

export default function GroupsScreen() {
  const s = useAppState();
  const w = s.currentWarehouse;
  const label = warehouses[w].groupLabel;
  const groups = groupsOf(s, w);
  const [name, setName] = useState('');
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState('');

  const add = () => {
    if (!name.trim()) return;
    if (groups.some((g) => g.name === name.trim())) return toast(`มี${label}นี้แล้ว`);
    actions.addGroup(w, name);
    setName('');
  };
  const commit = (id: string) => {
    if (draft.trim()) actions.renameGroup(id, draft);
    setEditing(null);
  };

  return (
    <Screen>
      <TopBar title={`จัดการ${label}`} back="/products" />
      <div className="groups__add">
        <TextInput aria-label={`ชื่อ${label}ใหม่`} placeholder={`ชื่อ${label}ใหม่`} value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && add()} />
        <Button onClick={add}>เพิ่ม</Button>
      </div>
      <div className="ledger">
        {groups.length === 0 && <Empty>ยังไม่มี{label}</Empty>}
        {groups.map((g) => {
          const count = s.products.filter((p) => p.groupId === g.id).length;
          return (
            <div key={g.id} className="groups__row">
              {editing === g.id ? (
                <>
                  <TextInput autoFocus aria-label="ชื่อ" value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && commit(g.id)} />
                  <Button variant="ghost" onClick={() => commit(g.id)}>บันทึก</Button>
                </>
              ) : (
                <>
                  <button type="button" className="groups__name" onClick={() => { setEditing(g.id); setDraft(g.name); }} aria-label={`เปลี่ยนชื่อ ${g.name}`}>{g.name}</button>
                  <span className="t-caption c-ink-3">{count} รายการ</span>
                  <Button variant="ghost" onClick={() => (actions.deleteGroup(g.id) ? toast(`ลบ${label}แล้ว`) : toast(`ลบไม่ได้: ยังมีสินค้าใน${label}นี้`))}>ลบ</Button>
                </>
              )}
            </div>
          );
        })}
      </div>
      <div className="plist__links">
        <Link to="/import" className="t-label-s">นำเข้าสินค้าจากไฟล์ CSV</Link>
      </div>
    </Screen>
  );
}
