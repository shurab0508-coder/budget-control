import {
  MonthData,
  NEED_CATEGORIES,
  Transaction,
  WANT_CATEGORIES,
} from '../types/budget';
import { toMonthKey } from '../data/demoData';

export interface WeekSummary {
  weekNumber: 1 | 2 | 3 | 4;
  label: string;
  rangeLabel: string;
  limit: number;
  spent: number;
  remaining: number;
  impulsiveSpent: number;
  impulsiveCount: number;
}

export type Rule503020Status =
  | 'empty'
  | 'balanced'
  | 'warning_wants'
  | 'warning_needs'
  | 'warning_savings';

export interface MonthStats {
  totalIncome: number;
  extraIncome: number;
  fixedExpenses: number;
  savingsGoal: number;
  freeBudget: number;
  weeklyLimit: number;
  totalSpent: number;
  monthlyRemaining: number;
  daysInMonth: number;
  daysLeftInMonth: number;
  isPastMonth: boolean;
  dailySafeLimit: number;
  weeklySafeLimit: number;
  activeWeekNumber: 1 | 2 | 3 | 4;
  activeWeekSpent: number;
  weeklyRemaining: number;
  impulsiveTotal: number;
  impulsiveCount: number;
  rule503020: {
    needsAmount: number;
    wantsAmount: number;
    savingsAmount: number;
    needsPct: number;
    wantsPct: number;
    savingsPct: number;
    status: Rule503020Status;
    headline: string;
    advice: string;
  };
  weeks: WeekSummary[];
}

export function formatRub(amount: number): string {
  const rounded = Math.round(amount);
  const absFormatted = Math.abs(rounded)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0');
  return rounded < 0 ? `−${absFormatted}\u00A0₽` : `${absFormatted}\u00A0₽`;
}

export function getWeekOfMonth(dayOfMonth: number): 1 | 2 | 3 | 4 {
  if (dayOfMonth <= 7) return 1;
  if (dayOfMonth <= 14) return 2;
  if (dayOfMonth <= 21) return 3;
  return 4;
}

export function getActiveWeekForMonth(monthKey: string, now: Date = new Date()): 1 | 2 | 3 | 4 {
  const currentKey = toMonthKey(now);
  if (monthKey === currentKey) {
    return getWeekOfMonth(now.getDate());
  }
  if (monthKey < currentKey) {
    return 4;
  }
  return 1;
}

export function getDaysInfoForMonth(
  monthKey: string,
  now: Date = new Date()
): { daysInMonth: number; daysLeftInMonth: number; isPastMonth: boolean } {
  const [y, m] = monthKey.split('-').map(Number);
  const daysInMonth = y && m ? new Date(y, m, 0).getDate() : 30;
  const currentKey = toMonthKey(now);

  if (monthKey === currentKey) {
    return {
      daysInMonth,
      daysLeftInMonth: Math.max(1, daysInMonth - now.getDate() + 1),
      isPastMonth: false,
    };
  }
  if (monthKey < currentKey) {
    return {
      daysInMonth,
      daysLeftInMonth: 1,
      isPastMonth: true,
    };
  }
  return {
    daysInMonth,
    daysLeftInMonth: daysInMonth,
    isPastMonth: false,
  };
}

