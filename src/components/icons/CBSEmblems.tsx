'use client';

import React, { useId } from 'react';

export interface CBSEmblemProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
}

/**
 * CAPITAL BRIDGE SOLUTIONS — MIT-INSPIRED MULTI-LAYER ARCHITECTURAL EMBLEM SYSTEM
 *
 * Design Language:
 * - Sculpted 64x64 obsidian-glass squircle pedestal with specular rim highlight
 * - Precision drafting corner ticks (MIT engineering heritage)
 * - Domain-specific radial plasma aura (Sapphire, Cyan, Emerald, Gold, Indigo)
 * - Multi-plane translucent geometric vectors + luminous focal spark
 */
function EmblemFrame({
  id,
  accentA,
  accentB,
  glowColor,
  className = 'w-16 h-16',
  size,
  children,
  ...props
}: CBSEmblemProps & {
  id: string;
  accentA: string;
  accentB: string;
  glowColor: string;
  children: React.ReactNode;
}) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      width={size ?? undefined}
      height={size ?? undefined}
      className={`${className} shrink-0 select-none`}
      {...props}
    >
      <defs>
        <linearGradient id={`${id}-bg`} x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#142342" />
          <stop offset="55%" stopColor="#0B152C" />
          <stop offset="100%" stopColor="#060B18" />
        </linearGradient>
        <linearGradient id={`${id}-rim`} x1="4" y1="2" x2="60" y2="62" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.34" />
          <stop offset="35%" stopColor={accentA} stopOpacity="0.42" />
          <stop offset="100%" stopColor={accentB} stopOpacity="0.16" />
        </linearGradient>
        <radialGradient id={`${id}-glow`} cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(32 28) rotate(90) scale(26)">
          <stop offset="0%" stopColor={glowColor} stopOpacity="0.34" />
          <stop offset="65%" stopColor={glowColor} stopOpacity="0.08" />
          <stop offset="100%" stopColor={glowColor} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-stroke`} x1="12" y1="12" x2="52" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={accentA} />
          <stop offset="100%" stopColor={accentB} />
        </linearGradient>
        <linearGradient id={`${id}-glass`} x1="14" y1="10" x2="50" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={accentA} stopOpacity="0.28" />
          <stop offset="100%" stopColor={accentB} stopOpacity="0.08" />
        </linearGradient>
      </defs>

      {/* Sculpted Obsidian-Glass Squircle Pedestal */}
      <rect x="2" y="2" width="60" height="60" rx="16" fill={`url(#${id}-bg)`} />
      <rect x="2.6" y="2.6" width="58.8" height="58.8" rx="15.4" stroke={`url(#${id}-rim)`} strokeWidth="1.2" />

      {/* Internal Ambient Plasma Glow */}
      <rect x="3" y="3" width="58" height="58" rx="15" fill={`url(#${id}-glow)`} />

      {/* Subtle MIT Engineering Calibration Corner Ticks */}
      <path
        d="M10 13V10H13M51 10H54V13M54 51V54H51M13 54H10V51"
        stroke="#FFFFFF"
        strokeOpacity="0.16"
        strokeWidth="1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Inner Crisp Top Specular Highlight Line */}
      <path
        d="M17 4.2H47"
        stroke="#FFFFFF"
        strokeOpacity="0.22"
        strokeWidth="1"
        strokeLinecap="round"
      />

      {children}
    </svg>
  );
}

