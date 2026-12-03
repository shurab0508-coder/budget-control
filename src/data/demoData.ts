import { BudgetAppState, MonthData, Transaction } from '../types/budget';

export const STORAGE_KEY = 'budget_pod_kontrolem_v2';
export const THEME_STORAGE_KEY = 'budget_pod_kontrolem_theme';

export function toMonthKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function shiftMonthKey(monthKey: string, delta: number): string {
  const [y, m] = monthKey.split('-').map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return toMonthKey(d);
}

const MONTH_NAMES = [
  'Январь',
  'Февраль',
  'Март',
  'Апрель',
  'Май',
  'Июнь',
  'Июль',
  'Август',
  'Сентябрь',
  'Октябрь',
  'Ноябрь',
  'Декабрь',
];

export function formatMonthLabel(monthKey: string): string {
  const [y, m] = monthKey.split('-').map(Number);
  if (!y || !m) return monthKey;
  return `${MONTH_NAMES[m - 1]} ${y}`;
}

export function createEmptyMonthData(): MonthData {
  return {
    plan: {
      monthlyIncome: 0,
      fixedExpenses: 0,
      savingsGoal: 0,
    },
    transactions: [],
    reflection: {
      usefulPurchase: '',
      avoidedImpulse: '',
      nextMonthChange: '',
    },
  };
}

export function createDemoState(referenceDate: Date = new Date()): BudgetAppState {
  const currentMonth = toMonthKey(referenceDate);
  const prevMonth = shiftMonthKey(currentMonth, -1);
  const year = referenceDate.getFullYear();
  const monthIdx = referenceDate.getMonth();
  const todayDay = referenceDate.getDate();
  const nowTs = referenceDate.getTime();

  const dayStr = (d: number) => {
    const safeDay = Math.max(1, Math.min(d, 28));
    return `${year}-${String(monthIdx + 1).padStart(2, '0')}-${String(safeDay).padStart(2, '0')}`;
  };

  const dToday = dayStr(todayDay);
  const dYesterday = dayStr(Math.max(1, todayDay - 1));
  const dTwoDaysAgo = dayStr(Math.max(1, todayDay - 2));

  const currentTransactions: Transaction[] = [
    {
      id: 'demo-1',
      type: 'expense',
      amount: 260,
      category: 'Кафе и кофе',
      description: 'Капучино и круассан перед первой парой',
      date: dToday,
      isImpulsive: true,
      createdAt: nowTs - 1000 * 60 * 90,
    },
    {
      id: 'demo-2',
      type: 'expense',
      amount: 940,
      category: 'Продукты',
      description: 'Продукты на ужины и перекусы в общежитие',
      date: dToday,
      isImpulsive: false,
      createdAt: nowTs - 1000 * 60 * 180,
    },
    {
      id: 'demo-3',
      type: 'expense',
      amount: 420,
      category: 'Учёба',
      description: 'Распечатка материалов к семинару по ГМУ',
      date: dYesterday,
      isImpulsive: false,
      createdAt: nowTs - 1000 * 60 * 60 * 24,
    },
    {
      id: 'demo-4',
      type: 'expense',
      amount: 1490,
      category: 'Маркетплейсы',
      description: 'Органайзер для стола и мелочи по акции',
      date: dYesterday,
      isImpulsive: true,
      createdAt: nowTs - 1000 * 60 * 60 * 27,
    },
    {
      id: 'demo-5',
      type: 'income',
      amount: 6000,
      category: 'Доход',
      description: 'Повышенная стипендия за актив в ММОО «Молодой Мир»',
      date: dTwoDaysAgo,
      isImpulsive: false,
      createdAt: nowTs - 1000 * 60 * 60 * 48,
    },
    {
      id: 'demo-6',
      type: 'expense',
      amount: 349,
      category: 'Подписки',
      description: 'Музыка и облако для конспектов',
      date: dayStr(1),
      isImpulsive: false,
      createdAt: nowTs - 1000 * 60 * 60 * 56,
    },
  ];

  if (todayDay > 9) {
    currentTransactions.push({
      id: 'demo-7',
      type: 'expense',
      amount: 1550,
      category: 'Продукты',
      description: 'Закупка продуктов на неделю',
      date: dayStr(4),
      isImpulsive: false,
      createdAt: nowTs - 1000 * 60 * 60 * 24 * 7,
    });
    currentTransactions.push({
      id: 'demo-8',
      type: 'expense',
      amount: 680,
      category: 'Досуг',
      description: 'Кино с одногруппниками',
      date: dayStr(6),
      isImpulsive: false,
      createdAt: nowTs - 1000 * 60 * 60 * 24 * 6,
    });
  }

  const [py, pm] = prevMonth.split('-').map(Number);
  const prevPrefix = `${py}-${String(pm).padStart(2, '0')}`;

  return {
    currentMonth,
    months: {
      [currentMonth]: {
        plan: {
          monthlyIncome: 24000,
          fixedExpenses: 11500,
          savingsGoal: 6000,
        },
        transactions: currentTransactions,
        reflection: {
          usefulPurchase: 'Оплата распечатки материалов и продукты на три дня вперёд.',
          avoidedImpulse: '',
          nextMonthChange: '',
        },
      },
      [prevMonth]: {
        plan: {
          monthlyIncome: 29500,
          fixedExpenses: 11500,
          savingsGoal: 5500,
        },
        transactions: [
          {
            id: 'prev-1',
            type: 'expense',
            amount: 2150,
            category: 'Продукты',
            description: 'Продукты на первую неделю',
            date: `${prevPrefix}-04`,
            isImpulsive: false,
            createdAt: nowTs - 1000 * 60 * 60 * 24 * 26,
          },
          {
            id: 'prev-2',
            type: 'expense',
            amount: 920,
            category: 'Маркетплейсы',
            description: 'Спонтанный заказ аксессуаров',
            date: `${prevPrefix}-10`,
            isImpulsive: true,
            createdAt: nowTs - 1000 * 60 * 60 * 24 * 20,
          },
          {
            id: 'prev-3',
            type: 'expense',
            amount: 1680,
            category: 'Продукты',
            description: 'Еженедельные покупки',
            date: `${prevPrefix}-17`,
            isImpulsive: false,
            createdAt: nowTs - 1000 * 60 * 60 * 24 * 13,
          },
          {
            id: 'prev-4',
            type: 'expense',
            amount: 1100,
            category: 'Досуг',
            description: 'Встреча с командой проекта',
            date: `${prevPrefix}-24`,
            isImpulsive: false,
            createdAt: nowTs - 1000 * 60 * 60 * 24 * 6,
          },
        ],
        reflection: {
          usefulPurchase: 'Абонемент на проезд и продукты для готовки дома.',
          avoidedImpulse: 'Отказался от лишней доставки еды поздно вечером — сэкономил 850 ₽.',
          nextMonthChange: 'Брать термос с чаем на длинные пары и не заходить в маркетплейсы перед сном.',
        },
      },
    },
    wishlist: [
      {
        id: 'wish-1',
        title: 'Термокружка с маркетплейса',
        amount: 1290,
        createdAt: nowTs - 1000 * 60 * 60 * 26,
        status: 'waiting',
      },
      {
        id: 'wish-2',
        title: 'Беспроводные наушники со скидкой',
        amount: 3490,
        createdAt: nowTs - 1000 * 60 * 60 * 5.2,
        status: 'waiting',
      },
    ],
  };
}
