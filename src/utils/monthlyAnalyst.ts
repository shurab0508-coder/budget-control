import {
  MonthData,
  ReflectionAnswers,
  WANT_CATEGORIES,
  WishlistItem,
} from '../types/budget';
import { formatRub, MonthStats } from './calculations';

export interface MonthlySmartSummary {
  gradeLabel: string;
  gradeTone: 'good' | 'attention' | 'over';
  assessmentHighlights: string[];
  assessmentWarnings: string[];
  habitAlignmentText: string;
  nextMonthTips: [string, string];
}

export function buildMonthlySmartSummary(
  monthData: MonthData,
  stats: MonthStats,
  wishlist: WishlistItem[]
): MonthlySmartSummary {
  const { reflection, transactions } = monthData;
  const expenses = transactions.filter((t) => t.type === 'expense');

  // Top flexible/want category
  const wantTotals: Record<string, number> = {};
  for (const tx of expenses) {
    if (tx.category !== 'Доход' && WANT_CATEGORIES.includes(tx.category)) {
      wantTotals[tx.category] = (wantTotals[tx.category] || 0) + tx.amount;
    }
  }
  const topWant = Object.entries(wantTotals).sort((a, b) => b[1] - a[1])[0];

  // Top category overall
  const allTotals: Record<string, number> = {};
  for (const tx of expenses) {
    allTotals[tx.category] = (allTotals[tx.category] || 0) + tx.amount;
  }
  const topOverall = Object.entries(allTotals).sort((a, b) => b[1] - a[1])[0];

  const skippedItems = wishlist.filter((w) => w.status === 'skipped');
  const skippedTotal = skippedItems.reduce((s, w) => s + w.amount, 0);

  const impulsiveSharePct =
    stats.totalSpent > 0
      ? Math.round((stats.impulsiveTotal / stats.totalSpent) * 100)
      : 0;

  // 1. Grade & Tone
  let gradeLabel = 'Уверенный контроль бюджета';
  let gradeTone: 'good' | 'attention' | 'over' = 'good';

  if (stats.monthlyRemaining < 0) {
    gradeLabel = 'Есть перерасход — важно пересмотреть темп';
    gradeTone = 'over';
  } else if (
    stats.rule503020.wantsPct > 30 ||
    impulsiveSharePct >= 25 ||
    stats.rule503020.savingsPct < 10
  ) {
    gradeLabel = 'Хорошая база, но есть зона для экономии';
    gradeTone = 'attention';
  }

  // 2. Assessment Highlights (Praise) & Warnings (Imbalances)
  const assessmentHighlights: string[] = [];
  const assessmentWarnings: string[] = [];

  if (reflection.usefulPurchase.trim()) {
    assessmentHighlights.push(
      `Осознанный выбор: вы отметили самую полезную трату («${reflection.usefulPurchase.trim()}»). Это отличный ориентир того, куда деньги уходят с пользой.`
    );
  } else if (stats.totalSpent > 0 && topOverall) {
    assessmentHighlights.push(
      `За месяц зафиксировано трат на ${formatRub(stats.totalSpent)}, а основная доля пришлась на «${topOverall[0]}» (${formatRub(topOverall[1])}).`
    );
  }

  if (skippedTotal > 0 || reflection.avoidedImpulse.trim()) {
    if (skippedTotal > 0 && reflection.avoidedImpulse.trim()) {
      assessmentHighlights.push(
        `Сильная самодисциплина: вы отказались от лишней покупки («${reflection.avoidedImpulse.trim()}») и сэкономили паузой 24 часа ${formatRub(skippedTotal)}.`
      );
    } else if (skippedTotal > 0) {
      assessmentHighlights.push(
        `Правило 24 часов сработало отлично — отказ от спонтанных покупок сохранил вам ${formatRub(skippedTotal)}.`
      );
    } else {
      assessmentHighlights.push(
        `Похвала за выдержку: вы зафиксировали отказ от лишней траты («${reflection.avoidedImpulse.trim()}»).`
      );
    }
  }

  if (stats.monthlyRemaining >= 0 && stats.savingsGoal > 0) {
    assessmentHighlights.push(
      `Вы держите цель сбережений (${formatRub(stats.savingsGoal)}) и сохраняете положительный остаток ${formatRub(stats.monthlyRemaining)}.`
    );
  }

  // Warnings
  if (stats.monthlyRemaining < 0) {
    assessmentWarnings.push(
      `Свободный бюджет месяца ушёл в минус на ${formatRub(Math.abs(stats.monthlyRemaining))}. Расходы превысили безопасный запас.`
    );
  }

  if (stats.rule503020.wantsPct > 30) {
    assessmentWarnings.push(
      `Перекос в «Желаниях»: категория занимает ${stats.rule503020.wantsPct}% дохода (ориентир — до 30%).${
        topWant
          ? ` Главный источник — «${topWant[0]}» (${formatRub(topWant[1])}).`
          : ''
      }`
    );
  }

  if (stats.impulsiveTotal > 0 && (impulsiveSharePct >= 20 || stats.impulsiveCount >= 2)) {
    assessmentWarnings.push(
      `Импульсивные покупки составили ${formatRub(stats.impulsiveTotal)} (${impulsiveSharePct}% всех трат по трекеру, ${stats.impulsiveCount} закуп.) — это заметно съедает дневной лимит.`
    );
  }

  if (stats.totalIncome > 0 && stats.rule503020.savingsPct < 15) {
    assessmentWarnings.push(
      `В копилку отложено ${stats.rule503020.savingsPct}% дохода вместо рекомендуемых 20% — стоит немного подтянуть цель сбережений.`
    );
  }

  if (assessmentHighlights.length === 0) {
    assessmentHighlights.push(
      'Вы уже начали вести учёт — это главный шаг к пониманию, куда уходят деньги.'
    );
  }

  // 3. Habit & Plan Alignment for Next Month
  const nextPlanText = reflection.nextMonthChange.trim();
  const lowered = nextPlanText.toLowerCase();
  let habitAlignmentText = '';

  if (nextPlanText) {
    if (
      (lowered.includes('кофе') || lowered.includes('кафе') || lowered.includes('ед') || lowered.includes('перекус')) &&
      wantTotals['Кафе и кофе']
    ) {
      habitAlignmentText = `Ваш план («${nextPlanText}») точно попадает в реальную привычку: в этом месяце на «Кафе и кофе» ушло ${formatRub(wantTotals['Кафе и кофе'])}. Если сократить эту статью хотя бы вдвое, бюджет получит заметную прибавку.`;
    } else if (
      (lowered.includes('маркет') || lowered.includes('заказ') || lowered.includes('покупк') || lowered.includes('импульс')) &&
      (wantTotals['Маркетплейсы'] || stats.impulsiveTotal > 0)
    ) {
      const mpSum = wantTotals['Маркетплейсы'] || stats.impulsiveTotal;
      habitAlignmentText = `Ваш ориентир («${nextPlanText}») напрямую решает главную точку утечки: на маркетплейсы и спонтанные покупки за месяц ушло ${formatRub(mpSum)}.`;
    } else if (
      (lowered.includes('коп') || lowered.includes('отлож') || lowered.includes('сбере')) &&
      stats.totalIncome > 0
    ) {
      habitAlignmentText = `Ваш план («${nextPlanText}») отлично сочетается с текущими сбережениями (${stats.rule503020.savingsPct}% дохода). Попробуйте в начале следующего месяца сразу отложить 20% — ${formatRub(Math.round(stats.totalIncome * 0.2))}.`;
    } else {
      habitAlignmentText = `Вы запланировали на следующий месяц: «${nextPlanText}». По реальным цифрам сейчас главная нагрузка — ${
        topWant
          ? `гибкие траты на «${topWant[0]}» (${formatRub(topWant[1])})`
          : topOverall
          ? `категория «${topOverall[0]}» (${formatRub(topOverall[1])})`
          : 'контроль ежедневного лимита'
      }, и ваш план хорошо дополнит этот фокус.`;
    }
  } else {
    habitAlignmentText = topWant
      ? `Вы пока не вписали план на следующий месяц в вопрос №3. Опираясь на реальные привычки, в следующем месяце стоит сфокусироваться на категории «${topWant[0]}» (${formatRub(topWant[1])}) и импульсивных покупках (${formatRub(stats.impulsiveTotal)}).`
      : 'Заполните 3-й вопрос выше, чтобы увидеть сопоставление вашего личного плана с реальными привычками месяца.';
  }

  // 4. Two Concrete Tips for Next Month
  const tips: string[] = [];

  if (topWant && topWant[1] > 0) {
    const saveHalf = Math.round(topWant[1] * 0.4);
    tips.push(
      `Задайте личный потолок на «${topWant[0]}» или переводите покупки из этой категории в «Правило 24 часов» — это легко вернёт около ${formatRub(saveHalf)} в месяц.`
    );
  } else if (stats.impulsiveTotal > 0) {
    tips.push(
      `Перед любой незапланированной тратой включайте паузу на 24 часа: в этом месяце импульсивные покупки забрали ${formatRub(stats.impulsiveTotal)}.`
    );
  } else {
    tips.push(
      'Продолжайте записывать мелкие ежедневные покупки сразу после оплаты — это удерживает темп трат в пределах безопасного дневного лимита.'
    );
  }

  if (stats.totalIncome > 0 && stats.rule503020.savingsPct < 20) {
    const target20 = Math.round(stats.totalIncome * 0.2);
    tips.push(
      `В день получения стипендии или дохода сразу отложите ориентир 20% (${formatRub(target20)}) в копилку, а остаток разделите на 4 недели.`
    );
  } else if (stats.monthlyRemaining < 0) {
    tips.push(
      'В начале следующей недели ориентируйтесь на дневной лимит с главной карточки «Обзор» — он подскажет, сколько можно тратить без ухода в минус.'
    );
  } else {
    tips.push(
      `Сохраняйте заданный темп: переведите оставшиеся ${formatRub(stats.monthlyRemaining)} в резерв или используйте на заранее запланированную полезную покупку.`
    );
  }

  return {
    gradeLabel,
    gradeTone,
    assessmentHighlights,
    assessmentWarnings,
    habitAlignmentText,
    nextMonthTips: [tips[0], tips[1]],
  };
}

