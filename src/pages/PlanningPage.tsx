import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { Modal } from '../components/Modal';
import { StatusLabel } from '../components/StatusLabel';
import { useBinaa } from '../context/BinaaContext';
import type { ActivityStatus, PlanningActivity } from '../types';

const STATUS_FILTERS: ('all' | ActivityStatus)[] = ['all', 'متأخر', 'قيد التنفيذ', 'مكتمل'];

export const PlanningPage: React.FC = () => {
  const { activities, projects, selectedProject, navigate, updateActivity, addActivity } = useBinaa();
  const [projectFilter, setProjectFilter] = useState<string>(selectedProject.id);
  const [viewMode, setViewMode] = useState<'gantt' | 'list'>('gantt');
  const [statusFilter, setStatusFilter] = useState<'all' | ActivityStatus>('all');
  const [editing, setEditing] = useState<PlanningActivity | null>(null);
  const [editProgress, setEditProgress] = useState(0);
  const [editStatus, setEditStatus] = useState<ActivityStatus>('قيد التنفيذ');

  const [addOpen, setAddOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newResp, setNewResp] = useState('م. كريم بن علي');
  const [newStart, setNewStart] = useState('2026-10-01');
  const [newEnd, setNewEnd] = useState('2026-12-15');

  const projectActivities = activities.filter((a) => a.projectId === projectFilter);
  const activeProjectObj = projects.find((p) => p.id === projectFilter) ?? selectedProject;

  const filtered = projectActivities.filter(
    (a) => statusFilter === 'all' || a.status === statusFilter
  );

  const countFor = (st: 'all' | ActivityStatus) =>
    st === 'all'
      ? projectActivities.length
      : projectActivities.filter((a) => a.status === st).length;

  const barColor = (st: ActivityStatus) =>
    st === 'مكتمل' ? 'bg-primary' : st === 'متأخر' ? 'bg-accent' : 'bg-secondary';

  const openEdit = (act: PlanningActivity) => {
    setEditing(act);
    setEditProgress(act.progress);
    setEditStatus(act.status);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    updateActivity(editing.id, editProgress, editStatus);
    setEditing(null);
  };

  const handleAddActivity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    addActivity({
      projectId: projectFilter,
      name: newName.trim(),
      start: newStart,
      end: newEnd,
      resp: newResp.trim() || 'م. كريم بن علي',
      progress: 0,
      status: 'قيد التنفيذ',
      offset: 60,
      width: 30,
    });
    setNewName('');
    setAddOpen(false);
  };

  return (
    <AppShell
      title="التخطيط ومتابعة التقدم"
      subtitle={`Planning & Suivi d'avancement — ${activeProjectObj.name}`}
      headerRight={
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-accent text-on-accent font-label text-[12px] font-medium hover:opacity-90 whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة نشاط</span>
          </button>
          <div className="flex items-center gap-1 bg-surface-container-low border border-outline-variant rounded p-1">
            <button
              type="button"
              onClick={() => setViewMode('gantt')}
              className={`px-3 py-1 rounded font-label text-[12px] font-medium whitespace-nowrap cursor-pointer ${
                viewMode === 'gantt'
                  ? 'bg-primary text-on-primary'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              مخطط جانت
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`px-3 py-1 rounded font-label text-[12px] font-medium whitespace-nowrap cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-primary text-on-primary'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              جدول الأنشطة
            </button>
          </div>
        </div>
      }
    >
      {/* Filters & Project Selector */}
      <section className="bg-surface-container border border-outline-variant rounded-md p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {STATUS_FILTERS.map((st) => {
            const active = statusFilter === st;
            const label = st === 'all' ? 'جميع الأنشطة' : st === 'متأخر' ? 'أنشطة متأخرة' : st;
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

        <div className="flex flex-wrap items-center gap-4">
          <select
            value={projectFilter}
            onChange={(e) => {
              setProjectFilter(e.target.value);
              navigate('planning', e.target.value);
            }}
            aria-label="اختيار المشروع"
            className="px-3 py-1.5 rounded border border-outline-variant bg-surface-container-low font-body text-[12px]"
          >
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <div className="flex items-center gap-4 text-[12px] text-on-surface-variant">
            <span className="inline-flex items-center gap-1">
              <span className="w-3 h-3 rounded-sm bg-primary" />
              مكتمل
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-3 h-3 rounded-sm bg-secondary" />
              في الموعد
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-3 h-3 rounded-sm bg-accent" />
              متأخر
            </span>
          </div>
        </div>
      </section>

      {/* Gantt View */}
      {viewMode === 'gantt' ? (
        <section className="bg-surface-container border border-outline-variant rounded-md overflow-hidden">
          <div className="overflow-x-auto">
            <div className="min-w-[820px]">
              <div className="grid grid-cols-12 bg-surface-container-low border-b border-outline-variant px-4 py-2.5 font-label text-[12px] font-medium text-on-surface-variant">
                <div className="col-span-4">النشاط والمسؤول</div>
                <div className="col-span-2 text-center">المخطط</div>
                <div className="col-span-5 grid grid-cols-5 text-center font-mono text-[12px]">
                  <span>مارس</span>
                  <span>ماي</span>
                  <span>جويلية</span>
                  <span>سبتمبر</span>
                  <span>نوفمبر</span>
                </div>
                <div className="col-span-1 text-left">الحالة</div>
              </div>
              <div className="divide-y divide-outline-variant">
                {filtered.map((a) => (
                  <div
                    key={a.id}
                    onClick={() => openEdit(a)}
                    className="grid grid-cols-12 items-center px-4 py-4 hover:bg-surface-container-low cursor-pointer"
                  >
                    <div className="col-span-4 pl-2 min-w-0">
                      <div className="font-title text-[14px] font-semibold text-on-surface truncate">
                        {a.name}
                      </div>
                      <div className="font-body text-[12px] text-on-surface-variant">{a.resp}</div>
                    </div>
                    <div className="col-span-2 text-center font-mono text-[11px] text-on-surface-variant tabular-nums">
                      {a.start} ← {a.end}
                    </div>
                    <div className="col-span-5 px-2">
                      <div className="relative h-6 bg-surface-container-low border border-outline-variant rounded-sm overflow-hidden">
                        <div
                          className={`absolute top-1 bottom-1 rounded-sm ${barColor(a.status)} flex items-center justify-end px-1.5`}
                          style={{ right: `${a.offset}%`, width: `${a.width}%` }}
                        >
                          <span className="font-mono text-[10px] text-white tabular-nums">
                            {a.progress}%
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="col-span-1 flex justify-end">
                      <StatusLabel status={a.status} />
                    </div>
                  </div>
                ))}
                {filtered.length === 0 && (
                  <div className="p-8 text-center text-[13px] text-on-surface-variant">
                    لا توجد أنشطة مسجلة لهذا الفلتر.
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      ) : (
        /* Table View */
        <section className="bg-surface-container border border-outline-variant rounded-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse">
              <thead className="bg-surface-container-low border-b border-outline-variant">
                <tr>
                  <th className="px-4 py-2.5 font-label text-[12px] font-medium text-on-surface-variant">
                    النشاط
                  </th>
                  <th className="px-4 py-2.5 font-label text-[12px] font-medium text-on-surface-variant">
                    تاريخ البدء
                  </th>
                  <th className="px-4 py-2.5 font-label text-[12px] font-medium text-on-surface-variant">
                    تاريخ الانتهاء
                  </th>
                  <th className="px-4 py-2.5 font-label text-[12px] font-medium text-on-surface-variant">
                    المسؤول
                  </th>
                  <th className="px-4 py-2.5 font-label text-[12px] font-medium text-on-surface-variant">
                    التقدم
                  </th>
                  <th className="px-4 py-2.5 font-label text-[12px] font-medium text-on-surface-variant">
                    الحالة
                  </th>
                  <th className="px-4 py-2.5 font-label text-[12px] font-medium text-on-surface-variant">
                    تحديث
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {filtered.map((a) => (
                  <tr key={a.id} className="hover:bg-surface-container-low">
                    <td className="px-4 py-3 font-title text-[14px] font-semibold">{a.name}</td>
                    <td className="px-4 py-3 font-mono text-[12px] tabular-nums">{a.start}</td>
                    <td className="px-4 py-3 font-mono text-[12px] tabular-nums">{a.end}</td>
                    <td className="px-4 py-3 font-body text-[12px]">{a.resp}</td>
                    <td className="px-4 py-3 font-mono text-[12px] tabular-nums">{a.progress}%</td>
                    <td className="px-4 py-3">
                      <StatusLabel status={a.status} />
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => openEdit(a)}
                        className="px-3 py-1 rounded bg-primary text-on-primary font-label text-[12px] font-medium cursor-pointer"
                      >
                        تحديث
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Activity Progress Update Modal */}
      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing?.name || 'تفاصيل النشاط'}
        maxWidthClass="max-w-md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-4 py-2 rounded border border-outline-variant bg-surface-container font-label text-[14px] cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="submit"
              form="update-act-form"
              className="px-4 py-2 rounded bg-accent text-on-accent font-label text-[14px] font-medium cursor-pointer"
            >
              تحديث التقدم
            </button>
          </>
        }
      >
        {editing && (
          <form id="update-act-form" onSubmit={handleSaveEdit} className="flex flex-col gap-4">
            <div className="text-[12px] text-on-surface-variant">
              المسؤول: {editing.resp} · الفترة: {editing.start} إلى {editing.end}
            </div>
            <label className="flex flex-col gap-1">
              <span className="font-label text-[12px] font-medium">نسبة التقدم الفعلي (%)</span>
              <input
                type="number"
                min={0}
                max={100}
                value={editProgress}
                onChange={(e) => setEditProgress(Number(e.target.value))}
                className="px-4 py-2 rounded border border-outline-variant bg-surface-container-low font-mono text-[13px]"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-[12px] font-medium">الحالة</span>
              <select
                value={editStatus}
                onChange={(e) => setEditStatus(e.target.value as ActivityStatus)}
                className="px-4 py-2 rounded border border-outline-variant bg-surface-container-low font-body text-[14px]"
              >
                <option value="مكتمل">مكتمل</option>
                <option value="قيد التنفيذ">قيد التنفيذ</option>
                <option value="متأخر">متأخر</option>
              </select>
            </label>
          </form>
        )}
      </Modal>

      {/* Add Activity Modal */}
      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="إضافة نشاط جديد للمخطط"
        maxWidthClass="max-w-md"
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
              form="add-act-form"
              className="px-4 py-2 rounded bg-accent text-on-accent font-label text-[14px] font-medium cursor-pointer"
            >
              إضافة
            </button>
          </>
        }
      >
        <form id="add-act-form" onSubmit={handleAddActivity} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1">
            <span className="font-label text-[12px] font-medium">اسم النشاط</span>
            <input
              required
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="مثال: إنجاز الإنارة العمومية"
              className="px-4 py-2 rounded border border-outline-variant bg-surface-container-low text-[14px]"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-[12px] font-medium">المسؤول</span>
            <input
              type="text"
              value={newResp}
              onChange={(e) => setNewResp(e.target.value)}
              className="px-4 py-2 rounded border border-outline-variant bg-surface-container-low text-[14px]"
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="font-label text-[12px] font-medium">البداية</span>
              <input
                type="date"
                value={newStart}
                onChange={(e) => setNewStart(e.target.value)}
                className="px-3 py-2 rounded border border-outline-variant bg-surface-container-low font-mono text-[12px]"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-[12px] font-medium">النهاية</span>
              <input
                type="date"
                value={newEnd}
                onChange={(e) => setNewEnd(e.target.value)}
                className="px-3 py-2 rounded border border-outline-variant bg-surface-container-low font-mono text-[12px]"
              />
            </label>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
};
