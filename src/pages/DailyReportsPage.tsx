import React, { useState } from 'react';
import { Plus, Search, Trash2 } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { Modal } from '../components/Modal';
import { SafeImage } from '../components/SafeImage';
import { StatusLabel } from '../components/StatusLabel';
import { useBinaa } from '../context/BinaaContext';
import type { DailyReport, ReportStatus } from '../types';

export const DailyReportsPage: React.FC = () => {
  const { reports, projects, navigate, updateReportStatus, deleteReport } = useBinaa();
  const [query, setQuery] = useState('');
  const [projectFilter, setProjectFilter] = useState('all');
  const [selected, setSelected] = useState<DailyReport | null>(null);

  const trimmed = query.trim().toLowerCase();
  const filtered = reports.filter((r) => {
    const matchProj = projectFilter === 'all' || r.projectId === projectFilter;
    const matchQuery =
      !trimmed || `${r.ref} ${r.projectName} ${r.activityTitle} ${r.weather}`.toLowerCase().includes(trimmed);
    return matchProj && matchQuery;
  });

  const handleStatusChange = (status: ReportStatus) => {
    if (!selected) return;
    updateReportStatus(selected.id, status);
    setSelected({ ...selected, status });
  };

  const handleDelete = () => {
    if (!selected) return;
    deleteReport(selected.id);
    setSelected(null);
  };

  return (
    <AppShell
      title="التقارير اليومية"
      subtitle="Rapports Journaliers — سجل المتابعة اليومية للورشات"
      headerRight={
        <button
          type="button"
          onClick={() => navigate('create-daily-report')}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-accent text-on-accent font-label text-[14px] font-medium hover:opacity-90 whitespace-nowrap cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>إنشاء تقرير يومي</span>
        </button>
      }
    >
      <section className="bg-surface-container border border-outline-variant rounded-md p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-on-surface-variant absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث بالمرجع، المشروع، أو الأشغال المنفذة..."
            className="w-full pr-9 pl-4 py-2 rounded bg-surface-container-low border border-outline-variant font-body text-[14px]"
          />
        </div>
        <select
          value={projectFilter}
          onChange={(e) => setProjectFilter(e.target.value)}
          aria-label="تصفية حسب المشروع"
          className="px-4 py-2 rounded bg-surface-container-low border border-outline-variant font-body text-[14px]"
        >
          <option value="all">جميع المشاريع</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </section>

      <section className="bg-surface-container border border-outline-variant rounded-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse">
            <thead className="bg-surface-container-low border-b border-outline-variant">
              <tr>
                <th className="px-4 py-2.5 font-label text-[12px] font-medium text-on-surface-variant whitespace-nowrap">
                  مرجع التقرير
                </th>
                <th className="px-4 py-2.5 font-label text-[12px] font-medium text-on-surface-variant whitespace-nowrap">
                  التاريخ
                </th>
                <th className="px-4 py-2.5 font-label text-[12px] font-medium text-on-surface-variant whitespace-nowrap">
                  المشروع
                </th>
                <th className="px-4 py-2.5 font-label text-[12px] font-medium text-on-surface-variant whitespace-nowrap">
                  الطقس
                </th>
                <th className="px-4 py-2.5 font-label text-[12px] font-medium text-on-surface-variant">
                  الأشغال الرئيسية
                </th>
                <th className="px-4 py-2.5 font-label text-[12px] font-medium text-on-surface-variant whitespace-nowrap">
                  الحالة
                </th>
                <th className="px-4 py-2.5 font-label text-[12px] font-medium text-on-surface-variant whitespace-nowrap">
                  التفاصيل
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {filtered.map((r) => (
                <tr key={r.id} className="hover:bg-surface-container-low">
                  <td className="px-4 py-4 font-mono text-[12px] tabular-nums whitespace-nowrap">
                    {r.ref}
                  </td>
                  <td className="px-4 py-4 font-mono text-[12px] tabular-nums whitespace-nowrap">
                    {r.date}
                  </td>
                  <td className="px-4 py-4 font-title text-[14px] font-semibold">
                    {r.projectName}
                  </td>
                  <td className="px-4 py-4 font-body text-[12px] text-on-surface-variant whitespace-nowrap">
                    {r.weather}
                  </td>
                  <td className="px-4 py-4 font-body text-[13px]">
                    {r.activityTitle} — {r.qty} {r.unit}
                  </td>
                  <td className="px-4 py-4">
                    <StatusLabel status={r.status} />
                  </td>
                  <td className="px-4 py-4">
                    <button
                      type="button"
                      onClick={() => setSelected(r)}
                      className="px-3 py-1 rounded bg-primary text-on-primary font-label text-[12px] font-medium cursor-pointer"
                    >
                      عرض
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <div className="p-8 text-center">
            <p className="font-title text-[16px] font-semibold text-on-surface mb-1">
              لا توجد تقارير مطابقة
            </p>
            <p className="font-body text-[12px] text-on-surface-variant">
              جرّب تعديل البحث أو قم بإنشاء تقرير يومي جديد.
            </p>
          </div>
        )}
      </section>

      {/* Report Detail Modal */}
      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `تقرير يومي — ${selected.ref}` : 'تفاصيل التقرير'}
        footer={
          selected && (
            <div className="w-full flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleDelete}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded border border-error text-error font-label text-[12px] font-medium hover:bg-error-container cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>حذف التقرير</span>
              </button>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="px-4 py-2 rounded bg-primary text-on-primary font-label text-[14px] font-medium cursor-pointer"
              >
                إغلاق
              </button>
            </div>
          )
        }
      >
        {selected && (
          <div className="flex flex-col gap-4 text-[14px]">
            <div className="grid grid-cols-2 gap-3 pb-3 border-b border-outline-variant text-[13px]">
              <div>
                <span className="text-on-surface-variant block text-[12px]">المشروع</span>
                <span className="font-semibold">{selected.projectName}</span>
              </div>
              <div>
                <span className="text-on-surface-variant block text-[12px]">التاريخ والطقس</span>
                <span className="font-mono text-[12px]">{selected.date}</span> · {selected.weather}
              </div>
              <div>
                <span className="text-on-surface-variant block text-[12px]">الأشغال المنجزة</span>
                <span>
                  {selected.activityTitle} ({selected.qty} {selected.unit})
                </span>
              </div>
              <div>
                <span className="text-on-surface-variant block text-[12px]">إجمالي اليد العاملة</span>
                <span className="font-mono tabular-nums">{selected.workers} عامل</span>
                <span className="text-[11px] text-on-surface-variant mr-1">
                  ({selected.engineers} م، {selected.technicians} ت، {selected.laborers} ع)
                </span>
              </div>
            </div>

            {selected.description && (
              <div>
                <div className="text-[12px] text-on-surface-variant mb-1">الوصف الميداني</div>
                <p className="text-[13px] bg-surface-container-low border border-outline-variant rounded p-3">
                  {selected.description}
                </p>
              </div>
            )}

            {selected.observations && (
              <div>
                <div className="text-[12px] text-on-surface-variant mb-1">الملاحظات</div>
                <p className="text-[13px]">{selected.observations}</p>
              </div>
            )}

            {selected.photos.length > 0 && (
              <div>
                <div className="text-[12px] text-on-surface-variant mb-2">صور الورشة</div>
                <div className="flex flex-wrap gap-2">
                  {selected.photos.map((src, idx) => (
                    <SafeImage
                      key={idx}
                      src={src}
                      alt={`صورة الورشة ${idx + 1}`}
                      className="w-28 h-20 object-cover rounded border border-outline-variant"
                    />
                  ))}
                </div>
              </div>
            )}

            <div className="pt-3 border-t border-outline-variant">
              <div className="text-[12px] text-on-surface-variant mb-2">تحديث حالة الاعتماد</div>
              <div className="flex flex-wrap gap-2">
                {(['معتمد', 'قيد المراجعة', 'ملاحظات'] as ReportStatus[]).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => handleStatusChange(st)}
                    className={`px-3 py-1.5 rounded font-label text-[12px] font-medium cursor-pointer border ${
                      selected.status === st
                        ? 'bg-primary text-on-primary border-primary'
                        : 'bg-surface-container-low text-on-surface border-outline-variant hover:bg-surface-container-high'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </AppShell>
  );
};
