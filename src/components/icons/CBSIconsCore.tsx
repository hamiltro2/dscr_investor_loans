import React from 'react';

export interface CBSIconProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number | string;
}

export type LucideIcon = React.FC<CBSIconProps>;

const base = (size?: number | string, className?: string) => ({
  width: size ?? undefined,
  height: size ?? undefined,
  className: className ?? 'w-5 h-5',
});

/**
 * CAPITAL BRIDGE SOLUTIONS — PROPRIETARY DUAL-TONE ARCHITECTURAL ICON SYSTEM (CORE SET)
 * Signature DNA: Chamfered fintech geometry, luminous dual-tone accent planes (fillOpacity 0.16–0.22),
 * architectural bridge-arch motifs, and 1.8px optical strokes.
 */

export const TrendingUp: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <path d="M3 18L9.2 11.8L13 15.2L20.5 7.5V18H3Z" fill="currentColor" fillOpacity="0.14" />
    <path d="M3 17.5L9.2 11.3L13 14.8L20.5 7" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M15.5 7H20.5V12" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="9.2" cy="11.3" r="1.4" fill="currentColor" />
  </svg>
);

export const TrendingDown: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <path d="M3 6.5L9.2 12.7L13 9.2L20.5 17V6.5H3Z" fill="currentColor" fillOpacity="0.14" />
    <path d="M3 6.5L9.2 12.7L13 9.2L20.5 17" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M15.5 17H20.5V12" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="9.2" cy="12.7" r="1.4" fill="currentColor" />
  </svg>
);

export const ArrowRight: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <path d="M4.5 12H19" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
    <path d="M13.5 6.5L19.5 12L13.5 17.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="4.5" cy="12" r="1.15" fill="currentColor" />
  </svg>
);

export const ArrowLeft: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <path d="M19.5 12H5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
    <path d="M10.5 6.5L4.5 12L10.5 17.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="19.5" cy="12" r="1.15" fill="currentColor" />
  </svg>
);

export const ArrowUpRight: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <path d="M6.5 17.5L17.5 6.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
    <path d="M9 6.5H17.5V15" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="6.5" cy="17.5" r="1.15" fill="currentColor" />
  </svg>
);

export const ArrowLeftRight: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <path d="M4.5 8.5H19.5M19.5 8.5L15.8 5M19.5 8.5L15.8 12" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M19.5 15.5H4.5M4.5 15.5L8.2 12M4.5 15.5L8.2 19" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** Chamfered octagonal institutional verification seal */
export const CheckCircle: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <path d="M8.5 3H15.5L21 8.5V15.5L15.5 21H8.5L3 15.5V8.5L8.5 3Z" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
    <path d="M8.5 12.2L11 14.7L15.8 9.6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const CheckCircle2: LucideIcon = CheckCircle;

export const Check: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <path d="M5 12.5L9.8 17.2L19.2 7.2" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** Institutional faceted capital medallion */
export const DollarSign: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <path d="M12 2.5L20 7.2V16.8L12 21.5L4 16.8V7.2L12 2.5Z" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M12 6.5V17.5M14.8 9.2C14.8 8 13.5 7.4 12 7.4C10.4 7.4 9.3 8.1 9.3 9.3C9.3 11.7 15 11.1 15 14.3C15 15.6 13.7 16.4 12 16.4C10.3 16.4 9.1 15.7 9 14.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
  </svg>
);

export const BadgeDollarSign: LucideIcon = DollarSign;

export const Phone: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <path
      d="M6.2 3.8H9.8L11.2 8.1L8.9 9.7C10.1 12.1 11.9 13.9 14.3 15.1L15.9 12.8L20.2 14.2V17.8C20.2 19.1 19.1 20.2 17.8 20.2C10.1 19.7 4.3 13.9 3.8 6.2C3.8 4.9 4.9 3.8 6.2 3.8Z"
      fill="currentColor"
      fillOpacity="0.16"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinejoin="round"
    />
    <path d="M14.5 5.2A5.3 5.3 0 0 1 18.8 9.5" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" />
  </svg>
);

export const PhoneOff: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <path
      d="M10.5 6.8L9.8 3.8H6.2C4.9 3.8 3.8 4.9 3.8 6.2C4.1 10.6 6.2 14.5 9.4 17.1M13.5 19.2C14.8 19.8 16.3 20.1 17.8 20.2C19.1 20.2 20.2 19.1 20.2 17.8V14.2L15.9 12.8L14.8 14.3"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path d="M3.5 20.5L20.5 3.5" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" />
  </svg>
);

