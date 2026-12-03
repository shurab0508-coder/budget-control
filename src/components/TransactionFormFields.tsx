import React, { useState } from 'react';
import {
  BookOpen,
  Briefcase,
  Coffee,
  CreditCard,
  Package,
  ShoppingBag,
  Sparkles,
  Train,
} from 'lucide-react';
import {
  Category,
  EXPENSE_CATEGORIES,
  ExpenseCategory,
  Transaction,
  TransactionType,
} from '../types/budget';
import { toDateKey } from '../data/demoData';
import { AmountInput } from './AmountInput';

export function getCategoryIcon(category: Category) {
  switch (category) {
    case 'Продукты':
      return ShoppingBag;
    case 'Кафе и кофе':
      return Coffee;
    case 'Проезд':
      return Train;
    case 'Учёба':
      return BookOpen;
    case 'Маркетплейсы':
      return Package;
    case 'Досуг':
      return Sparkles;
    case 'Подписки':
      return CreditCard;
    case 'Доход':
    default:
      return Briefcase;
  }
}

interface TransactionFormFieldsProps {
  defaultMonthKey: string;
  onSubmit: (tx: Omit<Transaction, 'id' | 'createdAt'>) => void;
  submitLabel?: string;
  onCancel?: () => void;
}

export const TransactionFormFields: React.FC<TransactionFormFieldsProps> = ({
  defaultMonthKey,
  onSubmit,
  submitLabel = 'Сохранить запись',
  onCancel,
}) => {
  const getInitialDate = () => {
    const today = toDateKey(new Date());
    if (today.startsWith(defaultMonthKey)) return today;
    return `${defaultMonthKey}-01`;
  };

  const [type, setType] = useState<TransactionType>('expense');
  const [amountVal, setAmountVal] = useState<number | ''>('');
  const [category, setCategory] = useState<ExpenseCategory>('Продукты');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(getInitialDate);
  const [isImpulsive, setIsImpulsive] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = typeof amountVal === 'number' ? amountVal : 0;
    if (!Number.isFinite(numeric) || numeric <= 0) {
      setError('Укажите сумму больше нуля');
      return;
    }

    const finalCategory: Category = type === 'income' ? 'Доход' : category;
    const cleanDesc =
      description.trim() ||
      (type === 'income' ? 'Поступление средств' : finalCategory);

    onSubmit({
      type,
      amount: Math.round(numeric),
      category: finalCategory,
      description: cleanDesc,
      date: date || getInitialDate(),
      isImpulsive: type === 'expense' ? isImpulsive : false,
    });

    setAmountVal('');
    setDescription('');
    setIsImpulsive(false);
    setError('');
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* First: Доход, Second: Расход */}
      <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[#EEEEE8] dark:bg-[#0E1A16] p-1">
        <button
          type="button"
          onClick={() => {
            setType('income');
            setIsImpulsive(false);
            setError('');
          }}
          className={`min-h-[44px] rounded-lg px-3 text-sm font-medium transition-colors whitespace-nowrap ${
            type === 'income'
              ? 'bg-white dark:bg-[#18352A] text-[#0F5C43] dark:text-[#6EE7B7] shadow-xs'
              : 'text-[#5A655E] dark:text-[#8E9F96] hover:text-[#161B18] dark:hover:text-[#EDF3EF]'
          }`}
        >
          Доход
        </button>
        <button
          type="button"
          onClick={() => {
            setType('expense');
            setError('');
          }}
          className={`min-h-[44px] rounded-lg px-3 text-sm font-medium transition-colors whitespace-nowrap ${
            type === 'expense'
              ? 'bg-white dark:bg-[#1B2D26] text-[#161B18] dark:text-[#EDF3EF] shadow-xs'
              : 'text-[#5A655E] dark:text-[#8E9F96] hover:text-[#161B18] dark:hover:text-[#EDF3EF]'
          }`}
        >
          Расход
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-[#5A655E] dark:text-[#9AA9A1] mb-1.5">
            Сумма (руб.)
          </label>
          <AmountInput
            placeholder="Например, 350"
            value={amountVal}
            onValueChange={(val) => {
              setAmountVal(val);
              if (error) setError('');
            }}
            className="w-full min-h-[46px] rounded-xl border border-[#DCE0DC] dark:border-[#273D35] bg-white dark:bg-[#0E1A16] px-3.5 text-base font-semibold text-[#161B18] dark:text-[#EDF3EF] tabular-nums placeholder:font-normal placeholder:text-[#9AA39D] dark:placeholder:text-[#6C7F76]"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#5A655E] dark:text-[#9AA9A1] mb-1.5">
            Дата
          </label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full min-h-[46px] rounded-xl border border-[#DCE0DC] dark:border-[#273D35] bg-white dark:bg-[#0E1A16] px-3.5 text-sm font-medium text-[#161B18] dark:text-[#EDF3EF]"
          />
        </div>
      </div>

      {type === 'expense' && (
        <div>
          <div className="text-xs font-medium text-[#5A655E] dark:text-[#9AA9A1] mb-2">
            Категория
          </div>
          {/* 2-column spacious buttons with clean wrapping so full names always read clearly */}
          <div className="grid grid-cols-2 gap-2">
            {EXPENSE_CATEGORIES.map((cat) => {
              const Icon = getCategoryIcon(cat);
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`min-h-[46px] flex items-center gap-2.5 rounded-xl border px-3 py-2 text-left text-xs sm:text-[13px] font-medium leading-tight transition-colors ${
                    active
                      ? 'border-[#0F5C43] dark:border-[#34D399] bg-[#0F5C43] dark:bg-[#184B3A] text-white'
                      : 'border-[#DFE5DF] dark:border-[#273D35] bg-[#FAFAF7] dark:bg-[#0E1A16] text-[#27302B] dark:text-[#C5D2CB] hover:border-[#9DB3A6] dark:hover:border-[#3C5C50]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{cat}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div>
        <label className="block text-xs font-medium text-[#5A655E] dark:text-[#9AA9A1] mb-1.5">
          Короткое описание
        </label>
        <input
          type="text"
          maxLength={80}
          placeholder={
            type === 'income'
              ? 'Например: Подработка или стипендия'
              : 'Например: Кофе перед парой'
          }
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full min-h-[46px] rounded-xl border border-[#DCE0DC] dark:border-[#273D35] bg-white dark:bg-[#0E1A16] px-3.5 text-sm text-[#161B18] dark:text-[#EDF3EF] placeholder:text-[#9AA39D] dark:placeholder:text-[#6C7F76]"
        />
      </div>

      {type === 'expense' && (
        <label className="flex items-center justify-between gap-3 rounded-xl border border-[#E6E8E4] dark:border-[#243931] bg-[#FAF9F6] dark:bg-[#0E1A16] px-3.5 py-2.5 cursor-pointer min-h-[48px]">
          <div>
            <div className="text-sm font-medium text-[#161B18] dark:text-[#EDF3EF]">
              Импульсивная покупка
            </div>
            <div className="text-xs text-[#646F68] dark:text-[#8E9F96]">
              Отметьте, если трата была спонтанной — увидите сумму в итогах недели
            </div>
          </div>
          <input
            type="checkbox"
            checked={isImpulsive}
            onChange={(e) => setIsImpulsive(e.target.checked)}
            className="h-5 w-5 rounded border-[#C6CDC8] accent-[#B45309] shrink-0 cursor-pointer"
          />
        </label>
      )}

      {error && (
        <p className="text-xs font-medium text-[#B91C1C] dark:text-[#FCA5A5]" role="alert">
          {error}
        </p>
      )}

      <div className="flex items-center justify-end gap-2 pt-1">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[44px] rounded-xl px-4 text-sm font-medium text-[#5A655E] dark:text-[#A5B5AD] hover:bg-[#EFEEE9] dark:hover:bg-[#192B24] transition-colors whitespace-nowrap"
          >
            Отмена
          </button>
        )}
        <button
          type="submit"
          className="min-h-[46px] w-full sm:w-auto rounded-xl bg-[#0F5C43] hover:bg-[#0B4734] dark:bg-[#177858] dark:hover:bg-[#126247] px-5 text-sm font-semibold text-white active:scale-[0.99] transition-all whitespace-nowrap"
        >
          {submitLabel}
        </button>
      </div>
    </form>
  );
};