/** 1. DSCR Loans — Twin California Architectural Towers + Luminous Cash-Flow Bridge Arc */
export const DSCRPropertyEmblem: React.FC<CBSEmblemProps> = (props) => {
  const id = useId();
  return (
    <EmblemFrame id={id} accentA="#38BDF8" accentB="#10B981" glowColor="#2563EB" {...props}>
      {/* Background Architectural Tower (Glass Plane) */}
      <path
        d="M32 16L47 22.5V47H32V16Z"
        fill={`url(#${id}-glass)`}
        stroke="#38BDF8"
        strokeOpacity="0.55"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      {/* Foreground Primary Investment Tower */}
      <path
        d="M17 25L32 18.5V47H17V25Z"
        fill={`url(#${id}-glass)`}
        stroke={`url(#${id}-stroke)`}
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      {/* Illuminated Floor Plates */}
      <path
        d="M21.5 28.5H27.5M21.5 33.5H27.5M21.5 38.5H27.5M36.5 27H42.5M36.5 32H42.5M36.5 37H42.5"
        stroke="#E0F2FE"
        strokeOpacity="0.72"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      {/* CBS Bridge Baseline */}
      <path d="M13 47H51" stroke={`url(#${id}-stroke)`} strokeWidth="1.75" strokeLinecap="round" />
      {/* Luminous Emerald Ascending DSCR Pulse */}
      <path
        d="M16 42.5L24.5 36.5L31.5 39.5L46 25"
        stroke="#34D399"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="46" cy="25" r="3.2" fill="#10B981" fillOpacity="0.3" />
      <circle cx="46" cy="25" r="1.9" fill="#6EE7B7" />
    </EmblemFrame>
  );
};

/** 2. Hard Money / Private Velocity — Faceted Capital Diamond + Golden Kinetic Speed Arc */
export const HardMoneyVelocityEmblem: React.FC<CBSEmblemProps> = (props) => {
  const id = useId();
  return (
    <EmblemFrame id={id} accentA="#FBBF24" accentB="#38BDF8" glowColor="#F59E0B" {...props}>
      {/* Faceted Architectural Vault Prism */}
      <path
        d="M32 13L49 23V41L32 51L15 41V23L32 13Z"
        fill={`url(#${id}-glass)`}
        stroke={`url(#${id}-stroke)`}
        strokeWidth="1.65"
        strokeLinejoin="round"
      />
      {/* Inner Isometric Roofline Facets */}
      <path
        d="M15 23L32 32.5L49 23M32 32.5V51"
        stroke="#FFFFFF"
        strokeOpacity="0.22"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Sculpted Golden Kinetic Velocity Bolt */}
      <path
        d="M35.5 18.5L23.5 33H32L28.5 45.5L41 30.5H32.5L35.5 18.5Z"
        fill="#FBBF24"
        fillOpacity="0.25"
        stroke="#FDE68A"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      {/* Top Apex Spark */}
      <circle cx="32" cy="13" r="2" fill="#FDE68A" />
    </EmblemFrame>
  );
};

/** 3. Refinancing Solutions — Twin Interlocking Orbital Capital Rings + CBS Bridge Arch */
export const RefinanceBridgeEmblem: React.FC<CBSEmblemProps> = (props) => {
  const id = useId();
  return (
    <EmblemFrame id={id} accentA="#38BDF8" accentB="#34D399" glowColor="#0EA5E9" {...props}>
      {/* Upper Orbital Flow Arc */}
      <path
        d="M16 30C17.2 21.8 24.1 15.5 32.5 15.5C39.2 15.5 45 19.4 47.6 25"
        stroke="#38BDF8"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M43 24.5L48.2 25.8L48.8 20.5"
        stroke="#7DD3FC"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Lower Orbital Return Arc */}
      <path
        d="M48 34C46.8 42.2 39.9 48.5 31.5 48.5C24.8 48.5 19 44.6 16.4 39"
        stroke="#34D399"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M21 39.5L15.8 38.2L15.2 43.5"
        stroke="#6EE7B7"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Center CBS Bridge-Arch Medallion */}
      <circle cx="32" cy="32" r="10.5" fill={`url(#${id}-glass)`} stroke="#FFFFFF" strokeOpacity="0.22" strokeWidth="1.2" />
      <path
        d="M24.5 35.5C26.5 29.5 29.2 27.5 32 27.5C34.8 27.5 37.5 29.5 39.5 35.5M24 35.5H40"
        stroke="#E0F2FE"
        strokeWidth="1.85"
        strokeLinecap="round"
      />
      <circle cx="32" cy="27.5" r="1.8" fill="#34D399" />
    </EmblemFrame>
  );
};

