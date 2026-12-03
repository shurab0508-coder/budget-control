import React, { useEffect, useMemo, useState } from 'react';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  LayoutGrid,
  ListChecks,
  Moon,
  Plus,
  RotateCcw,
  Search,
  Sun,
  Wallet,
} from 'lucide-react';
import {
  ActiveTab,
  BudgetAppState,
  MonthData,
  MonthPlan,
  ReflectionAnswers,
  Transaction,
  WishlistItem,
} from './types/budget';
import {
  createDemoState,
  createEmptyMonthData,
  formatMonthLabel,
  shiftMonthKey,
  STORAGE_KEY,
  THEME_STORAGE_KEY,
  toDateKey,
  toMonthKey,
} from './data/demoData';
import { calculateMonthStats } from './utils/calculations';
import { OverviewTab } from './components/OverviewTab';
import { TransactionsTab } from './components/TransactionsTab';
import { PlanSummaryTab } from './components/PlanSummaryTab';
import { QuickAddModal } from './components/QuickAddModal';
import { ResetModal } from './components/ResetModal';
import { OnboardingTour } from './components/OnboardingTour';
import { SectionHelpTour } from './components/SectionHelpTour';
import { PatternBackground } from './components/PatternBackground';

type ThemeMode = 'light' | 'dark';

function loadInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') {
      document.documentElement.classList.toggle('dark', saved === 'dark');
      return saved;
    }
  } catch {
    // Ignore storage access errors
  }
  document.documentElement.classList.remove('dark');
  return 'light';
}

function loadInitialState(): BudgetAppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as BudgetAppState;
      if (parsed && typeof parsed === 'object' && parsed.months && parsed.currentMonth) {
        return parsed;
      }
    }
  } catch {
    // Fallback to demo state if localStorage is unavailable or malformed
  }
  return createDemoState();
}

