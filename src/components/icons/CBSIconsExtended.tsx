import React from 'react';
import type { CBSIconProps, LucideIcon } from './CBSIconsCore';

const base = (size?: number | string, className?: string) => ({
  width: size ?? undefined,
  height: size ?? undefined,
  className: className ?? 'w-5 h-5',
});

/**
 * CAPITAL BRIDGE SOLUTIONS — PROPRIETARY DUAL-TONE ARCHITECTURAL ICON SYSTEM (EXTENDED SET)
 * Completes 100% coverage across every page, calculator, blog guide, voice/chat UI, and Private Deal screen.
 */

export const HelpCircle: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <path d="M8.5 3H15.5L21 8.5V15.5L15.5 21H8.5L3 15.5V8.5L8.5 3Z" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
    <path d="M9.5 9.2C9.8 7.9 10.9 7.2 12.1 7.2C13.6 7.2 14.7 8.1 14.7 9.4C14.7 10.9 12.6 11.4 12.2 12.8V13.3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    <circle cx="12.1" cy="16.5" r="1.05" fill="currentColor" />
  </svg>
);

export const Info: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <path d="M8.5 3H15.5L21 8.5V15.5L15.5 21H8.5L3 15.5V8.5L8.5 3Z" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
    <path d="M12 11V16.2" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
    <circle cx="12" cy="7.8" r="1.05" fill="currentColor" />
  </svg>
);

export const Scale: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <path d="M12 3.5V20.5M7 20.5H17M4.5 7.5H19.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    <path d="M4.5 7.5L2.5 13.5C3.5 14.8 5.5 14.8 6.5 13.5L4.5 7.5Z" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M19.5 7.5L17.5 13.5C18.5 14.8 20.5 14.8 21.5 13.5L19.5 7.5Z" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
  </svg>
);

export const Download: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <path d="M12 3.5V14.5M12 14.5L7.8 10.3M12 14.5L16.2 10.3" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M4 16.5V18.5C4 19.6 4.9 20.5 6 20.5H18C19.1 20.5 20 19.6 20 18.5V16.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

export const MessageCircle: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <path d="M12 3.5C7 3.5 3.2 7 3.2 11.5C3.2 13.6 4 15.5 5.4 16.9L4.2 20.5L8.3 19.2C9.5 19.6 10.7 19.8 12 19.8C17 19.8 20.8 16.2 20.8 11.5C20.8 7 17 3.5 12 3.5Z" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
    <path d="M8.5 11.5H8.6M12 11.5H12.1M15.5 11.5H15.6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
  </svg>
);

export const MessageSquare: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <path d="M4 5.5C4 4.4 4.9 3.5 6 3.5H18C19.1 3.5 20 4.4 20 5.5V15.5C20 16.6 19.1 17.5 18 17.5H9L4.5 21V17.5H6C4.9 17.5 4 16.6 4 15.5V5.5Z" fill="currentColor" fillOpacity="0.15" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
    <path d="M8.5 9.2H15.5M8.5 12.6H13" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
  </svg>
);

export const Hammer: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <path d="M14.2 4.2L19.8 9.8L17.2 12.4L11.6 6.8L14.2 4.2Z" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
    <path d="M13 8.2L4.8 16.4C4 17.2 4 18.4 4.8 19.2C5.6 20 6.8 20 7.6 19.2L15.8 11" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const HardHat: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <path d="M4.5 15.5C4.5 11.2 7.8 7.8 12 7.8C16.2 7.8 19.5 11.2 19.5 15.5" fill="currentColor" fillOpacity="0.18" stroke="currentColor" strokeWidth="1.75" />
    <path d="M10 8V5.5C10 4.9 10.4 4.5 11 4.5H13C13.6 4.5 14 4.9 14 5.5V8M2.8 15.8H21.2C21.2 17.4 19.9 18.5 18.3 18.5H5.7C4.1 18.5 2.8 17.4 2.8 15.8Z" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
  </svg>
);

