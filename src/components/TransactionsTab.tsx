import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { Transaction } from '../types/budget';
import {
  formatDayHeading,
  formatRub,
  groupTransactionsByDay,
} from '../utils/calculations';
import { getCategoryIcon, TransactionFormFields } from './TransactionFormFields';

type FilterKind = 'all' | 'expense' | 'income' | 'impulsive';

interface TransactionsTabProps {
  monthKey: string;
  transactions: Transaction[];
  onAddTransaction: (tx: Omit<Transaction, 'id' | 'createdAt'>) => void;
  onDeleteTransaction: (id: string) => void;
}

export const TransactionsTab: React.FC<TransactionsTabProps> = ({
  monthKey,
  transactions,
  onAddTransaction,
  onDeleteTransaction,
}) => {
  const [filter, setFilter] = useState<FilterKind>('all');

  const filtered = transactions.filter((t) => {
    if (filter === 'expense') return t.type === 'expense';
    if (filter === 'income') return t.type === 'income';
    if (filter === 'impulsive') return t.type === 'expense' && t.isImpulsive;
    return true;
  });

  const grouped = groupTransactionsByDay(filtered);

  const expensesSum = transactions
    .filter((t) => t.type === 'expense')
    .reduce((s, t) => s + t.amount, 0);
  const impulsiveSum = transactions
    .filter((t) => t.type === 'expense' && t.isImpulsive)
    .reduce((s, t) => s + t.amount, 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* Left column: Quick add form */}
      <section
        data-tour-id="tour-operations"
        className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#12201B] border border-[#DFE5DF] dark:border-[#21352E] shadow-[0_2px_10px_rgba(15,76,58,0.04)] p-5 sm:p-6"
      >
        <h2 className="font-display text-lg font-semibold text-[#161B18] dark:text-[#EDF3EF] mb-1">
          Новая операция
        </h2>
        <p className="text-xs text-[#5A655E] dark:text-[#9AA9A1] mb-4 leading-relaxed">
          В «Плане» задаётся базовый ожидаемый доход месяца (стипендия или оклад), чтобы сразу прикинуть недельный лимит. Вкладка «Доход» здесь нужна для разовых или дополнительных поступлений (подработка, премия, перевод от родителей, возврат долга или кэшбэк) — они автоматически плюсуются к бюджету месяца.
        </p>

        <TransactionFormFields
          key={monthKey}
          defaultMonthKey={monthKey}
          onSubmit={onAddTransaction}
          submitLabel="Добавить запись"
        />
      </section>

      {/* Right column: Grouped day list */}
      <section
        data-tour-id="tour-operations-list"
        className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#12201B] border border-[#DFE5DF] dark:border-[#21352E] shadow-[0_2px_10px_rgba(15,76,58,0.04)] p-5 sm:p-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#161B18] dark:text-[#EDF3EF]">
              Дневник операций
            </h2>
            <p className="text-xs text-[#646F68] dark:text-[#9AA9A1] tabular-nums mt-0.5">
              Расходы: {formatRub(expensesSum)} · Импульсивные: {formatRub(impulsiveSum)}
            </p>
          </div>
        </div>

        {/* Filter segmented control */}
        <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-[#F2F2EE] dark:bg-[#0E1A16] p-1 mb-5">
          {(
            [
              { id: 'all', label: 'Все' },
              { id: 'expense', label: 'Расходы' },
              { id: 'income', label: 'Доходы' },
              { id: 'impulsive', label: 'Импульсивные' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              className={`min-h-[40px] flex-1 sm:flex-initial rounded-lg px-3 text-xs font-medium transition-colors whitespace-nowrap ${
                filter === item.id
                  ? 'bg-white dark:bg-[#1B2D26] text-[#161B18] dark:text-[#EDF3EF] shadow-xs'
                  : 'text-[#5A655E] dark:text-[#8E9F96] hover:text-[#161B18] dark:hover:text-[#EDF3EF]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {grouped.length === 0 ? (
          <div className="py-10 text-center">
            <p className="text-sm font-medium text-[#46504A] dark:text-[#B9C7C0]">
              Нет записей по выбранному фильтру
            </p>
            <p className="mt-1 text-xs text-[#7A847E] dark:text-[#82938A]">
              Добавьте первую операцию в форме или кнопкой «Записать операцию».
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {grouped.map((group) => {
              const dayExpense = group.items
                .filter((i) => i.type === 'expense')
                .reduce((s, i) => s + i.amount, 0);

              return (
                <div key={group.date}>
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E8EAE6] dark:border-[#21352E]">
                    <h3 className="text-xs font-semibold text-[#4E5953] dark:text-[#A5B5AD]">
                      {formatDayHeading(group.date)}
                    </h3>
                    {dayExpense > 0 && (
                      <span className="text-xs text-[#6B756F] dark:text-[#8E9F96] tabular-nums">
                        Расходы за день: {formatRub(dayExpense)}
                      </span>
                    )}
                  </div>

                  <ul className="divide-y divide-[#F1F2EE] dark:divide-[#1C2E27]">
                    {group.items.map((tx) => {
                      const Icon = getCategoryIcon(tx.category);
                      return (
                        <li
                          key={tx.id}
                          className="py-3 flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                                tx.type === 'income'
                                  ? 'bg-[#E9F5EE] dark:bg-[#153528] text-[#0F5C43] dark:text-[#34D399]'
                                  : tx.isImpulsive
                                  ? 'bg-[#FEF3C7] dark:bg-[#3A2810] text-[#B45309] dark:text-[#FBBF24]'
                                  : 'bg-[#F3F4F1] dark:bg-[#192B24] text-[#3B443E] dark:text-[#B9C7C0]'
                              }`}
                            >
                              <Icon className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <div className="text-sm font-medium text-[#161B18] dark:text-[#EDF3EF] break-words">
                                {tx.description}
                              </div>
                              <div className="mt-0.5 text-xs text-[#6B756F] dark:text-[#8E9F96]">
                                <span>{tx.category}</span>
                                {tx.isImpulsive && (
                                  <span className="text-[#B45309] dark:text-[#FBBF24] font-medium">
                                    {' '}
                                    · Импульсивная покупка
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <span
                              className={`text-sm font-semibold tabular-nums whitespace-nowrap ${
                                tx.type === 'income'
                                  ? 'text-[#0F5C43] dark:text-[#34D399]'
                                  : 'text-[#161B18] dark:text-[#EDF3EF]'
                              }`}
                            >
                              {tx.type === 'income'
                                ? `+${formatRub(tx.amount)}`
                                : `−${formatRub(tx.amount)}`}
                            </span>
                            <button
                              type="button"
                              onClick={() => onDeleteTransaction(tx.id)}
                              aria-label={`Удалить запись ${tx.description}`}
                              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#8A948E] dark:text-[#7B8F85] hover:text-[#B91C1C] dark:hover:text-[#FCA5A5] hover:bg-[#FEF2F2] dark:hover:bg-[#3B1919] transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
