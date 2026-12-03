import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Compass,
  Copy,
  FileText,
  Lightbulb,
  Sparkles,
} from 'lucide-react';
import { MonthData, MonthPlan, ReflectionAnswers, WishlistItem } from '../types/budget';
import { formatMonthLabel } from '../data/demoData';
import { formatRub, MonthStats } from '../utils/calculations';
import {
  buildMonthlySmartSummary,
  buildMonthlySummaryPlainText,
} from '../utils/monthlyAnalyst';
import { AmountInput } from './AmountInput';

interface PlanSummaryTabProps {
  monthKey: string;
  monthData: MonthData;
  stats: MonthStats;
  wishlist: WishlistItem[];
  onUpdatePlan: (plan: MonthPlan) => void;
  onUpdateReflection: (reflection: ReflectionAnswers) => void;
  onNotify?: (msg: string) => void;
}

export const PlanSummaryTab: React.FC<PlanSummaryTabProps> = ({
  monthKey,
  monthData,
  stats,
  wishlist,
  onUpdatePlan,
  onUpdateReflection,
  onNotify,
}) => {
  const { plan, reflection } = monthData;
  const [showReport, setShowReport] = useState(false);
  const [copied, setCopied] = useState(false);

  const handlePlanAmountChange = (field: keyof MonthPlan, val: number | '') => {
    onUpdatePlan({
      ...plan,
      [field]: typeof val === 'number' && val >= 0 ? Math.round(val) : 0,
    });
  };

  const target20Amount = Math.round(stats.totalIncome * 0.2);

  const applyRecommendedSavings = () => {
    onUpdatePlan({
      ...plan,
      savingsGoal: target20Amount,
    });
    onNotify?.(`Подставлен ориентир 20%: ${formatRub(target20Amount)}`);
  };

  const skippedItems = wishlist.filter((w) => w.status === 'skipped');
  const skippedTotal = skippedItems.reduce((sum, w) => sum + w.amount, 0);

  const monthTitle = formatMonthLabel(monthKey);

  const smartSummary = useMemo(
    () => buildMonthlySmartSummary(monthData, stats, wishlist),
    [monthData, stats, wishlist]
  );

  const handleCopyReport = async () => {
    const text = buildMonthlySummaryPlainText(
      monthTitle,
      stats,
      reflection,
      wishlist,
      smartSummary
    );
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      onNotify?.('Итог месяца скопирован');
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        setCopied(true);
        onNotify?.('Итог месяца скопирован');
        window.setTimeout(() => setCopied(false), 2400);
      } catch {
        onNotify?.('Не удалось скопировать текст автоматически');
      }
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Grid: Monthly Plan + 4-Week Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <section
          data-tour-id="tour-plan"
          className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#12201B] border border-[#DFE5DF] dark:border-[#21352E] shadow-[0_2px_10px_rgba(15,76,58,0.04)] p-5 sm:p-6"
        >
          <h2 className="font-display text-lg font-semibold text-[#161B18] dark:text-[#EDF3EF] mb-1">
            План на месяц
          </h2>
          <p className="text-xs text-[#646F68] dark:text-[#9AA9A1] mb-5 leading-relaxed">
            Настройте три цифры — система сама посчитает безопасный лимит на день и неделю.
          </p>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#161B18] dark:text-[#EDF3EF] mb-1">
                Базовый доход на месяц (руб.)
              </label>
              <AmountInput
                value={plan.monthlyIncome || ''}
                placeholder="0"
                onValueChange={(val) => handlePlanAmountChange('monthlyIncome', val)}
                className="w-full min-h-[46px] rounded-xl border border-[#DCE0DC] dark:border-[#273D35] bg-[#FAF9F6] dark:bg-[#0E1A16] px-3.5 text-base font-semibold text-[#161B18] dark:text-[#EDF3EF] tabular-nums"
              />
              <p className="mt-1.5 text-xs text-[#6B756F] dark:text-[#8E9F96] leading-relaxed">
                Ожидаемый регулярный доход: стипендия, оклад или регулярная поддержка семьи. Разовые доходы (подработка, кэшбэк) добавляются в «Операциях» и плюсуются сверху.
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#161B18] dark:text-[#EDF3EF] mb-1">
                Обязательные траты (руб.)
              </label>
              <AmountInput
                value={plan.fixedExpenses || ''}
                placeholder="0"
                onValueChange={(val) => handlePlanAmountChange('fixedExpenses', val)}
                className="w-full min-h-[46px] rounded-xl border border-[#DCE0DC] dark:border-[#273D35] bg-[#FAF9F6] dark:bg-[#0E1A16] px-3.5 text-base font-semibold text-[#161B18] dark:text-[#EDF3EF] tabular-nums"
              />
              <p className="mt-1.5 text-xs text-[#5A655E] dark:text-[#9AA9A1] leading-relaxed">
                Если жильё, еду и связь оплачивают родители или расходов пока нет — смело ставьте 0 (или только то, что платите сами). Ничего не сломается — лимит просто посчитается от остатка дохода и цели сбережений.
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#161B18] dark:text-[#EDF3EF] mb-1">
                Цель сбережений (руб.)
              </label>
              <AmountInput
                value={plan.savingsGoal || ''}
                placeholder="0"
                onValueChange={(val) => handlePlanAmountChange('savingsGoal', val)}
                className="w-full min-h-[46px] rounded-xl border border-[#DCE0DC] dark:border-[#273D35] bg-[#FAF9F6] dark:bg-[#0E1A16] px-3.5 text-base font-semibold text-[#0F5C43] dark:text-[#34D399] tabular-nums"
              />
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-[#6B756F] dark:text-[#8E9F96] tabular-nums">
                  Ориентир 20%: {formatRub(target20Amount)}
                </span>
                <button
                  type="button"
                  onClick={applyRecommendedSavings}
                  disabled={stats.totalIncome <= 0}
                  className="min-h-[36px] inline-flex items-center gap-1.5 rounded-lg border border-[#C6DDD1] dark:border-[#284D3E] bg-[#EEF7F2] dark:bg-[#173329] hover:bg-[#DFEFE6] dark:hover:bg-[#1E4235] disabled:opacity-45 px-3 text-xs font-semibold text-[#0F5C43] dark:text-[#6EE7B7] transition-colors whitespace-nowrap"
                >
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span>Подставить ориентир (20%)</span>
                </button>
              </div>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-[#ECEEEB] dark:border-[#21352E] grid grid-cols-2 gap-3 tabular-nums">
            <div>
              <div className="text-xs text-[#6B756F] dark:text-[#8E9F96]">Свободный бюджет</div>
              <div className="mt-0.5 text-lg font-bold text-[#161B18] dark:text-[#EDF3EF]">
                {formatRub(stats.freeBudget)}
              </div>
            </div>
            <div>
              <div className="text-xs text-[#6B756F] dark:text-[#8E9F96]">Лимит на 1 неделю</div>
              <div className="mt-0.5 text-lg font-bold text-[#0F5C43] dark:text-[#34D399]">
                {formatRub(stats.weeklyLimit)}
              </div>
            </div>
          </div>
        </section>

        {/* 4-week breakdown */}
        <section
          data-tour-id="tour-weeks"
          className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#12201B] border border-[#DFE5DF] dark:border-[#21352E] shadow-[0_2px_10px_rgba(15,76,58,0.04)] p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1">
            <h2 className="font-display text-lg font-semibold text-[#161B18] dark:text-[#EDF3EF]">
              Сводка по 4 неделям
            </h2>
            <span className="text-xs text-[#5A655E] dark:text-[#9AA9A1] tabular-nums">
              Всего импульсивных: {formatRub(stats.impulsiveTotal)}
            </span>
          </div>
          <p className="text-xs text-[#5A655E] dark:text-[#9AA9A1] mb-4 leading-relaxed">
            Зачем разбивать месяц на недели: это помогает не спустить весь бюджет в первые дни после выплаты и сразу видеть допустимый недельный лимит и долю импульсивных покупок.
          </p>

          <div className="divide-y divide-[#EFEFEA] dark:divide-[#1E312A]">
            {stats.weeks.map((week) => {
              const isCurrent = week.weekNumber === stats.activeWeekNumber;
              const isOver = week.remaining < 0;
              const pct =
                week.limit > 0
                  ? Math.min(100, Math.max(0, Math.round((week.spent / week.limit) * 100)))
                  : 0;

              return (
                <div key={week.weekNumber} className="py-4 first:pt-1 last:pb-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="text-sm font-semibold text-[#161B18] dark:text-[#EDF3EF]">
                      <span>{week.label}</span>
                      <span className="font-normal text-[#6B756F] dark:text-[#8E9F96]">
                        {' '}
                        · {week.rangeLabel}
                      </span>
                      {isCurrent && (
                        <span className="text-xs font-medium text-[#0F5C43] dark:text-[#34D399]">
                          {' '}
                          · Текущая
                        </span>
                      )}
                    </div>
                    <div
                      className={`text-sm font-semibold tabular-nums ${
                        isOver
                          ? 'text-[#B45309] dark:text-[#FBBF24]'
                          : 'text-[#0F5C43] dark:text-[#34D399]'
                      }`}
                    >
                      {isOver
                        ? `Перерасход ${formatRub(Math.abs(week.remaining))}`
                        : `Осталось ${formatRub(week.remaining)}`}
                    </div>
                  </div>

                  <div className="mt-2 h-2.5 w-full rounded-full bg-[#ECEEE8] dark:bg-[#1E312A] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isOver
                          ? 'bg-[#E58516] dark:bg-[#F59E0B]'
                          : 'bg-[#127454] dark:bg-[#34D399]'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[#5A655E] dark:text-[#9AA9A1] tabular-nums">
                    <span>
                      Потрачено {formatRub(week.spent)} из {formatRub(week.limit)}
                    </span>
                    <span>
                      Импульсивные: {formatRub(week.impulsiveSpent)}
                      {week.impulsiveCount > 0 ? ` (${week.impulsiveCount})` : ''}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* 3 Reflection Questions Diary + Smart Monthly Analyst */}
      <section
        data-tour-id="tour-reflection"
        className="rounded-2xl bg-white dark:bg-[#12201B] border border-[#DFE5DF] dark:border-[#21352E] shadow-[0_2px_10px_rgba(15,76,58,0.04)] p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1">
          <h2 className="font-display text-lg font-semibold text-[#161B18] dark:text-[#EDF3EF]">
            Итоги месяца: 3 вопроса для себя
          </h2>
          <span className="text-xs text-[#646F68] dark:text-[#8E9F96]">
            Сохраняется автоматически
          </span>
        </div>
        <p className="text-xs sm:text-sm text-[#5A655E] dark:text-[#9AA9A1] mb-2 leading-relaxed">
          Практическая польза: помогает не просто смотреть на сухие цифры, а замечать свои финансовые привычки и спокойно улучшать результат без чувства вины.
        </p>
        <p className="text-xs text-[#646F68] dark:text-[#8E9F96] mb-5 leading-relaxed">
          Как работает кнопка «Сформировать итог месяца»: она сопоставляет ваши ответы с реальными цифрами периода (доход, траты, импульсивные покупки, экономия по паузе 24 ч и доли 50 / 30 / 20), хвалит за удачные решения, подсвечивает перекосы, сверяет планы с привычками и даёт 2 конкретных совета на следующий месяц.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-[#161B18] dark:text-[#EDF3EF] mb-2">
              1. Какая трата была самой полезной?
            </label>
            <textarea
              rows={3}
              placeholder="Например: продукты для готовки дома или учебные материалы..."
              value={reflection.usefulPurchase}
              onChange={(e) =>
                onUpdateReflection({ ...reflection, usefulPurchase: e.target.value })
              }
              className="w-full rounded-xl border border-[#DCE0DC] dark:border-[#273D35] bg-[#FAF9F6] dark:bg-[#0E1A16] p-3 text-sm text-[#161B18] dark:text-[#EDF3EF] placeholder:text-[#949E98] dark:placeholder:text-[#6C7F76] resize-y"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#161B18] dark:text-[#EDF3EF] mb-2">
              2. От какой лишней покупки удалось отказаться?
            </label>
            <textarea
              rows={3}
              placeholder="Например: передумал покупать наушники после паузы в 24 часа..."
              value={reflection.avoidedImpulse}
              onChange={(e) =>
                onUpdateReflection({ ...reflection, avoidedImpulse: e.target.value })
              }
              className="w-full rounded-xl border border-[#DCE0DC] dark:border-[#273D35] bg-[#FAF9F6] dark:bg-[#0E1A16] p-3 text-sm text-[#161B18] dark:text-[#EDF3EF] placeholder:text-[#949E98] dark:placeholder:text-[#6C7F76] resize-y"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#161B18] dark:text-[#EDF3EF] mb-2">
              3. Что хочется изменить в следующем месяце?
            </label>
            <textarea
              rows={3}
              placeholder="Например: чаще брать перекус с собой на пары..."
              value={reflection.nextMonthChange}
              onChange={(e) =>
                onUpdateReflection({ ...reflection, nextMonthChange: e.target.value })
              }
              className="w-full rounded-xl border border-[#DCE0DC] dark:border-[#273D35] bg-[#FAF9F6] dark:bg-[#0E1A16] p-3 text-sm text-[#161B18] dark:text-[#EDF3EF] placeholder:text-[#949E98] dark:placeholder:text-[#6C7F76] resize-y"
            />
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setShowReport((prev) => !prev)}
            className="min-h-[46px] inline-flex items-center gap-2 rounded-xl bg-[#0F5C43] hover:bg-[#0B4734] dark:bg-[#177858] dark:hover:bg-[#126247] px-5 text-sm font-semibold text-white transition-colors whitespace-nowrap"
          >
            <FileText className="w-4 h-4 shrink-0" />
            <span>{showReport ? 'Скрыть итог месяца' : 'Сформировать итог месяца'}</span>
          </button>
        </div>

        {showReport && (
          <div className="mt-5 pt-5 border-t border-[#E6EAE6] dark:border-[#21352E]">
            <div className="rounded-2xl bg-[#F5F8F5] dark:bg-[#0E1A16] border border-[#D4E2D8] dark:border-[#254236] p-4 sm:p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-medium text-[#0F5C43] dark:text-[#34D399]">
                    {monthTitle}
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#161B18] dark:text-[#EDF3EF]">
                    Мой итог месяца
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={handleCopyReport}
                  className="min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#C6DDD1] dark:border-[#2B4E3F] bg-white dark:bg-[#162C24] hover:bg-[#EEF6F1] dark:hover:bg-[#1C382E] px-4 text-xs font-semibold text-[#0F5C43] dark:text-[#6EE7B7] transition-colors whitespace-nowrap"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 shrink-0" />
                      <span>Скопировано</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 shrink-0" />
                      <span>Скопировать текст</span>
                    </>
                  )}
                </button>
              </div>

              {/* Real metrics strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pb-4 border-b border-[#DFE8E1] dark:border-[#20352C] tabular-nums">
                <div>
                  <div className="text-xs text-[#646F68] dark:text-[#8E9F96]">Доход</div>
                  <div className="mt-0.5 text-base font-bold text-[#161B18] dark:text-[#EDF3EF]">
                    {formatRub(stats.totalIncome)}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[#646F68] dark:text-[#8E9F96]">Расходы (трекер)</div>
                  <div className="mt-0.5 text-base font-bold text-[#161B18] dark:text-[#EDF3EF]">
                    {formatRub(stats.totalSpent)}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[#646F68] dark:text-[#8E9F96]">Импульсивные траты</div>
                  <div className="mt-0.5 text-base font-bold text-[#B45309] dark:text-[#FBBF24]">
                    {formatRub(stats.impulsiveTotal)}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[#646F68] dark:text-[#8E9F96]">Сэкономлено (24 ч)</div>
                  <div className="mt-0.5 text-base font-bold text-[#0F5C43] dark:text-[#34D399]">
                    {formatRub(skippedTotal)}
                  </div>
                </div>
              </div>

              {/* Fact 50/30/20 */}
              <div className="pb-4 border-b border-[#DFE8E1] dark:border-[#20352C] text-xs sm:text-sm text-[#3B443E] dark:text-[#C5D2CB] tabular-nums">
                <span className="font-semibold text-[#161B18] dark:text-[#EDF3EF]">
                  Факт по 50 / 30 / 20:{' '}
                </span>
                <span>
                  Нужды {stats.rule503020.needsPct}% · Желания {stats.rule503020.wantsPct}% · Сбережения {stats.rule503020.savingsPct}%
                </span>
                <span className="text-[#646F68] dark:text-[#8E9F96]">
                  {' '}
                  · Остаток месяца: {formatRub(stats.monthlyRemaining)}
                </span>
              </div>

              {/* Block 1: Оценка и разбор месяца */}
              <div className="rounded-xl bg-white dark:bg-[#13221D] border border-[#DFE8E1] dark:border-[#223B31] p-4 space-y-2.5">
                <div className="flex items-center gap-2">
                  {smartSummary.gradeTone === 'good' ? (
                    <CheckCircle2 className="w-4 h-4 text-[#0F5C43] dark:text-[#34D399] shrink-0" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-[#B45309] dark:text-[#FBBF24] shrink-0" />
                  )}
                  <h4 className="font-display text-sm font-bold text-[#161B18] dark:text-[#EDF3EF]">
                    Оценка и разбор месяца — {smartSummary.gradeLabel}
                  </h4>
                </div>

                <ul className="space-y-1.5 text-xs sm:text-sm text-[#27302B] dark:text-[#D1DDD6] leading-relaxed">
                  {smartSummary.assessmentHighlights.map((item, idx) => (
                    <li key={`h-${idx}`} className="flex items-start gap-2">
                      <span className="text-[#0F5C43] dark:text-[#34D399] font-bold shrink-0">
                        +
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                  {smartSummary.assessmentWarnings.map((item, idx) => (
                    <li
                      key={`w-${idx}`}
                      className="flex items-start gap-2 text-[#92400E] dark:text-[#FDE68A]"
                    >
                      <span className="font-bold shrink-0">!</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Block 2: Сверка привычек и планов на следующий месяц */}
              <div className="rounded-xl bg-white dark:bg-[#13221D] border border-[#DFE8E1] dark:border-[#223B31] p-4 space-y-1.5">
                <div className="flex items-center gap-2">
                  <Compass className="w-4 h-4 text-[#0F5C43] dark:text-[#34D399] shrink-0" />
                  <h4 className="font-display text-sm font-bold text-[#161B18] dark:text-[#EDF3EF]">
                    Сверка привычек и планов на следующий месяц
                  </h4>
                </div>
                <p className="text-xs sm:text-sm text-[#27302B] dark:text-[#D1DDD6] leading-relaxed">
                  {smartSummary.habitAlignmentText}
                </p>
              </div>

              {/* Block 3: 2 совета на следующий месяц */}
              <div className="rounded-xl bg-[#ECF6F0] dark:bg-[#152F25] border border-[#CDE1D4] dark:border-[#264D3E] p-4 space-y-2">
                <div className="flex items-center gap-2">
                  <Lightbulb className="w-4 h-4 text-[#0F5C43] dark:text-[#34D399] shrink-0" />
                  <h4 className="font-display text-sm font-bold text-[#0F4C3A] dark:text-[#A7F3D0]">
                    2 совета на следующий месяц
                  </h4>
                </div>
                <ol className="space-y-1.5 text-xs sm:text-sm text-[#173A2C] dark:text-[#D5EDE0] leading-relaxed list-decimal list-inside">
                  {smartSummary.nextMonthTips.map((tip, idx) => (
                    <li key={idx}>{tip}</li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
