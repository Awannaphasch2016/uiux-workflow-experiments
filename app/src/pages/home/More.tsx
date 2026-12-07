import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { fmtDateTimeBE, isAdmin, setClock, today, fmtDateBE } from '../../domain';
import { resetDemo, run, useDB, useSession } from '../../state/db';
import { Screen, useMoreItems } from '../../app/Screen';
import { useCtx } from '../../app/session';
import { Button, DateField, ListRow, PageTitle, Pad, SectionHeader, Sheet, Stack, useConfirm, useToast } from '../../ui';

/** "เพิ่มเติม" tab: role-filtered entries + account actions. */
export default function More() {
  const db = useDB();
  const { user } = useCtx();
  const s = useSession();
  const nav = useNavigate();
  const items = useMoreItems();
  const confirm = useConfirm();
  const toast = useToast();
  const [clock, setClockDate] = useState('');
  const clockOn = db.clockOverride;

  const reset = async () => {
    const ok = await confirm({ title: 'รีเซ็ตข้อมูลตัวอย่าง?', message: 'ข้อมูลทั้งหมดในเครื่องนี้จะถูกแทนที่ด้วยข้อมูลตัวอย่าง และออกจากระบบ', confirmLabel: 'รีเซ็ตข้อมูลตัวอย่าง', danger: true });
    if (ok) { resetDemo(); nav('/login'); }
  };
  const applyClock = () => {
    if (!clock) return;
    run((d) => { setClock(d, clock); });
    toast.success('บันทึกแล้ว');
  };
  const clearClock = () => {
    run((d) => { d.clockOverride = null; });
    toast.success('บันทึกแล้ว');
  };

  return (
    <Screen title="เพิ่มเติม">
      <PageTitle>เพิ่มเติม</PageTitle>
      <nav aria-label="เมนูเพิ่มเติม">
        {items.map((it) => <ListRow key={it.to} to={it.to} title={it.label} />)}
      </nav>
      <SectionHeader>บัญชี</SectionHeader>
      <div>
        <ListRow to="/change-password" title="เปลี่ยนรหัสผ่าน" subtitle={user.displayName} />
        <ListRow onClick={() => { s.signOut(); nav('/login'); }} title="ออกจากระบบ" />
        <ListRow onClick={reset} title="รีเซ็ตข้อมูลตัวอย่าง" subtitle="แทนที่ข้อมูลในเครื่องนี้ด้วยข้อมูลตัวอย่าง" />
      </div>
      {isAdmin(user) && (
        <Pad>
          <Sheet title="วันที่ทดสอบ">
            <Stack gap={10}>
              <p className="t-body-s">
                {clockOn ? `ใช้วันที่ทดสอบ ${fmtDateTimeBE(clockOn)}` : `ใช้วันที่จริง (${fmtDateBE(today(db))})`}
              </p>
              <DateField label="วันที่ทดสอบ" value={clock} onChange={(e) => setClockDate(e.target.value)} />
              <div style={{ display: 'flex', gap: 12 }}>
                <Button onClick={applyClock} disabled={!clock}>ใช้วันที่นี้</Button>
                <Button variant="secondary" onClick={clearClock} disabled={!clockOn}>ใช้วันที่จริง</Button>
              </div>
            </Stack>
          </Sheet>
        </Pad>
      )}
    </Screen>
  );
}
