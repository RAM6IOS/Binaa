import React, { useState } from 'react';
import { Download, Plus, Search, Trash2 } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { Modal } from '../components/Modal';
import { useBinaa } from '../context/BinaaContext';
import type { MetreCategory } from '../types';
import { formatDZD, formatNum } from '../utils/format';

const CATEGORIES: ('all' | MetreCategory)[] = [
  'all',
  'أشغال الحفر',
  'الطبقات الحصوية',
  'الخرسانة والأرصفة',
  'التعبيد',
];

export const MetresPage: React.FC = () => {
  const { metres, selectedProject, addMetre, deleteMetre, addToast } = useBinaa();
  const [query, setQuery] = useState('');
  const [activeCat, setActiveCat] = useState<'all' | MetreCategory>('all');
  const [addOpen, setAddOpen] = useState(false);

  const [ref, setRef] = useState('MTR-05.1');
  const [designation, setDesignation] = useState('');
  const [category, setCategory] = useState<MetreCategory>('الخرسانة والأرصفة');
  const [unit, setUnit] = useState('m³');
  const [quantity, setQuantity] = useState('120');
  const [unitPrice, setUnitPrice] = useState('8500');

  const trimmed = query.trim().toLowerCase();
  const filtered = metres.filter((m) => {
    const matchCat = activeCat === 'all' || m.category === activeCat;
    const matchQ = !trimmed || `${m.ref} ${m.designation} ${m.category}`.toLowerCase().includes(trimmed);
    return matchCat && matchQ;
  });

  const grandTotal = metres.reduce((sum, m) => sum + m.quantity * m.unitPrice, 0);
  const filteredTotal = filtered.reduce((sum, m) => sum + m.quantity * m.unitPrice, 0);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!designation.trim()) return;
    addMetre({
      projectId: selectedProject.id,
      ref: ref.trim() || `MTR-0${metres.length + 1}`,
      designation: designation.trim(),
      category,
      unit,
      quantity: Number(quantity) || 0,
      unitPrice: Number(unitPrice) || 0,
    });
    setDesignation('');
    setAddOpen(false);
  };

  const handleExportCsv = () => {
    const header = 'Ref,Designation,Category,Unit,Quantity,UnitPrice_DZD,Total_DZD\n';
    const rows = metres
      .map((m) =>
        [
          m.ref,
          `"${m.designation.replace(/"/g, '""')}"`,
          `"${m.category}"`,
          m.unit,
          m.quantity,
          m.unitPrice,
          Math.round(m.quantity * m.unitPrice),
        ].join(',')
      )
      .join('\n');
    const blob = new Blob([`\uFEFF${header}${rows}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `binaa-metres-${selectedProject.ref}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    addToast('تم تصدير جدول الكميات بصيغة CSV');
  };

  return (
    <AppShell
      title="الكميات — Métrés"
      subtitle={`جدول الكميات التعاقدية — ${selectedProject.name}`}
      headerRight={
        <div className="flex items-center gap-2">
          <div className="hidden sm:block bg-surface-container-low border border-outline-variant rounded px-4 py-1.5 text-left">
            <span className="font-body text-[12px] text-on-surface-variant ml-2">المجموع التقديري:</span>
            <span className="font-mono text-[13px] font-medium text-on-surface tabular-nums">
              {formatDZD(grandTotal)}
            </span>
          </div>
          <button
            type="button"
            onClick={handleExportCsv}
            className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded border border-outline-variant bg-surface-container font-label text-[12px] font-medium hover:bg-surface-container-low cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>CSV</span>
          </button>
          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded bg-accent text-on-accent font-label text-[12px] font-medium hover:opacity-90 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة بند</span>
          </button>
        </div>
      }
    >
      <section className="bg-surface-container border border-outline-variant rounded-md p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-on-surface-variant absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث بالمرجع أو تعيين البند..."
            className="w-full pr-9 pl-4 py-2 rounded bg-surface-container-low border border-outline-variant font-body text-[14px]"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {CATEGORIES.map((c) => {
            const active = activeCat === c;
            return (
              <button
                key={c}
                type="button"
                onClick={() => setActiveCat(c)}
                className={`px-4 py-1.5 rounded font-label text-[12px] font-medium whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container-low border border-outline-variant text-on-surface hover:bg-surface-container-high'
                }`}
              >
                {c === 'all' ? 'جميع الفئات' : c}
              </button>
            );
          })}
        </div>
      </section>

      <section className="bg-surface-container border border-outline-variant rounded-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse">
            <thead className="bg-surface-container-low border-b border-outline-variant">
              <tr>
                <th className="px-4 py-2.5 font-label text-[12px] font-medium text-on-surface-variant whitespace-nowrap">
                  مرجع البند
                </th>
                <th className="px-4 py-2.5 font-label text-[12px] font-medium text-on-surface-variant">
                  تعيين الأشغال (Désignation)
                </th>
                <th className="px-4 py-2.5 font-label text-[12px] font-medium text-on-surface-variant whitespace-nowrap">
                  الوحدة
                </th>
                <th className="px-4 py-2.5 font-label text-[12px] font-medium text-on-surface-variant whitespace-nowrap">
                  الكمية
                </th>
                <th className="px-4 py-2.5 font-label text-[12px] font-medium text-on-surface-variant whitespace-nowrap">
                  سعر الوحدة (DZD)
                </th>
                <th className="px-4 py-2.5 font-label text-[12px] font-medium text-on-surface-variant whitespace-nowrap">
                  المبلغ الإجمالي (DZD)
                </th>
                <th className="px-4 py-2.5 font-label text-[12px] font-medium text-on-surface-variant w-12" />
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {filtered.map((m) => (
                <tr key={m.id} className="hover:bg-surface-container-low">
                  <td className="px-4 py-4 font-mono text-[12px] tabular-nums whitespace-nowrap">
                    {m.ref}
                  </td>
                  <td className="px-4 py-4 font-body text-[14px]">{m.designation}</td>
                  <td className="px-4 py-4 font-mono text-[12px] whitespace-nowrap">{m.unit}</td>
                  <td className="px-4 py-4 font-mono text-[13px] tabular-nums whitespace-nowrap">
                    {formatNum(m.quantity)}
                  </td>
                  <td className="px-4 py-4 font-mono text-[13px] tabular-nums whitespace-nowrap">
                    {formatNum(Math.round(m.unitPrice))}
                  </td>
                  <td className="px-4 py-4 font-mono text-[13px] tabular-nums whitespace-nowrap">
                    {formatNum(Math.round(m.quantity * m.unitPrice))}
                  </td>
                  <td className="px-4 py-4">
                    <button
                      type="button"
                      onClick={() => deleteMetre(m.id)}
                      aria-label="حذف البند"
                      className="text-on-surface-variant hover:text-error cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-surface-container-low border-t-2 border-outline-variant font-title text-[14px] font-semibold">
              <tr>
                <td colSpan={5} className="px-4 py-4 text-left">
                  الإجمالي العام للكميات التقديرية (HT):
                </td>
                <td colSpan={2} className="px-4 py-4 font-mono text-[13px] tabular-nums whitespace-nowrap">
                  {formatDZD(filteredTotal)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="إضافة بند كميات جديد — Article Métré"
        footer={
          <>
            <button
              type="button"
              onClick={() => setAddOpen(false)}
              className="px-4 py-2 rounded border border-outline-variant bg-surface-container font-label text-[14px] cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="submit"
              form="add-metre-form"
              className="px-4 py-2 rounded bg-accent text-on-accent font-label text-[14px] font-medium cursor-pointer"
            >
              حفظ البند
            </button>
          </>
        }
      >
        <form id="add-metre-form" onSubmit={handleAdd} className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="font-label text-[12px] font-medium">المرجع</span>
              <input
                required
                value={ref}
                onChange={(e) => setRef(e.target.value)}
                className="px-3 py-2 rounded border border-outline-variant bg-surface-container-low font-mono text-[12px]"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-[12px] font-medium">الفئة</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as MetreCategory)}
                className="px-3 py-2 rounded border border-outline-variant bg-surface-container-low text-[13px]"
              >
                <option value="أشغال الحفر">أشغال الحفر</option>
                <option value="الطبقات الحصوية">الطبقات الحصوية</option>
                <option value="الخرسانة والأرصفة">الخرسانة والأرصفة</option>
                <option value="التعبيد">التعبيد</option>
              </select>
            </label>
          </div>
          <label className="flex flex-col gap-1">
            <span className="font-label text-[12px] font-medium">تعيين الأشغال</span>
            <input
              required
              value={designation}
              onChange={(e) => setDesignation(e.target.value)}
              placeholder="مثال: خرسانة مسلحة للجدران الاستنادية"
              className="px-3 py-2 rounded border border-outline-variant bg-surface-container-low text-[14px]"
            />
          </label>
          <div className="grid grid-cols-3 gap-3">
            <label className="flex flex-col gap-1">
              <span className="font-label text-[12px] font-medium">الوحدة</span>
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="px-3 py-2 rounded border border-outline-variant bg-surface-container-low font-mono text-[12px]"
              >
                <option value="m³">m³</option>
                <option value="m²">m²</option>
                <option value="ml">ml</option>
                <option value="T">T</option>
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-[12px] font-medium">الكمية</span>
              <input
                type="number"
                min={0}
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="px-3 py-2 rounded border border-outline-variant bg-surface-container-low font-mono text-[12px]"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-[12px] font-medium">سعر الوحدة</span>
              <input
                type="number"
                min={0}
                value={unitPrice}
                onChange={(e) => setUnitPrice(e.target.value)}
                className="px-3 py-2 rounded border border-outline-variant bg-surface-container-low font-mono text-[12px]"
              />
            </label>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
};
