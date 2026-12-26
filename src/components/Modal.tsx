import React, { useEffect } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  maxWidthClass?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({
  open,
  onClose,
  title,
  maxWidthClass = 'max-w-lg',
  children,
  footer,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary/55"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className={`w-full ${maxWidthClass} bg-surface-container text-on-surface border border-outline-variant rounded-md overflow-hidden shadow-xl max-h-[90vh] flex flex-col`}
      >
        <header className="flex items-center justify-between px-6 py-4 border-b border-outline-variant shrink-0">
          <h2 className="font-title text-[16px] font-semibold text-on-surface truncate">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="w-8 h-8 rounded border border-outline-variant bg-surface-container text-on-surface flex items-center justify-center hover:bg-surface-container-low shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </header>
        <div className="p-6 overflow-y-auto flex-1">{children}</div>
        {footer && (
          <footer className="flex items-center justify-end gap-2 px-6 py-4 border-t border-outline-variant bg-surface-container-low shrink-0">
            {footer}
          </footer>
        )}
      </div>
    </div>
  );
};
