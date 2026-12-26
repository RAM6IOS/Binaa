import React from 'react';
import { Plus } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { SafeImage } from '../components/SafeImage';
import { StatusLabel } from '../components/StatusLabel';
import { useBinaa } from '../context/BinaaContext';
import type { RouteId } from '../types';
import { formatDZD } from '../utils/format';

const PROJECT_TABS: { label: string; route: RouteId }[] = [
  { label: 'نظرة عامة', route: 'project-details' },
  { label: 'التخطيط (Planning)', route: 'planning' },
  { label: 'التقارير اليومية', route: 'daily-reports' },
  { label: 'الكميات (Métrés)', route: 'metres' },
  { label: 'كشوفات الأشغال (Attachements)', route: 'attachements' },
  { label: 'وضعيات الأشغال (Situations)', route: 'situations' },
  { label: 'الموارد', route: 'resources' },
  { label: 'الوثائق', route: 'documents' },
];

export const ProjectDetailsPage: React.FC = () => {
  const { selectedProject: project, navigate, reports, activityFeed } = useBinaa();
  const projectReports = reports.filter((r) => r.projectId === project.id);
  const projectActivity = activityFeed.filter((a) => a.projectId === project.id);
  const barColor =
    project.status === 'مكتمل'
      ? 'bg-primary'
      : project.status === 'متأخر'
      ? 'bg-accent'
      : 'bg-secondary';

  return (
    <AppShell
      title={
        <div className="flex items-center gap-1.5 text-[14px] font-normal text-on-surface-variant">
          <button
            type="button"
            onClick={() => navigate('projects')}
            className="hover:text-on-surface hover:underline cursor-pointer"
          >
            المشاريع
          </button>
          <span>/</span>
          <span className="font-title font-semibold text-on-surface truncate">{project.name}</span>
        </div>
      }
      headerRight={
        <button
          type="button"
          onClick={() => navigate('create-daily-report', project.id)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-accent text-on-accent font-label text-[14px] font-medium hover:opacity-90 whitespace-nowrap cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">تقرير يومي جديد</span>
        </button>
      }
    >
      {/* Project Header Card */}
      <section className="bg-surface-container border border-outline-variant rounded-md p-6 flex flex-col gap-4">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <span className="font-mono text-[12px] px-2 py-0.5 rounded-sm bg-surface-container-low border border-outline-variant text-on-surface-variant tabular-nums">
                {project.ref}
              </span>
              <StatusLabel status={project.status} />
            </div>
            <h1 className="font-headline text-[24px] font-bold text-on-surface leading-snug">
              {project.name}
            </h1>
            <p className="font-body text-[14px] text-on-surface-variant mt-1">
              صاحب المشروع: {project.owner} · الموقع: {project.siteAddress}
            </p>
          </div>
          <div className="flex items-center gap-4 bg-surface-container-low border border-outline-variant rounded px-4 py-3 shrink-0">
            <div>
              <div className="font-body text-[12px] text-on-surface-variant">التقدم الإجمالي</div>
              <div className="font-display text-[32px] font-bold text-on-surface tabular-nums leading-tight">
                {project.progress}%
              </div>
            </div>
            <div className="w-24 h-2.5 bg-surface-container-high rounded-sm overflow-hidden">
              <div className={`${barColor} h-full`} style={{ width: `${project.progress}%` }} />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-outline-variant">
          <div>
            <div className="font-body text-[12px] text-on-surface-variant">تاريخ البدء</div>
            <div className="font-mono text-[13px] font-medium text-on-surface tabular-nums">
              {project.startDate}
            </div>
          </div>
          <div>
            <div className="font-body text-[12px] text-on-surface-variant">التسليم المتوقع</div>
            <div className="font-mono text-[13px] font-medium text-on-surface tabular-nums">
              {project.endDate}
            </div>
          </div>
          <div>
            <div className="font-body text-[12px] text-on-surface-variant">الميزانية التقديرية</div>
            <div className="font-mono text-[13px] font-medium text-on-surface tabular-nums">
              {formatDZD(project.budget)}
            </div>
          </div>
          <div>
            <div className="font-body text-[12px] text-on-surface-variant">المشرف الميداني</div>
            <div className="font-title text-[14px] font-semibold text-on-surface">
              {project.supervisor}
            </div>
          </div>
        </div>
      </section>

      {/* Contextual Project Module Navigation */}
      <nav
        aria-label="وحدات المشروع"
        className="bg-surface-container border border-outline-variant rounded-md px-4 overflow-x-auto"
      >
        <div className="flex items-center gap-2 min-w-max">
          {PROJECT_TABS.map((t) => {
            const active = t.route === 'project-details';
            return (
              <button
                key={t.route}
                type="button"
                onClick={() => navigate(t.route, project.id)}
                className={`px-4 py-3 font-label text-[14px] font-medium border-b-2 whitespace-nowrap cursor-pointer ${
                  active
                    ? 'text-on-surface border-accent'
                    : 'text-on-surface-variant hover:text-on-surface border-transparent'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Project Summary Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <section className="lg:col-span-7 bg-surface-container border border-outline-variant rounded-md p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between border-b border-outline-variant pb-3">
            <h2 className="font-title text-[16px] font-semibold text-on-surface">
              تقدم مراحل الأشغال (المخطط مقابل الفعلي)
            </h2>
            <button
              type="button"
              onClick={() => navigate('planning', project.id)}
              className="font-label text-[12px] font-medium text-secondary hover:underline whitespace-nowrap cursor-pointer"
            >
              عرض المخطط الزمني
            </button>
          </div>
          <div className="flex flex-col gap-4">
            {project.phases.map((ph) => {
              const color = ph.delayed
                ? 'bg-accent'
                : ph.progress === 100
                ? 'bg-primary'
                : 'bg-secondary';
              return (
                <div key={ph.id}>
                  <div className="flex justify-between text-[12px] mb-1.5 gap-2">
                    <span className="text-on-surface">
                      {ph.name}
                      {ph.delayed && (
                        <span className="text-on-accent-container bg-accent-container px-1.5 py-0.5 rounded-sm text-[11px] mr-2">
                          متأخر
                        </span>
                      )}
                    </span>
                    <span className="font-mono tabular-nums whitespace-nowrap shrink-0">
                      {ph.delayed ? `${ph.progress}% (المخطط ${ph.planned}%)` : `${ph.progress}%`}
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-surface-container-high rounded-sm overflow-hidden">
                    <div className={`${color} h-full`} style={{ width: `${ph.progress}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="lg:col-span-5 bg-surface-container border border-outline-variant rounded-md p-6 flex flex-col gap-4">
          <h2 className="font-title text-[16px] font-semibold text-on-surface border-b border-outline-variant pb-3">
            النشاط الأخير والجدول الزمني
          </h2>
          {project.image && (
            <div className="h-36 w-full rounded overflow-hidden border border-outline-variant">
              <SafeImage src={project.image} alt={project.name} className="w-full h-full object-cover" />
            </div>
          )}
          <ul className="flex flex-col gap-4">
            {projectReports.slice(0, 2).map((r) => (
              <li key={r.id} className="flex items-start gap-2 border-r-2 border-secondary pr-3">
                <div>
                  <div className="font-title text-[14px] font-semibold text-on-surface">
                    التقرير اليومي {r.ref} ({r.status})
                  </div>
                  <div className="font-body text-[12px] text-on-surface-variant">
                    {r.activityTitle} · {r.date}
                  </div>
                </div>
              </li>
            ))}
            {(projectActivity.length > 0 ? projectActivity : []).slice(0, 2).map((act) => (
              <li
                key={act.id}
                className={`flex items-start gap-2 border-r-2 pr-3 ${
                  act.tone === 'accent'
                    ? 'border-accent'
                    : act.tone === 'secondary'
                    ? 'border-secondary'
                    : 'border-primary'
                }`}
              >
                <div>
                  <div className="font-title text-[14px] font-semibold text-on-surface">{act.title}</div>
                  <div className="font-body text-[12px] text-on-surface-variant">{act.meta}</div>
                </div>
              </li>
            ))}
            {projectReports.length === 0 && projectActivity.length === 0 && (
              <li className="text-[13px] text-on-surface-variant">
                لم يتم تسجيل أنشطة لهذا المشروع بعد.
              </li>
            )}
          </ul>
        </section>
      </div>
    </AppShell>
  );
};
