import React, { useState } from 'react';
import { CheckCircle2, Plus } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { Modal } from '../components/Modal';
import { StatusLabel } from '../components/StatusLabel';
import { useBinaa } from '../context/BinaaContext';

export const AttachementsPage: React.FC = () => {
  const { attachements, selectedProject, toggleAttachementStatus, addAttachement } = useBinaa();
  const [selectedId, setSelectedId] = useState(attachements[0]?.id ?? '');
  const [createOpen, setCreateOpen] = useState(false);
  const [period, setPeriod] = useState('2026-12-26 إلى 2027-01-15');
  const [summary, setSummary] = useState('');
  const [rowItem, setRowItem] = useState('طبقة السير من الخرسانة الأسفلتية (BB 0/14)');
  const [rowUnit, setRowUnit] = useState('T');
  const [rowQty, setRowQty] = useState('420');
  const [rowDetail, setRowDetail] = useState('KP 0+000 إلى KP 0+300');

  const selected = attachements.find((a) => a.id === selectedId) ?? attachements[0];

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!summary.trim()) return;
    addAttachement({
      projectId: selectedProject.id,
      period,
      summary: summary.trim(),
      rows: [
        {
          id: `ar-${Date.now()}`,
          item: rowItem,
          unit: rowUnit,
          qty: rowQty,
          detail: rowDetail,
        },
      ],
    });
    setSummary('');
    setCreateOpen(false);
  };

  return (
    <AppShell
      title="كشوفات الأشغال — Attachements"
      subtitle="تنظيم وقياس الكميات المنفذة ميدانياً (منفصلة عن الكميات التعاقدية Métrés)"
      headerRight={
        <div className="flex items-center gap-2">
          <span className="hidden md:inline-flex px-3 py-1.5 rounded bg-secondary-container text-on-secondary-container font-label text-[12px] font-medium whitespace-nowrap">
            {selectedProject.location} {selectedProject.ref}
          </span>
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-accent text-on-accent font-label text-[12px] font-medium hover:opacity-90 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>كشف جديد</span>
          </button>
        </div>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Attachements List */}
        <section className="lg:col-span-5 bg-surface-container border border-outline-variant rounded-md p-4 flex flex-col gap-3">
          <h2 className="font-title text-[16px] font-semibold text-on-surface pb-2 border-b border-outline-variant">
            سجل الكشوفات الدورية
          </h2>
          {attachements.map((att) => {
            const active = selected?.id === att.id;
            return (
              <button
                key={att.id}
                type="button"
                onClick={() => setSelectedId(att.id)}
                className={`text-right p-4 rounded border flex flex-col gap-1 cursor-pointer ${
                  active
                    ? 'border-primary bg-surface-container-low'
                    : 'border-outline-variant hover:border-primary bg-surface-container'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[13px] font-medium text-on-surface tabular-nums">
                    {att.ref}
                  </span>
                  <StatusLabel status={att.status} />
                </div>
                <div className="font-title text-[14px] font-semibold text-on-surface">
                  الفترة: {att.period}
                </div>
                <div className="font-body text-[12px] text-on-surface-variant">{att.summary}</div>
              </button>
            );
          })}
        </section>

        {/* Selected Attachement Details */}
        {selected && (
          <section className="lg:col-span-7 bg-surface-container border border-outline-variant rounded-md p-6 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-outline-variant pb-3">
              <div>
                <h2 className="font-title text-[16px] font-semibold text-on-surface">
                  تفاصيل الكشف {selected.ref}
                </h2>
                <p className="font-body text-[12px] text-on-surface-variant">
                  الفترة: {selected.period} · {selectedProject.name}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <StatusLabel status={selected.status} />
                <button
                  type="button"
                  onClick={() =>
                    toggleAttachementStatus(
                      selected.id,
                      selected.status === 'قيد المراجعة' ? 'معتمد ميدانياً' : 'قيد المراجعة'
                    )
                  }
                  className="inline-flex items-center gap-1 px-3 py-1 rounded bg-primary text-on-primary font-label text-[12px] font-medium hover:opacity-90 cursor-pointer whitespace-nowrap"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>
                    {selected.status === 'قيد المراجعة' ? 'اعتماد ميداني' : 'إرجاع للمراجعة'}
                  </span>
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-right border-collapse">
                <thead className="bg-surface-container-low border-b border-outline-variant">
                  <tr>
                    <th className="px-3 py-2 font-label text-[12px] font-medium text-on-surface-variant">
                      البند
                    </th>
                    <th className="px-3 py-2 font-label text-[12px] font-medium text-on-surface-variant">
                      الوحدة
                    </th>
                    <th className="px-3 py-2 font-label text-[12px] font-medium text-on-surface-variant">
                      الكمية المنفذة
                    </th>
                    <th className="px-3 py-2 font-label text-[12px] font-medium text-on-surface-variant">
                      تفاصيل القياس
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {selected.rows.map((r) => (
                    <tr key={r.id}>
                      <td className="px-3 py-3 font-body text-[14px]">{r.item}</td>
                      <td className="px-3 py-3 font-mono text-[12px]">{r.unit}</td>
                      <td className="px-3 py-3 font-mono text-[13px] tabular-nums">{r.qty}</td>
                      <td className="px-3 py-3 font-body text-[12px] text-on-surface-variant">
                        {r.detail}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="p-4 rounded bg-surface-container-low border border-outline-variant text-[12px] text-on-surface-variant">
              ملاحظة: يوثق هذا الكشف الكميات المنفذة فعلياً في الورشة للمراجعة الفنية، ولا يمثل مصادقة تعاقدية نهائية.
            </div>
          </section>
        )}
      </div>

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="إنشاء كشف أشغال جديد — Nouvel Attachement"
        footer={
          <>
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="px-4 py-2 rounded border border-outline-variant bg-surface-container font-label text-[14px] cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="submit"
              form="add-att-form"
              className="px-4 py-2 rounded bg-accent text-on-accent font-label text-[14px] font-medium cursor-pointer"
            >
              إنشاء الكشف
            </button>
          </>
        }
      >
        <form id="add-att-form" onSubmit={handleCreate} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1">
            <span className="font-label text-[12px] font-medium">الفترة</span>
            <input
              required
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              className="px-3 py-2 rounded border border-outline-variant bg-surface-container-low font-mono text-[12px]"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-[12px] font-medium">ملخص الأشغال</span>
            <input
              required
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="مثال: فرش الخرسانة الأسفلتية للمقطع الأول"
              className="px-3 py-2 rounded border border-outline-variant bg-surface-container-low text-[14px]"
            />
          </label>
          <div className="pt-2 border-t border-outline-variant flex flex-col gap-3">
            <div className="font-label text-[12px] font-medium text-on-surface-variant">
              البند الرئيسي في الكشف
            </div>
            <input
              value={rowItem}
              onChange={(e) => setRowItem(e.target.value)}
              className="px-3 py-2 rounded border border-outline-variant bg-surface-container-low text-[13px]"
            />
            <div className="grid grid-cols-3 gap-2">
              <input
                value={rowUnit}
                onChange={(e) => setRowUnit(e.target.value)}
                placeholder="الوحدة"
                className="px-3 py-2 rounded border border-outline-variant bg-surface-container-low font-mono text-[12px]"
              />
              <input
                value={rowQty}
                onChange={(e) => setRowQty(e.target.value)}
                placeholder="الكمية"
                className="px-3 py-2 rounded border border-outline-variant bg-surface-container-low font-mono text-[12px]"
              />
              <input
                value={rowDetail}
                onChange={(e) => setRowDetail(e.target.value)}
                placeholder="القطاع"
                className="px-3 py-2 rounded border border-outline-variant bg-surface-container-low text-[12px]"
              />
            </div>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
};