/** Bespoke DSCR Fintech Terminal Calculator */
export const Calculator: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <rect x="4" y="2.8" width="16" height="18.4" rx="3" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeWidth="1.75" />
    <rect x="7" y="5.8" width="10" height="3.6" rx="1" fill="currentColor" fillOpacity="0.3" stroke="currentColor" strokeWidth="1.4" />
    <path d="M8 13H9.5M11.8 13H13.3M15.5 13H17M8 16.2H9.5M11.8 16.2H13.3M15.5 16.2H17M8 18.6H13.3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

/** Coastal Precision Location Beacon */
export const MapPin: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <path d="M12 2.8C7.9 2.8 4.6 6.1 4.6 10.2C4.6 15.4 12 21.2 12 21.2C12 21.2 19.4 15.4 19.4 10.2C19.4 6.1 16.1 2.8 12 2.8Z" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
    <circle cx="12" cy="10" r="2.7" fill="currentColor" />
  </svg>
);

/** Architectural Residence with CBS Bridge Arch Doorway */
export const Home: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <path d="M4.5 10.2L12 3.8L19.5 10.2V19.8C19.5 20.5 19 21 18.3 21H5.7C5 21 4.5 20.5 4.5 19.8V10.2Z" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
    <path d="M2.8 11.2L12 3.5L21.2 11.2" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M9.5 21V15.8C9.5 14.4 10.6 13.3 12 13.3C13.4 13.3 14.5 14.4 14.5 15.8V21" stroke="currentColor" strokeWidth="1.75" />
  </svg>
);

/** Precision Chrono Velocity Clock */
export const Clock: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <circle cx="12" cy="12.5" r="8.5" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.75" />
    <path d="M12 7.8V12.5L15.4 14.5M9.5 2.5H14.5" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** Signature CBS Bridge-Crest Vault Shield */
export const Shield: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <path d="M12 2.5L20 5.8V11.8C20 16.9 16.5 20.6 12 22C7.5 20.6 4 16.9 4 11.8V5.8L12 2.5Z" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
    <path d="M7.5 13.8C9.2 10.6 10.8 9.8 12 9.8C13.2 9.8 14.8 10.6 16.5 13.8M7.5 13.8H16.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

export const ShieldCheck: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <path d="M12 2.5L20 5.8V11.8C20 16.9 16.5 20.6 12 22C7.5 20.6 4 16.9 4 11.8V5.8L12 2.5Z" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
    <path d="M8.8 12.2L11 14.4L15.5 9.7" stroke="currentColor" strokeWidth="1.95" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** Architectural Commercial / Multi-Family Skyline */
export const Building2: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <path d="M4 20.5V7.5L11.5 3.5V20.5M11.5 10.5H19.5V20.5M2.5 20.5H21.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    <rect x="4.7" y="8" width="6.2" height="12" fill="currentColor" fillOpacity="0.16" />
    <rect x="12.2" y="11.2" width="6.6" height="8.8" fill="currentColor" fillOpacity="0.1" />
    <path d="M7.5 10.5H8.5M7.5 13.8H8.5M7.5 17H8.5M15 14H16M15 17H16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

export const Building: LucideIcon = Building2;

export const AlertCircle: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <path d="M8.5 3H15.5L21 8.5V15.5L15.5 21H8.5L3 15.5V8.5L8.5 3Z" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
    <path d="M12 8V12.8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    <circle cx="12" cy="16.2" r="1.1" fill="currentColor" />
  </svg>
);

export const AlertOctagon: LucideIcon = AlertCircle;

export const AlertTriangle: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <path d="M10.5 4.2L2.8 18C2.2 19.1 3 20.5 4.3 20.5H19.7C21 20.5 21.8 19.1 21.2 18L13.5 4.2C12.8 3 11.2 3 10.5 4.2Z" fill="currentColor" fillOpacity="0.15" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
    <path d="M12 9.5V13.8" stroke="currentColor" strokeWidth="1.95" strokeLinecap="round" />
    <circle cx="12" cy="17" r="1.05" fill="currentColor" />
  </svg>
);

export const Target: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <circle cx="12" cy="12" r="9" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeWidth="1.75" />
    <circle cx="12" cy="12" r="5" stroke="currentColor" strokeWidth="1.65" />
    <circle cx="12" cy="12" r="1.8" fill="currentColor" />
    <path d="M12 1.8V4.2M12 19.8V22.2M1.8 12H4.2M19.8 12H22.2" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" />
  </svg>
);

export const Users: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <circle cx="9.2" cy="8.2" r="3.2" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="1.75" />
    <circle cx="16.5" cy="9.2" r="2.5" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeWidth="1.65" />
    <path d="M3.5 19.5C3.5 16.2 6 14 9.2 14C12.4 14 14.9 16.2 14.9 19.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    <path d="M15.2 14.3C17.8 14.4 20.5 16.1 21 19.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
  </svg>
);