export function buildMonthlySummaryPlainText(
  monthTitle: string,
  stats: MonthStats,
  reflection: ReflectionAnswers,
  wishlist: WishlistItem[],
  summary: MonthlySmartSummary
): string {
  const skippedTotal = wishlist
    .filter((w) => w.status === 'skipped')
    .reduce((s, w) => s + w.amount, 0);

  const lines = [
    `Мой итог месяца — ${monthTitle}`,
    `Проект «Бюджет под контролем» (БГУ · ММОО «Молодой Мир»)`,
    '',
    `Цифры месяца:`,
    `• Доход: ${formatRub(stats.totalIncome)}`,
    `• Обязательные счета: ${formatRub(stats.fixedExpenses)}`,
    `• Цель в копилку: ${formatRub(stats.savingsGoal)}`,
    `• Расходы по трекеру: ${formatRub(stats.totalSpent)}`,
    `• Остаток месяца: ${formatRub(stats.monthlyRemaining)}`,
    `• Импульсивные траты: ${formatRub(stats.impulsiveTotal)}`,
    `• Сэкономлено паузой 24 ч: ${formatRub(skippedTotal)}`,
    `• Баланс 50/30/20: Нужды ${stats.rule503020.needsPct}% · Желания ${stats.rule503020.wantsPct}% · Сбережения ${stats.rule503020.savingsPct}%`,
    '',
    `Оценка и разбор месяца (${summary.gradeLabel}):`,
    ...summary.assessmentHighlights.map((h) => `+ ${h}`),
    ...summary.assessmentWarnings.map((w) => `! ${w}`),
    '',
    `Сверка привычек и планов на следующий месяц:`,
    summary.habitAlignmentText,
    '',
    `2 совета на следующий месяц:`,
    `1. ${summary.nextMonthTips[0]}`,
    `2. ${summary.nextMonthTips[1]}`,
    '',
    `Ответы из дневника:`,
    `• Полезная трата: ${reflection.usefulPurchase.trim() || 'не указано'}`,
    `• От чего отказался: ${reflection.avoidedImpulse.trim() || 'не указано'}`,
    `• План изменений: ${reflection.nextMonthChange.trim() || 'не указано'}`,
  ];

  return lines.join('\n');
}
