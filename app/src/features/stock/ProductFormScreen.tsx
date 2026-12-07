import { useState, type FormEvent } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { actions, useAppState } from '../../store/store';
import { groupsOf, productById, warehouses } from '../../store/selectors';
import { Button, Field, NumberInput, PhotoPicker, Screen, TextInput, Thumb, toast, TopBar } from '../../ui/kit';
import './stock-core.css';

export default function ProductFormScreen() {
  const { id } = useParams();
  const nav = useNavigate();
  const s = useAppState();
  const existing = id ? productById(s, id) : undefined;
  const w = existing?.warehouseId ?? s.currentWarehouse;
  const groups = groupsOf(s, w);

  const [name, setName] = useState(existing?.name ?? '');
  const [sku, setSku] = useState(existing?.sku ?? '');
  const [groupId, setGroupId] = useState(existing?.groupId ?? groups[0]?.id ?? '');
  const [price, setPrice] = useState(existing?.price ?? 0);
  const [unit, setUnit] = useState(existing?.unit ?? 'ชิ้น');
  const [low, setLow] = useState(existing?.lowStockAt ?? 5);
  const [image, setImage] = useState(existing?.image);
  const [errors, setErrors] = useState<Record<string, string>>({});

  if (id && !existing) return <Navigate to="/products" replace />;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (!name.trim()) er.name = 'กรุณากรอกชื่อสินค้า';
    if (!sku.trim()) er.sku = 'กรุณากรอก SKU';
    else if (s.products.some((p) => p.sku.toLowerCase() === sku.trim().toLowerCase() && p.id !== existing?.id)) er.sku = 'SKU นี้ถูกใช้แล้ว';
    if (!groupId) er.group = `กรุณาเลือก${warehouses[w].groupLabel}`;
    if (!(price >= 0)) er.price = 'ราคาไม่ถูกต้อง';
    setErrors(er);
    if (Object.keys(er).length) return;
    const data = { groupId, name: name.trim(), sku: sku.trim(), price, unit: unit.trim() || 'ชิ้น', lowStockAt: low, image };
    if (existing) {
      actions.updateProduct(existing.id, data);
      toast('บันทึกสินค้าแล้ว');
      nav(`/products/${existing.id}`, { replace: true });
    } else {
      const p = actions.addProduct({ warehouseId: w, ...data });
      toast('เพิ่มสินค้าแล้ว');
      nav(`/products/${p.id}`, { replace: true });
    }
  };

  const err = (k: string) => errors[k] && <span className="form__err">{errors[k]}</span>;

  return (
    <Screen>
      <TopBar title={existing ? 'แก้ไขสินค้า' : 'เพิ่มสินค้า'} />
      <form className="form" onSubmit={submit} noValidate>
        <div className="form__photo">
          <Thumb src={image} size={72} alt="รูปสินค้า" />
          <PhotoPicker className="btn btn--secondary" capture={false} onPick={(u) => setImage(u)}>เลือกรูปสินค้า</PhotoPicker>
          {image && <Button variant="ghost" onClick={() => setImage(undefined)}>ลบรูป</Button>}
        </div>
        <Field label="ชื่อสินค้า"><TextInput value={name} onChange={(e) => setName(e.target.value)} />{err('name')}</Field>
        <Field label="SKU"><TextInput mono value={sku} onChange={(e) => setSku(e.target.value)} />{err('sku')}</Field>
        <Field label={warehouses[w].groupLabel}>
          <select className="input" value={groupId} onChange={(e) => setGroupId(e.target.value)}>
            {groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
          </select>
          {err('group')}
        </Field>
        <div className="form__row">
          <Field label="ราคาขาย (บาท)"><NumberInput min={0} value={price} onChange={setPrice} />{err('price')}</Field>
          <Field label="หน่วย"><TextInput value={unit} onChange={(e) => setUnit(e.target.value)} /></Field>
        </div>
        <Field label="แจ้งเตือนสินค้าใกล้หมดเมื่อเหลือ ≤"><NumberInput min={0} step={1} value={low} onChange={setLow} /></Field>
        <Button type="submit" block style={{ minHeight: 52 }}>{existing ? 'บันทึก' : 'เพิ่มสินค้า'}</Button>
      </form>
    </Screen>
  );
}
