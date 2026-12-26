import React from 'react';
import { CheckCircle2, Info, X } from 'lucide-react';
import { useBinaa } from '../context/BinaaContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useBinaa();
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 left-5 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`pointer-events-auto flex items-center justify-between gap-3 px-4 py-3 rounded-md border shadow-md text-[13px] font-medium ${
            t.tone === 'success'
              ? 'bg-success-container text-on-success-container border-success'
              : t.tone === 'warning'
              ? 'bg-accent-container text-on-accent-container border-accent'
              : 'bg-primary text-on-primary border-primary'
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            {t.tone === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <Info className="w-4 h-4 shrink-0" />
            )}
            <span className="truncate">{t.text}</span>
          </div>
          <button
            type="button"
            onClick={() => dismissToast(t.id)}
            aria-label="إغلاق التنبيه"
            className="opacity-70 hover:opacity-100 shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
};
