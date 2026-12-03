import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { Transaction } from '../types/budget';
import { TransactionFormFields } from './TransactionFormFields';

interface QuickAddModalProps {
  isOpen: boolean;
  monthKey: string;
  onClose: () => void;
  onSubmit: (tx: Omit<Transaction, 'id' | 'createdAt'>) => void;
}

export const QuickAddModal: React.FC<QuickAddModalProps> = ({
  isOpen,
  monthKey,
  onClose,
  onSubmit,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-add-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#12201B] border border-[#E5E7E3] dark:border-[#243931] shadow-xl max-h-[90vh] overflow-y-auto p-5 sm:p-6">
        <div className="w-10 h-1 bg-[#D7DCD8] dark:bg-[#2F473E] rounded-full mx-auto mb-3 sm:hidden" />

        <div className="flex items-center justify-between gap-3 mb-4">
          <h2
            id="quick-add-title"
            className="font-display text-lg font-semibold text-[#161B18] dark:text-[#EDF3EF]"
          >
            Записать операцию
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть окно"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#5A655E] dark:text-[#9AA9A1] hover:bg-[#F2F2EE] dark:hover:bg-[#192B24] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <TransactionFormFields
          defaultMonthKey={monthKey}
          onSubmit={(tx) => {
            onSubmit(tx);
            onClose();
          }}
          onCancel={onClose}
          submitLabel="Сохранить"
        />
      </div>
    </div>
  );
};
