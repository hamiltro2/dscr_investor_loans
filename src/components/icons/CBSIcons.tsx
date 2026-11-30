import React from 'react';

interface IconProps extends React.SVGProps<SVGSVGElement> {
  className?: string;
}

/**
 * Bespoke dual-tone architectural & fintech icon suite crafted exclusively for Capital Bridge Solutions.
 * Designed on a 32x32 precision optical grid with luminous accent planes and crisp 1.75px strokes.
 */

/** 1. Signature Suspension Bridge + Shield (Capital Bridge Authority Mark) */
export function BridgeVaultIcon({ className = 'w-7 h-7', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} {...props}>
      <path
        d="M16 3L27 7.5V15.5C27 22.3 22.2 27.6 16 29.5C9.8 27.6 5 22.3 5 15.5V7.5L16 3Z"
        fill="currentColor"
        fillOpacity="0.14"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path
        d="M8.5 18.5C11 13.5 13.5 12 16 12C18.5 12 21 13.5 23.5 18.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <path
        d="M8 18.5H24M12 14.5V18.5M16 12V18.5M20 14.5V18.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle cx="16" cy="9.25" r="1.4" fill="currentColor" />
    </svg>
  );
}

/** 2. Precision Chrono Kinetic Ring (7-10 Business Day Closings) */
export function VelocityClockIcon({ className = 'w-7 h-7', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} {...props}>
      <circle cx="16" cy="17" r="10.5" fill="currentColor" fillOpacity="0.12" />
      <path
        d="M16 6.5A10.5 10.5 0 1 1 6.4 12.8"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M16 11.5V17L20 19.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13 3.5H19M4.5 9.5H9.5M3 13.5H7"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** 3. DSCR Yield Bars + Cash-Flow Arc */
export function YieldChartIcon({ className = 'w-7 h-7', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} {...props}>
      <rect x="5" y="18" width="4.5" height="9" rx="1.5" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="1.6" />
      <rect x="13.75" y="13.5" width="4.5" height="13.5" rx="1.5" fill="currentColor" fillOpacity="0.32" stroke="currentColor" strokeWidth="1.6" />
      <rect x="22.5" y="9" width="4.5" height="18" rx="1.5" fill="currentColor" fillOpacity="0.45" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M6.5 13C11.5 11.5 16.5 8.5 24 4.5M24 4.5H19.5M24 4.5V8.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** 4. No-Tax-Return Document Shield (Asset-Based Qualification) */
export function NoDocShieldIcon({ className = 'w-7 h-7', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} {...props}>
      <path
        d="M8 5.5C8 4.67 8.67 4 9.5 4H18.5L24 9.5V25.5C24 26.33 23.33 27 22.5 27H9.5C8.67 27 8 26.33 8 25.5V5.5Z"
        fill="currentColor"
        fillOpacity="0.12"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path d="M18 4V10H24" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
      <path d="M11.5 14H17M11.5 18H15" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" />
      <circle cx="21.5" cy="21.5" r="5.5" fill="#10B981" stroke="#060B16" strokeWidth="1.5" />
      <path d="M19.2 21.5L20.8 23.1L23.9 19.9" stroke="#FFFFFF" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** 5. Equity Stack & Vault Key (2nd-Lien & NOD Equity Rescue) */
export function EquityLockIcon({ className = 'w-7 h-7', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} {...props}>
      <path
        d="M4.5 11.5L16 5.5L27.5 11.5L16 17.5L4.5 11.5Z"
        fill="currentColor"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path
        d="M4.5 16.5L16 22.5L27.5 16.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4.5 21.5L16 27.5L27.5 21.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeOpacity="0.65"
      />
      <circle cx="16" cy="11.5" r="2" fill="currentColor" />
    </svg>
  );
}

/** 6. Multi-Property Portfolio Skyline + Master Key */
export function PortfolioKeyIcon({ className = 'w-7 h-7', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} {...props}>
      <path
        d="M5 27V11L13 6V27M13 14H22V27M22 18H27V27M3.5 27H28.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="5.8" y="11.5" width="6.5" height="15" fill="currentColor" fillOpacity="0.16" />
      <rect x="13.8" y="14.8" width="7.5" height="11.7" fill="currentColor" fillOpacity="0.1" />
      <path d="M8.5 14H9.5M8.5 18H9.5M8.5 22H9.5M17 18H18M17 22H18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

/** 7. Saturday / 6-Day Horizon Desk */
export function WeekendDeskIcon({ className = 'w-7 h-7', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} {...props}>
      <rect x="4.5" y="7" width="23" height="20" rx="3.5" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeWidth="1.75" />
      <path d="M4.5 13H27.5M10.5 4.5V8.5M21.5 4.5V8.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
      <path d="M11 21.5A5 5 0 0 1 21 21.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
      <path d="M16 15.5V16.8M9.5 21.5H22.5" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" />
    </svg>
  );
}

/** 8. Custom Acoustic Waveform Orb for Cap AI */
export function CapVoiceWaveIcon({ className = 'w-5 h-5', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} {...props}>
      <rect x="2" y="2" width="20" height="20" rx="6" fill="currentColor" fillOpacity="0.16" />
      <path
        d="M6.5 10V14M9.5 7.5V16.5M12.5 5.5V18.5M15.5 8.5V15.5M18.5 10.5V13.5"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** 9. Precision Diamond Prism (0.75% Low-Point Transparent Pricing) */
export function TransparentPointsIcon({ className = 'w-7 h-7', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} {...props}>
      <path
        d="M9 6.5H23L28 13L16 26.5L4 13L9 6.5Z"
        fill="currentColor"
        fillOpacity="0.14"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path d="M4.5 13H27.5M16 26.5L11.5 13L14 6.5M16 26.5L20.5 13L18 6.5" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

/** 10. Direct 1-on-1 Investor Advisory Node */
export function DirectAdvisorIcon({ className = 'w-7 h-7', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} {...props}>
      <circle cx="11.5" cy="11" r="4" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="1.75" />
      <circle cx="21.5" cy="12" r="3.2" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeWidth="1.65" />
      <path
        d="M4.5 25.5C4.5 21.4 7.6 18.5 11.5 18.5C15.4 18.5 18.5 21.4 18.5 25.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <path
        d="M19 18.8C22.4 18.8 26.5 21 27.5 25.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <path d="M15.8 11.5H17.8" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}

/** 11. California Coastal Precision Beacon */
export function CoastalPinIcon({ className = 'w-6 h-6', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} {...props}>
      <path
        d="M14 3.5C9.3 3.5 5.5 7.2 5.5 11.9C5.5 17.8 14 24.5 14 24.5C14 24.5 22.5 17.8 22.5 11.9C22.5 7.2 18.7 3.5 14 3.5Z"
        fill="currentColor"
        fillOpacity="0.16"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <circle cx="14" cy="11.8" r="3.2" fill="currentColor" />
    </svg>
  );
}

/** 12. Institutional NMLS Verification Crest */
export function VerifiedNmlsBadgeIcon({ className = 'w-5 h-5', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} {...props}>
      <path
        d="M12 2.5L14.6 4.4L17.8 4.4L18.8 7.5L21.4 9.4L20.4 12.5L21.4 15.6L18.8 17.5L17.8 20.6L14.6 20.6L12 22.5L9.4 20.6L6.2 20.6L5.2 17.5L2.6 15.6L3.6 12.5L2.6 9.4L5.2 7.5L6.2 4.4L9.4 4.4L12 2.5Z"
        fill="currentColor"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M8.7 12.5L11 14.8L15.6 10.1" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