export const User: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <circle cx="12" cy="8" r="3.8" fill="currentColor" fillOpacity="0.18" stroke="currentColor" strokeWidth="1.75" />
    <path d="M5 20C5 16.4 8.1 14 12 14C15.9 14 19 16.4 19 20" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
  </svg>
);

export const XCircle: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <path d="M8.5 3H15.5L21 8.5V15.5L15.5 21H8.5L3 15.5V8.5L8.5 3Z" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
    <path d="M9.2 9.2L14.8 14.8M14.8 9.2L9.2 14.8" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
  </svg>
);

export const X: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <path d="M6 6L18 18M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export const XMarkIcon: LucideIcon = X;

export const FileText: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <path d="M6 3.5C6 2.95 6.45 2.5 7 2.5H14.5L19 7V20.5C19 21.05 18.55 21.5 18 21.5H7C6.45 21.5 6 21.05 6 20.5V3.5Z" fill="currentColor" fillOpacity="0.13" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
    <path d="M14 2.5V7.5H19M9 11.5H16M9 15H16M9 18.2H13" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const FileCheck: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <path d="M6 3.5C6 2.95 6.45 2.5 7 2.5H14.5L19 7V20.5C19 21.05 18.55 21.5 18 21.5H7C6.45 21.5 6 21.05 6 20.5V3.5Z" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
    <path d="M14 2.5V7.5H19M9.2 14.5L11.2 16.5L15.4 12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const FileX: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <path d="M6 3.5C6 2.95 6.45 2.5 7 2.5H14.5L19 7V20.5C19 21.05 18.55 21.5 18 21.5H7C6.45 21.5 6 21.05 6 20.5V3.5Z" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
    <path d="M14 2.5V7.5H19M10 12.2L15 17.2M15 12.2L10 17.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const Zap: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <path d="M13.5 2.5L5.2 13.2H11.6L10.5 21.5L18.8 10.8H12.4L13.5 2.5Z" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
  </svg>
);

export const Star: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <path d="M12 2.8L14.8 8.6L21.2 9.4L16.5 13.8L17.7 20.2L12 17.1L6.3 20.2L7.5 13.8L2.8 9.4L9.2 8.6L12 2.8Z" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
  </svg>
);

export const Award: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <circle cx="12" cy="9.2" r="5.8" fill="currentColor" fillOpacity="0.18" stroke="currentColor" strokeWidth="1.75" />
    <path d="M8.8 14.2L7.5 21.2L12 18.8L16.5 21.2L15.2 14.2" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="12" cy="9.2" r="2" fill="currentColor" />
  </svg>
);

export const Calendar: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <rect x="3.5" y="5" width="17" height="15.5" rx="2.8" fill="currentColor" fillOpacity="0.13" stroke="currentColor" strokeWidth="1.75" />
    <path d="M3.5 9.8H20.5M8 2.8V6.2M16 2.8V6.2M8.5 14H10.5M13.5 14H15.5M8.5 17.2H10.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
  </svg>
);

export const Mail: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <rect x="3" y="5" width="18" height="14" rx="2.8" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.75" />
    <path d="M3.8 7.5L12 13L20.2 7.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const Percent: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <circle cx="7.5" cy="7.5" r="2.6" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="1.75" />
    <circle cx="16.5" cy="16.5" r="2.6" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="1.75" />
    <path d="M18.5 5.5L5.5 18.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
  </svg>
);

export const Lock: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <rect x="4.5" y="10.5" width="15" height="10.5" rx="2.8" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.75" />
    <path d="M8 10.5V7.2C8 4.9 9.8 3.2 12 3.2C14.2 3.2 16 4.9 16 7.2V10.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    <circle cx="12" cy="15.7" r="1.4" fill="currentColor" />
  </svg>
);

export const Layers: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <path d="M3.5 8.8L12 4L20.5 8.8L12 13.6L3.5 8.8Z" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
    <path d="M3.5 13L12 17.8L20.5 13" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M3.5 17L12 21.2L20.5 17" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.7" />
  </svg>
);

export const BarChart: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <rect x="4" y="13" width="3.8" height="7.5" rx="1.2" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="1.65" />
    <rect x="10.1" y="9" width="3.8" height="11.5" rx="1.2" fill="currentColor" fillOpacity="0.3" stroke="currentColor" strokeWidth="1.65" />
    <rect x="16.2" y="4.5" width="3.8" height="16" rx="1.2" fill="currentColor" fillOpacity="0.42" stroke="currentColor" strokeWidth="1.65" />
  </svg>
);

export const BarChart3: LucideIcon = BarChart;
