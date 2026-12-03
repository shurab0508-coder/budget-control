import React, { useRef } from 'react';

interface AmountInputProps {
  value: number | '';
  onValueChange: (val: number | '') => void;
  placeholder?: string;
  className?: string;
  id?: string;
  ariaLabel?: string;
}

export function formatSpacedDigits(num: number | ''): string {
  if (num === '' || !Number.isFinite(num)) return '';
  return Math.round(num)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

export const AmountInput: React.FC<AmountInputProps> = ({
  value,
  onValueChange,
  placeholder = '0',
  className = '',
  id,
  ariaLabel,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const formatted = formatSpacedDigits(value);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target;
    const raw = input.value;
    const cursorPos = input.selectionStart ?? raw.length;

    // Count how many digits existed before the cursor
    const digitsBeforeCursor = raw.slice(0, cursorPos).replace(/\D/g, '').length;

    const digitsOnly = raw.replace(/\D/g, '');
    if (digitsOnly === '') {
      onValueChange('');
      return;
    }

    // Limit to 10 digits (~9.9 billion) to avoid float precision issues
    const clampedDigits = digitsOnly.slice(0, 10);
    const num = Number(clampedDigits);
    onValueChange(Number.isFinite(num) ? num : '');

    // Restore cursor after formatting spaces are applied
    const nextFormatted = formatSpacedDigits(num);
    window.requestAnimationFrame(() => {
      const el = inputRef.current;
      if (!el) return;
      let seenDigits = 0;
      let targetPos = nextFormatted.length;
      for (let i = 0; i < nextFormatted.length; i++) {
        if (/\d/.test(nextFormatted[i])) {
          seenDigits++;
        }
        if (seenDigits === digitsBeforeCursor) {
          targetPos = i + 1;
          break;
        }
      }
      if (digitsBeforeCursor === 0) targetPos = 0;
      el.setSelectionRange(targetPos, targetPos);
    });
  };

  return (
    <input
      ref={inputRef}
      id={id}
      type="text"
      inputMode="numeric"
      aria-label={ariaLabel}
      placeholder={placeholder}
      value={formatted}
      onChange={handleChange}
      className={className}
    />
  );
};