export const ChevronDown: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <path d="M6.5 9.5L12 15L17.5 9.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const ChevronUp: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <path d="M6.5 14.5L12 9L17.5 14.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const Sparkles: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <path d="M12 3L14.1 9.1L20.2 11.2L14.1 13.3L12 19.4L9.9 13.3L3.8 11.2L9.9 9.1L12 3Z" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
    <path d="M18.5 3.5V6.5M17 5H20" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" />
  </svg>
);

export const Loader2: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="2" strokeOpacity="0.22" />
    <path d="M12 3.5A8.5 8.5 0 0 1 20.5 12" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
  </svg>
);

export const Printer: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <path d="M7 8.5V4H17V8.5M7 16H5C3.9 16 3 15.1 3 14V10.5C3 9.4 3.9 8.5 5 8.5H19C20.1 8.5 21 9.4 21 10.5V14C21 15.1 20.1 16 19 16H17" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
    <rect x="7" y="13.5" width="10" height="6.8" rx="1" fill="currentColor" fillOpacity="0.1" stroke="currentColor" strokeWidth="1.75" />
  </svg>
);

export const RefreshCw: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <path d="M20 6V11H15M4 18V13H9" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M19.2 10.8A7.8 7.8 0 0 0 6.2 6.8M4.8 13.2A7.8 7.8 0 0 0 17.8 17.2" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" />
  </svg>
);

export const RotateCcw: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <path d="M4.5 9.5H9.5V4.5" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M5.2 9.2A7.8 7.8 0 1 1 6.5 17.2" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" />
  </svg>
);

export const Palmtree: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <path d="M12.5 21C12.5 16.5 13 12 11.2 8.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
    <path d="M11.2 8.5C9.2 5.2 5.2 5 3.5 7.2M11.2 8.5C12.5 4.8 16.5 4.5 19.5 6.8M11.2 8.5C8 8.2 5.2 10.2 4.8 12.8M11.2 8.5C14.8 8.2 18 10 19.2 12.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    <path d="M8 21H17" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
  </svg>
);

export const Waves: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <path d="M3 8.5C5 6.8 7 6.8 9 8.5C11 10.2 13 10.2 15 8.5C17 6.8 19 6.8 21 8.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M3 13.5C5 11.8 7 11.8 9 13.5C11 15.2 13 15.2 15 13.5C17 11.8 19 11.8 21 13.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M3 18.2C5 16.8 7 16.8 9 18.2C11 19.6 13 19.6 15 18.2C17 16.8 19 16.8 21 18.2" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeOpacity="0.65" />
  </svg>
);

export const Briefcase: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <rect x="3" y="7.5" width="18" height="12.5" rx="2.5" fill="currentColor" fillOpacity="0.15" stroke="currentColor" strokeWidth="1.75" />
    <path d="M8.5 7.5V5.3C8.5 4.3 9.3 3.5 10.3 3.5H13.7C14.7 3.5 15.5 4.3 15.5 5.3V7.5M3 12.5H21" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
  </svg>
);

export const Mic: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <rect x="8.8" y="3" width="6.4" height="11" rx="3.2" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="1.75" />
    <path d="M5.5 11.5A6.5 6.5 0 0 0 18.5 11.5M12 18V21.2M8.8 21.2H15.2" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
  </svg>
);

export const MicOff: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <path d="M8.8 6.2C8.8 4.4 10.2 3 12 3C13.8 3 15.2 4.4 15.2 6.2V10.5M5.5 11.5A6.5 6.5 0 0 0 15.8 16.8M12 18V21.2M8.8 21.2H15.2" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    <path d="M3.5 20.5L20.5 3.5" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" />
  </svg>
);

export const Volume2: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <path d="M4.5 9.2H8.5L13.5 5V19L8.5 14.8H4.5V9.2Z" fill="currentColor" fillOpacity="0.18" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
    <path d="M16.8 8.8A4.8 4.8 0 0 1 16.8 15.2M19.3 6.2A8.2 8.2 0 0 1 19.3 17.8" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
  </svg>
);