function generateId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(loadInitialTheme);
  const [state, setState] = useState<BudgetAppState>(loadInitialState);
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [isTourOpen, setIsTourOpen] = useState(false);
  const [isSectionHelpOpen, setIsSectionHelpOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage access errors
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [state]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(t);
  }, [toast]);

  const currentMonthData: MonthData = useMemo(() => {
    return state.months[state.currentMonth] || createEmptyMonthData();
  }, [state.months, state.currentMonth]);

  const stats = useMemo(() => {
    return calculateMonthStats(currentMonthData, state.currentMonth);
  }, [currentMonthData, state.currentMonth]);

  const monthOptions = useMemo(() => {
    const base = toMonthKey(new Date());
    const keys = new Set<string>([
      shiftMonthKey(base, -2),
      shiftMonthKey(base, -1),
      base,
      shiftMonthKey(base, 1),
      state.currentMonth,
      ...Object.keys(state.months),
    ]);
    return Array.from(keys).sort();
  }, [state.currentMonth, state.months]);

  const selectMonth = (monthKey: string) => {
    setState((prev) => {
      if (prev.months[monthKey]) {
        return { ...prev, currentMonth: monthKey };
      }
      return {
        ...prev,
        currentMonth: monthKey,
        months: {
          ...prev.months,
          [monthKey]: createEmptyMonthData(),
        },
      };
    });
  };

  const handleAddTransaction = (txInput: Omit<Transaction, 'id' | 'createdAt'>) => {
    const txMonthKey = txInput.date.slice(0, 7) || state.currentMonth;
    const newTx: Transaction = {
      ...txInput,
      id: generateId('tx'),
      createdAt: Date.now(),
    };

    setState((prev) => {
      const targetMonth = prev.months[txMonthKey] || createEmptyMonthData();
      return {
        ...prev,
        currentMonth: txMonthKey,
        months: {
          ...prev.months,
          [txMonthKey]: {
            ...targetMonth,
            transactions: [newTx, ...targetMonth.transactions],
          },
        },
      };
    });

    setToast(txInput.type === 'income' ? 'Доход записан' : 'Расход записан');
  };

  const handleDeleteTransaction = (id: string) => {
    setState((prev) => {
      const month = prev.months[prev.currentMonth] || createEmptyMonthData();
      return {
        ...prev,
        months: {
          ...prev.months,
          [prev.currentMonth]: {
            ...month,
            transactions: month.transactions.filter((t) => t.id !== id),
          },
        },
      };
    });
    setToast('Запись удалена');
  };

  const handleAddWishlist = (title: string, amount: number) => {
    const newItem: WishlistItem = {
      id: generateId('wish'),
      title,
      amount,
      createdAt: Date.now(),
      status: 'waiting',
    };
    setState((prev) => ({
      ...prev,
      wishlist: [newItem, ...prev.wishlist],
    }));
    setToast('Покупка отложена на 24 часа');
  };

  const handleResolveWishlist = (id: string, decision: 'bought' | 'skipped') => {
    const item = state.wishlist.find((w) => w.id === id);
    if (!item) return;

    if (decision === 'bought') {
      const todayStr = toDateKey(new Date());
      const targetDate = todayStr.startsWith(state.currentMonth)
        ? todayStr
        : `${state.currentMonth}-01`;

      const newTx: Transaction = {
        id: generateId('tx'),
        type: 'expense',
        amount: item.amount,
        category: 'Маркетплейсы',
        description: item.title,
        date: targetDate,
        isImpulsive: false,
        createdAt: Date.now(),
      };

      setState((prev) => {
        const month = prev.months[prev.currentMonth] || createEmptyMonthData();
        return {
          ...prev,
          months: {
            ...prev.months,
            [prev.currentMonth]: {
              ...month,
              transactions: [newTx, ...month.transactions],
            },
          },
          wishlist: prev.wishlist.map((w) =>
            w.id === id ? { ...w, status: 'bought' } : w
          ),
        };
      });
      setToast('Покупка записана в расходы');
    } else {
      setState((prev) => ({
        ...prev,
        wishlist: prev.wishlist.map((w) =>
          w.id === id ? { ...w, status: 'skipped' } : w
        ),
      }));
      setToast('Отлично — деньги сохранены');
    }
  };

  const handleDeleteWishlist = (id: string) => {
    setState((prev) => ({
      ...prev,
      wishlist: prev.wishlist.filter((w) => w.id !== id),
    }));
  };

  const handleUpdatePlan = (plan: MonthPlan) => {
    setState((prev) => {
      const month = prev.months[prev.currentMonth] || createEmptyMonthData();
      return {
        ...prev,
        months: {
          ...prev.months,
          [prev.currentMonth]: {
            ...month,
            plan,
          },
        },
      };
    });
  };

  const handleUpdateReflection = (reflection: ReflectionAnswers) => {
    setState((prev) => {
      const month = prev.months[prev.currentMonth] || createEmptyMonthData();
      return {
        ...prev,
        months: {
          ...prev.months,
          [prev.currentMonth]: {
            ...month,
            reflection,
          },
        },
      };
    });
  };

  const handleLoadDemo = () => {
    setState(createDemoState());
    setIsResetModalOpen(false);
    setToast('Загружен учебный пример студента');
  };

  const handleClearAll = () => {
    const baseMonth = toMonthKey(new Date());
    setState({
      currentMonth: baseMonth,
      months: {
        [baseMonth]: createEmptyMonthData(),
      },
      wishlist: [],
    });
    setIsResetModalOpen(false);
    setToast('Дневник очищен');
  };

  // Requested tab order: Обзор -> План и итоги -> Операции
  const navItems: Array<{
    id: ActiveTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'overview', label: 'Обзор', icon: LayoutGrid },
    { id: 'plan', label: 'План и итоги', icon: Wallet },
    { id: 'operations', label: 'Операции', icon: ListChecks },
  ];

  return (
    <div className="relative min-h-screen flex flex-col bg-[#F4F6F0] dark:bg-[#0B1512] text-[#161B18] dark:text-[#EDF3EF] transition-colors">
      {/* Seamless contour SVG pattern for both Light (4%) and Dark (9.5%) themes */}
      <PatternBackground />

      {/* Top Bar */}
      <header className="relative z-20 bg-white/92 dark:bg-[#0F1C18]/90 backdrop-blur-sm border-b border-[#DFE5DF] dark:border-[#1E312A] md:sticky md:top-0 md:z-30">
        <div className="max-w-5xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('overview');
            }}
            className="font-display text-[14px] sm:text-lg font-bold tracking-tight text-[#161B18] dark:text-[#EDF3EF] whitespace-nowrap shrink-0"
          >
            Бюджет под контролем
          </a>

          <nav
            aria-label="Основные разделы"
            className="hidden md:flex items-center gap-4 lg:gap-5"
          >
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`min-h-[44px] px-1 text-sm font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-[#0F5C43] dark:border-[#34D399] text-[#0F5C43] dark:text-[#34D399]'
                      : 'border-transparent text-[#5A655E] dark:text-[#9AA9A1] hover:text-[#161B18] dark:hover:text-[#EDF3EF]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsSectionHelpOpen(true)}
              aria-label="Подсказка по разделу"
              title="Подсказка по разделу"
              className="min-h-[40px] min-w-[36px] sm:min-h-[44px] sm:px-2.5 lg:px-3 inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#DCE2DC] dark:border-[#243931] bg-white dark:bg-[#14241E] text-[#3B443E] dark:text-[#C5D2CB] hover:bg-[#F1F5F2] dark:hover:bg-[#1B3028] text-xs font-medium transition-colors whitespace-nowrap"
            >
              <Search className="w-4 h-4 text-[#0F5C43] dark:text-[#34D399] shrink-0" />
              <span className="hidden lg:inline">Подсказка по разделу</span>
            </button>

            <button
              type="button"
              onClick={() => setIsTourOpen(true)}
              aria-label="Обучение по сайту"
              title="Обучение"
              className="min-h-[40px] min-w-[36px] sm:min-h-[44px] sm:px-2.5 lg:px-3 inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#DCE2DC] dark:border-[#243931] bg-white dark:bg-[#14241E] text-[#3B443E] dark:text-[#C5D2CB] hover:bg-[#F1F5F2] dark:hover:bg-[#1B3028] text-xs font-medium transition-colors whitespace-nowrap"
            >
              <HelpCircle className="w-4 h-4 text-[#0F5C43] dark:text-[#34D399] shrink-0" />
              <span className="hidden lg:inline">Обучение</span>
            </button>

            <button
              type="button"
              onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
              aria-label={theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему'}
              title={theme === 'dark' ? 'Светлая тема' : 'Тёмная тема'}
              className="min-h-[40px] min-w-[36px] sm:min-h-[44px] sm:min-w-[44px] flex items-center justify-center rounded-xl border border-[#DCE2DC] dark:border-[#243931] bg-white dark:bg-[#14241E] text-[#3B443E] dark:text-[#FBBF24] hover:bg-[#F1F5F2] dark:hover:bg-[#1B3028] transition-colors shrink-0"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsQuickAddOpen(true)}
              className="min-h-[40px] sm:min-h-[44px] inline-flex items-center gap-1 rounded-xl bg-[#0F5C43] hover:bg-[#0B4734] dark:bg-[#177858] dark:hover:bg-[#126247] active:scale-[0.99] px-2.5 sm:px-4 text-xs sm:text-sm font-semibold text-white transition-all whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span className="sm:hidden">Запись</span>
              <span className="hidden sm:inline">Записать</span>
            </button>
          </div>
        </div>
      </header>

      {/* Workspace toolbar: Month picker + Reset / Example */}
      <div className="relative z-10 max-w-5xl w-full mx-auto px-3 sm:px-6 pt-4 pb-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-0.5 sm:gap-1 rounded-xl bg-white dark:bg-[#12201B] border border-[#DFE5DF] dark:border-[#21352E] shadow-[0_2px_8px_rgba(15,76,58,0.03)] p-1 min-w-0">
          <button
            type="button"
            onClick={() => selectMonth(shiftMonthKey(state.currentMonth, -1))}
            aria-label="Предыдущий месяц"
            className="min-h-[38px] min-w-[36px] sm:min-h-[40px] sm:min-w-[40px] flex items-center justify-center rounded-lg text-[#4E5953] dark:text-[#A5B5AD] hover:bg-[#F3F4F1] dark:hover:bg-[#192B24] transition-colors shrink-0"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="relative flex items-center px-1 sm:px-1.5 min-w-0">
            <CalendarDays className="w-4 h-4 text-[#0F5C43] dark:text-[#34D399] mr-1.5 sm:mr-2 shrink-0 pointer-events-none" />
            <select
              aria-label="Выбор месяца"
              value={state.currentMonth}
              onChange={(e) => selectMonth(e.target.value)}
              className="min-h-[38px] sm:min-h-[40px] bg-transparent pr-1 text-xs sm:text-sm font-semibold text-[#161B18] dark:text-[#EDF3EF] cursor-pointer focus:outline-none truncate"
            >
              {monthOptions.map((key) => (
                <option
                  key={key}
                  value={key}
                  className="bg-white dark:bg-[#12201B] text-[#161B18] dark:text-[#EDF3EF]"
                >
                  {formatMonthLabel(key)}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => selectMonth(shiftMonthKey(state.currentMonth, 1))}
            aria-label="Следующий месяц"
            className="min-h-[38px] min-w-[36px] sm:min-h-[40px] sm:min-w-[40px] flex items-center justify-center rounded-lg text-[#4E5953] dark:text-[#A5B5AD] hover:bg-[#F3F4F1] dark:hover:bg-[#192B24] transition-colors shrink-0"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => setIsResetModalOpen(true)}
          className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border border-[#DCE2DC] dark:border-[#243931] bg-white dark:bg-[#12201B] shadow-[0_2px_8px_rgba(15,76,58,0.03)] hover:bg-[#F3F4F1] dark:hover:bg-[#192B24] px-3 sm:px-3.5 text-xs font-medium text-[#3B443E] dark:text-[#C5D2CB] transition-colors whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5 text-[#5A655E] dark:text-[#8E9F96] shrink-0" />
          <span>Сбросить / Пример</span>
        </button>
      </div>

      {/* Main Content */}
      <main className="relative z-10 flex-1 max-w-5xl w-full mx-auto px-3 sm:px-6 py-4">
        {activeTab === 'overview' && (
          <OverviewTab
            stats={stats}
            monthData={currentMonthData}
            wishlist={state.wishlist}
            onAddWishlist={handleAddWishlist}
            onResolveWishlist={handleResolveWishlist}
            onDeleteWishlist={handleDeleteWishlist}
            onOpenQuickAdd={() => setIsQuickAddOpen(true)}
            onNavigateTab={setActiveTab}
          />
        )}

        {activeTab === 'plan' && (
          <PlanSummaryTab
            monthKey={state.currentMonth}
            monthData={currentMonthData}
            stats={stats}
            wishlist={state.wishlist}
            onUpdatePlan={handleUpdatePlan}
            onUpdateReflection={handleUpdateReflection}
            onNotify={setToast}
          />
        )}

        {activeTab === 'operations' && (
          <TransactionsTab
            monthKey={state.currentMonth}
            transactions={currentMonthData.transactions}
            onAddTransaction={handleAddTransaction}
            onDeleteTransaction={handleDeleteTransaction}
          />
        )}
      </main>

      {/* Quiet Project Footer */}
      <footer className="relative z-10 max-w-5xl w-full mx-auto px-3 sm:px-6 pt-4 pb-20 md:pb-8 text-xs text-[#6B756F] dark:text-[#7F9187]">
        <div className="pt-4 border-t border-[#DFE5DF] dark:border-[#21352E] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <span>
            Студенческий проект «Бюджет под контролем» · БГУ, направление «Государственное и муниципальное управление»
          </span>
          <span>Социальный партнёр — ММОО «Молодой Мир»</span>
        </div>
      </footer>

      {/* Mobile Fixed Bottom Navigation (56px height) */}
      <nav
        aria-label="Мобильная навигация"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-14 bg-white/95 dark:bg-[#0F1C18]/95 backdrop-blur-md border-t border-[#DFE5DF] dark:border-[#1E312A] grid grid-cols-3"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors whitespace-nowrap ${
                active
                  ? 'text-[#0F5C43] dark:text-[#34D399]'
                  : 'text-[#5A655E] dark:text-[#8E9F96]'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Modals & Interactive Tour */}
      <QuickAddModal
        isOpen={isQuickAddOpen}
        monthKey={state.currentMonth}
        onClose={() => setIsQuickAddOpen(false)}
        onSubmit={handleAddTransaction}
      />

      <ResetModal
        isOpen={isResetModalOpen}
        onClose={() => setIsResetModalOpen(false)}
        onLoadDemo={handleLoadDemo}
        onClearAll={handleClearAll}
      />

      <SectionHelpTour
        isOpen={isSectionHelpOpen}
        activeTab={activeTab}
        onClose={() => setIsSectionHelpOpen(false)}
      />

      <OnboardingTour
        isOpen={isTourOpen}
        onClose={() => setIsTourOpen(false)}
        onNavigateTab={setActiveTab}
      />

      {/* Brief Non-Intrusive Toast */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-18 md:bottom-6 left-1/2 -translate-x-1/2 z-50 rounded-xl bg-[#161B18] dark:bg-[#193B2E] border border-transparent dark:border-[#2C5C49] text-white px-4 py-2.5 text-xs font-medium shadow-lg whitespace-nowrap"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