/** 4. Balloon Payment / Equity Rescue — Coastal Vault Shield + Golden Keystone */
export const BalloonRescueEmblem: React.FC<CBSEmblemProps> = (props) => {
  const id = useId();
  return (
    <EmblemFrame id={id} accentA="#34D399" accentB="#38BDF8" glowColor="#10B981" {...props}>
      {/* Faceted Vault Shield */}
      <path
        d="M32 12L47 18V31.5C47 41.2 40.6 48.5 32 51.5C23.4 48.5 17 41.2 17 31.5V18L32 12Z"
        fill={`url(#${id}-glass)`}
        stroke={`url(#${id}-stroke)`}
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      {/* Inner Bridge-Span Vault Crest */}
      <path
        d="M22.5 35.5C25.2 28.5 28.4 26 32 26C35.6 26 38.8 28.5 41.5 35.5M22 35.5H42"
        stroke="#E0F2FE"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      {/* Golden Equity Keystone */}
      <path
        d="M32 19.5L35.5 22.8L32 26L28.5 22.8L32 19.5Z"
        fill="#FBBF24"
        fillOpacity="0.35"
        stroke="#FDE68A"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="41.5" r="2.2" fill="#34D399" />
    </EmblemFrame>
  );
};

/** 5. DSCR Loan Calculator — Precision Fintech Telemetry Terminal & Ratio Curve */
export const DSCRAnalyticsDialEmblem: React.FC<CBSEmblemProps> = (props) => {
  const id = useId();
  return (
    <EmblemFrame id={id} accentA="#38BDF8" accentB="#10B981" glowColor="#0EA5E9" {...props}>
      {/* Frosted Glass Terminal Frame */}
      <rect
        x="14"
        y="15"
        width="36"
        height="34"
        rx="7"
        fill={`url(#${id}-glass)`}
        stroke={`url(#${id}-stroke)`}
        strokeWidth="1.65"
      />
      {/* Top Status Bar */}
      <path d="M14 23H50" stroke="#FFFFFF" strokeOpacity="0.16" strokeWidth="1.2" />
      <circle cx="19" cy="19" r="1.4" fill="#38BDF8" />
      <circle cx="24" cy="19" r="1.4" fill="#34D399" />
      <path d="M35 19H44.5" stroke="#7DD3FC" strokeOpacity="0.7" strokeWidth="1.5" strokeLinecap="round" />

      {/* Three Ascending NOI Monolith Bars */}
      <rect x="19.5" y="37" width="5.5" height="7.5" rx="1.5" fill="#38BDF8" fillOpacity="0.35" stroke="#7DD3FC" strokeWidth="1.2" />
      <rect x="29.2" y="32" width="5.5" height="12.5" rx="1.5" fill="#38BDF8" fillOpacity="0.55" stroke="#BAE6FD" strokeWidth="1.2" />
      <rect x="39" y="27" width="5.5" height="17.5" rx="1.5" fill="#10B981" fillOpacity="0.55" stroke="#6EE7B7" strokeWidth="1.2" />

      {/* Luminous Ratio Curve Overlay */}
      <path
        d="M19 35.5C25 34 31 30.5 42 25.5"
        stroke="#6EE7B7"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <circle cx="42" cy="25.5" r="2.2" fill="#34D399" />
    </EmblemFrame>
  );
};

