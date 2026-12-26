import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  SEED_ACTIVITIES,
  SEED_ACTIVITY_FEED,
  SEED_ATTACHEMENTS,
  SEED_DOCUMENTS,
  SEED_EQUIPMENT,
  SEED_MATERIALS,
  SEED_METRES,
  SEED_NOTIFICATIONS,
  SEED_PROJECTS,
  SEED_REPORTS,
  SEED_SITUATIONS,
  SEED_WORKFORCE,
} from '../data/seedData';
import type {
  ActivityFeedItem,
  ActivityStatus,
  Attachement,
  AttachementStatus,
  DailyReport,
  EquipmentItem,
  MaterialItem,
  MetreItem,
  NotificationItem,
  PlanningActivity,
  Project,
  ProjectDocument,
  ReportStatus,
  RouteId,
  Situation,
  SituationStatus,
  UserRole,
  WorkforceItem,
} from '../types';

const STORAGE_KEY = 'binaa_app_state_v1';

interface PersistedState {
  role: UserRole;
  projects: Project[];
  activities: PlanningActivity[];
  reports: DailyReport[];
  metres: MetreItem[];
  attachements: Attachement[];
  situations: Situation[];
  workforce: WorkforceItem[];
  equipment: EquipmentItem[];
  materials: MaterialItem[];
  documents: ProjectDocument[];
  activityFeed: ActivityFeedItem[];
  notifications: NotificationItem[];
}

const DEFAULT_STATE: PersistedState = {
  role: 'مهندس موقع — Ingénieur',
  projects: SEED_PROJECTS,
  activities: SEED_ACTIVITIES,
  reports: SEED_REPORTS,
  metres: SEED_METRES,
  attachements: SEED_ATTACHEMENTS,
  situations: SEED_SITUATIONS,
  workforce: SEED_WORKFORCE,
  equipment: SEED_EQUIPMENT,
  materials: SEED_MATERIALS,
  documents: SEED_DOCUMENTS,
  activityFeed: SEED_ACTIVITY_FEED,
  notifications: SEED_NOTIFICATIONS,
};

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      ...DEFAULT_STATE,
      ...parsed,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

interface ToastMessage {
  id: string;
  text: string;
  tone: 'success' | 'info' | 'warning';
}

interface BinaaContextValue extends PersistedState {
  route: RouteId;
  selectedProjectId: string;
  selectedProject: Project;
  toasts: ToastMessage[];
  navigate: (route: RouteId, projectId?: string) => void;
  setRole: (role: UserRole) => void;
  markAllNotificationsRead: () => void;
  markNotificationRead: (id: string) => void;
  dismissToast: (id: string) => void;
  addToast: (text: string, tone?: ToastMessage['tone']) => void;
  addProject: (input: {
    name: string;
    location: string;
    owner: string;
    startDate: string;
    endDate: string;
    budget: number;
    supervisor: string;
  }) => Project;
  updateActivity: (id: string, progress: number, status: ActivityStatus) => void;
  addActivity: (input: Omit<PlanningActivity, 'id'>) => void;
  addDailyReport: (input: Omit<DailyReport, 'id' | 'ref' | 'workers' | 'status'>) => DailyReport;
  updateReportStatus: (id: string, status: ReportStatus) => void;
  deleteReport: (id: string) => void;
  addMetre: (input: Omit<MetreItem, 'id'>) => void;
  deleteMetre: (id: string) => void;
  addAttachement: (input: Omit<Attachement, 'id' | 'ref' | 'status'>) => void;
  toggleAttachementStatus: (id: string, status: AttachementStatus) => void;
  updateSituationRowQty: (situationId: string, rowId: string, currentQty: number) => void;
  updateSituationStatus: (situationId: string, status: SituationStatus) => void;
  addWorkforce: (input: Omit<WorkforceItem, 'id'>) => void;
  addEquipment: (input: Omit<EquipmentItem, 'id'>) => void;
  cycleEquipmentStatus: (id: string) => void;
  addMaterial: (input: Omit<MaterialItem, 'id'>) => void;
  addDocument: (input: Omit<ProjectDocument, 'id'>) => void;
}

