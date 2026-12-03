import React from 'react';
import {
  CalendarRange,
  Clock,
  Compass,
  FileText,
  ListChecks,
  PieChart,
  PlusCircle,
  SlidersHorizontal,
} from 'lucide-react';
import { ActiveTab } from '../types/budget';
import { SpotlightTour, TourStep } from './SpotlightTour';

const SECTION_STEPS: Record<ActiveTab, { label: string; steps: TourStep[] }> = {
  overview: {
    label: 'Обзор',
    steps: [
      {
        targetId: 'tour-hero',
        title: 'Общий остаток и дневной лимит',
        description:
          'Верхняя карточка показывает остаток свободных денег на месяц и рассчитывает, сколько можно тратить каждый день и каждую неделю до конца месяца.',
        benefit: 'Не нужно считать в уме — сразу видно безопасную границу расходов на сегодня.',
        icon: Compass,
      },
      {
        targetId: 'tour-503020',
        title: 'Правило 50 / 30 / 20 и значок i',
        description:
          'Показывает баланс между нуждами (50%), желаниями (30%) и сбережениями (20%). Если доля желаний превысит 30%, появится совет, а значок i раскроет причину статуса и влияние на бюджет.',
        benefit: 'Помогает без жёстких запретов оплачивать важное, позволять радости и копить подушку.',
        icon: PieChart,
      },
      {
        targetId: 'tour-24h',
        title: 'Правило 24 часов',
        description:
          'Добавляйте сюда спонтанные покупки, чтобы подождать сутки перед оплатой. Когда 24 часа пройдут, решите спокойно: купить или отказаться.',
        benefit: 'Убирает траты на сиюминутных эмоциях и показывает, сколько рублей удалось сберечь.',
        icon: Clock,
      },
    ],
  },
  plan: {
    label: 'План и итоги',
    steps: [
      {
        targetId: 'tour-plan',
        title: 'План на месяц и ориентир 20%',
        description:
          'Задайте базовый регулярный доход, обязательные счета (если всё оплачивают родители — смело ставьте 0) и цель копилки одним нажатием кнопки «Подставить ориентир (20%)».',
        benefit: 'Три простые цифры автоматически формируют ваш дневной и недельный лимиты.',
        icon: SlidersHorizontal,
      },
      {
        targetId: 'tour-weeks',
        title: 'Сводка по 4 неделям',
        description:
          'Месяц разбит на четыре недели: в каждой строке видно недельный лимит, потраченную сумму, остаток и расходы на импульсивные покупки.',
        benefit: 'Защищает от ситуации, когда весь бюджет уходит в первые дни после выплаты.',
        icon: CalendarRange,
      },
      {
        targetId: 'tour-reflection',
        title: 'Дневник и кнопка «Сформировать итог месяца»',
        description:
          'Ответьте на 3 вопроса и нажмите «Сформировать итог месяца». Умный разбор сопоставит ответы с реальными цифрами (доходы, траты, импульсивные покупки, 50/30/20), похвалит за удачные решения, подсветит перекосы и даст 2 совета.',
        benefit: 'Превращает сухие цифры в понятный вывод и готовый текст, который можно скопировать.',
        icon: FileText,
      },
    ],
  },
  operations: {
    label: 'Операции',
    steps: [
      {
        targetId: 'tour-operations',
        title: 'Форма «Новая операция»',
        description:
          'Базовый доход месяца задаётся в «Плане», а вкладка «Доход» здесь прибавляет разовые поступления (подработка, перевод, кэшбэк). Для расходов выбирайте категорию и при желании отмечайте импульсивные покупки.',
        benefit: 'Запись занимает 5 секунд, суммы сами делятся пробелами по разрядам, а лимиты сразу обновляются.',
        icon: PlusCircle,
      },
      {
        targetId: 'tour-operations-list',
        title: 'Дневник операций по дням',
        description:
          'Все записи группируются по датам с итогом расходов за каждый день. Фильтры сверху помогают быстро отобрать только доходы, расходы или импульсивные траты.',
        benefit: 'Удобно просматривать историю трат и сразу удалять случайные записи.',
        icon: ListChecks,
      },
    ],
  },
};

interface SectionHelpTourProps {
  isOpen: boolean;
  activeTab: ActiveTab;
  onClose: () => void;
}

export const SectionHelpTour: React.FC<SectionHelpTourProps> = ({
  isOpen,
  activeTab,
  onClose,
}) => {
  const section = SECTION_STEPS[activeTab];

  return (
    <SpotlightTour
      key={activeTab}
      isOpen={isOpen}
      steps={section.steps}
      ariaLabel={`Подсказка по разделу ${section.label}`}
      kickerPrefix={section.label}
      onClose={onClose}
    />
  );
};
