import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { Modal } from '../components/Modal';
import { StatusLabel } from '../components/StatusLabel';
import { useBinaa } from '../context/BinaaContext';

type ResourceTab = 'workforce' | 'equipment' | 'materials';

export const ResourcesPage: React.FC = () => {
  const {
    workforce,
    equipment,
    materials,
    selectedProject,
    addWorkforce,
    addEquipment,
    cycleEquipmentStatus,
    addMaterial,
  } = useBinaa();

  const [tab, setTab] = useState<ResourceTab>('workforce');
  const [addOpen, setAddOpen] = useState(false);

  // Workforce form
  const [roleName, setRoleName] = useState('');
  const [roleCount, setRoleCount] = useState('2');
  const [roleActivity, setRoleActivity] = useState('');

  // Equipment form
  const [eqName, setEqName] = useState('');
  const [eqQty, setEqQty] = useState('1');

  // Material form
  const [mtName, setMtName] = useState('');
  const [mtQty, setMtQty] = useState('100');
  const [mtUnit, setMtUnit] = useState('T');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (tab === 'workforce') {
      if (!roleName.trim()) return;
      addWorkforce({
        role: roleName.trim(),
        count: Number(roleCount) || 1,
        activity: roleActivity.trim() || 'أشغال الموقع العامة',
      });
      setRoleName('');
      setRoleActivity('');
    } else if (tab === 'equipment') {
      if (!eqName.trim()) return;
      addEquipment({
        name: eqName.trim(),
        qty: Number(eqQty) || 1,
        status: 'نشط في الورشة',
      });
      setEqName('');
    } else {
      if (!mtName.trim()) return;
      addMaterial({
        name: mtName.trim(),
        qty: Number(mtQty) || 1,
        unit: mtUnit.trim() || 'وحدة',
      });
      setMtName('');
    }
    setAddOpen(false);
  };

  return (
    <AppShell
      title="إدارة الموارد — Ressources"
      subtitle={`توزيع اليد العاملة، العتاد، والمواد — ${selectedProject.location}`}
      headerRight={
        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-accent text-on-accent font-label text-[14px] font-medium hover:opacity-90 whitespace-nowrap cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة مورد</span>
        </button>
      }
    >
      {/* Segmented Tabs */}
      <div
        role="tablist"
        aria-label="فئات الموارد"
        className="flex flex-wrap items-center gap-2 border-b border-outline-variant"
      >
        <button
          role="tab"
          type="button"
          aria-selected={tab === 'workforce'}
          onClick={() => setTab('workforce')}
          className={`px-6 py-3 font-label text-[14px] font-medium border-b-2 whitespace-nowrap cursor-pointer ${
            tab === 'workforce'
              ? 'text-on-surface border-accent'
              : 'text-on-surface-variant border-transparent hover:text-on-surface'
          }`}
        >
          اليد العاملة (Main-d&apos;œuvre)
        </button>
        <button
          role="tab"
          type="button"
          aria-selected={tab === 'equipment'}
          onClick={() => setTab('equipment')}
          className={`px-6 py-3 font-label text-[14px] font-medium border-b-2 whitespace-nowrap cursor-pointer ${
            tab === 'equipment'
              ? 'text-on-surface border-accent'
              : 'text-on-surface-variant border-transparent hover:text-on-surface'
          }`}
        >
          العتاد والآليات (Équipements)
        </button>
        <button
          role="tab"
          type="button"
          aria-selected={tab === 'materials'}
          onClick={() => setTab('materials')}
          className={`px-6 py-3 font-label text-[14px] font-medium border-b-2 whitespace-nowrap cursor-pointer ${
            tab === 'materials'
              ? 'text-on-surface border-accent'
              : 'text-on-surface-variant border-transparent hover:text-on-surface'
          }`}
        >
          المواد (Matériaux)
        </button>
      </div>

      {/* Workforce Table */}
      {tab === 'workforce' && (
        <section className="bg-surface-container border border-outline-variant rounded-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse">
              <thead className="bg-surface-container-low border-b border-outline-variant">
                <tr>
                  <th className="px-4 py-2.5 font-label text-[12px] font-medium text-on-surface-variant">
                    الدور أو التخصص
                  </th>
                  <th className="px-4 py-2.5 font-label text-[12px] font-medium text-on-surface-variant">
                    العدد
                  </th>
                  <th className="px-4 py-2.5 font-label text-[12px] font-medium text-on-surface-variant">
                    النشاط المسند
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {workforce.map((w) => (
                  <tr key={w.id} className="hover:bg-surface-container-low">
                    <td className="px-4 py-4 font-title text-[14px] font-semibold">{w.role}</td>
                    <td className="px-4 py-4 font-mono tabular-nums">{w.count}</td>
                    <td className="px-4 py-4 font-body text-[14px]">{w.activity}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Equipment Table */}
      {tab === 'equipment' && (
        <section className="bg-surface-container border border-outline-variant rounded-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse">
              <thead className="bg-surface-container-low border-b border-outline-variant">
                <tr>
                  <th className="px-4 py-2.5 font-label text-[12px] font-medium text-on-surface-variant">
                    اسم الآلية / العتاد
                  </th>
                  <th className="px-4 py-2.5 font-label text-[12px] font-medium text-on-surface-variant">
                    الكمية
                  </th>
                  <th className="px-4 py-2.5 font-label text-[12px] font-medium text-on-surface-variant">
                    الحالة التشغيلية (انقر للتبديل)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {equipment.map((eq) => (
                  <tr key={eq.id} className="hover:bg-surface-container-low">
                    <td className="px-4 py-4 font-title text-[14px] font-semibold">{eq.name}</td>
                    <td className="px-4 py-4 font-mono tabular-nums">{eq.qty}</td>
                    <td className="px-4 py-4">
                      <button
                        type="button"
                        onClick={() => cycleEquipmentStatus(eq.id)}
                        className="cursor-pointer"
                        title="تغيير الحالة"
                      >
                        <StatusLabel status={eq.status} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Materials Table */}
      {tab === 'materials' && (
        <section className="bg-surface-container border border-outline-variant rounded-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse">
              <thead className="bg-surface-container-low border-b border-outline-variant">
                <tr>
                  <th className="px-4 py-2.5 font-label text-[12px] font-medium text-on-surface-variant">
                    المادة
                  </th>
                  <th className="px-4 py-2.5 font-label text-[12px] font-medium text-on-surface-variant">
                    الكمية المتوفرة
                  </th>
                  <th className="px-4 py-2.5 font-label text-[12px] font-medium text-on-surface-variant">
                    الوحدة
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {materials.map((mt) => (
                  <tr key={mt.id} className="hover:bg-surface-container-low">
                    <td className="px-4 py-4 font-title text-[14px] font-semibold">{mt.name}</td>
                    <td className="px-4 py-4 font-mono tabular-nums">{mt.qty}</td>
                    <td className="px-4 py-4 font-mono">{mt.unit}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title={
          tab === 'workforce'
            ? 'إضافة فئة يد عاملة'
            : tab === 'equipment'
            ? 'إضافة عتاد أو آلية'
            : 'إضافة مادة إلى المخزون'
        }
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
              form="add-resource-form"
              className="px-4 py-2 rounded bg-accent text-on-accent font-label text-[14px] font-medium cursor-pointer"
            >
              حفظ
            </button>
          </>
        }
      >
        <form id="add-resource-form" onSubmit={handleSubmit} className="flex flex-col gap-4">
          {tab === 'workforce' && (
            <>
              <label className="flex flex-col gap-1">
                <span className="font-label text-[12px] font-medium">الدور أو التخصص</span>
                <input
                  required
                  value={roleName}
                  onChange={(e) => setRoleName(e.target.value)}
                  placeholder="مثال: كهربائي شبكة"
                  className="px-3 py-2 rounded border border-outline-variant bg-surface-container-low text-[14px]"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-[12px] font-medium">العدد</span>
                <input
                  type="number"
                  min={1}
                  value={roleCount}
                  onChange={(e) => setRoleCount(e.target.value)}
                  className="px-3 py-2 rounded border border-outline-variant bg-surface-container-low font-mono text-[13px]"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-[12px] font-medium">النشاط المسند</span>
                <input
                  value={roleActivity}
                  onChange={(e) => setRoleActivity(e.target.value)}
                  placeholder="مثال: تمديد كوابل الإنارة"
                  className="px-3 py-2 rounded border border-outline-variant bg-surface-container-low text-[14px]"
                />
              </label>
            </>
          )}
          {tab === 'equipment' && (
            <>
              <label className="flex flex-col gap-1">
                <span className="font-label text-[12px] font-medium">اسم الآلية / العتاد</span>
                <input
                  required
                  value={eqName}
                  onChange={(e) => setEqName(e.target.value)}
                  placeholder="مثال: جرافة (Chargeur)"
                  className="px-3 py-2 rounded border border-outline-variant bg-surface-container-low text-[14px]"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-[12px] font-medium">الكمية</span>
                <input
                  type="number"
                  min={1}
                  value={eqQty}
                  onChange={(e) => setEqQty(e.target.value)}
                  className="px-3 py-2 rounded border border-outline-variant bg-surface-container-low font-mono text-[13px]"
                />
              </label>
            </>
          )}
          {tab === 'materials' && (
            <>
              <label className="flex flex-col gap-1">
                <span className="font-label text-[12px] font-medium">اسم المادة</span>
                <input
                  required
                  value={mtName}
                  onChange={(e) => setMtName(e.target.value)}
                  placeholder="مثال: رمل مجروش 0/5"
                  className="px-3 py-2 rounded border border-outline-variant bg-surface-container-low text-[14px]"
                />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-[12px] font-medium">الكمية</span>
                  <input
                    type="number"
                    min={0}
                    value={mtQty}
                    onChange={(e) => setMtQty(e.target.value)}
                    className="px-3 py-2 rounded border border-outline-variant bg-surface-container-low font-mono text-[13px]"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-[12px] font-medium">الوحدة</span>
                  <input
                    value={mtUnit}
                    onChange={(e) => setMtUnit(e.target.value)}
                    className="px-3 py-2 rounded border border-outline-variant bg-surface-container-low font-mono text-[13px]"
                  />
                </label>
              </div>
            </>
          )}
        </form>
      </Modal>
    </AppShell>
  );
};
