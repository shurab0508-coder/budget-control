import React, { useCallback, useEffect, useRef, useState } from 'react';
import { LocateFixed, X } from 'lucide-react';
import { ActiveTab } from '../types/budget';

export interface TourStep {
  targetId: string;
  tab?: ActiveTab;
  title: string;
  description: string;
  benefit?: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface SpotlightRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

interface SpotlightTourProps {
  isOpen: boolean;
  steps: TourStep[];
  ariaLabel: string;
  kickerPrefix?: string;
  onClose: () => void;
  onNavigateTab?: (tab: ActiveTab) => void;
}

export const SpotlightTour: React.FC<SpotlightTourProps> = ({
  isOpen,
  steps,
  ariaLabel,
  kickerPrefix,
  onClose,
  onNavigateTab,
}) => {
  const [stepIndex, setStepIndex] = useState(0);
  const [rect, setRect] = useState<SpotlightRect | null>(null);
  const [isTargetHiddenByScroll, setIsTargetHiddenByScroll] = useState(false);
  const [viewport, setViewport] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1200,
    h: typeof window !== 'undefined' ? window.innerHeight : 800,
  }));
  const rafRef = useRef<number | null>(null);

  const safeIndex = Math.min(stepIndex, Math.max(0, steps.length - 1));
  const currentStep = steps[safeIndex];

  const measureTarget = useCallback(() => {
    if (!isOpen || !currentStep) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    setViewport({ w: vw, h: vh });

    const el = document.querySelector(`[data-tour-id="${currentStep.targetId}"]`);
    if (!el) {
      setRect(null);
      setIsTargetHiddenByScroll(false);
      return;
    }

    const headerEl = document.querySelector('header');
    const isDesktop = vw >= 768;
    const safeTop =
      isDesktop && headerEl
        ? Math.max(8, Math.round(headerEl.getBoundingClientRect().bottom) + 6)
        : 8;
    const safeBottom = isDesktop ? vh - 8 : vh - 66;

    const r = el.getBoundingClientRect();
    const pad = 6;
    const rawTop = r.top - pad;
    const rawBottom = r.bottom + pad;

    const visibleTop = Math.max(safeTop, rawTop);
    const visibleBottom = Math.min(safeBottom, rawBottom);
    const visibleHeight = visibleBottom - visibleTop;

    if (visibleHeight < 56 || rawTop < safeTop - 28 || rawBottom > safeBottom + 48) {
      setRect(null);
      setIsTargetHiddenByScroll(true);
      return;
    }

    setIsTargetHiddenByScroll(false);
    setRect({
      top: visibleTop,
      left: Math.max(8, r.left - pad),
      width: Math.min(vw - 16, r.width + pad * 2),
      height: visibleHeight,
    });
  }, [isOpen, currentStep]);

  const scrollToTarget = useCallback(() => {
    if (!currentStep) return;
    const el = document.querySelector(`[data-tour-id="${currentStep.targetId}"]`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [currentStep]);

  useEffect(() => {
    if (!isOpen) {
      setStepIndex(0);
      setRect(null);
      setIsTargetHiddenByScroll(false);
      return;
    }
    if (currentStep?.tab && onNavigateTab) {
      onNavigateTab(currentStep.tab);
    }
  }, [isOpen, currentStep?.tab, onNavigateTab]);

  useEffect(() => {
    if (!isOpen) return;

    const scrollTimer = window.setTimeout(() => {
      scrollToTarget();
      measureTarget();
    }, 90);

    const followInterval = window.setInterval(measureTarget, 100);
    const stopFollowTimer = window.setTimeout(() => {
      window.clearInterval(followInterval);
      measureTarget();
    }, 650);

    const scheduleMeasure = () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
      rafRef.current = window.requestAnimationFrame(() => {
        measureTarget();
        rafRef.current = null;
      });
    };

    window.addEventListener('resize', scheduleMeasure);
    window.addEventListener('scroll', scheduleMeasure, { passive: true, capture: true });

    return () => {
      window.clearTimeout(scrollTimer);
      window.clearInterval(followInterval);
      window.clearTimeout(stopFollowTimer);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
      window.removeEventListener('resize', scheduleMeasure);
      window.removeEventListener('scroll', scheduleMeasure, true);
    };
  }, [isOpen, safeIndex, scrollToTarget, measureTarget]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') {
        if (safeIndex < steps.length - 1) setStepIndex((i) => i + 1);
        else onClose();
      }
      if (e.key === 'ArrowLeft' && safeIndex > 0) {
        setStepIndex((i) => i - 1);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, safeIndex, steps.length, onClose]);

  if (!isOpen || !currentStep) return null;

  const StepIcon = currentStep.icon;
  const totalSteps = steps.length;
  const isFirst = safeIndex === 0;
  const isLast = safeIndex === totalSteps - 1;

  const isMobile = viewport.w < 640;
  let cardStyle: React.CSSProperties = {};
  let caretPlacement: 'top' | 'bottom' | 'none' = 'none';

  if (isMobile) {
    const targetCenterY = rect ? rect.top + rect.height / 2 : viewport.h / 2;
    const placeAtTop = rect ? targetCenterY > viewport.h * 0.52 : false;
    cardStyle = placeAtTop
      ? { top: 12, left: 12, right: 12 }
      : { bottom: 14, left: 12, right: 12 };
  } else if (rect) {
    const cardWidth = Math.min(440, viewport.w - 32);
    const spaceBelow = viewport.h - (rect.top + rect.height);
    const spaceAbove = rect.top - 72;

    const clampedLeft = Math.max(
      16,
      Math.min(
        viewport.w - cardWidth - 16,
        rect.left + rect.width / 2 - cardWidth / 2
      )
    );

    if (spaceBelow >= 270) {
      cardStyle = {
        top: Math.min(viewport.h - 280, rect.top + rect.height + 16),
        left: clampedLeft,
        width: cardWidth,
      };
      caretPlacement = 'top';
    } else if (spaceAbove >= 270) {
      cardStyle = {
        bottom: Math.min(viewport.h - 280, viewport.h - rect.top + 16),
        left: clampedLeft,
        width: cardWidth,
      };
      caretPlacement = 'bottom';
    } else {
      cardStyle = {
        bottom: 24,
        left: clampedLeft,
        width: cardWidth,
      };
    }
  } else {
    cardStyle = {
      bottom: 24,
      left: '50%',
      transform: 'translateX(-50%)',
      width: Math.min(440, viewport.w - 32),
    };
  }

  return (
    <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-label={ariaLabel}>
      <div
        className="fixed inset-0 transition-opacity duration-200"
        onClick={onClose}
        style={rect ? undefined : { backgroundColor: 'rgba(7, 15, 12, 0.72)' }}
      />

      {rect && (
        <div
          aria-hidden="true"
          className="fixed rounded-2xl pointer-events-none transition-[top,left,width,height] duration-150 ring-2 ring-[#34D399] shadow-[0_0_0_9999px_rgba(7,15,12,0.72)]"
          style={{
            top: rect.top,
            left: rect.left,
            width: rect.width,
            height: rect.height,
          }}
        />
      )}

      <div
        style={cardStyle}
        onClick={(e) => e.stopPropagation()}
        className="fixed z-[62] rounded-2xl bg-white dark:bg-[#13221D] border border-[#DCE4DE] dark:border-[#29443A] shadow-2xl p-5"
      >
        {caretPlacement === 'top' && (
          <div
            aria-hidden="true"
            className="hidden sm:block absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 rotate-45 bg-white dark:bg-[#13221D] border-l border-t border-[#DCE4DE] dark:border-[#29443A]"
          />
        )}
        {caretPlacement === 'bottom' && (
          <div
            aria-hidden="true"
            className="hidden sm:block absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 rotate-45 bg-white dark:bg-[#13221D] border-r border-b border-[#DCE4DE] dark:border-[#29443A]"
          />
        )}

        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#ECF6F0] dark:bg-[#193B2E] text-[#0F5C43] dark:text-[#34D399] flex items-center justify-center shrink-0">
              <StepIcon className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-medium text-[#0F5C43] dark:text-[#34D399] tabular-nums">
                {kickerPrefix ? `${kickerPrefix} · ` : ''}
                Шаг {safeIndex + 1} из {totalSteps}
              </div>
              <h3 className="font-display text-base font-bold text-[#161B18] dark:text-[#EDF3EF] leading-snug">
                {currentStep.title}
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть подсказку"
            className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[#6B756F] dark:text-[#8E9F96] hover:bg-[#F3F4F1] dark:hover:bg-[#1B3028] transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="mt-3 text-sm text-[#424C46] dark:text-[#C5D2CB] leading-relaxed">
          {currentStep.description}
        </p>

        {currentStep.benefit && (
          <div className="mt-3 rounded-xl bg-[#F4F8F5] dark:bg-[#152D24] px-3 py-2 text-xs text-[#0F4C3A] dark:text-[#A7F3D0] leading-relaxed">
            <span className="font-semibold">Польза: </span>
            <span>{currentStep.benefit}</span>
          </div>
        )}

        {isTargetHiddenByScroll && (
          <button
            type="button"
            onClick={scrollToTarget}
            className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F5C43] dark:text-[#34D399] hover:underline"
          >
            <LocateFixed className="w-3.5 h-3.5" />
            <span>Вернуться к подсвеченному блоку</span>
          </button>
        )}

        <div className="mt-4 flex items-center gap-1.5" aria-hidden="true">
          {steps.map((s, idx) => (
            <span
              key={`${s.targetId}-${idx}`}
              className={`h-1.5 rounded-full transition-all ${
                idx === safeIndex
                  ? 'w-6 bg-[#0F5C43] dark:bg-[#34D399]'
                  : idx < safeIndex
                  ? 'w-2 bg-[#86C7AC] dark:bg-[#2A6F56]'
                  : 'w-2 bg-[#E2E6E3] dark:bg-[#243B32]'
              }`}
            />
          ))}
        </div>

        <div className="mt-4 pt-3 border-t border-[#ECEEEB] dark:border-[#21352E] flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] rounded-xl px-2.5 text-xs font-medium text-[#646F68] dark:text-[#8E9F96] hover:text-[#161B18] dark:hover:text-[#EDF3EF] transition-colors whitespace-nowrap"
          >
            Пропустить
          </button>

          <div className="flex items-center gap-2">
            {!isFirst && (
              <button
                type="button"
                onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
                className="min-h-[40px] rounded-xl border border-[#DCE0DC] dark:border-[#29443A] px-3.5 text-xs font-medium text-[#27302B] dark:text-[#D1DDD6] hover:bg-[#F3F4F1] dark:hover:bg-[#1B3028] transition-colors whitespace-nowrap"
              >
                Назад
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (isLast) onClose();
                else setStepIndex((i) => i + 1);
              }}
              className="min-h-[40px] rounded-xl bg-[#0F5C43] hover:bg-[#0B4734] dark:bg-[#177858] dark:hover:bg-[#126247] px-4 text-xs font-semibold text-white transition-colors whitespace-nowrap tabular-nums"
            >
              {isLast ? 'Готово' : `Далее (шаг ${safeIndex + 1} из ${totalSteps})`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
