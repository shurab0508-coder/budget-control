import React from 'react';
import {
  Clock,
  Compass,
  PieChart,
  PlusCircle,
  SlidersHorizontal,
} from 'lucide-react';
import { ActiveTab } from '../types/budget';
import { SpotlightTour, TourStep } from './SpotlightTour';

const FULL_TOUR_STEPS: TourStep[] = [
  {
    targetId: 'tour-hero',
    tab: 'overview',
    title: 'Умный расчёт остатка и лимита',
    description:
      'Здесь видно, сколько свободных денег осталось на месяц после счетов и копилки. Приложение само делит остаток на дни и недели до конца месяца.',
    benefit: 'С первого взгляда понятно, сколько можно потратить сегодня, чтобы не уйти в минус перед следующей выплатой.',
    icon: Compass,
  },
  {
    targetId: 'tour-plan',
    tab: 'plan',
    title: 'План, ориентир 20% и итог месяца',
    description:
      'Задайте базовый доход, обязательные счета (или 0, если их оплачивают родители) и цель копилки кнопкой «Подставить ориентир (20%)». Внизу раздела кнопка «Сформировать итог месяца» разберёт ответы на 3 вопроса вместе с реальными цифрами.',
    benefit: 'Даёт понятную оценку месяца, сверку привычек и два конкретных совета на следующий период.',
    icon: SlidersHorizontal,
  },
  {
    targetId: 'tour-operations',
    tab: 'operations',
    title: 'Запись операций за 5 секунд',
    description:
      'Добавляйте расходы и разовые доходы (подработку, переводы, кэшбэк) с разделением сумм пробелами и отметкой импульсивных покупок.',
    benefit: 'Каждая запись сразу обновляет безопасный лимит на день и показывает долю спонтанных трат.',
    icon: PlusCircle,
  },
  {
    targetId: 'tour-503020',
    tab: 'overview',
    title: 'Правило 50 / 30 / 20 и значок i',
    description:
      'Шкала сравнивает траты с ориентиром: 50% на нужды, 30% на желания и 20% в накопления. Нажмите или наведите на значок i у статуса, чтобы увидеть подробный разбор.',
    benefit: 'Защищает обязательные платежи и помогает копить без жёстких ограничений.',
    icon: PieChart,
  },
  {
    targetId: 'tour-24h',
    tab: 'overview',
    title: 'Правило 24 часов от лишних трат',
    description:
      'Захотелось купить что-то на эмоциях? Отложите решение на сутки и проверьте завтра, не остыло ли желание.',
    benefit: 'Отсеивает сиюминутные покупки и сохраняет реальные деньги в вашем бюджете.',
    icon: Clock,
  },
];

interface OnboardingTourProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateTab: (tab: ActiveTab) => void;
}

export const OnboardingTour: React.FC<OnboardingTourProps> = ({
  isOpen,
  onClose,
  onNavigateTab,
}) => {
  return (
    <SpotlightTour
      isOpen={isOpen}
      steps={FULL_TOUR_STEPS}
      ariaLabel="Обучение по приложению"
      onClose={onClose}
      onNavigateTab={onNavigateTab}
    />
  );
};
