import React, { useRef, useState } from 'react';
import { ArrowRight, Camera, CheckCircle2, Plus, Trash2 } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { SafeImage } from '../components/SafeImage';
import { useBinaa } from '../context/BinaaContext';
import { IMG_DRAINAGE_SETIF, IMG_ROAD_BLIDA } from '../data/seedData';
import type { ReportEquipmentRow, ReportMaterialRow } from '../types';

export const CreateDailyReportPage: React.FC = () => {
  const { projects, selectedProject, navigate, addDailyReport } = useBinaa();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [projectId, setProjectId] = useState(selectedProject.id);
  const [date, setDate] = useState('2026-12-26');
  const [weather, setWeather] = useState('صافي — 18°C');
  const [activityTitle, setActivityTitle] = useState('تركيب حواف الأرصفة الخرسانية (Bordures T2)');
  const [qty, setQty] = useState('145');
  const [unit, setUnit] = useState('ml');
  const [description, setDescription] = useState(
    'تثبيت الحواف الخرسانية على الجانب الأيمن من المقطع KP 0+400 إلى KP 0+545 مع التحقق من المنسوب.'
  );
  const [engineers, setEngineers] = useState(2);
  const [technicians, setTechnicians] = useState(3);
  const [laborers, setLaborers] = useState(14);
  const [equipment, setEquipment] = useState<ReportEquipmentRow[]>([
    { name: 'آلة تسوية (Niveleuse)', status: '1 — نشط' },
    { name: 'مدحلة (Compacteur)', status: '2 — نشط' },
  ]);
  const [materials, setMaterials] = useState<ReportMaterialRow[]>([
    { name: 'حواف خرسانية T2', qty: '150 وحدة' },
    { name: 'خرسانة جاهزة B25', qty: '12 m³' },
  ]);
  const [observations, setObservations] = useState(
    'لا توجد عوائق كبرى؛ تم تأمين محيط الحفر بإشارات السلامة المرورية.'
  );
  const [photos, setPhotos] = useState<string[]>([IMG_ROAD_BLIDA, IMG_DRAINAGE_SETIF]);
  const [savedRef, setSavedRef] = useState<string | null>(null);

  const totalWorkers = engineers + technicians + laborers;

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotos((prev) => [...prev, reader.result as string]);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const project = projects.find((p) => p.id === projectId) ?? projects[0];
    const created = addDailyReport({
      date,
      projectId: project.id,
      projectName: project.name,
      weather,
      activityTitle,
      qty: Number(qty) || 0,
      unit,
      description,
      observations,
      engineers,
      technicians,
      laborers,
      equipment: equipment.filter((eq) => eq.name.trim()),
      materials: materials.filter((mt) => mt.name.trim()),
      photos,
    });
    setSavedRef(created.ref);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <AppShell
      title={
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigate('daily-reports')}
            aria-label="العودة للتقارير"
            className="inline-flex items-center justify-center w-8 h-8 rounded border border-outline-variant hover:bg-surface-container-low cursor-pointer"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
          <span>إنشاء تقرير يومي</span>
        </div>
      }
      subtitle="Nouveau Rapport Journalier — تسجيل نشاط الورشة اليومي"
    >
      <div className="max-w-4xl w-full mx-auto flex flex-col gap-6">
        {savedRef && (
          <div className="p-4 rounded-md bg-success-container text-on-success-container border border-success flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <span className="font-title text-[14px] font-semibold">
                تم حفظ التقرير اليومي {savedRef} بنجاح وإضافته إلى سجل التقارير.
              </span>
            </div>
            <button
              type="button"
              onClick={() => navigate('daily-reports')}
              className="px-4 py-1.5 rounded bg-success text-on-success font-label text-[12px] font-medium cursor-pointer"
            >
              عرض في السجل
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          {/* A. Basic Information */}
          <section className="bg-surface-container border border-outline-variant rounded-md p-6 flex flex-col gap-4">
            <h2 className="font-title text-[16px] font-semibold text-on-surface border-b border-outline-variant pb-2">
              أ. المعلومات الأساسية — Informations de base
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <label className="flex flex-col gap-1">
                <span className="font-label text-[12px] font-medium">المشروع</span>
                <select
                  value={projectId}
                  onChange={(e) => setProjectId(e.target.value)}
                  className="px-3 py-2 rounded border border-outline-variant bg-surface-container-low font-body text-[14px]"
                >
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-[12px] font-medium">تاريخ التقرير</span>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="px-3 py-2 rounded border border-outline-variant bg-surface-container-low font-mono text-[13px]"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-[12px] font-medium">الأحوال الجوية</span>
                <select
                  value={weather}
                  onChange={(e) => setWeather(e.target.value)}
                  className="px-3 py-2 rounded border border-outline-variant bg-surface-container-low font-body text-[14px]"
                >
                  <option value="صافي — 18°C">صافي — 18°C</option>
                  <option value="غائم جزئياً — 15°C">غائم جزئياً — 15°C</option>
                  <option value="ممطر — 11°C">ممطر — 11°C</option>
                  <option value="رياح قوية — 14°C">رياح قوية — 14°C</option>
                </select>
              </label>
            </div>
          </section>

          {/* B. Work Activities */}
          <section className="bg-surface-container border border-outline-variant rounded-md p-6 flex flex-col gap-4">
            <h2 className="font-title text-[16px] font-semibold text-on-surface border-b border-outline-variant pb-2">
              ب. الأشغال المنفذة — Travaux exécutés
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              <label className="md:col-span-6 flex flex-col gap-1">
                <span className="font-label text-[12px] font-medium">تعيين النشاط (من المخطط)</span>
                <input
                  type="text"
                  required
                  value={activityTitle}
                  onChange={(e) => setActivityTitle(e.target.value)}
                  className="px-3 py-2 rounded border border-outline-variant bg-surface-container-low font-body text-[14px]"
                />
              </label>
              <label className="md:col-span-3 flex flex-col gap-1">
                <span className="font-label text-[12px] font-medium">الكمية المنفذة</span>
                <input
                  type="number"
                  step="0.1"
                  value={qty}
                  onChange={(e) => setQty(e.target.value)}
                  className="px-3 py-2 rounded border border-outline-variant bg-surface-container-low font-mono text-[13px]"
                />
              </label>
              <label className="md:col-span-3 flex flex-col gap-1">
                <span className="font-label text-[12px] font-medium">الوحدة</span>
                <select
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  className="px-3 py-2 rounded border border-outline-variant bg-surface-container-low font-mono text-[13px]"
                >
                  <option value="ml">ml (م.ط)</option>
                  <option value="m²">m² (م²)</option>
                  <option value="m³">m³ (م³)</option>
                  <option value="T">T (طن)</option>
                </select>
              </label>
              <label className="md:col-span-12 flex flex-col gap-1">
                <span className="font-label text-[12px] font-medium">وصف الأشغال الميدانية</span>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="px-3 py-2 rounded border border-outline-variant bg-surface-container-low font-body text-[14px]"
                />
              </label>
            </div>
          </section>

          {/* C. Workforce */}
          <section className="bg-surface-container border border-outline-variant rounded-md p-6 flex flex-col gap-4">
            <h2 className="font-title text-[16px] font-semibold text-on-surface border-b border-outline-variant pb-2">
              ج. اليد العاملة — Main-d&apos;œuvre
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <label className="flex flex-col gap-1">
                <span className="font-label text-[12px] font-medium">المهندسون</span>
                <input
                  type="number"
                  min={0}
                  value={engineers}
                  onChange={(e) => setEngineers(Math.max(0, Number(e.target.value)))}
                  className="px-3 py-2 rounded border border-outline-variant bg-surface-container-low font-mono text-[13px]"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-[12px] font-medium">التقنيون</span>
                <input
                  type="number"
                  min={0}
                  value={technicians}
                  onChange={(e) => setTechnicians(Math.max(0, Number(e.target.value)))}
                  className="px-3 py-2 rounded border border-outline-variant bg-surface-container-low font-mono text-[13px]"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-[12px] font-medium">العمال</span>
                <input
                  type="number"
                  min={0}
                  value={laborers}
                  onChange={(e) => setLaborers(Math.max(0, Number(e.target.value)))}
                  className="px-3 py-2 rounded border border-outline-variant bg-surface-container-low font-mono text-[13px]"
                />
              </label>
              <div className="flex flex-col gap-1">
                <span className="font-label text-[12px] font-medium">المجموع الكلي</span>
                <div className="px-3 py-2 rounded border border-outline-variant bg-surface-container-high font-mono text-[13px] font-semibold tabular-nums">
                  {totalWorkers}
                </div>
              </div>
            </div>
          </section>

          {/* D & E: Equipment & Materials */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <section className="bg-surface-container border border-outline-variant rounded-md p-6 flex flex-col gap-3">
              <div className="flex items-center justify-between border-b border-outline-variant pb-2">
                <h2 className="font-title text-[16px] font-semibold text-on-surface">
                  د. العتاد والآليات — Équipements
                </h2>
                <button
                  type="button"
                  onClick={() => setEquipment((prev) => [...prev, { name: '', status: '1 — نشط' }])}
                  className="inline-flex items-center gap-1 text-[12px] text-secondary hover:underline cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>سطر</span>
                </button>
              </div>
              <div className="flex flex-col gap-2">
                {equipment.map((eq, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                    <input
                      type="text"
                      value={eq.name}
                      placeholder="اسم الآلية"
                      onChange={(e) =>
                        setEquipment((prev) =>
                          prev.map((row, i) => (i === idx ? { ...row, name: e.target.value } : row))
                        )
                      }
                      className="col-span-7 px-2.5 py-1.5 rounded border border-outline-variant bg-surface-container-low text-[12px]"
                    />
                    <input
                      type="text"
                      value={eq.status}
                      placeholder="الحالة"
                      onChange={(e) =>
                        setEquipment((prev) =>
                          prev.map((row, i) => (i === idx ? { ...row, status: e.target.value } : row))
                        )
                      }
                      className="col-span-4 px-2.5 py-1.5 rounded border border-outline-variant bg-surface-container-low text-[12px]"
                    />
                    <button
                      type="button"
                      onClick={() => setEquipment((prev) => prev.filter((_, i) => i !== idx))}
                      aria-label="حذف"
                      className="col-span-1 text-on-surface-variant hover:text-error flex justify-center cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </section>

            <section className="bg-surface-container border border-outline-variant rounded-md p-6 flex flex-col gap-3">
              <div className="flex items-center justify-between border-b border-outline-variant pb-2">
                <h2 className="font-title text-[16px] font-semibold text-on-surface">
                  هـ. المواد والتوريدات — Matériaux
                </h2>
                <button
                  type="button"
                  onClick={() => setMaterials((prev) => [...prev, { name: '', qty: '' }])}
                  className="inline-flex items-center gap-1 text-[12px] text-secondary hover:underline cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>سطر</span>
                </button>
              </div>
              <div className="flex flex-col gap-2">
                {materials.map((mt, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                    <input
                      type="text"
                      value={mt.name}
                      placeholder="اسم المادة"
                      onChange={(e) =>
                        setMaterials((prev) =>
                          prev.map((row, i) => (i === idx ? { ...row, name: e.target.value } : row))
                        )
                      }
                      className="col-span-7 px-2.5 py-1.5 rounded border border-outline-variant bg-surface-container-low text-[12px]"
                    />
                    <input
                      type="text"
                      value={mt.qty}
                      placeholder="الكمية"
                      onChange={(e) =>
                        setMaterials((prev) =>
                          prev.map((row, i) => (i === idx ? { ...row, qty: e.target.value } : row))
                        )
                      }
                      className="col-span-4 px-2.5 py-1.5 rounded border border-outline-variant bg-surface-container-low font-mono text-[12px]"
                    />
                    <button
                      type="button"
                      onClick={() => setMaterials((prev) => prev.filter((_, i) => i !== idx))}
                      aria-label="حذف"
                      className="col-span-1 text-on-surface-variant hover:text-error flex justify-center cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* F & G: Observations & Photos */}
          <section className="bg-surface-container border border-outline-variant rounded-md p-6 flex flex-col gap-4">
            <h2 className="font-title text-[16px] font-semibold text-on-surface border-b border-outline-variant pb-2">
              و. الملاحظات وصور الورشة — Observations & Photos
            </h2>
            <textarea
              rows={2}
              value={observations}
              onChange={(e) => setObservations(e.target.value)}
              placeholder="التأخيرات، الصعوبات التقنية، أو ملاحظات السلامة..."
              className="px-3 py-2 rounded border border-outline-variant bg-surface-container-low font-body text-[14px]"
            />
            <div className="flex flex-wrap items-center gap-4">
              {photos.map((src, idx) => (
                <div key={idx} className="relative group">
                  <SafeImage
                    src={src}
                    alt={`صورة الورشة ${idx + 1}`}
                    className="w-32 h-24 object-cover rounded border border-outline-variant"
                  />
                  <button
                    type="button"
                    onClick={() => setPhotos((prev) => prev.filter((_, i) => i !== idx))}
                    aria-label="إزالة الصورة"
                    className="absolute top-1 left-1 w-6 h-6 rounded bg-primary/80 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-32 h-24 rounded border border-dashed border-outline flex flex-col items-center justify-center gap-1.5 text-on-surface-variant hover:border-primary hover:text-on-surface cursor-pointer"
              >
                <Camera className="w-6 h-6" />
                <span className="font-label text-[12px]">إضافة صورة</span>
              </button>
            </div>
          </section>

          <div className="flex flex-wrap items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => navigate('daily-reports')}
              className="px-6 py-2.5 rounded border border-outline-variant bg-surface-container font-label text-[14px] font-medium text-on-surface cursor-pointer"
            >
              إلغاء — Annuler
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded bg-accent text-on-accent font-label text-[14px] font-medium hover:opacity-90 cursor-pointer"
            >
              حفظ التقرير — Enregistrer le rapport
            </button>
          </div>
        </form>
      </div>
    </AppShell>
  );
};
