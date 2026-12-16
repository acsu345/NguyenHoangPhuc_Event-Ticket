import React from 'react';

interface ModalProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({ open, title, onClose, children }) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/40 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="bg-surface-card border border-outline rounded-xl shadow-xl w-full max-w-lg overflow-hidden">
        <header className="px-6 py-4 border-b border-outline flex items-center justify-between gap-4">
          <h3 className="font-headline text-title-lg text-on-surface">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full hover:bg-surface-muted flex items-center justify-center text-on-surface-muted hover:text-on-surface"
            aria-label="Đóng"
          >
            <span className="material-symbols-outlined text-title-md">close</span>
          </button>
        </header>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
};