export const VolumeX: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <path d="M4.5 9.2H8.5L13.5 5V19L8.5 14.8H4.5V9.2Z" fill="currentColor" fillOpacity="0.15" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
    <path d="M16.5 9.5L21 14M21 9.5L16.5 14" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" />
  </svg>
);

export const ThumbsUp: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <path d="M7 10.5V20H4.5C3.7 20 3 19.3 3 18.5V12C3 11.2 3.7 10.5 4.5 10.5H7ZM7 10.5L10.8 4C11.9 4 12.8 4.9 12.8 6V9.5H18.4C19.8 9.5 20.8 10.8 20.5 12.2L19.1 18.2C18.8 19.3 17.8 20 16.7 20H7" fill="currentColor" fillOpacity="0.15" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
  </svg>
);

export const Trophy: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <path d="M7 4H17V10C17 12.8 14.8 15 12 15C9.2 15 7 12.8 7 10V4Z" fill="currentColor" fillOpacity="0.18" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
    <path d="M7 6.5H4.5C4.5 9.5 5.5 11.2 7.2 11.5M17 6.5H19.5C19.5 9.5 18.5 11.2 16.8 11.5M12 15V19.5M8.5 20H15.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const Lightbulb: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <path d="M12 3C8.4 3 5.8 5.6 5.8 9C5.8 11.3 7.2 13 8.5 14.4C9 14.9 9.2 15.5 9.2 16.2H14.8C14.8 15.5 15 14.9 15.5 14.4C16.8 13 18.2 11.3 18.2 9C18.2 5.6 15.6 3 12 3Z" fill="currentColor" fillOpacity="0.18" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
    <path d="M9.5 19H14.5M10.5 21.2H13.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
  </svg>
);

export const Receipt: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <path d="M5.5 3.5H18.5V20.5L16 18.8L13.5 20.5L12 19L10.5 20.5L8 18.8L5.5 20.5V3.5Z" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
    <path d="M9 8.5H15M9 12H15M9 15.2H12.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
  </svg>
);

export const Sun: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <circle cx="12" cy="12" r="4.2" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="1.75" />
    <path d="M12 2.8V5M12 19V21.2M2.8 12H5M19 12H21.2M5.5 5.5L7.1 7.1M16.9 16.9L18.5 18.5M18.5 5.5L16.9 7.1M7.1 16.9L5.5 18.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
  </svg>
);

export const Globe: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <circle cx="12" cy="12" r="9" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.75" />
    <ellipse cx="12" cy="12" rx="4.2" ry="9" stroke="currentColor" strokeWidth="1.6" />
    <path d="M3.5 9.2H20.5M3.5 14.8H20.5" stroke="currentColor" strokeWidth="1.6" />
  </svg>
);

export const Brain: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <path d="M12 4.5C9.5 4.5 7.5 6.2 7.2 8.5C5.4 9 4 10.6 4 12.6C4 14.8 5.6 16.5 7.6 16.8C8.2 18.4 9.9 19.5 12 19.5C14.1 19.5 15.8 18.4 16.4 16.8C18.4 16.5 20 14.8 20 12.6C20 10.6 18.6 9 16.8 8.5C16.5 6.2 14.5 4.5 12 4.5Z" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
    <path d="M12 4.5V19.5M8.5 10.5H10.5M13.5 13.5H15.5" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" />
  </svg>
);

export const Chrome: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <circle cx="12" cy="12" r="9" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeWidth="1.75" />
    <circle cx="12" cy="12" r="3.4" fill="currentColor" fillOpacity="0.24" stroke="currentColor" strokeWidth="1.75" />
    <path d="M12 8.6H20.2M9 13.7L4.9 6.6M15 13.7L10.9 20.8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
  </svg>
);