/** 6. Hard Money Calculator — Isometric ARV / LTV Valuation Prism */
export const BridgeValuationCubeEmblem: React.FC<CBSEmblemProps> = (props) => {
  const id = useId();
  return (
    <EmblemFrame id={id} accentA="#FBBF24" accentB="#38BDF8" glowColor="#F59E0B" {...props}>
      {/* Isometric 3D Valuation Cube */}
      <path
        d="M32 13L48.5 22.5V41.5L32 51L15.5 41.5V22.5L32 13Z"
        fill={`url(#${id}-glass)`}
        stroke={`url(#${id}-stroke)`}
        strokeWidth="1.65"
        strokeLinejoin="round"
      />
      {/* Top Illuminated ARV Plane */}
      <path
        d="M32 13L48.5 22.5L32 32L15.5 22.5L32 13Z"
        fill="#FBBF24"
        fillOpacity="0.2"
        stroke="#FDE68A"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      {/* Vertical Structural Axis */}
      <path d="M32 32V51" stroke="#38BDF8" strokeWidth="1.5" />
      {/* Calibrated LTV Equity Slice */}
      <path
        d="M21 37.5L32 43.8L43 37.5"
        stroke="#34D399"
        strokeWidth="1.85"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Top Precision Node */}
      <circle cx="32" cy="22.5" r="2.4" fill="#FDE68A" />
    </EmblemFrame>
  );
};

/** 7. Credit Repair Advice — Crystalline Shield + Rising Credit Elevation Gauge */
export const CreditShieldEmblem: React.FC<CBSEmblemProps> = (props) => {
  const id = useId();
  return (
    <EmblemFrame id={id} accentA="#34D399" accentB="#38BDF8" glowColor="#10B981" {...props}>
      {/* Faceted Crystalline Shield */}
      <path
        d="M32 12L47.5 18.2V31.5C47.5 41.2 41 48.5 32 52C23 48.5 16.5 41.2 16.5 31.5V18.2L32 12Z"
        fill={`url(#${id}-glass)`}
        stroke={`url(#${id}-stroke)`}
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      {/* Semicircular Credit Score Dial Track */}
      <path
        d="M22.5 35.5A9.5 9.5 0 0 1 41.5 35.5"
        stroke="#FFFFFF"
        strokeOpacity="0.2"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      {/* Rising Illuminated Credit Arc (Progress to Elite Tier) */}
      <path
        d="M22.5 35.5A9.5 9.5 0 0 1 39.2 29.4"
        stroke="#34D399"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      {/* Precision Gauge Needle */}
      <path d="M32 36L37.5 29.5" stroke="#FDE68A" strokeWidth="2" strokeLinecap="round" />
      <circle cx="32" cy="36" r="2.4" fill="#E0F2FE" />
      <circle cx="39.5" cy="29" r="2" fill="#34D399" />
    </EmblemFrame>
  );
};

/** 8. Financial Education — Layered Isometric MIT Strategy Folio & Gold Crest */
export const FinancialBlueprintEmblem: React.FC<CBSEmblemProps> = (props) => {
  const id = useId();
  return (
    <EmblemFrame id={id} accentA="#60A5FA" accentB="#A78BFA" glowColor="#3B82F6" {...props}>
      {/* Back Layered Folio Plate */}
      <rect
        x="21"
        y="13"
        width="27"
        height="34"
        rx="5"
        fill="#60A5FA"
        fillOpacity="0.12"
        stroke="#93C5FD"
        strokeOpacity="0.45"
        strokeWidth="1.3"
      />
      {/* Foreground Translucent Strategy Book Plate */}
      <rect
        x="16"
        y="17"
        width="27"
        height="34"
        rx="5"
        fill={`url(#${id}-glass)`}
        stroke={`url(#${id}-stroke)`}
        strokeWidth="1.75"
      />
      {/* Golden Ribbon Bookmark */}
      <path
        d="M34 17V27.5L36.8 25.4L39.6 27.5V17"
        fill="#FBBF24"
        fillOpacity="0.4"
        stroke="#FDE68A"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      {/* Crisp Curriculum Schematic Lines */}
      <path
        d="M21.5 26H30M21.5 32.5H37.5M21.5 38H34M21.5 43.5H29"
        stroke="#E0F2FE"
        strokeOpacity="0.82"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      {/* Illuminated Mastery Dot */}
      <circle cx="37.5" cy="43.5" r="2.2" fill="#34D399" />
    </EmblemFrame>
  );
};

