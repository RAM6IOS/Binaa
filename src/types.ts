export type RouteId =
  | 'dashboard'
  | 'projects'
  | 'project-details'
  | 'planning'
  | 'daily-reports'
  | 'create-daily-report'
  | 'metres'
  | 'attachements'
  | 'situations'
  | 'resources'
  | 'documents';

export type UserRole =
  | 'مهندس موقع — Ingénieur'
  | 'مسير أشغال — Conducteur'
  | 'مقاول — Entrepreneur';

export type ProjectStatus = 'نشط' | 'متأخر' | 'قيد التحضير' | 'مكتمل';

export type ActivityStatus = 'مكتمل' | 'قيد التنفيذ' | 'متأخر';

export type ReportStatus = 'معتمد' | 'ملاحظات' | 'قيد المراجعة';

export type AttachementStatus = 'قيد المراجعة' | 'معتمد ميدانياً';

export type SituationStatus = 'مقدمة للمراجعة' | 'مصادق عليها' | 'مسودة';

export type MetreCategory =
  | 'أشغال الحفر'
  | 'الطبقات الحصوية'
  | 'الخرسانة والأرصفة'
  | 'التعبيد';

export type DocumentCategory =
  | 'مخططات'
  | 'وثائق تقنية'
  | 'تقارير'
  | 'مراسلات';

export interface ProjectPhase {
  id: string;
  name: string;
  progress: number;
  planned: number;
  delayed?: boolean;
}

export interface Project {
  id: string;
  ref: string;
  name: string;
  location: string;
  siteAddress: string;
  owner: string;
  startDate: string;
  endDate: string;
  progress: number;
  plannedProgress: number;
  budget: number;
  supervisor: string;
  reportsCount: number;
  status: ProjectStatus;
  image?: string;
  phases: ProjectPhase[];
}

export interface PlanningActivity {
  id: string;
  projectId: string;
  name: string;
  start: string;
  end: string;
  resp: string;
  progress: number;
  status: ActivityStatus;
  offset: number;
  width: number;
}

export interface ReportEquipmentRow {
  name: string;
  status: string;
}

export interface ReportMaterialRow {
  name: string;
  qty: string;
}

export interface DailyReport {
  id: string;
  ref: string;
  date: string;
  projectId: string;
  projectName: string;
  weather: string;
  activityTitle: string;
  qty: number;
  unit: string;
  description: string;
  observations: string;
  status: ReportStatus;
  engineers: number;
  technicians: number;
  laborers: number;
  workers: number;
  equipment: ReportEquipmentRow[];
  materials: ReportMaterialRow[];
  photos: string[];
}

export interface MetreItem {
  id: string;
  projectId: string;
  ref: string;
  designation: string;
  category: MetreCategory;
  unit: string;
  quantity: number;
  unitPrice: number;
}

export interface AttachementRow {
  id: string;
  item: string;
  unit: string;
  qty: string;
  detail: string;
}

export interface Attachement {
  id: string;
  projectId: string;
  ref: string;
  period: string;
  summary: string;
  status: AttachementStatus;
  rows: AttachementRow[];
}

export interface SituationRow {
  id: string;
  item: string;
  unit: string;
  contractQty: number;
  prevQty: number;
  currentQty: number;
  unitPrice: number;
}

export interface Situation {
  id: string;
  projectId: string;
  ref: string;
  period: string;
  status: SituationStatus;
  rows: SituationRow[];
}

export interface WorkforceItem {
  id: string;
  role: string;
  count: number;
  activity: string;
}

export interface EquipmentItem {
  id: string;
  name: string;
  qty: number;
  status: 'نشط في الورشة' | 'في التوريد' | 'في الصيانة';
}

export interface MaterialItem {
  id: string;
  name: string;
  qty: number;
  unit: string;
}

export interface ProjectDocument {
  id: string;
  title: string;
  category: DocumentCategory;
  fileType: string;
  sizeLabel: string;
  projectName: string;
  uploadedAt: string;
  notes?: string;
}

export interface ActivityFeedItem {
  id: string;
  projectId?: string;
  title: string;
  meta: string;
  tone: 'secondary' | 'accent' | 'primary';
}

export interface NotificationItem {
  id: string;
  text: string;
  tone: 'accent' | 'secondary' | 'neutral';
  read: boolean;
  route: RouteId;
  projectId?: string;
}