export const BookOpen: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <path d="M3.5 5.5C6.5 4.5 9.8 5.2 12 7C14.2 5.2 17.5 4.5 20.5 5.5V18.5C17.5 17.5 14.2 18.2 12 20C9.8 18.2 6.5 17.5 3.5 18.5V5.5Z" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
    <path d="M12 7V20" stroke="currentColor" strokeWidth="1.75" />
  </svg>
);

export const Search: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <circle cx="10.8" cy="10.8" r="6.8" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.8" />
    <path d="M16 16L20.5 20.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export const QrCode: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1.2" fill="currentColor" fillOpacity="0.18" stroke="currentColor" strokeWidth="1.75" />
    <rect x="14" y="3.5" width="6.5" height="6.5" rx="1.2" fill="currentColor" fillOpacity="0.18" stroke="currentColor" strokeWidth="1.75" />
    <rect x="3.5" y="14" width="6.5" height="6.5" rx="1.2" fill="currentColor" fillOpacity="0.18" stroke="currentColor" strokeWidth="1.75" />
    <path d="M14.5 14.5H16.5V16.5H14.5V14.5ZM18.5 14.5H20.5V16.5M14.5 19.5H17.5M19.5 18.5V20.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

export const Smartphone: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <rect x="6" y="2.8" width="12" height="18.4" rx="2.6" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.75" />
    <path d="M10.5 17.8H13.5M10 5.5H14" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
  </svg>
);

export const Send: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <path d="M20.5 3.5L10.5 13.5M20.5 3.5L14 20.5L10.5 13.5L3.5 10L20.5 3.5Z" fill="currentColor" fillOpacity="0.18" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
  </svg>
);

export const Play: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <path d="M7 5.2L19 12L7 18.8V5.2Z" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
  </svg>
);

export const StopCircle: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <circle cx="12" cy="12" r="9" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.75" />
    <rect x="9" y="9" width="6" height="6" rx="1" fill="currentColor" />
  </svg>
);

export const ExternalLink: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <path d="M14 4.5H19.5V10M11 13L19.5 4.5M18 13.5V18C18 19.1 17.1 20 16 20H6C4.9 20 4 19.1 4 18V8C4 6.9 4.9 6 6 6H10.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const Plus: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <path d="M12 5.5V18.5M5.5 12H18.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export const Minus: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <path d="M5.5 12H18.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export const Menu: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <path d="M4 7H20M4 12H16.5M4 17H20" stroke="currentColor" strokeWidth="1.95" strokeLinecap="round" />
  </svg>
);

export const Link2: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <path d="M9.5 16.5H7.2C4.9 16.5 3 14.5 3 12C3 9.5 4.9 7.5 7.2 7.5H9.5M14.5 7.5H16.8C19.1 7.5 21 9.5 21 12C21 14.5 19.1 16.5 16.8 16.5H14.5M8.5 12H15.5" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" />
  </svg>
);

export const Facebook: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <rect x="3" y="3" width="18" height="18" rx="4.5" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.75" />
    <path d="M13.5 21V13.5H16L16.4 10.5H13.5V8.8C13.5 8 13.8 7.5 14.8 7.5H16.5V4.8C16 4.7 15 4.6 14 4.6C11.7 4.6 10.5 6 10.5 8.4V10.5H8V13.5H10.5V21" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const Linkedin: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <rect x="3" y="3" width="18" height="18" rx="4.5" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.75" />
    <path d="M8 10.5V16.5M8 7.6V7.7M11.5 16.5V10.5M11.5 12.8C11.5 11.2 12.6 10.4 14 10.4C15.5 10.4 16.2 11.3 16.2 12.9V16.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);


export const Copy: LucideIcon = ({ size, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" {...base(size, className)} {...props}>
    <rect x="9" y="9" width="11" height="11" rx="2.5" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.75" />
    <path d="M5 15H4.5C3.4 15 2.5 14.1 2.5 13V4.5C2.5 3.4 3.4 2.5 4.5 2.5H13C14.1 2.5 15 3.4 15 4.5V5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
  </svg>
);