/** 9. Personalized Solutions — MIT Precision Astrolabe & Faceted Compass Core */
export const PrecisionCompassEmblem: React.FC<CBSEmblemProps> = (props) => {
  const id = useId();
  return (
    <EmblemFrame id={id} accentA="#38BDF8" accentB="#34D399" glowColor="#06B6D4" {...props}>
      {/* Outer Calibrated Orbit Ring */}
      <circle
        cx="32"
        cy="32"
        r="18"
        fill={`url(#${id}-glass)`}
        stroke={`url(#${id}-stroke)`}
        strokeWidth="1.5"
        strokeDasharray="4 3"
      />
      {/* Inner Solid Precision Ring */}
      <circle cx="32" cy="32" r="11.5" stroke="#7DD3FC" strokeOpacity="0.7" strokeWidth="1.6" />
      {/* Calibrated Axis Ticks */}
      <path
        d="M32 10.5V16M32 48V53.5M10.5 32H16M48 32H53.5"
        stroke="#E0F2FE"
        strokeOpacity="0.75"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      {/* Faceted Central Diamond Core */}
      <path
        d="M32 24.5L39.5 32L32 39.5L24.5 32L32 24.5Z"
        fill="#34D399"
        fillOpacity="0.32"
        stroke="#6EE7B7"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="32" r="2.3" fill="#FFFFFF" />
    </EmblemFrame>
  );
};

/** 10. Expert Team — Architectural Advisory Crest + Golden North Star */
export const ExpertAdvisoryEmblem: React.FC<CBSEmblemProps> = (props) => {
  const id = useId();
  return (
    <EmblemFrame id={id} accentA="#38BDF8" accentB="#FBBF24" glowColor="#2563EB" {...props}>
      {/* Twin Architectural Advisor Pillars */}
      <circle cx="25.5" cy="26.5" r="4.8" fill={`url(#${id}-glass)`} stroke="#7DD3FC" strokeWidth="1.6" />
      <path
        d="M16.5 46.5C16.5 40.8 20.5 36.8 25.5 36.8C30.5 36.8 34.5 40.8 34.5 46.5"
        fill={`url(#${id}-glass)`}
        stroke="#38BDF8"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <circle cx="39.5" cy="29" r="3.8" fill="#10B981" fillOpacity="0.2" stroke="#6EE7B7" strokeWidth="1.5" />
      <path
        d="M35.5 38C36.8 37.3 38.1 37 39.5 37C43.5 37 46.8 40.3 47.2 45.5"
        stroke="#34D399"
        strokeWidth="1.65"
        strokeLinecap="round"
      />
      {/* Golden Four-Point Advisory Star */}
      <path
        d="M41 13L42.5 17.5L47 19L42.5 20.5L41 25L39.5 20.5L35 19L39.5 17.5L41 13Z"
        fill="#FBBF24"
        fillOpacity="0.38"
        stroke="#FDE68A"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </EmblemFrame>
  );
};

/** 11. Fast Results — Precision Sapphire-Gold Velocity Chronograph */
export const VelocityChronoEmblem: React.FC<CBSEmblemProps> = (props) => {
  const id = useId();
  return (
    <EmblemFrame id={id} accentA="#38BDF8" accentB="#FBBF24" glowColor="#0EA5E9" {...props}>
      {/* Chronograph Crown */}
      <path d="M27.5 12.5H36.5M32 12.5V16" stroke="#7DD3FC" strokeWidth="1.8" strokeLinecap="round" />
      {/* Outer Dial Bezel */}
      <circle cx="32" cy="34" r="16.5" fill={`url(#${id}-glass)`} stroke="#38BDF8" strokeOpacity="0.6" strokeWidth="1.65" />
      {/* Sweeping High-Velocity Luminous Arc */}
      <path
        d="M32 21.5A12.5 12.5 0 0 1 43.8 38.2"
        stroke="#34D399"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      {/* Golden Speed Hands */}
      <path d="M32 34V25.5M32 34L39.5 37.5" stroke="#FDE68A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="32" cy="34" r="2.4" fill="#FFFFFF" />
    </EmblemFrame>
  );
};

