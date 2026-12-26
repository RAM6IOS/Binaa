import React, { useState } from 'react';
import { FileText, Plus, Search } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { Modal } from '../components/Modal';
import { useBinaa } from '../context/BinaaContext';
import type { DocumentCategory, ProjectDocument } from '../types';

const DOC_CATS: ('all' | DocumentCategory)[] = [
  'all',
  'مخططات',
  'وثائق تقنية',
  'تقارير',
  'مراسلات',
];

export const DocumentsPage: React.FC = () => {
  const { documents, projects, addDocument } = useBinaa();
  const [catFilter, setCatFilter] = useState<'all' | DocumentCategory>('all');
  const [query, setQuery] = useState('');
  const [previewDoc, setPreviewDoc] = useState<ProjectDocument | null>(null);
  const [addOpen, setAddOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<DocumentCategory>('مخططات');
  const [fileType, setFileType] = useState('PDF');
  const [projectName, setProjectName] = useState(projects[0]?.name ?? '');
  const [notes, setNotes] = useState('');

  const trimmed = query.trim().toLowerCase();
  const filtered = documents.filter((d) => {
    const matchCat = catFilter === 'all' || d.category === catFilter;
    const matchQ = !trimmed || `${d.title} ${d.projectName} ${d.fileType}`.toLowerCase().includes(trimmed);
    return matchCat && matchQ;
  });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addDocument({
      title: title.trim(),
      category,
      fileType,
      sizeLabel: '1.2 MB',
      projectName,
      uploadedAt: '2026-12-26',
      notes: notes.trim() || 'وثيقة مدرجة داخل مساحة عمل المشروع.',
    });
    setTitle('');
    setNotes('');
    setAddOpen(false);
  };

  return (
    <AppShell
      title="وثائق المشروع — Documents"
      subtitle="المخططات، الوثائق التقنية، التقارير، والمراسلات"
      headerRight={
        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-accent text-on-accent font-label text-[14px] font-medium hover:opacity-90 whitespace-nowrap cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة وثيقة</span>
        </button>
      }
    >
      <section className="bg-surface-container border border-outline-variant rounded-md p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {DOC_CATS.map((c) => {
            const active = catFilter === c;
            const label =
              c === 'all' ? 'الكل' : c === 'مخططات' ? 'مخططات (Plans)' : c;
            return (
              <button
                key={c}
                type="button"
                onClick={() => setCatFilter(c)}
                className={`px-4 py-1.5 rounded font-label text-[12px] font-medium whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container-low border border-outline-variant text-on-surface hover:bg-surface-container-high'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
        <div className="relative flex-1 max-w-xs">
          <Search className="w-4 h-4 text-on-surface-variant absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="بحث في الوثائق..."
            className="w-full pr-9 pl-3 py-1.5 rounded bg-surface-container-low border border-outline-variant font-body text-[13px]"
          />
        </div>
      </section>

      <section className="bg-surface-container border border-outline-variant rounded-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse">
            <thead className="bg-surface-container-low border-b border-outline-variant">
              <tr>
                <th className="px-4 py-2.5 font-label text-[12px] font-medium text-on-surface-variant">
                  اسم الوثيقة
                </th>
                <th className="px-4 py-2.5 font-label text-[12px] font-medium text-on-surface-variant whitespace-nowrap">
                  الفئة
                </th>
                <th className="px-4 py-2.5 font-label text-[12px] font-medium text-on-surface-variant whitespace-nowrap">
                  النوع
                </th>
                <th className="px-4 py-2.5 font-label text-[12px] font-medium text-on-surface-variant">
                  المشروع
                </th>
                <th className="px-4 py-2.5 font-label text-[12px] font-medium text-on-surface-variant whitespace-nowrap">
                  تاريخ الإدراج
                </th>
                <th className="px-4 py-2.5 font-label text-[12px] font-medium text-on-surface-variant whitespace-nowrap">
                  معاينة
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {filtered.map((doc) => (
                <tr key={doc.id} className="hover:bg-surface-container-low">
                  <td className="px-4 py-4 font-title text-[14px] font-semibold">{doc.title}</td>
                  <td className="px-4 py-4 font-body text-[12px] whitespace-nowrap">
                    {doc.category}
                  </td>
                  <td className="px-4 py-4 font-mono text-[12px] whitespace-nowrap">
                    {doc.fileType}
                  </td>
                  <td className="px-4 py-4 font-body text-[12px]">{doc.projectName}</td>
                  <td className="px-4 py-4 font-mono text-[12px] tabular-nums whitespace-nowrap">
                    {doc.uploadedAt}
                  </td>
                  <td className="px-4 py-4">
                    <button
                      type="button"
                      onClick={() => setPreviewDoc(doc)}
                      className="px-3 py-1 rounded bg-primary text-on-primary font-label text-[12px] font-medium cursor-pointer"
                    >
                      معاينة
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <div className="p-8 text-center text-[13px] text-on-surface-variant">
            لا توجد وثائق مطابقة لهذا التصنيف.
          </div>
        )}
      </section>

      {/* Document Preview Modal */}
      <Modal
        open={Boolean(previewDoc)}
        onClose={() => setPreviewDoc(null)}
        title={previewDoc?.title || 'معاينة الوثيقة'}
        maxWidthClass="max-w-xl"
        footer={
          <button
            type="button"
            onClick={() => setPreviewDoc(null)}
            className="px-4 py-2 rounded bg-primary text-on-primary font-label text-[14px] font-medium cursor-pointer"
          >
            إغلاق
          </button>
        }
      >
        {previewDoc && (
          <div className="flex flex-col gap-4">
            <div className="font-mono text-[12px] text-on-surface-variant">
              {previewDoc.fileType} · {previewDoc.sizeLabel} · {previewDoc.uploadedAt}
            </div>
            <div className="h-60 rounded border border-outline-variant bg-surface-container-low flex flex-col items-center justify-center gap-3 p-6 text-center">
              <FileText className="w-10 h-10 text-secondary" />
              <div className="font-title text-[14px] font-semibold text-on-surface">
                {previewDoc.projectName}
              </div>
              <p className="font-body text-[13px] text-on-surface-variant max-w-md">
                {previewDoc.notes || 'معاينة تجريبية للوثيقة الهندسية داخل مساحة عمل Binaa.'}
              </p>
            </div>
          </div>
        )}
      </Modal>

      {/* Add Document Modal */}
      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="إضافة وثيقة جديدة"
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
              form="add-doc-form"
              className="px-4 py-2 rounded bg-accent text-on-accent font-label text-[14px] font-medium cursor-pointer"
            >
              إضافة
            </button>
          </>
        }
      >
        <form id="add-doc-form" onSubmit={handleAdd} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1">
            <span className="font-label text-[12px] font-medium">اسم الوثيقة</span>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="مثال: مخطط صرف المياه v4"
              className="px-3 py-2 rounded border border-outline-variant bg-surface-container-low text-[14px]"
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="font-label text-[12px] font-medium">الفئة</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as DocumentCategory)}
                className="px-3 py-2 rounded border border-outline-variant bg-surface-container-low text-[13px]"
              >
                <option value="مخططات">مخططات</option>
                <option value="وثائق تقنية">وثائق تقنية</option>
                <option value="تقارير">تقارير</option>
                <option value="مراسلات">مراسلات</option>
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-[12px] font-medium">نوع الملف</span>
              <select
                value={fileType}
                onChange={(e) => setFileType(e.target.value)}
                className="px-3 py-2 rounded border border-outline-variant bg-surface-container-low font-mono text-[12px]"
              >
                <option value="PDF">PDF</option>
                <option value="PDF / DWG">PDF / DWG</option>
                <option value="DOCX">DOCX</option>
                <option value="XLSX">XLSX</option>
              </select>
            </label>
          </div>
          <label className="flex flex-col gap-1">
            <span className="font-label text-[12px] font-medium">المشروع</span>
            <select
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              className="px-3 py-2 rounded border border-outline-variant bg-surface-container-low text-[13px]"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.name}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-[12px] font-medium">ملاحظات</span>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="px-3 py-2 rounded border border-outline-variant bg-surface-container-low text-[13px]"
            />
          </label>
        </form>
      </Modal>
    </AppShell>
  );
};
