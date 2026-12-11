import React from 'react';

/**
 * Geometric Khatamband walnut & brass lattice frieze band.
 * Inspired by traditional Kashmiri cedar ceiling carpentry (Khatamband).
 */
export function KhatambandFrieze({
  className = '',
  tone = 'dark',
}: {
  className?: string;
  tone?: 'dark' | 'light';
}) {
  const strokeColor = tone === 'dark' ? '#E3A41B' : '#B90E2E';
  const accentColor = tone === 'dark' ? '#E3A41B' : '#B90E2E';

  return (
    <div
      aria-hidden="true"
      className={`w-full overflow-hidden select-none pointer-events-none ${className}`}
    >
      <svg
        viewBox="0 0 1200 20"
        preserveAspectRatio="none"
        className="w-full h-3.5 sm:h-4 block"
      >
        <defs>
          <pattern
            id={`khatamband-${tone}`}
            width="40"
            height="20"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M0 10 L10 2 L20 10 L30 2 L40 10 L30 18 L20 10 L10 18 Z"
              fill="none"
              stroke={strokeColor}
              strokeOpacity={tone === 'dark' ? '0.68' : '0.48'}
              strokeWidth="1.1"
            />
            <path
              d="M5 10 L10 6 L15 10 L10 14 Z M25 10 L30 6 L35 10 L30 14 Z"
              fill={accentColor}
              fillOpacity={tone === 'dark' ? '0.78' : '0.52'}
            />
            <line
              x1="0"
              y1="1.5"
              x2="40"
              y2="1.5"
              stroke={strokeColor}
              strokeOpacity="0.35"
              strokeWidth="0.7"
            />
            <line
              x1="0"
              y1="18.5"
              x2="40"
              y2="18.5"
              stroke={strokeColor}
              strokeOpacity="0.35"
              strokeWidth="0.7"
            />
          </pattern>
        </defs>
        <rect width="1200" height="20" fill={`url(#khatamband-${tone})`} />
      </svg>
    </div>
  );
}

/**
 * Kashmiri Chinar leaf (Platanus orientalis) + Saffron crocus ornamental centerpiece
 * framed by delicate Sozni embroidery curves.
 */
export function SozniPaisleyDivider({
  className = '',
  label,
}: {
  className?: string;
  label?: string;
}) {
  return (
    <div
      className={`flex items-center justify-center gap-3 sm:gap-5 select-none ${className}`}
      aria-hidden={label ? undefined : true}
    >
      <div className="flex-1 h-px bg-gradient-to-r from-transparent via-[#F3D5DB] to-[#B90E2E]/70" />

      <div className="flex items-center gap-2.5 text-[#B90E2E] shrink-0">
        {/* Left Boteh / Paisley curl */}
        <svg
          width="24"
          height="16"
          viewBox="0 0 24 16"
          fill="none"
          aria-hidden="true"
          className="text-[#B90E2E]"
        >
          <path
            d="M22 8C16 8 14 2 8 3C4 3.7 2 6.8 3.5 9.8C5 12.6 9.5 13.5 12.5 11.2C14.8 9.5 13.5 6.8 11 7.2"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
          />
          <circle cx="8" cy="8" r="1.2" fill="#E3A41B" />
        </svg>

        {/* Central Chinar Leaf & Crocus Crest */}
        <div className="flex items-center gap-2">
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className="text-[#B90E2E]"
          >
            <path
              d="M12 2.5L13.7 7.4L18.4 5.5L16.3 10.2L21 11.7L16.2 14.1L17.4 18.2L12.7 15.8L12 21.5L11.3 15.8L6.6 18.2L7.8 14.1L3 11.7L7.7 10.2L5.6 5.5L10.3 7.4L12 2.5Z"
              fill="#B90E2E"
              fillOpacity="0.12"
              stroke="currentColor"
              strokeWidth="1.25"
              strokeLinejoin="round"
            />
            <line
              x1="12"
              y1="9"
              x2="12"
              y2="21.5"
              stroke="#B90E2E"
              strokeWidth="1.1"
              strokeLinecap="round"
            />
          </svg>
          {label && (
            <span className="font-display text-xs sm:text-sm font-semibold uppercase tracking-[0.22em] text-[#8E0921] whitespace-nowrap">
              {label}
            </span>
          )}
        </div>

        {/* Right Boteh / Paisley curl (mirrored) */}
        <svg
          width="24"
          height="16"
          viewBox="0 0 24 16"
          fill="none"
          aria-hidden="true"
          className="text-[#B90E2E] scale-x-[-1]"
        >
          <path
            d="M22 8C16 8 14 2 8 3C4 3.7 2 6.8 3.5 9.8C5 12.6 9.5 13.5 12.5 11.2C14.8 9.5 13.5 6.8 11 7.2"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
          />
          <circle cx="8" cy="8" r="1.2" fill="#E3A41B" />
        </svg>
      </div>

      <div className="flex-1 h-px bg-gradient-to-l from-transparent via-[#F3D5DB] to-[#B90E2E]/70" />
    </div>
  );
}

/**
 * Subtle Kashmiri Chinar leaf inline glyph for heritage section kickers & titles.
 */
export function ChinarGlyph({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M12 2L13.9 7.2L18.8 5.2L16.5 10.1L21.5 11.8L16.4 14.3L17.6 18.6L12.7 16L12 22L11.3 16L6.4 18.6L7.6 14.3L2.5 11.8L7.5 10.1L5.2 5.2L10.1 7.2L12 2Z"
        fill="currentColor"
        fillOpacity="0.16"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Delicate Pinjrakari / Kashmiri Arch corner filigree for hero frames & ritual banners.
 */
export function PinjrakariCorner({
  position = 'top-left',
  className = '',
}: {
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  className?: string;
}) {
  const rotation =
    position === 'top-right'
      ? 'rotate-90'
      : position === 'bottom-right'
      ? 'rotate-180'
      : position === 'bottom-left'
      ? '-rotate-90'
      : '';

  return (
    <svg
      width="44"
      height="44"
      viewBox="0 0 44 44"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none ${rotation} ${className}`}
    >
      <path
        d="M2 38V14C2 7.37258 7.37258 2 14 2H38"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeOpacity="0.7"
      />
      <path
        d="M7 30V14C7 10.134 10.134 7 14 7H30"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeOpacity="0.45"
      />
      <path
        d="M12 12L17 12L12 17Z"
        fill="currentColor"
        fillOpacity="0.55"
      />
      <circle cx="6.5" cy="6.5" r="1.4" fill="currentColor" fillOpacity="0.75" />
    </svg>
  );
}
