import React from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Building2,
  CheckCircle2,
  FolderOpen,
  HardHat,
  PlusCircle,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { SafeImage } from '../components/SafeImage';
import { StatusLabel } from '../components/StatusLabel';
import { useBinaa } from '../context/BinaaContext';
import { formatDZD } from '../utils/format';

export const DashboardPage: React.FC = () => {
  const { projects, reports, activityFeed, role, navigate } = useBinaa();

  const totalBudget = projects.reduce((sum, p) => sum + p.budget, 0);
  const activeProjects = projects.filter((p) => p.status === 'نشط');
  const completedProjects = projects.filter((p) => p.status === 'مكتمل');
  const delayedProjects = projects.filter((p) => p.status === 'متأخر');
  const featured = projects.find((p) => p.id === 'prj-blida') ?? projects[0];
  const chartProjects = projects.slice(0, 4);
  const recentReports = reports.slice(0, 4);

  return (
    <AppShell
      title="لوحة التحكم"
      subtitle="نظرة عامة على مشاريعك ونشاطها."
      showSearchAndProfile
    >
      {/* Quick Actions & Active Role Banner */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-surface-container border border-outline-variant rounded-md p-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-secondary shrink-0" />
          <div className="text-[13px]">
            <span className="font-label text-on-surface-variant">الدور الحالي:</span>
            <span className="font-title font-semibold text-on-surface mr-1">{role}</span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => navigate('create-daily-report')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded bg-accent text-on-accent font-label text-[14px] font-medium hover:opacity-90 whitespace-nowrap cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>إنشاء تقرير يومي</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('projects')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded bg-primary text-on-primary font-label text-[14px] font-medium hover:opacity-90 whitespace-nowrap cursor-pointer"
          >
            <Building2 className="w-4 h-4" />
            <span>عرض المشاريع</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('planning')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded bg-surface-container text-on-surface border border-outline-variant font-label text-[14px] font-medium hover:bg-surface-container-low whitespace-nowrap cursor-pointer"
          >
            <TrendingUp className="w-4 h-4" />
            <span>متابعة التقدم</span>
          </button>
        </div>
      </section>

      {/* Summary KPI Cards */}
      <section aria-label="مؤشرات المشاريع" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch">
        <article className="bg-surface-container border border-outline-variant rounded-md p-6 flex flex-col justify-between gap-2 h-full">
          <div className="flex items-center justify-between">
            <span className="font-title text-[14px] font-semibold text-on-surface-variant">إجمالي المشاريع</span>
            <FolderOpen className="w-5 h-5 text-on-surface-variant" />
          </div>
          <div className="font-display text-[32px] font-bold text-on-surface tabular-nums leading-tight">
            {projects.length}
          </div>
          <div className="font-body text-[12px] text-on-surface-variant">
            قيمة إجمالية: <span className="font-mono font-medium tabular-nums">{formatDZD(totalBudget)}</span>
          </div>
        </article>

        <article className="bg-surface-container border border-outline-variant rounded-md p-6 flex flex-col justify-between gap-2 h-full">
          <div className="flex items-center justify-between">
            <span className="font-title text-[14px] font-semibold text-on-surface-variant">المشاريع النشطة</span>
            <HardHat className="w-5 h-5 text-secondary" />
          </div>
          <div className="font-display text-[32px] font-bold text-on-surface tabular-nums leading-tight">
            {activeProjects.length}
          </div>
          <div className="font-body text-[12px] text-secondary truncate">
            {activeProjects.map((p) => `${p.location} (${p.progress}%)`).join(' و ') || 'لا توجد مشاريع نشطة'}
          </div>
        </article>

        <article className="bg-surface-container border border-outline-variant rounded-md p-6 flex flex-col justify-between gap-2 h-full">
          <div className="flex items-center justify-between">
            <span className="font-title text-[14px] font-semibold text-on-surface-variant">المشاريع المكتملة</span>
            <CheckCircle2 className="w-5 h-5 text-success" />
          </div>
          <div className="font-display text-[32px] font-bold text-on-surface tabular-nums leading-tight">
            {completedProjects.length}
          </div>
          <div className="font-body text-[12px] text-on-surface-variant truncate">
            {completedProjects[0]?.name || '—'}
          </div>
        </article>

        <article className="bg-surface-container border border-accent rounded-md p-6 flex flex-col justify-between gap-2 h-full">
          <div className="flex items-center justify-between">
            <span className="font-title text-[14px] font-semibold text-on-accent-container">
              مشاريع تتطلب الانتباه
            </span>
            <AlertTriangle className="w-5 h-5 text-accent" />
          </div>
          <div className="font-display text-[32px] font-bold text-on-surface tabular-nums leading-tight">
            {delayedProjects.length}
          </div>
          <div className="font-body text-[12px] text-on-accent-container truncate">
            {delayedProjects[0] ? `${delayedProjects[0].name} (متأخر)` : 'جميع المشاريع ضمن الموعد'}
          </div>
        </article>
      </section>

      {/* Main Grid: Progress Chart + Featured Active Project */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <section className="lg:col-span-7 bg-surface-container border border-outline-variant rounded-md p-6 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2 border-b border-outline-variant pb-3">
            <div>
              <h2 className="font-title text-[16px] font-semibold text-on-surface">
                تقدم الأشغال المخطط مقابل الفعلي
              </h2>
              <p className="font-body text-[12px] text-on-surface-variant">
                Suivi d&apos;avancement global — نسبة الإنجاز حسب المشروع
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('planning')}
              className="font-label text-[12px] font-medium text-secondary hover:underline whitespace-nowrap cursor-pointer"
            >
              فتح التخطيط
            </button>
          </div>

          <div className="flex flex-col gap-5 py-1 flex-1 justify-center">
            {chartProjects.map((p) => {
              const barColor =
                p.status === 'مكتمل'
                  ? 'bg-primary'
                  : p.status === 'متأخر'
                  ? 'bg-accent'
                  : 'bg-secondary';
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => navigate('project-details', p.id)}
                  className="flex flex-col gap-1.5 text-right group cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2 text-[12px]">
                    <span className="font-medium text-on-surface group-hover:underline truncate">
                      {p.name}
                      {p.status === 'متأخر' && (
                        <span className="text-on-accent-container bg-accent-container px-1.5 py-0.5 rounded-sm text-[11px] mr-2">
                          تأخر
                        </span>
                      )}
                    </span>
                    <span className="font-mono text-[12px] text-on-surface tabular-nums whitespace-nowrap shrink-0">
                      فعلي {p.progress}% / مخطط {p.plannedProgress}%
                    </span>
                  </div>
                  <div className="relative w-full h-3 bg-surface-container-high rounded-sm overflow-hidden">
                    <div className={`${barColor} h-full transition-all duration-300`} style={{ width: `${p.progress}%` }} />
                    <div
                      className="absolute top-0 bottom-0 w-0.5 bg-primary/60"
                      style={{ right: `${p.plannedProgress}%` }}
                      title={`المخطط: ${p.plannedProgress}%`}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-3 border-t border-outline-variant text-[12px] text-on-surface-variant">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-secondary" />
              سير طبيعي
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-accent" />
              يتطلب الانتباه / تأخر
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-primary" />
              مكتمل
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-0.5 h-3 bg-primary/60" />
              المؤشر المخطط
            </span>
          </div>
        </section>

        {/* Featured Active Project Card */}
        {featured && (
          <section className="lg:col-span-5 bg-surface-container border border-outline-variant rounded-md overflow-hidden flex flex-col justify-between">
            <div className="h-44 w-full relative overflow-hidden border-b border-outline-variant shrink-0">
              <SafeImage
                src={featured.image}
                alt={featured.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 flex-1 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-mono text-[12px] text-on-surface-variant tabular-nums">
                    {featured.ref}
                  </span>
                  <StatusLabel status={featured.status} />
                </div>
                <h2 className="font-title text-[16px] font-semibold text-on-surface mb-1">
                  {featured.name}
                </h2>
                <p className="font-body text-[12px] text-on-surface-variant">
                  صاحب المشروع: {featured.owner}
                </p>
              </div>
              <div className="grid grid-cols-3 gap-2 py-3 border-y border-outline-variant text-center">
                <div>
                  <div className="font-body text-[12px] text-on-surface-variant">الإنجاز</div>
                  <div className="font-mono text-[13px] font-medium text-on-surface tabular-nums">
                    {featured.progress}%
                  </div>
                </div>
                <div>
                  <div className="font-body text-[12px] text-on-surface-variant">التقارير</div>
                  <div className="font-mono text-[13px] font-medium text-on-surface tabular-nums">
                    {featured.reportsCount}
                  </div>
                </div>
                <div>
                  <div className="font-body text-[12px] text-on-surface-variant">التسليم</div>
                  <div className="font-mono text-[13px] font-medium text-on-surface tabular-nums">
                    {featured.endDate.slice(0, 7)}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigate('project-details', featured.id)}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-primary text-on-primary font-label text-[14px] font-medium hover:opacity-90 cursor-pointer"
              >
                <span>فتح مساحة عمل المشروع</span>
                <ArrowLeft className="w-4 h-4" />
              </button>
            </div>
          </section>
        )}
      </div>

      {/* Bottom Grid: Recent Daily Reports + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <section className="lg:col-span-7 bg-surface-container border border-outline-variant rounded-md p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between border-b border-outline-variant pb-3">
            <h2 className="font-title text-[16px] font-semibold text-on-surface">
              أحدث التقارير اليومية — Rapports Journaliers
            </h2>
            <button
              type="button"
              onClick={() => navigate('daily-reports')}
              className="font-label text-[12px] font-medium text-secondary hover:underline whitespace-nowrap cursor-pointer"
            >
              عرض الكل
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse">
              <thead className="bg-surface-container-low border-b border-outline-variant">
                <tr>
                  <th className="px-3 py-2 font-label text-[12px] font-medium text-on-surface-variant whitespace-nowrap">
                    المرجع
                  </th>
                  <th className="px-3 py-2 font-label text-[12px] font-medium text-on-surface-variant whitespace-nowrap">
                    المشروع
                  </th>
                  <th className="px-3 py-2 font-label text-[12px] font-medium text-on-surface-variant whitespace-nowrap">
                    التاريخ
                  </th>
                  <th className="px-3 py-2 font-label text-[12px] font-medium text-on-surface-variant whitespace-nowrap">
                    الحالة
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {recentReports.map((r) => (
                  <tr
                    key={r.id}
                    onClick={() => navigate('daily-reports')}
                    className="hover:bg-surface-container-low cursor-pointer"
                  >
                    <td className="px-3 py-3 font-mono text-[12px] tabular-nums whitespace-nowrap">
                      {r.ref}
                    </td>
                    <td className="px-3 py-3 font-body text-[13px] truncate max-w-[240px]">
                      {r.projectName}
                    </td>
                    <td className="px-3 py-3 font-mono text-[12px] tabular-nums whitespace-nowrap">
                      {r.date}
                    </td>
                    <td className="px-3 py-3">
                      <StatusLabel status={r.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="lg:col-span-5 bg-surface-container border border-outline-variant rounded-md p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between border-b border-outline-variant pb-3">
            <h2 className="font-title text-[16px] font-semibold text-on-surface">
              النشاط الأخير في الورشات
            </h2>
            <span className="font-mono text-[12px] text-on-surface-variant">آخر 48 ساعة</span>
          </div>
          <ul className="flex flex-col gap-4">
            {activityFeed.slice(0, 5).map((item) => (
              <li
                key={item.id}
                onClick={() => item.projectId && navigate('project-details', item.projectId)}
                className={`flex items-start gap-3 ${item.projectId ? 'cursor-pointer hover:bg-surface-container-low rounded px-1 -mx-1 py-1' : ''}`}
              >
                <span
                  className={`w-2 h-2 rounded-full mt-2 shrink-0 ${
                    item.tone === 'accent'
                      ? 'bg-accent'
                      : item.tone === 'secondary'
                      ? 'bg-secondary'
                      : 'bg-primary'
                  }`}
                />
                <div className="min-w-0">
                  <div className="font-body text-[14px] text-on-surface">{item.title}</div>
                  <div className="font-body text-[12px] text-on-surface-variant">{item.meta}</div>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </AppShell>
  );
};