export function calculateMonthStats(
  monthData: MonthData,
  monthKey: string,
  now: Date = new Date()
): MonthStats {
  const { plan, transactions } = monthData;

  const extraIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalIncome = Math.max(0, plan.monthlyIncome + extraIncome);
  const fixedExpenses = Math.max(0, plan.fixedExpenses);
  const savingsGoal = Math.max(0, plan.savingsGoal);

  const freeBudget = totalIncome - fixedExpenses - savingsGoal;
  const weeklyLimit = freeBudget / 4;

  const expenses = transactions.filter((t) => t.type === 'expense');
  const totalSpent = expenses.reduce((sum, t) => sum + t.amount, 0);
  const monthlyRemaining = freeBudget - totalSpent;

  const { daysInMonth, daysLeftInMonth, isPastMonth } = getDaysInfoForMonth(monthKey, now);
  const dailySafeLimit =
    monthlyRemaining > 0 ? Math.floor(monthlyRemaining / daysLeftInMonth) : 0;
  const weeklySafeLimit =
    monthlyRemaining > 0
      ? Math.round((monthlyRemaining / daysLeftInMonth) * Math.min(7, daysLeftInMonth))
      : 0;

  const activeWeekNumber = getActiveWeekForMonth(monthKey, now);

  const weekRanges: Array<{ weekNumber: 1 | 2 | 3 | 4; label: string; rangeLabel: string }> = [
    { weekNumber: 1, label: 'Неделя 1', rangeLabel: '1–7 число' },
    { weekNumber: 2, label: 'Неделя 2', rangeLabel: '8–14 число' },
    { weekNumber: 3, label: 'Неделя 3', rangeLabel: '15–21 число' },
    { weekNumber: 4, label: 'Неделя 4', rangeLabel: '22–31 число' },
  ];

  const weeks: WeekSummary[] = weekRanges.map((w) => {
    const weekExpenses = expenses.filter((t) => {
      const day = Number(t.date.split('-')[2] || 1);
      return getWeekOfMonth(day) === w.weekNumber;
    });
    const spent = weekExpenses.reduce((s, t) => s + t.amount, 0);
    const impulsiveItems = weekExpenses.filter((t) => t.isImpulsive);
    const impulsiveSpent = impulsiveItems.reduce((s, t) => s + t.amount, 0);

    return {
      weekNumber: w.weekNumber,
      label: w.label,
      rangeLabel: w.rangeLabel,
      limit: weeklyLimit,
      spent,
      remaining: weeklyLimit - spent,
      impulsiveSpent,
      impulsiveCount: impulsiveItems.length,
    };
  });

  const activeWeek = weeks.find((w) => w.weekNumber === activeWeekNumber) || weeks[0];
  const activeWeekSpent = activeWeek.spent;
  const weeklyRemaining = activeWeek.remaining;

  const impulsiveExpenses = expenses.filter((t) => t.isImpulsive);
  const impulsiveTotal = impulsiveExpenses.reduce((s, t) => s + t.amount, 0);
  const impulsiveCount = impulsiveExpenses.length;

  // 50 / 30 / 20 calculation
  const trackerNeeds = expenses
    .filter((t) => t.category !== 'Доход' && NEED_CATEGORIES.includes(t.category))
    .reduce((s, t) => s + t.amount, 0);

  const wantExpenses = expenses.filter(
    (t) => t.category !== 'Доход' && WANT_CATEGORIES.includes(t.category)
  );
  const trackerWants = wantExpenses.reduce((s, t) => s + t.amount, 0);

  // Find top category in Wants for smart advice
  const wantByCategory: Record<string, number> = {};
  for (const t of wantExpenses) {
    wantByCategory[t.category] = (wantByCategory[t.category] || 0) + t.amount;
  }
  const topWantEntry = Object.entries(wantByCategory).sort((a, b) => b[1] - a[1])[0];

  const needsAmount = fixedExpenses + trackerNeeds;
  const wantsAmount = trackerWants;
  const savingsAmount = savingsGoal;

  const base = totalIncome > 0 ? totalIncome : Math.max(1, needsAmount + wantsAmount + savingsAmount);
  const needsPct = totalIncome > 0 || needsAmount > 0 ? Math.round((needsAmount / base) * 100) : 0;
  const wantsPct = totalIncome > 0 || wantsAmount > 0 ? Math.round((wantsAmount / base) * 100) : 0;
  const savingsPct = totalIncome > 0 || savingsAmount > 0 ? Math.round((savingsAmount / base) * 100) : 0;

  let status: Rule503020Status = 'balanced';
  let headline = 'Баланс в норме';
  let advice = 'Отличное распределение: обязательные траты и накопления держатся в рамках формулы 50 / 30 / 20.';

  if (totalIncome <= 0) {
    status = 'empty';
    headline = 'Укажите доход в плане';
    advice = 'Задайте ожидаемый доход в разделе «План и итоги», чтобы увидеть расчёт баланса 50 / 30 / 20.';
  } else if (wantsPct > 30) {
    status = 'warning_wants';
    headline = `Желания превысили 30% (сейчас ${wantsPct}%)`;
    if (topWantEntry) {
      advice = `Больше всего ушло на «${topWantEntry[0]}» (${formatRub(topWantEntry[1])}). Отложите спонтанные покупки в этой категории на 24 часа, чтобы вернуть баланс.`;
    } else {
      advice = 'Гибкие траты вышли за 30% дохода — воспользуйтесь паузой на 24 часа перед следующими покупками.';
    }
  } else if (needsPct > 55) {
    status = 'warning_needs';
    headline = `Обязательные нужды выше 50% (сейчас ${needsPct}%)`;
    advice = 'Базовые расходы занимают больше половины дохода. Старайтесь планировать список продуктов заранее, чтобы оставался запас на день.';
  } else if (savingsPct < 15) {
    status = 'warning_savings';
    headline = `Сбережения ниже цели 20% (сейчас ${savingsPct}%)`;
    const target20 = Math.round(totalIncome * 0.2);
    const diff = Math.max(0, target20 - savingsAmount);
    advice = `Попробуйте увеличить цель копилки на ${formatRub(diff)} в месяц — даже небольшая регулярная сумма создаёт подушку безопасности.`;
  }

  return {
    totalIncome,
    extraIncome,
    fixedExpenses,
    savingsGoal,
    freeBudget,
    weeklyLimit,
    totalSpent,
    monthlyRemaining,
    daysInMonth,
    daysLeftInMonth,
    isPastMonth,
    dailySafeLimit,
    weeklySafeLimit,
    activeWeekNumber,
    activeWeekSpent,
    weeklyRemaining,
    impulsiveTotal,
    impulsiveCount,
    rule503020: {
      needsAmount,
      wantsAmount,
      savingsAmount,
      needsPct,
      wantsPct,
      savingsPct,
      status,
      headline,
      advice,
    },
    weeks,
  };
}

