import React, { useEffect } from 'react';
import { RotateCcw, Sparkles, Trash2, X } from 'lucide-react';

interface ResetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoadDemo: () => void;
  onClearAll: () => void;
}

export const ResetModal: React.FC<ResetModalProps> = ({
  isOpen,
  onClose,
  onLoadDemo,
  onClearAll,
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
      aria-labelledby="reset-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full sm:max-w-sm rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#12201B] border border-[#E5E7E3] dark:border-[#243931] shadow-xl p-5 sm:p-6">
        <div className="w-10 h-1 bg-[#D7DCD8] dark:bg-[#2F473E] rounded-full mx-auto mb-3 sm:hidden" />

        <div className="flex items-center justify-between gap-3 mb-2">
          <div className="flex items-center gap-2">
            <RotateCcw className="w-4 h-4 text-[#0F5C43] dark:text-[#34D399]" />
            <h2
              id="reset-modal-title"
              className="font-display text-base font-semibold text-[#161B18] dark:text-[#EDF3EF]"
            >
              Управление данными
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#5A655E] dark:text-[#9AA9A1] hover:bg-[#F2F2EE] dark:hover:bg-[#192B24] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-[#646F68] dark:text-[#9AA9A1] mb-4">
          Выберите, что сделать с текущим дневником бюджета:
        </p>

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={onLoadDemo}
            className="w-full min-h-[56px] flex items-start gap-3 rounded-xl border border-[#DCE4DE] dark:border-[#243B32] bg-[#F5F9F6] dark:bg-[#162C24] hover:bg-[#EAF3ED] dark:hover:bg-[#1B372D] px-4 py-3 text-left transition-colors"
          >
            <Sparkles className="w-4 h-4 text-[#0F5C43] dark:text-[#34D399] mt-0.5 shrink-0" />
            <div>
              <div className="text-sm font-semibold text-[#161B18] dark:text-[#EDF3EF]">
                Заполнить пример
              </div>
              <div className="text-xs text-[#5A655E] dark:text-[#9AA9A1] mt-0.5">
                Вернуть учебный пример студента на текущий месяц
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={onClearAll}
            className="w-full min-h-[56px] flex items-start gap-3 rounded-xl border border-[#F1D5D5] dark:border-[#4B2323] bg-[#FEF7F7] dark:bg-[#2A1616] hover:bg-[#FDECEC] dark:hover:bg-[#381C1C] px-4 py-3 text-left transition-colors"
          >
            <Trash2 className="w-4 h-4 text-[#B91C1C] dark:text-[#FCA5A5] mt-0.5 shrink-0" />
            <div>
              <div className="text-sm font-semibold text-[#B91C1C] dark:text-[#FCA5A5]">
                Очистить всё
              </div>
              <div className="text-xs text-[#7F4A4A] dark:text-[#D19D9D] mt-0.5">
                Удалить все записи и начать с чистого листа
              </div>
            </div>
          </button>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-4 w-full min-h-[44px] rounded-xl border border-[#E5E7E3] dark:border-[#243931] text-xs font-medium text-[#5A655E] dark:text-[#A5B5AD] hover:bg-[#F3F4F1] dark:hover:bg-[#192B24] transition-colors"
        >
          Отмена
        </button>
      </div>
    </div>
  );
};
