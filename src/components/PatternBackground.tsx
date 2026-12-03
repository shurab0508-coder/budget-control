import React from 'react';

export const PatternBackground: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Light mode SVG pattern: clean, calm sage-emerald contours without harsh white halo */}
      <svg
        className="h-full w-full dark:hidden"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id="fintech-pattern-light"
            width="200"
            height="195"
            patternUnits="userSpaceOnUse"
          >
            <g
              fill="none"
              stroke="#19634A"
              strokeOpacity="0.085"
              strokeWidth="1.45"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {/* 1. Монета (Coin) */}
              <g transform="translate(14 14) rotate(-8)">
                <circle cx="13" cy="13" r="10" />
                <circle cx="13" cy="13" r="6.5" />
                <path d="M11.4 9.6v6.8M11.4 9.6h2.8a2 2 0 0 1 0 4H10.5M10.5 15.2h3.2" />
              </g>

              {/* 2. Копилка (Piggy bank) */}
              <g transform="translate(82 12) rotate(6)">
                <path d="M5 15c0-4.2 3.8-7.5 8.5-7.5 3.8 0 7 2 8 5h2.5v4.2h-2c-.5 1.7-1.7 3-3 3.8V22h-2.5v-1.4c-.8.2-1.7.3-2.6.3s-1.7-.1-2.5-.3V22H8.8v-2c-2-1-3.8-3-3.8-5Z" />
                <path d="M11.8 7.8c.9-.4 2.1-.4 3.4 0" />
                <circle cx="18.6" cy="13" r="0.7" />
                <path d="M5 13.4c-1.5-.3-2-1.2-1.6-2.1" />
              </g>

              {/* 3. Стакан кофе (Coffee cup) */}
              <g transform="translate(154 14) rotate(10)">
                <path d="M6.5 8.5h13l-1.7 15H8.2l-1.7-15Z" />
                <path d="M5 8.5h16l-1.2-3H6.2L5 8.5Z" />
                <path d="M8.5 3.2h9" />
                <path d="M7.5 13.8h11M8 18.5h10" />
              </g>

              {/* 4. Чек (Receipt) */}
              <g transform="translate(18 78) rotate(-7)">
                <path d="M5.5 3.5h13.5v19l-2.2-1.6-2.3 1.6-2.2-1.6-2.2 1.6-2.3-1.6-2.3 1.6v-19Z" />
                <path d="M8.8 8.2h6.8M8.8 12h6.8M8.8 15.8h4.2" />
              </g>

              {/* 5. Кошелёк (Wallet) */}
              <g transform="translate(86 78) rotate(5)">
                <rect x="2.5" y="6.5" width="21" height="15" rx="2.6" />
                <path d="M16.2 11.8h7.3v4.6h-7.3a2.3 2.3 0 0 1 0-4.6Z" />
                <circle cx="18.4" cy="14.1" r="0.7" />
                <path d="M6.5 6.5V4.8A1.7 1.7 0 0 1 8.2 3.1h9.8" />
              </g>

              {/* 6. График роста (Growth chart) */}
              <g transform="translate(154 78) rotate(-6)">
                <path d="M3.5 21h19" />
                <path d="M5.5 17.2l5.2-5.2 3.4 3.4 7-8.4" />
                <path d="M17 7h4.2v4.2" />
              </g>

              {/* 7. Цель (Target) */}
              <g transform="translate(16 142) rotate(4)">
                <circle cx="13" cy="13" r="9.5" />
                <circle cx="13" cy="13" r="5.5" />
                <circle cx="13" cy="13" r="1.8" />
              </g>

              {/* 8. Купюра (Banknote) */}
              <g transform="translate(84 142) rotate(-5)">
                <rect x="2" y="5.5" width="24" height="14.5" rx="2.3" />
                <circle cx="14" cy="12.8" r="3.2" />
                <path d="M5.8 9.2v0.01M22.2 16.4v0.01M5.8 16.4v0.01M22.2 9.2v0.01" />
              </g>

              {/* 9. Щит / Защита (Shield) */}
              <g transform="translate(154 142) rotate(7)">
                <path d="M13 3.2l8.5 3.4v6c0 5.5-3.6 9.6-8.5 11-4.9-1.4-8.5-5.5-8.5-11v-6L13 3.2Z" />
                <path d="M9.8 13.4l2.4 2.4 4.5-4.8" />
              </g>
            </g>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#fintech-pattern-light)" />
      </svg>

      {/* Dark mode SVG pattern: denser 9-icon grid with soft ambient glow halo */}
      <svg
        className="hidden h-full w-full dark:block"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <g
            id="dark-fintech-icons"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {/* 1. Монета (Coin) */}
            <g transform="translate(12 12) rotate(-8)">
              <circle cx="13" cy="13" r="10" />
              <circle cx="13" cy="13" r="6.5" />
              <path d="M11.4 9.6v6.8M11.4 9.6h2.8a2 2 0 0 1 0 4H10.5M10.5 15.2h3.2" />
            </g>

            {/* 2. Купюра (Banknote) */}
            <g transform="translate(74 12) rotate(7)">
              <rect x="2" y="5.5" width="24" height="14.5" rx="2.3" />
              <circle cx="14" cy="12.8" r="3.2" />
              <path d="M5.8 9.2v0.01M22.2 16.4v0.01M5.8 16.4v0.01M22.2 9.2v0.01" />
            </g>

            {/* 3. Стакан кофе (Coffee cup) */}
            <g transform="translate(142 12) rotate(11)">
              <path d="M6.5 8.5h13l-1.7 15H8.2l-1.7-15Z" />
              <path d="M5 8.5h16l-1.2-3H6.2L5 8.5Z" />
              <path d="M8.5 3.2h9" />
              <path d="M7.5 13.8h11M8 18.5h10" />
            </g>

            {/* 4. Копилка (Piggy bank) */}
            <g transform="translate(14 72) rotate(-6)">
              <path d="M5 15c0-4.2 3.8-7.5 8.5-7.5 3.8 0 7 2 8 5h2.5v4.2h-2c-.5 1.7-1.7 3-3 3.8V22h-2.5v-1.4c-.8.2-1.7.3-2.6.3s-1.7-.1-2.5-.3V22H8.8v-2c-2-1-3.8-3-3.8-5Z" />
              <path d="M11.8 7.8c.9-.4 2.1-.4 3.4 0" />
              <circle cx="18.6" cy="13" r="0.7" />
              <path d="M5 13.4c-1.5-.3-2-1.2-1.6-2.1" />
            </g>

            {/* 5. Кошелёк (Wallet) */}
            <g transform="translate(78 72) rotate(5)">
              <rect x="2.5" y="6.5" width="21" height="15" rx="2.6" />
              <path d="M16.2 11.8h7.3v4.6h-7.3a2.3 2.3 0 0 1 0-4.6Z" />
              <circle cx="18.4" cy="14.1" r="0.7" />
              <path d="M6.5 6.5V4.8A1.7 1.7 0 0 1 8.2 3.1h9.8" />
            </g>

            {/* 6. Чек (Receipt) */}
            <g transform="translate(144 74) rotate(-8)">
              <path d="M5.5 3.5h13.5v19l-2.2-1.6-2.3 1.6-2.2-1.6-2.2 1.6-2.3-1.6-2.3 1.6v-19Z" />
              <path d="M8.8 8.2h6.8M8.8 12h6.8M8.8 15.8h4.2" />
            </g>

            {/* 7. График роста (Growth chart) */}
            <g transform="translate(14 134) rotate(-5)">
              <path d="M3.5 21h19" />
              <path d="M5.5 17.2l5.2-5.2 3.4 3.4 7-8.4" />
              <path d="M17 7h4.2v4.2" />
            </g>

            {/* 8. Щит (Shield) */}
            <g transform="translate(78 132) rotate(6)">
              <path d="M13 3.2l8.5 3.4v6c0 5.5-3.6 9.6-8.5 11-4.9-1.4-8.5-5.5-8.5-11v-6L13 3.2Z" />
              <path d="M9.8 13.4l2.4 2.4 4.5-4.8" />
            </g>

            {/* 9. Банковская карта (Card) */}
            <g transform="translate(140 134) rotate(-7)">
              <rect x="2" y="5" width="24" height="16" rx="2.6" />
              <path d="M2 10h24" />
              <path d="M6 16h5M15 16h4" />
            </g>
          </g>

          <pattern
            id="fintech-pattern-dark"
            width="190"
            height="184"
            patternUnits="userSpaceOnUse"
          >
            {/* Soft ambient glow behind contours */}
            <use
              href="#dark-fintech-icons"
              stroke="#34D399"
              strokeOpacity="0.065"
              strokeWidth="4.4"
            />
            {/* Crisp visible emerald-mint contour */}
            <use
              href="#dark-fintech-icons"
              stroke="#A7F3D0"
              strokeOpacity="0.125"
              strokeWidth="1.5"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#fintech-pattern-dark)" />
      </svg>
    </div>
  );
};