export function formatCountdown24h(createdAt: number, nowMs: number = Date.now()): {
  isReady: boolean;
  label: string;
} {
  const targetMs = createdAt + 24 * 60 * 60 * 1000;
  const diff = targetMs - nowMs;
  if (diff <= 0) {
    return {
      isReady: true,
      label: '24 часа прошли — всё ещё хочется?',
    };
  }
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  if (hours === 0) {
    return {
      isReady: false,
      label: `Осталось ${mins} мин`,
    };
  }
  return {
    isReady: false,
    label: `Осталось ${hours} ч ${mins} мин`,
  };
}

const RUSSIAN_MONTHS_GENITIVE = [
  'января',
  'февраля',
  'марта',
  'апреля',
  'мая',
  'июня',
  'июля',
  'августа',
  'сентября',
  'октября',
  'ноября',
  'декабря',
];

export function formatDayHeading(dateKey: string, now: Date = new Date()): string {
  const todayKey = toMonthKey(now) + '-' + String(now.getDate()).padStart(2, '0');
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const yesterdayKey = toMonthKey(yesterday) + '-' + String(yesterday.getDate()).padStart(2, '0');

  const [, mStr, dStr] = dateKey.split('-');
  const m = Number(mStr);
  const d = Number(dStr);
  const dateReadable = `${d} ${RUSSIAN_MONTHS_GENITIVE[m - 1] || ''}`;

  if (dateKey === todayKey) return `Сегодня, ${dateReadable}`;
  if (dateKey === yesterdayKey) return `Вчера, ${dateReadable}`;
  return dateReadable;
}

export function groupTransactionsByDay(
  transactions: Transaction[]
): Array<{ date: string; items: Transaction[] }> {
  const sorted = [...transactions].sort((a, b) => {
    if (a.date !== b.date) return b.date.localeCompare(a.date);
    return b.createdAt - a.createdAt;
  });

  const groups: Record<string, Transaction[]> = {};
  for (const t of sorted) {
    if (!groups[t.date]) groups[t.date] = [];
    groups[t.date].push(t);
  }

  return Object.keys(groups)
    .sort((a, b) => b.localeCompare(a))
    .map((date) => ({
      date,
      items: groups[date],
    }));
}
