import React, { useState } from 'react';
import { Printer } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { StatusLabel } from '../components/StatusLabel';
import { useBinaa } from '../context/BinaaContext';
import type { SituationStatus } from '../types';
import { formatDZD, formatNum } from '../utils/format';

export const SituationsPage: React.FC = () => {
  const { situations, updateSituationRowQty, updateSituationStatus } = useBinaa();
  const [selectedId, setSelectedId] = useState(situations[0]?.id ?? '');

  const sit = situations.find((s) => s.id === selectedId) ?? situations[0];

  if (!sit) return null;

  const currentTotalHT = sit.rows.reduce((sum, r) => sum + r.currentQty * r.unitPrice, 0);
  const cumulativeTotalHT =
    sit.id === 'sit-4'
      ? 28206000 + currentTotalHT
      : sit.rows.reduce((sum, r) => sum + (r.prevQty + r.currentQty) * r.unitPrice, 0);
  const tva = currentTotalHT * 0.19;
  const currentTotalTTC = currentTotalHT + tva;

  return (
    <AppShell
      title="وضعيات الأشغال — Situations des Travaux"
      subtitle="مراجعة الوضعيات المالية المرتبطة بالكميات المنفذة"
      headerRight={
        <div className="flex items-center gap-2 no-print">
          <select
            value={sit.id}
            onChange={(e) => setSelectedId(e.target.value)}
            aria-label="اختيار الوضعية"
            className="px-3 py-1.5 rounded bg-secondary-container text-on-secondary-container border border-transparent font-label text-[12px] font-medium cursor-pointer"
          >
            {situations.map((s) => (
              <option key={s.id} value={s.id}>
                الوضعية رقم {s.ref}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-outline-variant bg-surface-container font-label text-[12px] font-medium hover:bg-surface-container-low cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span className="hidden sm:inline">طباعة</span>
          </button>
        </div>
      }
    >
      {/* Financial Summary Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-stretch">
        <article className="bg-surface-container border border-outline-variant rounded-md p-6">
          <div className="font-body text-[12px] text-on-surface-variant">مرجع الوضعية والفترة</div>
          <div className="font-mono text-[14px] font-medium text-on-surface mt-1 tabular-nums">
            {sit.ref} · {sit.period}
          </div>
        </article>
        <article className="bg-surface-container border border-outline-variant rounded-md p-6">
          <div className="font-body text-[12px] text-on-surface-variant">
            المبلغ التراكمي للأشغال (HT)
          </div>
          <div className="font-mono text-[20px] font-semibold text-on-surface tabular-nums mt-1">
            {formatDZD(cumulativeTotalHT)}
          </div>
        </article>
        <article className="bg-surface-container border border-outline-variant rounded-md p-6 flex flex-col justify-between gap-2">
          <div className="font-body text-[12px] text-on-surface-variant">حالة الوضعية</div>
          <div className="flex items-center justify-between gap-2">
            <StatusLabel status={sit.status} />
            <select
              value={sit.status}
              onChange={(e) => updateSituationStatus(sit.id, e.target.value as SituationStatus)}
              aria-label="تحديث حالة الوضعية"
              className="no-print text-[12px] px-2 py-1 rounded border border-outline-variant bg-surface-container-low cursor-pointer"
            >
              <option value="مسودة">مسودة</option>
              <option value="مقدمة للمراجعة">مقدمة للمراجعة</option>
              <option value="مصادق عليها">مصادق عليها</option>
            </select>
          </div>
        </article>
      </section>

      {/* Situations Table */}
      <section className="bg-surface-container border border-outline-variant rounded-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse">
            <thead className="bg-surface-container-low border-b border-outline-variant">
              <tr>
                <th className="px-4 py-2.5 font-label text-[12px] font-medium text-on-surface-variant">
                  البند
                </th>
                <th className="px-4 py-2.5 font-label text-[12px] font-medium text-on-surface-variant whitespace-nowrap">
                  الكمية التعاقدية
                </th>
                <th className="px-4 py-2.5 font-label text-[12px] font-medium text-on-surface-variant whitespace-nowrap">
                  المنفذة سابقاً
                </th>
                <th className="px-4 py-2.5 font-label text-[12px] font-medium text-on-surface-variant whitespace-nowrap">
                  المنفذة حالياً
                </th>
                <th className="px-4 py-2.5 font-label text-[12px] font-medium text-on-surface-variant whitespace-nowrap">
                  سعر الوحدة (DZD)
                </th>
                <th className="px-4 py-2.5 font-label text-[12px] font-medium text-on-surface-variant whitespace-nowrap">
                  المبلغ الحالي (DZD)
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {sit.rows.map((r) => {
                const lineAmount = r.currentQty * r.unitPrice;
                const maxCurrent = Math.max(0, r.contractQty - r.prevQty);
                return (
                  <tr key={r.id} className="hover:bg-surface-container-low">
                    <td className="px-4 py-4 font-body text-[14px]">
                      {r.item} ({r.unit})
                    </td>
                    <td className="px-4 py-4 font-mono text-[12px] tabular-nums">
                      {formatNum(r.contractQty)}
                    </td>
                    <td className="px-4 py-4 font-mono text-[12px] tabular-nums">
                      {formatNum(r.prevQty)}
                    </td>
                    <td className="px-4 py-4">
                      <input
                        type="number"
                        min={0}
                        max={maxCurrent}
                        value={r.currentQty}
                        onChange={(e) =>
                          updateSituationRowQty(sit.id, r.id, Number(e.target.value) || 0)
                        }
                        aria-label={`الكمية الحالية لبند ${r.item}`}
                        className="w-24 px-2 py-1 rounded border border-outline-variant bg-surface-container-low font-mono text-[12px] tabular-nums"
                      />
                    </td>
                    <td className="px-4 py-4 font-mono text-[12px] tabular-nums">
                      {formatNum(r.unitPrice)}
                    </td>
                    <td className="px-4 py-4 font-mono text-[13px] font-medium tabular-nums">
                      {formatNum(lineAmount)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot className="bg-surface-container-low border-t-2 border-outline-variant text-[13px]">
              <tr>
                <td colSpan={5} className="px-4 py-2.5 text-left text-on-surface-variant">
                  صافي مبلغ الوضعية الحالية (HT):
                </td>
                <td className="px-4 py-2.5 font-mono font-semibold tabular-nums whitespace-nowrap">
                  {formatDZD(currentTotalHT)}
                </td>
              </tr>
              <tr>
                <td colSpan={5} className="px-4 py-2 text-left text-on-surface-variant">
                  الرسم على القيمة المضافة (TVA 19%):
                </td>
                <td className="px-4 py-2 font-mono tabular-nums whitespace-nowrap">
                  {formatDZD(tva)}
                </td>
              </tr>
              <tr className="border-t border-outline-variant">
                <td colSpan={5} className="px-4 py-3 text-left font-title font-semibold text-on-surface">
                  المبلغ الإجمالي شامل الرسوم (TTC):
                </td>
                <td className="px-4 py-3 font-mono font-semibold text-on-surface tabular-nums whitespace-nowrap">
                  {formatDZD(currentTotalTTC)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>
    </AppShell>
  );
};
