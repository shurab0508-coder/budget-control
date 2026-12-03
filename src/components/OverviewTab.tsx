import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Info,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { ActiveTab, MonthData, WishlistItem } from '../types/budget';
import {
  formatCountdown24h,
  formatDayHeading,
  formatRub,
  MonthStats,
} from '../utils/calculations';
import { getCategoryIcon } from './TransactionFormFields';
import { AmountInput } from './AmountInput';

interface OverviewTabProps {
  stats: MonthStats;
  monthData: MonthData;
  wishlist: WishlistItem[];
  onAddWishlist: (title: string, amount: number) => void;
  onResolveWishlist: (id: string, decision: 'bought' | 'skipped') => void;
  onDeleteWishlist: (id: string) => void;
  onOpenQuickAdd: () => void;
  onNavigateTab: (tab: ActiveTab) => void;
}

export const OverviewTab: React.FC<OverviewTabProps> = ({
  stats,
  monthData,
  wishlist,
  onAddWishlist,
  onResolveWishlist,
  onDeleteWishlist,
  onOpenQuickAdd,
  onNavigateTab,
}) => {
  const [wishTitle, setWishTitle] = useState('');
  const [wishAmount, setWishAmount] = useState<number | ''>('');
  const [wishError, setWishError] = useState('');
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [isRuleInfoPinned, setIsRuleInfoPinned] = useState(false);
  const [isRuleInfoHovered, setIsRuleInfoHovered] = useState(false);
  const ruleInfoRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 30000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!isRuleInfoPinned) return;
    const handleOutside = (e: MouseEvent) => {
      if (ruleInfoRef.current && !ruleInfoRef.current.contains(e.target as Node)) {
        setIsRuleInfoPinned(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsRuleInfoPinned(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [isRuleInfoPinned]);

  const handleAddWish = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = wishTitle.trim();
    const numeric = typeof wishAmount === 'number' ? wishAmount : 0;
    if (!cleanTitle) {
      setWishError('Напишите, что хотите купить');
      return;
    }
    if (!Number.isFinite(numeric) || numeric <= 0) {
      setWishError('Укажите сумму в рублях');
      return;
    }
    onAddWishlist(cleanTitle, Math.round(numeric));
    setWishTitle('');
    setWishAmount('');
    setWishError('');
  };

  const waitingItems = wishlist.filter((w) => w.status === 'waiting');
  const skippedTotal = wishlist
    .filter((w) => w.status === 'skipped')
    .reduce((sum, w) => sum + w.amount, 0);

  const isMonthlyOver = stats.monthlyRemaining < 0;

  const recentTransactions = [...monthData.transactions]
    .sort((a, b) => {
      if (a.date !== b.date) return b.date.localeCompare(a.date);
      return b.createdAt - a.createdAt;
    })
    .slice(0, 3);

  const { needsPct, wantsPct, savingsPct, status, headline, advice } = stats.rule503020;
  const sumPct = Math.max(1, needsPct + wantsPct + savingsPct);
  const barNeeds = (needsPct / sumPct) * 100;
  const barWants = (wantsPct / sumPct) * 100;
  const barSavings = (savingsPct / sumPct) * 100;

  const isWantsWarning = status === 'warning_wants';
  const isAnyWarning =
    status === 'warning_wants' ||
    status === 'warning_needs' ||
    status === 'warning_savings';

  return (
    <div className="space-y-5">
      {/* Row 1: Unified Clear Hero Card (Total Balance + Live Safe Daily/Weekly Limit) */}
      <section
        data-tour-id="tour-hero"
        className="rounded-2xl bg-gradient-to-br from-[#0F523E] to-[#146B50] dark:from-[#113A2E] dark:to-[#113A2E] dark:border dark:border-[#245947] text-white p-5 sm:p-7 shadow-[0_6px_22px_rgba(15,82,62,0.16)] dark:shadow-sm"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Left: Total Remaining Balance */}
          <div className="lg:col-span-7">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-medium text-white/85">
                Общий остаток средств
              </p>
              <button
                type="button"
                onClick={() => onNavigateTab('plan')}
                className="text-xs font-medium text-[#B7F7D8] hover:underline whitespace-nowrap"
              >
                Настроить план
              </button>
            </div>

            <div
              className={`mt-2 font-display text-4xl sm:text-5xl font-bold tracking-tight tabular-nums ${
                isMonthlyOver ? 'text-[#FDE68A]' : 'text-white'
              }`}
            >
              {formatRub(stats.monthlyRemaining)}
            </div>

            <p className="mt-2 text-xs sm:text-sm text-white/80">
              {isMonthlyOver
                ? 'Свободный бюджет месяца исчерпан — новые траты идут за счёт отложенной копилки.'
                : 'Доход минус обязательные счета, цель сбережений и все уже записанные траты.'}
            </p>
          </div>

          {/* Right: Live Safe Daily & Weekly Limit */}
          <div className="lg:col-span-5 pt-4 border-t border-white/15 lg:pt-0 lg:border-t-0 lg:border-l lg:border-white/15 lg:pl-6">
            <p className="text-xs font-medium text-white/80">
              Безопасный дневной / недельный лимит
            </p>

            <div className="mt-2 flex flex-wrap items-baseline gap-x-5 gap-y-1 tabular-nums">
              <div>
                <span className="font-display text-2xl sm:text-3xl font-bold text-white">
                  {formatRub(stats.dailySafeLimit)}
                </span>
                <span className="ml-1.5 text-xs text-white/80">в день</span>
              </div>
              <div className="text-sm text-white/90 font-medium">
                {formatRub(stats.weeklySafeLimit)}{' '}
                <span className="text-xs text-white/75 font-normal">на неделю</span>
              </div>
            </div>

            <p className="mt-2 text-xs text-white/80 leading-relaxed">
              {stats.isPastMonth
                ? 'Итоговый остаток за выбранный месяц.'
                : isMonthlyOver
                ? 'Лимит на день обнулён, пока остаток не станет положительным.'
                : `Живой расчёт на ${stats.daysLeftInMonth} дн. до конца месяца, чтобы не уйти в минус.`}
            </p>
          </div>
        </div>
      </section>

      {/* Row 2: 50 / 30 / 20 Rule + Smart Automatic Advice */}
      <section
        data-tour-id="tour-503020"
        className="rounded-2xl bg-white dark:bg-[#12201B] border border-[#DFE5DF] dark:border-[#21352E] shadow-[0_2px_10px_rgba(15,76,58,0.04)] p-5 sm:p-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-1">
          <h2 className="font-display text-base sm:text-lg font-semibold text-[#161B18] dark:text-[#EDF3EF]">
            Баланс по правилу 50 / 30 / 20
          </h2>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#5A655E] dark:text-[#A5B5AD] tabular-nums">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#127454] dark:bg-[#34D399]" aria-hidden="true" />
              Нужды {needsPct}%
            </span>
            <span aria-hidden="true">·</span>
            <span
              className={`inline-flex items-center gap-1.5 ${
                isWantsWarning ? 'font-semibold text-[#B45309] dark:text-[#FBBF24]' : ''
              }`}
            >
              <span className="w-2.5 h-2.5 rounded-xs bg-[#E58516] dark:bg-[#F59E0B]" aria-hidden="true" />
              Желания {wantsPct}%
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#2563EB] dark:bg-[#60A5FA]" aria-hidden="true" />
              Сбережения {savingsPct}%
            </span>
          </div>
        </div>
        <p className="text-xs text-[#646F68] dark:text-[#9AA9A1] mb-3.5">
          Практическая польза: помогает без жёстких запретов закрывать базовые счета, оставлять место на радости и стабильно копить на цели.
        </p>

        <div className="h-3.5 w-full rounded-full bg-[#ECEEE8] dark:bg-[#1E312A] overflow-hidden flex">
          <div
            className="h-full bg-[#127454] dark:bg-[#34D399] transition-all duration-300"
            style={{ width: `${barNeeds}%` }}
            title={`Обязательные нужды: ${needsPct}%`}
          />
          <div
            className={`h-full transition-all duration-300 ${
              isWantsWarning ? 'bg-[#EA580C] dark:bg-[#F97316]' : 'bg-[#E58516] dark:bg-[#F59E0B]'
            }`}
            style={{ width: `${barWants}%` }}
            title={`Желания и гибкие траты: ${wantsPct}%`}
          />
          <div
            className="h-full bg-[#2563EB] dark:bg-[#60A5FA] transition-all duration-300"
            style={{ width: `${barSavings}%` }}
            title={`Сбережения: ${savingsPct}%`}
          />
        </div>

        {/* Smart Automatic Advice + Circular i / ! Explanation Trigger */}
        <div
          ref={ruleInfoRef}
          className={`relative mt-4 rounded-xl px-4 py-3 flex items-start justify-between gap-3 ${
            isAnyWarning
              ? 'bg-[#FEF3C7]/75 dark:bg-[#3A2810]/65 text-[#78350F] dark:text-[#FDE68A]'
              : status === 'empty'
              ? 'bg-[#F3F4F1] dark:bg-[#192B24] text-[#4E5953] dark:text-[#B9C7C0]'
              : 'bg-[#ECF6F0] dark:bg-[#153126] text-[#0F4C3A] dark:text-[#A7F3D0]'
          }`}
        >
          <div className="flex items-start gap-3 min-w-0">
            {isAnyWarning ? (
              <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
            ) : status === 'empty' ? (
              <Info className="w-4 h-4 mt-0.5 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
            )}
            <div className="text-xs sm:text-sm leading-relaxed">
              <span className="font-semibold">{headline}: </span>
              <span>{advice}</span>
            </div>
          </div>

          <div
            className="relative shrink-0"
            onMouseEnter={() => setIsRuleInfoHovered(true)}
            onMouseLeave={() => setIsRuleInfoHovered(false)}
          >
            <button
              type="button"
              onClick={() => setIsRuleInfoPinned((v) => !v)}
              aria-expanded={isRuleInfoPinned || isRuleInfoHovered}
              aria-label="Подробное объяснение по значку i"
              className={`w-7 h-7 rounded-full border flex items-center justify-center text-xs font-bold transition-colors ${
                isAnyWarning
                  ? 'border-[#D97706]/45 bg-white/70 dark:bg-[#4A3213] text-[#92400E] dark:text-[#FDE68A] hover:bg-white'
                  : 'border-[#0F5C43]/30 dark:border-[#34D399]/40 bg-white/75 dark:bg-[#1B4234] text-[#0F5C43] dark:text-[#A7F3D0] hover:bg-white'
              }`}
            >
              i
            </button>

            {(isRuleInfoPinned || isRuleInfoHovered) && (
              <div
                role="tooltip"
                className="absolute right-0 top-9 z-30 w-[min(20rem,calc(100vw-3rem))] rounded-2xl bg-white dark:bg-[#13221D] border border-[#DCE4DE] dark:border-[#29443A] shadow-xl p-4 text-left text-xs text-[#27302B] dark:text-[#DCE6E0] leading-relaxed"
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="font-display text-sm font-semibold text-[#161B18] dark:text-[#EDF3EF]">
                    Почему сейчас такой статус
                  </span>
                  {isRuleInfoPinned && (
                    <button
                      type="button"
                      onClick={() => setIsRuleInfoPinned(false)}
                      aria-label="Закрыть пояснение"
                      className="text-[#6B756F] hover:text-[#161B18] dark:text-[#8E9F96] dark:hover:text-[#EDF3EF] p-0.5"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="space-y-2">
                  <p>
                    <span className="font-semibold text-[#161B18] dark:text-[#EDF3EF]">
                      Сейчас:{' '}
                    </span>
                    {status === 'empty'
                      ? 'не указан доход, поэтому доли бюджета не могут быть рассчитаны.'
                      : status === 'warning_wants'
                      ? `желания составляют ${wantsPct}% дохода (${formatRub(stats.rule503020.wantsAmount)}) при ориентире до 30%.`
                      : status === 'warning_needs'
                      ? `обязательные нужды занимают ${needsPct}% (${formatRub(stats.rule503020.needsAmount)}) при ориентире около 50%.`
                      : status === 'warning_savings'
                      ? `копилка получает ${savingsPct}% (${formatRub(stats.rule503020.savingsAmount)}) при целевом ориентире 20%.`
                      : `нужды ${needsPct}%, желания ${wantsPct}% и сбережения ${savingsPct}% находятся в здоровом коридоре.`}
                  </p>
                  <p>
                    <span className="font-semibold text-[#161B18] dark:text-[#EDF3EF]">
                      Влияние на бюджет:{' '}
                    </span>
                    {status === 'warning_wants'
                      ? 'быстрые мелкие покупки ускоряют расход свободных денег и сокращают безопасный дневной лимит.'
                      : status === 'warning_needs'
                      ? 'высокая доля базовых трат оставляет меньше запаса на непредвиденные расходы.'
                      : status === 'warning_savings'
                      ? 'при маленькой копилке сложнее накопить резерв на сессию, технику или важные цели.'
                      : 'обязательные счета защищены, а дневной лимит позволяет тратить спокойно до конца месяца.'}
                  </p>
                  <p>
                    <span className="font-semibold text-[#0F5C43] dark:text-[#34D399]">
                      Польза правила 50 / 30 / 20:{' '}
                    </span>
                    оно задаёт простой ориентир без жёстких запретов: половина дохода закрывает базу, 30% дают свободу на радости, а 20% стабильно растят вашу подушку.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Row 3: 24-Hour Rule + Recent Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <section
          data-tour-id="tour-24h"
          className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#12201B] border border-[#DFE5DF] dark:border-[#21352E] shadow-[0_2px_10px_rgba(15,76,58,0.04)] p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1">
            <h2 className="font-display text-base font-semibold text-[#161B18] dark:text-[#EDF3EF]">
              Правило 24 часов
            </h2>
            {skippedTotal > 0 && (
              <span className="text-xs font-medium text-[#0F5C43] dark:text-[#34D399] tabular-nums">
                Сэкономлено паузой: {formatRub(skippedTotal)}
              </span>
            )}
          </div>
          <p className="text-xs text-[#5A655E] dark:text-[#9AA9A1] mb-4 leading-relaxed">
            Практическая польза: пауза в 24 часа не даёт спускать деньги на сиюминутные эмоции. Если завтра вещь всё ещё нужна — покупка осознанная, если расхотелось — деньги остаются у вас.
          </p>

          <form onSubmit={handleAddWish} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
            <input
              type="text"
              maxLength={70}
              placeholder="Что хочу купить"
              value={wishTitle}
              onChange={(e) => {
                setWishTitle(e.target.value);
                if (wishError) setWishError('');
              }}
              className="sm:col-span-6 min-h-[46px] rounded-xl border border-[#DCE0DC] dark:border-[#273D35] bg-[#FAF9F6] dark:bg-[#0E1A16] px-3.5 text-sm text-[#161B18] dark:text-[#EDF3EF] placeholder:text-[#949E98] dark:placeholder:text-[#6C7F76]"
            />
            <AmountInput
              placeholder="Сумма, ₽"
              value={wishAmount}
              onValueChange={(val) => {
                setWishAmount(val);
                if (wishError) setWishError('');
              }}
              className="sm:col-span-3 min-h-[46px] rounded-xl border border-[#DCE0DC] dark:border-[#273D35] bg-[#FAF9F6] dark:bg-[#0E1A16] px-3.5 text-sm font-semibold tabular-nums text-[#161B18] dark:text-[#EDF3EF] placeholder:font-normal placeholder:text-[#949E98] dark:placeholder:text-[#6C7F76]"
            />
            <button
              type="submit"
              className="sm:col-span-3 min-h-[46px] rounded-xl bg-[#B45309] hover:bg-[#92400E] dark:bg-[#D97706] dark:hover:bg-[#B45309] px-3.5 text-xs font-semibold text-white transition-colors whitespace-nowrap"
            >
              Отложить на 24 ч
            </button>
          </form>

          {wishError && (
            <p className="mt-2 text-xs font-medium text-[#B91C1C] dark:text-[#FCA5A5]">
              {wishError}
            </p>
          )}

          <div className="mt-5 pt-4 border-t border-[#ECEEEB] dark:border-[#21352E]">
            <div className="text-xs font-medium text-[#5A655E] dark:text-[#9AA9A1] mb-2.5">
              На раздумье ({waitingItems.length})
            </div>

            {waitingItems.length === 0 ? (
              <p className="text-sm text-[#7A847E] dark:text-[#82938A] py-3">
                Список пуст — когда появится соблазн сделать спонтанную покупку, добавьте её сюда.
              </p>
            ) : (
              <ul className="divide-y divide-[#EFEFEA] dark:divide-[#1E312A]">
                {waitingItems.map((item) => {
                  const countdown = formatCountdown24h(item.createdAt, nowMs);
                  return (
                    <li key={item.id} className="py-3 first:pt-1 last:pb-0">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-[#161B18] dark:text-[#EDF3EF] break-words">
                            {item.title}
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                            <span className="inline-flex items-center gap-1 font-medium text-[#B45309] dark:text-[#FBBF24]">
                              <Clock className="w-3.5 h-3.5 shrink-0" />
                              <span>{countdown.label}</span>
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <span className="text-sm font-semibold text-[#161B18] dark:text-[#EDF3EF] tabular-nums mr-1">
                            {formatRub(item.amount)}
                          </span>
                          <button
                            type="button"
                            onClick={() => onDeleteWishlist(item.id)}
                            aria-label={`Удалить ${item.title}`}
                            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-[#8A948E] dark:text-[#7B8F85] hover:text-[#B91C1C] dark:hover:text-[#FCA5A5] hover:bg-[#FEF2F2] dark:hover:bg-[#3B1919] transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="mt-2.5 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => onResolveWishlist(item.id, 'skipped')}
                          className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg border border-[#D4DFD8] dark:border-[#25473A] bg-[#F2F7F4] dark:bg-[#173228] hover:bg-[#E4EFE8] dark:hover:bg-[#1D4033] px-3 text-xs font-medium text-[#0F5C43] dark:text-[#6EE7B7] transition-colors whitespace-nowrap"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>Не буду покупать</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onResolveWishlist(item.id, 'bought')}
                          className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7E3] dark:border-[#273D35] bg-white dark:bg-[#182A23] hover:bg-[#F5F5F2] dark:hover:bg-[#1F352D] px-3 text-xs font-medium text-[#3B443E] dark:text-[#D1DDD6] transition-colors whitespace-nowrap"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Купить и записать</span>
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>

        {/* Recent operations preview */}
        <section className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#12201B] border border-[#DFE5DF] dark:border-[#21352E] shadow-[0_2px_10px_rgba(15,76,58,0.04)] p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h2 className="font-display text-base font-semibold text-[#161B18] dark:text-[#EDF3EF]">
              Последние операции
            </h2>
            <button
              type="button"
              onClick={() => onNavigateTab('operations')}
              className="min-h-[36px] inline-flex items-center gap-1 text-xs font-medium text-[#0F5C43] dark:text-[#34D399] hover:underline whitespace-nowrap"
            >
              <span>Все операции</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {recentTransactions.length === 0 ? (
            <div className="py-6 text-center">
              <p className="text-sm text-[#646F68] dark:text-[#9AA9A1]">
                В этом месяце пока нет записей.
              </p>
              <button
                type="button"
                onClick={onOpenQuickAdd}
                className="mt-3 min-h-[44px] inline-flex items-center gap-1.5 rounded-xl bg-[#0F5C43] px-4 text-xs font-semibold text-white hover:bg-[#0B4734] transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Добавить первую запись</span>
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#EFEFEA] dark:divide-[#1E312A]">
              {recentTransactions.map((tx) => {
                const Icon = getCategoryIcon(tx.category);
                return (
                  <li key={tx.id} className="py-3 first:pt-1 last:pb-1 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                          tx.type === 'income'
                            ? 'bg-[#E9F5EE] dark:bg-[#153528] text-[#0F5C43] dark:text-[#34D399]'
                            : 'bg-[#F3F4F1] dark:bg-[#192B24] text-[#3B443E] dark:text-[#B9C7C0]'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-[#161B18] dark:text-[#EDF3EF] truncate">
                          {tx.description}
                        </div>
                        <div className="text-xs text-[#6B756F] dark:text-[#8E9F96] truncate">
                          {tx.category} · {formatDayHeading(tx.date)}
                          {tx.isImpulsive && (
                            <span className="text-[#B45309] dark:text-[#FBBF24] font-medium">
                              {' '}
                              · Импульсивная
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div
                      className={`text-sm font-semibold tabular-nums whitespace-nowrap shrink-0 ${
                        tx.type === 'income'
                          ? 'text-[#0F5C43] dark:text-[#34D399]'
                          : 'text-[#161B18] dark:text-[#EDF3EF]'
                      }`}
                    >
                      {tx.type === 'income' ? `+${formatRub(tx.amount)}` : `−${formatRub(tx.amount)}`}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
};