const BinaaContext = createContext<BinaaContextValue | null>(null);

export const BinaaProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(() => loadState());
  const [route, setRoute] = useState<RouteId>('dashboard');
  const [selectedProjectId, setSelectedProjectId] = useState<string>('prj-blida');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const addToast = (text: string, tone: ToastMessage['tone'] = 'success') => {
    const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const navigate = (nextRoute: RouteId, projectId?: string) => {
    if (projectId) setSelectedProjectId(projectId);
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const selectedProject =
    state.projects.find((p) => p.id === selectedProjectId) ?? state.projects[0];

  const pushActivity = (
    prev: PersistedState,
    title: string,
    meta: string,
    tone: ActivityFeedItem['tone'],
    projectId?: string
  ): ActivityFeedItem[] => {
    const nextItem: ActivityFeedItem = {
      id: `af-${Date.now()}`,
      projectId,
      title,
      meta,
      tone,
    };
    return [nextItem, ...prev.activityFeed].slice(0, 8);
  };

  const setRole = (role: UserRole) => {
    setState((prev) => ({ ...prev, role }));
    addToast(`تم تبديل زاوية العرض إلى: ${role}`, 'info');
  };

  const markAllNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  };

  const markNotificationRead = (id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  };

  const addProject: BinaaContextValue['addProject'] = (input) => {
    const num = 30 + state.projects.length;
    const newProject: Project = {
      id: `prj-${Date.now()}`,
      ref: `PRJ-2026-0${num}`,
      name: input.name.trim(),
      location: input.location.trim(),
      siteAddress: input.location.trim(),
      owner: input.owner.trim(),
      startDate: input.startDate,
      endDate: input.endDate,
      progress: 0,
      plannedProgress: 5,
      budget: input.budget || 25000000,
      supervisor: input.supervisor.trim() || 'م. كريم بن علي',
      reportsCount: 0,
      status: 'قيد التحضير',
      phases: [
        { id: `p-${Date.now()}-1`, name: '1. تثبيت الورشة والرفع الطبوغرافي', progress: 0, planned: 15 },
        { id: `p-${Date.now()}-2`, name: '2. أشغال الحفر والأساسات', progress: 0, planned: 0 },
        { id: `p-${Date.now()}-3`, name: '3. الأشغال الرئيسية', progress: 0, planned: 0 },
        { id: `p-${Date.now()}-4`, name: '4. التشطيب والاستلام المؤقت', progress: 0, planned: 0 },
      ],
    };
    setState((prev) => ({
      ...prev,
      projects: [newProject, ...prev.projects],
      activityFeed: pushActivity(
        prev,
        `إضافة مشروع جديد: ${newProject.name}`,
        `${newProject.location} · الآن`,
        'primary',
        newProject.id
      ),
    }));
    addToast(`تم إضافة المشروع ${newProject.ref} بنجاح`);
    return newProject;
  };

  const updateActivity = (id: string, progress: number, status: ActivityStatus) => {
    setState((prev) => {
      const clamped = Math.min(100, Math.max(0, Math.round(progress)));
      const target = prev.activities.find((a) => a.id === id);
      const nextActivities = prev.activities.map((a) =>
        a.id === id ? { ...a, progress: clamped, status } : a
      );

      let nextProjects = prev.projects;
      if (target) {
        const projActs = nextActivities.filter((a) => a.projectId === target.projectId);
        if (projActs.length > 0) {
          const avg = Math.round(projActs.reduce((acc, a) => acc + a.progress, 0) / projActs.length);
          const hasDelayed = projActs.some((a) => a.status === 'متأخر');
          nextProjects = prev.projects.map((p) => {
            if (p.id !== target.projectId) return p;
            const nextStatus =
              avg === 100 ? 'مكتمل' : hasDelayed ? 'متأخر' : p.status === 'قيد التحضير' && avg === 0 ? 'قيد التحضير' : 'نشط';
            return { ...p, progress: avg, status: nextStatus };
          });
        }
      }

      return {
        ...prev,
        activities: nextActivities,
        projects: nextProjects,
        activityFeed: target
          ? pushActivity(
              prev,
              `تحديث تقدم «${target.name}» إلى ${clamped}%`,
              `الحالة: ${status} · الآن`,
              status === 'متأخر' ? 'accent' : 'secondary',
              target.projectId
            )
          : prev.activityFeed,
      };
    });
    addToast('تم تحديث تقدم النشاط وحفظه');
  };

  const addActivity = (input: Omit<PlanningActivity, 'id'>) => {
    const item: PlanningActivity = { ...input, id: `act-${Date.now()}` };
    setState((prev) => ({
      ...prev,
      activities: [...prev.activities, item],
    }));
    addToast('تم إضافة النشاط إلى المخطط الزمني');
  };

  const addDailyReport: BinaaContextValue['addDailyReport'] = (input) => {
    const nextNum = 85 + Math.max(0, state.reports.length - SEED_REPORTS.length);
    const ref = `DR-2026-0${nextNum}`;
    const workers = input.engineers + input.technicians + input.laborers;
    const newReport: DailyReport = {
      ...input,
      id: `dr-${Date.now()}`,
      ref,
      workers,
      status: 'قيد المراجعة',
    };
    setState((prev) => ({
      ...prev,
      reports: [newReport, ...prev.reports],
      projects: prev.projects.map((p) =>
        p.id === newReport.projectId ? { ...p, reportsCount: p.reportsCount + 1 } : p
      ),
      activityFeed: pushActivity(
        prev,
        `تسجيل التقرير اليومي ${newReport.ref}`,
        `${newReport.projectName} · الآن`,
        'secondary',
        newReport.projectId
      ),
      notifications: [
        {
          id: `n-${Date.now()}`,
          text: `تم تسجيل التقرير اليومي ${newReport.ref}`,
          tone: 'secondary',
          read: false,
          route: 'daily-reports',
        },
        ...prev.notifications,
      ],
    }));
    addToast(`تم حفظ التقرير اليومي ${ref} بنجاح`);
    return newReport;
  };

  const updateReportStatus = (id: string, status: ReportStatus) => {
    setState((prev) => ({
      ...prev,
      reports: prev.reports.map((r) => (r.id === id ? { ...r, status } : r)),
    }));
    addToast(`تم تحديث حالة التقرير إلى: ${status}`);
  };

  const deleteReport = (id: string) => {
    setState((prev) => ({
      ...prev,
      reports: prev.reports.filter((r) => r.id !== id),
    }));
    addToast('تم حذف التقرير اليومي', 'info');
  };

  const addMetre = (input: Omit<MetreItem, 'id'>) => {
    const newItem: MetreItem = { ...input, id: `mtr-${Date.now()}` };
    setState((prev) => ({
      ...prev,
      metres: [...prev.metres, newItem],
    }));
    addToast(`تم إضافة البند ${newItem.ref} إلى جدول الكميات`);
  };

  const deleteMetre = (id: string) => {
    setState((prev) => ({
      ...prev,
      metres: prev.metres.filter((m) => m.id !== id),
    }));
    addToast('تم حذف البند من جدول الكميات', 'info');
  };

  const addAttachement = (input: Omit<Attachement, 'id' | 'ref' | 'status'>) => {
    const nextNum = String(7 + Math.max(0, state.attachements.length - SEED_ATTACHEMENTS.length)).padStart(2, '0');
    const newAtt: Attachement = {
      ...input,
      id: `att-${Date.now()}`,
      ref: `ATT-2026-${nextNum}`,
      status: 'قيد المراجعة',
    };
    setState((prev) => ({
      ...prev,
      attachements: [newAtt, ...prev.attachements],
      activityFeed: pushActivity(
        prev,
        `إعداد كشف الأشغال ${newAtt.ref}`,
        `${newAtt.summary} · الآن`,
        'accent',
        newAtt.projectId
      ),
    }));
    addToast(`تم إنشاء الكشف ${newAtt.ref}`);
  };

  const toggleAttachementStatus = (id: string, status: AttachementStatus) => {
    setState((prev) => ({
      ...prev,
      attachements: prev.attachements.map((a) => (a.id === id ? { ...a, status } : a)),
    }));
    addToast(`تم تحديث حالة الكشف إلى: ${status}`);
  };

  const updateSituationRowQty = (situationId: string, rowId: string, currentQty: number) => {
    setState((prev) => ({
      ...prev,
      situations: prev.situations.map((s) =>
        s.id !== situationId
          ? s
          : {
              ...s,
              rows: s.rows.map((r) =>
                r.id === rowId ? { ...r, currentQty: Math.max(0, currentQty) } : r
              ),
            }
      ),
    }));
  };

  const updateSituationStatus = (situationId: string, status: SituationStatus) => {
    setState((prev) => ({
      ...prev,
      situations: prev.situations.map((s) => (s.id === situationId ? { ...s, status } : s)),
    }));
    addToast(`تم تحديث حالة الوضعية إلى: ${status}`);
  };

  const addWorkforce = (input: Omit<WorkforceItem, 'id'>) => {
    setState((prev) => ({
      ...prev,
      workforce: [...prev.workforce, { ...input, id: `wf-${Date.now()}` }],
    }));
    addToast('تم إضافة فئة اليد العاملة');
  };

  const addEquipment = (input: Omit<EquipmentItem, 'id'>) => {
    setState((prev) => ({
      ...prev,
      equipment: [...prev.equipment, { ...input, id: `eq-${Date.now()}` }],
    }));
    addToast('تم إضافة الآلية إلى سجل العتاد');
  };

  const cycleEquipmentStatus = (id: string) => {
    const order: EquipmentItem['status'][] = ['نشط في الورشة', 'في التوريد', 'في الصيانة'];
    setState((prev) => ({
      ...prev,
      equipment: prev.equipment.map((e) => {
        if (e.id !== id) return e;
        const idx = order.indexOf(e.status);
        return { ...e, status: order[(idx + 1) % order.length] };
      }),
    }));
    addToast('تم تحديث الحالة التشغيلية للعتاد');
  };

  const addMaterial = (input: Omit<MaterialItem, 'id'>) => {
    setState((prev) => ({
      ...prev,
      materials: [...prev.materials, { ...input, id: `mt-${Date.now()}` }],
    }));
    addToast('تم إضافة المادة إلى المخزون');
  };

  const addDocument = (input: Omit<ProjectDocument, 'id'>) => {
    const newDoc: ProjectDocument = { ...input, id: `doc-${Date.now()}` };
    setState((prev) => ({
      ...prev,
      documents: [newDoc, ...prev.documents],
      activityFeed: pushActivity(prev, `إرفاق وثيقة جديدة: ${newDoc.title}`, `${newDoc.projectName} · الآن`, 'primary'),
    }));
    addToast('تم إضافة الوثيقة إلى أرشيف المشروع');
  };

  return (
    <BinaaContext.Provider
      value={{
        ...state,
        route,
        selectedProjectId,
        selectedProject,
        toasts,
        navigate,
        setRole,
        markAllNotificationsRead,
        markNotificationRead,
        dismissToast,
        addToast,
        addProject,
        updateActivity,
        addActivity,
        addDailyReport,
        updateReportStatus,
        deleteReport,
        addMetre,
        deleteMetre,
        addAttachement,
        toggleAttachementStatus,
        updateSituationRowQty,
        updateSituationStatus,
        addWorkforce,
        addEquipment,
        cycleEquipmentStatus,
        addMaterial,
        addDocument,
      }}
    >
      {children}
    </BinaaContext.Provider>
  );
};

export function useBinaa() {
  const ctx = useContext(BinaaContext);
  if (!ctx) throw new Error('useBinaa must be used inside BinaaProvider');
  return ctx;
}