/** 12. Proven Success — Ascending Institutional Equity Monoliths + Golden Peak */
export const ProvenTrackRecordEmblem: React.FC<CBSEmblemProps> = (props) => {
  const id = useId();
  return (
    <EmblemFrame id={id} accentA="#34D399" accentB="#FBBF24" glowColor="#10B981" {...props}>
      {/* Ascending 3-Tier Monoliths */}
      <rect x="15" y="36" width="8.5" height="13" rx="2.5" fill="#38BDF8" fillOpacity="0.24" stroke="#7DD3FC" strokeWidth="1.5" />
      <rect x="27.8" y="28.5" width="8.5" height="20.5" rx="2.5" fill="#34D399" fillOpacity="0.3" stroke="#6EE7B7" strokeWidth="1.5" />
      <rect x="40.5" y="20" width="8.5" height="29" rx="2.5" fill="#FBBF24" fillOpacity="0.28" stroke="#FDE68A" strokeWidth="1.5" />
      {/* Ascending Trajectory Line */}
      <path
        d="M16 31.5L30.5 22L44.5 14"
        stroke="#34D399"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="44.5" cy="14" r="2.6" fill="#FDE68A" />
    </EmblemFrame>
  );
};

/** 13. AI Deal Desk — Neural Bridge-Prism Matrix */
export const AIDealDeskEmblem: React.FC<CBSEmblemProps> = (props) => {
  const id = useId();
  return (
    <EmblemFrame id={id} accentA="#38BDF8" accentB="#A78BFA" glowColor="#6366F1" {...props}>
      {/* Faceted Neural Hex Frame */}
      <path
        d="M32 13L48 22.2V41.8L32 51L16 41.8V22.2L32 13Z"
        fill={`url(#${id}-glass)`}
        stroke={`url(#${id}-stroke)`}
        strokeWidth="1.65"
        strokeLinejoin="round"
      />
      {/* Neural Bridge Mesh Connections */}
      <path
        d="M21 37C24.5 27.5 28.2 24.5 32 24.5C35.8 24.5 39.5 27.5 43 37M21 37H43M32 24.5V37"
        stroke="#E0F2FE"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {/* Glowing Optical Nodes */}
      <circle cx="32" cy="24.5" r="2.7" fill="#38BDF8" />
      <circle cx="21" cy="37" r="2.3" fill="#A78BFA" />
      <circle cx="43" cy="37" r="2.3" fill="#34D399" />
      <circle cx="32" cy="37" r="2" fill="#FDE68A" />
    </EmblemFrame>
  );
};

/** 14. Investor Journey — Sweeping Suspension Bridge Horizon Span */
export const InvestorJourneyEmblem: React.FC<CBSEmblemProps> = (props) => {
  const id = useId();
  return (
    <EmblemFrame id={id} accentA="#38BDF8" accentB="#34D399" glowColor="#2563EB" {...props}>
      {/* Rising Horizon Glow Sun/Beacon */}
      <circle cx="32" cy="23" r="6" fill="#FBBF24" fillOpacity="0.28" stroke="#FDE68A" strokeWidth="1.4" />
      {/* Architectural Twin Bridge Towers */}
      <path d="M21 24V46M43 24V46" stroke="#E0F2FE" strokeWidth="2.1" strokeLinecap="round" />
      {/* Sweeping Suspension Cables */}
      <path
        d="M12 36Q21 25 32 34Q43 25 52 36"
        stroke={`url(#${id}-stroke)`}
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
      {/* Bridge Deck & Pier */}
      <path d="M12 41.5H52" stroke="#7DD3FC" strokeWidth="1.9" strokeLinecap="round" />
      <path d="M26.5 33.5V41.5M32 34.5V41.5M37.5 33.5V41.5" stroke="#FFFFFF" strokeOpacity="0.4" strokeWidth="1.2" />
    </EmblemFrame>
  );
};
