import React, { useState } from 'react';
import { AlertCircle, Plus, Search } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { Modal } from '../components/Modal';
import { StatusLabel } from '../components/StatusLabel';
import { useBinaa } from '../context/BinaaContext';
import type { ProjectStatus } from '../types';

const STATUS_FILTERS: ('all' | ProjectStatus)[] = ['all', 'نشط', 'متأخر', 'قيد التحضير', 'مكتمل'];

export const ProjectsListPage: React.FC = () => {
  const { projects, navigate, addProject } = useBinaa();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ProjectStatus>('all');
  const [modalOpen, setModalOpen] = useState(false);

  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [owner, setOwner] = useState('');
  const [startDate, setStartDate] = useState('2026-12-28');
  const [endDate, setEndDate] = useState('2027-09-30');
  const [budget, setBudget] = useState('32000000');
  const [supervisor, setSupervisor] = useState('م. كريم بن علي');

  const countFor = (st: 'all' | ProjectStatus) =>
    st === 'all' ? projects.length : projects.filter((p) => p.status === st).length;

  const trimmed = query.trim().toLowerCase();
  const filtered = projects.filter((p) => {
    const matchStatus = statusFilter === 'all' || p.status === statusFilter;
    const matchQuery =
      !trimmed || `${p.name} ${p.ref} ${p.location} ${p.owner}`.toLowerCase().includes(trimmed);
    return matchStatus && matchQuery;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !location.trim() || !owner.trim()) return;
    addProject({
      name,
      location,
      owner,
      startDate,
      endDate,
      budget: Number(budget) || 25000000,
      supervisor,
    });
    setName('');
    setLocation('');
    setOwner('');
    setModalOpen(false);
  };

  return (
    <AppShell
      title="المشاريع — Projets"
      subtitle="إدارة ومتابعة مختلف مشاريعك."
      headerRight={
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-accent text-on-accent font-label text-[14px] font-medium hover:opacity-90 whitespace-nowrap cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة مشروع</span>
        </button>
      }
    >
      {/* Search & Status Filters */}
      <section className="bg-surface-container border border-outline-variant rounded-md p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-on-surface-variant absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث باسم المشروع، الولاية، أو صاحب المشروع..."
            className="w-full pr-9 pl-4 py-2 rounded bg-surface-container-low text-on-surface border border-outline-variant focus:border-primary font-body text-[14px]"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="تصفية حسب الحالة">
          {STATUS_FILTERS.map((st) => {
            const active = statusFilter === st;
            const label = st === 'all' ? 'الكل' : st;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-4 py-1.5 rounded font-label text-[12px] font-medium whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container-low text-on-surface border border-outline-variant hover:bg-surface-container-high'
                }`}
              >
                {label} ({countFor(st)})
              </button>
            );
          })}
        </div>
      </section>

      {/* Projects Table */}
      <section className="bg-surface-container border border-outline-variant rounded-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse">
            <thead className="bg-surface-container-low border-b border-outline-variant">
              <tr>
                <th className="px-4 py-2.5 font-label text-[12px] font-medium text-on-surface-variant whitespace-nowrap">
                  اسم المشروع والمرجع
                </th>
                <th className="px-4 py-2.5 font-label text-[12px] font-medium text-on-surface-variant whitespace-nowrap">
                  الموقع
                </th>
                <th className="px-4 py-2.5 font-label text-[12px] font-medium text-on-surface-variant whitespace-nowrap">
                  صاحب المشروع
                </th>
                <th className="px-4 py-2.5 font-label text-[12px] font-medium text-on-surface-variant whitespace-nowrap">
                  تاريخ البدء
                </th>
                <th className="px-4 py-2.5 font-label text-[12px] font-medium text-on-surface-variant whitespace-nowrap">
                  التسليم المتوقع
                </th>
                <th className="px-4 py-2.5 font-label text-[12px] font-medium text-on-surface-variant whitespace-nowrap">
                  التقدم
                </th>
                <th className="px-4 py-2.5 font-label text-[12px] font-medium text-on-surface-variant whitespace-nowrap">
                  الحالة
                </th>
                <th className="px-4 py-2.5 font-label text-[12px] font-medium text-on-surface-variant whitespace-nowrap">
                  الإجراء
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {filtered.map((p) => {
                const isDelayed = p.status === 'متأخر';
                const barColor =
                  p.status === 'مكتمل'
                    ? 'bg-primary'
                    : p.status === 'متأخر'
                    ? 'bg-accent'
                    : p.status === 'قيد التحضير'
                    ? 'bg-outline'
                    : 'bg-secondary';
                return (
                  <tr
                    key={p.id}
                    className={
                      isDelayed
                        ? 'bg-accent-container/30 hover:bg-accent-container/50'
                        : 'hover:bg-surface-container-low'
                    }
                  >
                    <td className="px-4 py-4">
                      <div className="font-title text-[14px] font-semibold text-on-surface flex items-center gap-1.5">
                        {isDelayed && <AlertCircle className="w-4 h-4 text-accent shrink-0" />}
                        <span>{p.name}</span>
                      </div>
                      <div className="font-mono text-[12px] text-on-surface-variant tabular-nums">
                        {p.ref}
                      </div>
                    </td>
                    <td className="px-4 py-4 font-body text-[14px] whitespace-nowrap">{p.location}</td>
                    <td className="px-4 py-4 font-body text-[12px] text-on-surface-variant">
                      {p.owner}
                    </td>
                    <td className="px-4 py-4 font-mono text-[12px] tabular-nums whitespace-nowrap">
                      {p.startDate}
                    </td>
                    <td className="px-4 py-4 font-mono text-[12px] tabular-nums whitespace-nowrap">
                      {p.endDate}
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-20 h-2 bg-surface-container-high rounded-sm overflow-hidden shrink-0">
                          <div className={`${barColor} h-full`} style={{ width: `${p.progress}%` }} />
                        </div>
                        <span className="font-mono text-[12px] tabular-nums">{p.progress}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <StatusLabel status={p.status} />
                    </td>
                    <td className="px-4 py-4">
                      <button
                        type="button"
                        onClick={() => navigate('project-details', p.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-primary text-on-primary font-label text-[12px] font-medium hover:opacity-90 whitespace-nowrap cursor-pointer"
                      >
                        عرض التفاصيل
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <div className="p-8 text-center">
            <p className="font-title text-[16px] font-semibold text-on-surface mb-1">
              لا توجد مشاريع مطابقة
            </p>
            <p className="font-body text-[12px] text-on-surface-variant">
              جرب تغيير كلمات البحث أو إزالة فلتر الحالة.
            </p>
          </div>
        )}
      </section>

      {/* Add Project Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="إضافة مشروع جديد — Nouveau Projet"
        footer={
          <>
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded border border-outline-variant bg-surface-container font-label text-[14px] font-medium cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="submit"
              form="add-project-form"
              className="px-4 py-2 rounded bg-accent text-on-accent font-label text-[14px] font-medium hover:opacity-90 cursor-pointer"
            >
              حفظ المشروع
            </button>
          </>
        }
      >
        <form id="add-project-form" onSubmit={handleSubmit} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1">
            <span className="font-label text-[12px] font-medium">اسم المشروع</span>
            <input
              required
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="مثال: تهيئة حي سكني — قسنطينة"
              className="px-4 py-2 rounded border border-outline-variant bg-surface-container-low font-body text-[14px]"
            />
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1">
              <span className="font-label text-[12px] font-medium">الموقع (الولاية)</span>
              <input
                required
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="قسنطينة"
                className="px-4 py-2 rounded border border-outline-variant bg-surface-container-low font-body text-[14px]"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-[12px] font-medium">صاحب المشروع</span>
              <input
                required
                type="text"
                value={owner}
                onChange={(e) => setOwner(e.target.value)}
                placeholder="مديرية التعمير"
                className="px-4 py-2 rounded border border-outline-variant bg-surface-container-low font-body text-[14px]"
              />
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1">
              <span className="font-label text-[12px] font-medium">تاريخ البدء</span>
              <input
                required
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="px-4 py-2 rounded border border-outline-variant bg-surface-container-low font-mono text-[12px]"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-[12px] font-medium">التسليم المتوقع</span>
              <input
                required
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="px-4 py-2 rounded border border-outline-variant bg-surface-container-low font-mono text-[12px]"
              />
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1">
              <span className="font-label text-[12px] font-medium">الميزانية التقديرية (DZD)</span>
              <input
                type="number"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className="px-4 py-2 rounded border border-outline-variant bg-surface-container-low font-mono text-[12px]"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-[12px] font-medium">المشرف الميداني</span>
              <input
                type="text"
                value={supervisor}
                onChange={(e) => setSupervisor(e.target.value)}
                className="px-4 py-2 rounded border border-outline-variant bg-surface-container-low font-body text-[14px]"
              />
            </label>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
};
