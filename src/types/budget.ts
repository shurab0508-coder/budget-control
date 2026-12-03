export type TransactionType = 'expense' | 'income';

export type ExpenseCategory =
  | 'Продукты'
  | 'Кафе и кофе'
  | 'Проезд'
  | 'Учёба'
  | 'Маркетплейсы'
  | 'Досуг'
  | 'Подписки';

export type Category = ExpenseCategory | 'Доход';

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Продукты',
  'Кафе и кофе',
  'Проезд',
  'Учёба',
  'Маркетплейсы',
  'Досуг',
  'Подписки',
];

export const NEED_CATEGORIES: ExpenseCategory[] = ['Продукты', 'Проезд', 'Учёба'];
export const WANT_CATEGORIES: ExpenseCategory[] = ['Кафе и кофе', 'Маркетплейсы', 'Досуг', 'Подписки'];

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  category: Category;
  description: string;
  date: string; // YYYY-MM-DD
  isImpulsive: boolean;
  createdAt: number;
}

export interface MonthPlan {
  monthlyIncome: number;
  fixedExpenses: number;
  savingsGoal: number;
}

export interface ReflectionAnswers {
  usefulPurchase: string;
  avoidedImpulse: string;
  nextMonthChange: string;
}

export interface WishlistItem {
  id: string;
  title: string;
  amount: number;
  createdAt: number;
  status: 'waiting' | 'bought' | 'skipped';
}

export interface MonthData {
  plan: MonthPlan;
  transactions: Transaction[];
  reflection: ReflectionAnswers;
}

export interface BudgetAppState {
  currentMonth: string; // YYYY-MM
  months: Record<string, MonthData>;
  wishlist: WishlistItem[];
}

export type ActiveTab = 'overview' | 'operations' | 'plan';
