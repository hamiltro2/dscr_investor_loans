'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  ShieldCheck,
  Lock,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Phone,
  MessageSquare,
  Printer,
  QrCode,
  FileText,
  Smartphone,
  Sparkles,
  Layers,
  Award,
  MapPin,
} from '@/components/icons';

interface LienInfo {
  position: string;
  amount: number;
  rate: number;
  rateType: string;
  originatedLender: string;
  currentLender: string;
  recordedDate: string;
  maturityDate: string;
  monthlyPI: number;
  verdict: string;
  verdictColor: string;
  verdictNote: string;
}

interface RescueOption {
  id: string;
  tag: string;
  title: string;
  subtitle: string;
  newLoanAmount: number;
  keepsFirstLien: boolean;
  blendedEffectiveRate: number;
  newMonthlyOutOfPocket: number;
  newMonthlyWithoutReserve: number;
  reserveAvailable: boolean;
  reserveMonths: number;
  closingTimeline: string;
  highlights: string[];
}

export interface RescueLead {
  id: string;
  ownerOccupied?: boolean;
  hasSecondLien?: boolean;
  heroImage: string;
  heroCaption: string;
  county: string;
  apn: string;
  ownerEntity: string;
  ownerPerson: string;
  ownerSalutation: string;
  ownerRole: string;
  uncoveredEmail: string;
  uncoveredPhone: string;
  propertyAddress: string;
  propertyShort: string;
  mailingAddress: string;
  mailingCityStateZip: string;
  propertyType: string;
  bedsBaths: string;
  sqFt: number;
  lotSqFt: number;
  yearBuilt: number;
  purchaseDate: string;
  purchasePrice: number;
  estimatedValue: number;
  totalDebt: number;
  protectedEquity: number;
  equityPercent: number;
  ltvPercent: number;
  annualTaxes: number;
  taxesDelinquent: boolean;
  taxStatusNote: string;
  headlineBadge: string;
  forensicSummary: string;
  painPointTitle: string;
  currentMonthlyCombinedPI: number;
  firstLien: LienInfo;
  secondLien: LienInfo;
  options: RescueOption[];
  letterDate: string;
  letterSubject: string;
  letterParagraphs: string[];
  letterBullets: string[];
  letterSolutionIntro: string;
  letterSolutions: string[];
  letterClosing: string;
  letterPs: string;
}

interface Props {
  lead: RescueLead;
  allLeads: RescueLead[];
}

export default function RescueClientPage({ lead }: Props) {
  const [viewMode, setViewMode] = useState<'deal-room' | 'letter'>('deal-room');
  const [selectedOptionId, setSelectedOptionId] = useState<string>(lead.options[0]?.id || 'option-a');
  const [useInterestReserve, setUseInterestReserve] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [quickEmail, setQuickEmail] = useState(
    lead.uncoveredEmail.includes('@') ? lead.uncoveredEmail : ''
  );
  const [quickEmailSending, setQuickEmailSending] = useState(false);
  const [quickEmailSent, setQuickEmailSent] = useState(false);
  const [quickEmailError, setQuickEmailError] = useState('');
  const [filmPlaying, setFilmPlaying] = useState(false);
  const formatDisplayAddress = (addr: string) =>
    addr.replace(/\b(\d+)(St|Nd|Rd|Th)\b/g, (_, num, suf) => `${num}${suf.toLowerCase()}`);

  const displayAddress = formatDisplayAddress(lead.propertyAddress);
  const displayShort = formatDisplayAddress(lead.propertyShort);
  const showDistinctEntity =
    Boolean(lead.ownerEntity) &&
    lead.ownerEntity.trim().toLowerCase() !== lead.ownerPerson.trim().toLowerCase();

  const [contactForm, setContactForm] = useState({
    name: lead.ownerPerson,
    phone: '',
    email: lead.uncoveredEmail.includes('@') ? lead.uncoveredEmail : '',
    notes: `Requesting confidential scenario review for ${displayAddress} (APN: ${lead.apn}).`,
  });

  const activeOption = lead.options.find((o) => o.id === selectedOptionId) || lead.options[0];
  const hasRealSecondLien = lead.secondLien.rate > 0;
  const hasLowFirstRate = lead.firstLien.rate > 0 && lead.firstLien.rate < 5.25;

  const dealRoomUrl = `https://www.capitalbridgesolutions.com/rescue/${lead.id}?scan=1`;
  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=280x280&margin=8&color=1d1d1f&bgcolor=ffffff&data=${encodeURIComponent(
    dealRoomUrl
  )}`;

  const trackInteraction = (actionDetail: string, nextOptTitle?: string, nextReserve?: boolean) => {
    if (typeof window === 'undefined' || window.location.search.includes('partner=1')) return;
    fetch('/api/rescue/scan', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: lead.id,
        eventType: 'interaction',
        actionDetail,
        selectedOption: nextOptTitle ?? activeOption.title,
        reserveActive: nextReserve ?? useInterestReserve,
      }),
    }).catch(() => {});
  };

  const handleQuickEmailSummary = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = quickEmail.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setQuickEmailError('Please enter a valid email address.');
      return;
    }
    setQuickEmailError('');
    setQuickEmailSending(true);
    try {
      const res = await fetch('/api/send-breakdown', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: cleaned,
          name: lead.ownerPerson,
          propertyAddress: displayAddress,
          calculatorType: 'equity_rescue',
          title: `Private Equity Summary — ${displayShort}`,
          pageUrl: typeof window !== 'undefined' ? window.location.href : dealRoomUrl,
          summaryRows: [
            { label: 'Property Address', value: displayAddress },
            { label: 'Estimated Value', value: `$${lead.estimatedValue.toLocaleString()}` },
            { label: 'Protected Equity', value: `$${lead.protectedEquity.toLocaleString()} (${lead.equityPercent}%)` },
            { label: '1st Mortgage (Protect)', value: `$${lead.firstLien.amount.toLocaleString()} @ ${lead.firstLien.rate}%` },
            { label: 'Selected Path', value: activeOption.title },
            { label: 'New Facility Amount', value: `$${activeOption.newLoanAmount.toLocaleString()}` },
            {
              label: '12-Month $0 Reserve',
              value: useInterestReserve ? 'Enabled ($0/mo Year 1 on new loan)' : 'Disabled',
            },
            { label: 'Closing Window', value: activeOption.closingTimeline || '7–10 business days' },
          ],
          notes: `1-field Private Deal summary requested on /rescue/${lead.id} (APN ${lead.apn}).`,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not send summary.');
      setQuickEmailSent(true);
      trackInteraction(`Requested 1-Field Email Summary (${cleaned})`);
    } catch (err: unknown) {
      setQuickEmailError(err instanceof Error ? err.message : 'Unable to send right now.');
    } finally {
      setQuickEmailSending(false);
    }
  };

  // Fire silent QR scan or direct visit telemetry (skipping ?partner=1 previews)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (typeof navigator !== 'undefined' && navigator.webdriver) return;
    const search = window.location.search;
    if (search.includes('partner=1')) {
      if (search.includes('letter=1')) {
        setViewMode('letter');
      }
      return;
    }

    let visitCount = 1;
    try {
      const key = `cbs_pd_visits_${lead.id}`;
      visitCount = (parseInt(localStorage.getItem(key) || '0', 10) || 0) + 1;
      localStorage.setItem(key, String(visitCount));
    } catch {}

    const eventType = search.includes('scan=1') ? 'qr_scan' : 'direct_visit';
    const screenSize = `${window.screen?.width || 0}x${window.screen?.height || 0}`;

    fetch('/api/rescue/scan', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: lead.id,
        eventType,
        visitCount,
        screenSize,
      }),
    }).catch(() => {});
  }, [lead.id]);

  // Calculate Capital Stack Bar Percentages
  const firstLienPct = Math.max(8, Math.round((lead.firstLien.amount / lead.estimatedValue) * 1000) / 10);
  const secondLienPct = Math.max(6, Math.round((lead.secondLien.amount / lead.estimatedValue) * 1000) / 10);
  const equityPct = Math.max(10, Math.round((100 - firstLienPct - secondLienPct) * 10) / 10);

  const displayedMonthlyPayment = useInterestReserve
    ? activeOption.newMonthlyOutOfPocket
    : activeOption.newMonthlyWithoutReserve;

  const monthlySavings = Math.max(0, lead.currentMonthlyCombinedPI - displayedMonthlyPayment);

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await fetch('/api/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          formType: 'quick-capture',
          data: {
            name: contactForm.name,
            email: contactForm.email,
            phone: contactForm.phone,
            message: `[NOD PRIVATE DEAL] Property: ${lead.propertyAddress} | Selected Option: ${activeOption.title} | 12-Mo Reserve: ${
              useInterestReserve ? 'YES' : 'NO'
            } | Notes: ${contactForm.notes}`,
          },
        }),
      });
      await fetch('/api/rescue/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: lead.id,
          eventType: 'term_sheet_request',
          actionDetail: 'SUBMITTED CONFIDENTIAL REVIEW FORM',
          selectedOption: activeOption.title,
          reserveActive: useInterestReserve,
          submittedName: contactForm.name,
          submittedPhone: contactForm.phone,
          submittedEmail: contactForm.email,
          submittedNotes: contactForm.notes,
        }),
      });
      setIsSubmitted(true);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePrintLetter = () => {
    setViewMode('letter');
    setTimeout(() => {
      window.print();
    }, 150);
  };

  const smsBody = encodeURIComponent(
    `Hi Capital Bridge Solutions, I just scanned the QR code for ${displayShort} and would like to review the ${activeOption.title} numbers.`
  );

  return (
    <div className="min-h-screen bg-[#F5F5F7] text-[#1D1D1F] font-sans antialiased selection:bg-[#0066CC]/15 selection:text-[#0066CC] pb-24">
      {/* Print Stylesheet for 1-Page Executive Letter */}
      <style jsx global>{`
        @media print {
          body {
            background: #ffffff !important;
            color: #1d1d1f !important;
          }
          header,
          footer,
          nav,
          .no-print {
            display: none !important;
          }
          .print-sheet {
            box-shadow: none !important;
            border: none !important;
            margin: 0 !important;
            padding: 0 !important;
            max-width: 100% !important;
            width: 100% !important;
          }
          @page {
            size: letter;
            margin: 0.4in 0.5in;
          }
        }
      `}</style>

      {/* Top Institutional Navigation & Partner Switcher (Hidden in Print) */}
      <div className="no-print sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#D2D2D7]/80 shadow-xs">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          {/* Brand Identity with Official Logo */}
          <div className="flex items-center gap-3.5">
            <img
              src="/Capital_Bridge_solutions_Logo_Cropped.png"
              alt="Capital Bridge Solutions"
              className="h-9 w-auto object-contain"
            />
            <div className="hidden sm:block border-l border-[#D2D2D7] pl-3.5">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#ECFDF5] text-[#059669] border border-[#A7F3D0]">
                  <Lock className="w-3 h-3" /> Private Deal
                </span>
              </div>
              <p className="text-[11px] text-[#515154] font-medium mt-0.5">
                Erol Senel, Mortgage Broker • NMLS #252085 • Direct: (949) 339-3555
              </p>
            </div>
          </div>

          {/* Direct Call CTA (Clean Exclusive Homeowner View — ?partner=1 only silences Telegram telemetry) */}
          <div className="flex flex-wrap items-center gap-2">
            <a
              href="tel:9493393555"
              onClick={() => trackInteraction('Tapped Top Call (949) 339-3555')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0066CC] hover:bg-[#0055B3] text-white text-xs font-bold transition-all shadow-sm"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Call Erol Directly: (949) 339-3555</span>
            </a>
          </div>
        </div>
      </div>

      {/* =====================================================================
          VIEW 1: APPLE-CLEAN / MIT-ANALYTICAL INTERACTIVE DEAL ROOM WITH IMAGERY
         ===================================================================== */}
      {viewMode === 'deal-room' && (
        <div className="no-print max-w-6xl mx-auto px-4 sm:px-6 pt-8 space-y-8">
          {/* Hero Executive Dossier Card with Architectural Property Showcase */}
          <div className="bg-white rounded-3xl border border-[#D2D2D7]/90 shadow-[0_12px_40px_rgb(0,0,0,0.05)] overflow-hidden">
            {/* Split Architectural Hero Banner */}
            <div className="grid lg:grid-cols-12 items-stretch border-b border-[#E5E5EA]">
              {/* Left 7 Columns: Executive Identity & Confidentiality Guarantee */}
              <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <div className="inline-flex flex-wrap items-center gap-2">
                    <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#F0F7FF] text-[#0066CC] border border-[#BFDBFE]">
                      {lead.headlineBadge}
                    </span>
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#F5F5F7] text-[#515154] border border-[#D2D2D7]">
                      APN: {lead.apn} • {lead.county}
                    </span>
                  </div>

                  <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#1D1D1F] leading-tight">
                    {displayAddress}
                  </h1>

                  <p className="text-base sm:text-lg text-[#515154] font-medium">
                    Prepared Exclusively for{' '}
                    <span className="text-[#1D1D1F] font-bold">{lead.ownerPerson}</span>
                    {showDistinctEntity && (
                      <>
                        {' '}
                        (<span className="text-[#0066CC] font-semibold">{lead.ownerEntity}</span>)
                      </>
                    )}
                  </p>
                </div>

                {/* Homeowner Confidentiality Guarantee Bar */}
                <div className="bg-[#F5F5F7] p-4 sm:p-5 rounded-2xl border border-[#D2D2D7] space-y-1.5">
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#059669]">
                    <Lock className="w-3.5 h-3.5" /> 100% Private Scenario Review • No Credit Pull
                  </div>
                  <p className="text-xs sm:text-sm font-medium text-[#333336] leading-relaxed">
                    Compare side-by-side ways to cure the recorded Notice of Default and protect your{' '}
                    <strong>{lead.equityPercent}% equity</strong> in <strong>7–10 business days</strong>—or call{' '}
                    <strong>Erol Senel (NMLS #252085)</strong> directly at{' '}
                      <a href="tel:9493393555" className="text-[#0066CC] font-bold hover:underline">
                        (949) 339-3555
                      </a>
                      .
                    </p>
                  </div>
              </div>

              {/* Right 5 Columns: High-Converting Outcome Photography + Clean Footer Bar (No Text Clutter Over Subjects) */}
              <div className="lg:col-span-5 flex flex-col justify-between bg-[#F5F5F7] border-t lg:border-t-0 lg:border-l border-[#E5E5EA]">
                <div className="relative h-[260px] sm:h-[300px] w-full overflow-hidden bg-[#E5E5EA]">
                  <img
                    src={lead.heroImage}
                    alt={lead.propertyAddress}
                    className="w-full h-full object-cover object-center"
                  />
                  {/* Subtle Top-Right Pill Only */}
                  <div className="absolute top-3.5 right-3.5 bg-white/95 backdrop-blur-md text-[#065F46] border border-[#A7F3D0] px-3 py-1.5 rounded-full text-xs font-extrabold shadow-md flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-[#059669] shrink-0" />
                    <span>Property & {lead.equityPercent}% Equity Saved</span>
                  </div>
                </div>

                {/* Clean High-Contrast Caption Footer Below the Photo */}
                <div className="p-5 bg-white border-t border-[#E5E5EA] space-y-2">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#ECFDF5] text-[#059669] border border-[#A7F3D0] text-[11px] font-extrabold uppercase tracking-wider">
                    <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {hasLowFirstRate
                        ? `Foreclosure Stopped • Keep Your ${lead.firstLien.rate.toFixed(2)}% 1st Mortgage`
                        : `Foreclosure Stopped • 7–10 Business Day Closing`}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm font-bold text-[#1D1D1F] leading-snug">
                    {lead.heroCaption}
                  </p>
                  <p className="text-xs text-[#515154] flex items-center gap-1.5 font-medium">
                    <Lock className="w-3.5 h-3.5 text-[#0066CC] shrink-0" />
                    <span>Confidential Financing Review & Equity Protection</span>
                  </p>
                </div>
              </div>
            </div>

            {/* 4 Key Institutional Metrics (Tabular Precision) */}
            <div className="p-5 sm:p-10">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
                <div className="bg-[#F5F5F7]/70 rounded-2xl p-4 sm:p-5 border border-[#E5E5EA] min-w-0 overflow-hidden">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#86868B] mb-1">
                    Estimated Asset Value
                  </p>
                  <p className="text-2xl xl:text-[26px] font-extrabold text-[#1D1D1F] tabular-nums tracking-tight truncate">
                    ${lead.estimatedValue.toLocaleString()}
                  </p>
                  <p className="text-xs text-[#515154] mt-1 font-medium">{lead.propertyType}</p>
                </div>

                <div className="bg-[#ECFDF5] rounded-2xl p-4 sm:p-5 border border-[#A7F3D0] min-w-0 overflow-hidden">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#047857] mb-1">
                    Protected Owner Equity
                  </p>
                  <p className="text-2xl xl:text-[26px] font-extrabold text-[#065F46] tabular-nums tracking-tight truncate">
                    ${lead.protectedEquity.toLocaleString()}
                  </p>
                  <p className="text-xs text-[#047857] mt-1 font-bold">
                    {lead.equityPercent}% Net Equity ({lead.ltvPercent}% Combined LTV)
                  </p>
                </div>

                <div className="bg-[#F0F7FF] rounded-2xl p-4 sm:p-5 border border-[#BFDBFE] min-w-0 overflow-hidden">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#0066CC] mb-1">
                    {hasLowFirstRate ? '1st Mortgage (Keep Intact)' : 'Recorded 1st Mortgage'}
                  </p>
                  <p className="text-2xl xl:text-[26px] font-extrabold text-[#1D1D1F] tabular-nums tracking-tight">
                    {lead.firstLien.rate.toFixed(2)}%{' '}
                    <span className="text-base font-bold text-[#0066CC]">Rate</span>
                  </p>
                  <p className="text-xs text-[#515154] mt-1 font-semibold">
                    ${lead.firstLien.amount.toLocaleString()} Balance
                    {hasLowFirstRate ? ' • Keep Untouched' : ''}
                  </p>
                </div>

                <div className="bg-[#FFFBEB] rounded-2xl p-4 sm:p-5 border border-[#FDE68A] min-w-0 overflow-hidden">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#B45309] mb-1">
                    {hasRealSecondLien ? '2nd Lien Target' : 'Combined LTV & Cure Target'}
                  </p>
                  <p className="text-2xl xl:text-[26px] font-extrabold text-[#92400E] tabular-nums tracking-tight truncate">
                    {hasRealSecondLien
                      ? `$${lead.secondLien.amount.toLocaleString()}`
                      : `${lead.ltvPercent}% LTV`}
                  </p>
                  <p className="text-xs text-[#B45309] mt-1 font-bold">
                    {hasRealSecondLien
                      ? `${lead.secondLien.rate}% • ${lead.secondLien.maturityDate}`
                      : `Est. ~$${lead.secondLien.amount.toLocaleString()} Standalone Cure`}
                  </p>
                </div>
              </div>

              {/* MIT Capital Stack Visualizer */}
              <div className="mt-8 pt-8 border-t border-[#E5E5EA]">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2">
                    <Layers className="w-4 h-4 text-[#0066CC]" />
                    <h2 className="text-sm font-bold uppercase tracking-wider text-[#1D1D1F]">
                      Quantitative Capital Stack & Equity Cushion
                    </h2>
                  </div>
                  <span className="text-xs font-semibold text-[#515154]">
                    Total Debt: ${lead.totalDebt.toLocaleString()} ({lead.ltvPercent}% LTV) vs. Net Equity: $
                    {lead.protectedEquity.toLocaleString()} ({lead.equityPercent}%)
                  </span>
                </div>

                {/* Stacked Horizontal Bar */}
                <div className="h-5 w-full rounded-full overflow-hidden flex bg-[#E5E5EA] p-0.5 gap-0.5">
                  <div
                    style={{ width: `${firstLienPct}%` }}
                    className="bg-[#0066CC] h-full rounded-l-full transition-all"
                    title={`1st Mortgage: $${lead.firstLien.amount.toLocaleString()} (${lead.firstLien.rate}%)`}
                  />
                  <div
                    style={{ width: `${secondLienPct}%` }}
                    className="bg-[#D97706] h-full transition-all"
                    title={`2nd Mortgage (NOD Target): $${lead.secondLien.amount.toLocaleString()}`}
                  />
                  <div
                    style={{ width: `${equityPct}%` }}
                    className="bg-[#10B981] h-full rounded-r-full transition-all"
                    title={`Protected Net Equity: $${lead.protectedEquity.toLocaleString()} (${lead.equityPercent}%)`}
                  />
                </div>

                <div className="grid sm:grid-cols-3 gap-3 mt-3 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-sm bg-[#0066CC] inline-block" />
                    <span className="font-semibold text-[#1D1D1F]">
                      1st Lien (${lead.firstLien.amount.toLocaleString()} @ {lead.firstLien.rate}%):
                    </span>
                    <span className="text-[#059669] font-bold">KEEP INTACT</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-sm bg-[#D97706] inline-block" />
                    <span className="font-semibold text-[#1D1D1F]">
                      {hasRealSecondLien
                        ? `2nd Lien ($${lead.secondLien.amount.toLocaleString()} @ ${lead.secondLien.rate}%):`
                        : `Standalone Cure (~$${lead.secondLien.amount.toLocaleString()}):`}
                    </span>
                    <span className="text-[#B45309] font-bold">
                      {hasRealSecondLien ? 'REPLACE / TAKEOUT' : 'CURE ARREARS'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-sm bg-[#10B981] inline-block" />
                    <span className="font-semibold text-[#1D1D1F]">
                      Protected Equity (${lead.protectedEquity.toLocaleString()}):
                    </span>
                    <span className="text-[#059669] font-bold">{lead.equityPercent}% CUSHION</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Forensic Diagnosis & Lien-by-Lien Audit Table */}
          <div className="bg-white rounded-3xl border border-[#D2D2D7]/90 shadow-[0_8px_30px_rgb(0,0,0,0.04)] p-6 sm:p-10 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#E5E5EA] pb-5">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#0066CC]">
                  STEP 1 • PROPERTY DEBT & EQUITY REVIEW
                </span>
                <h2 className="text-xl sm:text-2xl font-extrabold text-[#1D1D1F] mt-1">
                  Why Standard Refinance Offers Fail Your Math
                </h2>
              </div>
              <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#F5F5F7] border border-[#D2D2D7] text-xs font-semibold text-[#1D1D1F]">
                <ShieldCheck className="w-4 h-4 text-[#059669]" />
                <span>Property Tax Status: {lead.taxStatusNote}</span>
              </div>
            </div>

            <div className="bg-[#F0F7FF] border border-[#BFDBFE] rounded-2xl p-5 text-sm sm:text-base text-[#1D1D1F] leading-relaxed">
              <p className="font-bold text-[#0066CC] mb-1">
                Executive Finding: {lead.painPointTitle}
              </p>
              <p className="text-[#333336]">{lead.forensicSummary}</p>
            </div>

            {/* Crisp High-Contrast Lien Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b-2 border-[#1D1D1F] text-[11px] font-bold uppercase tracking-wider text-[#86868B]">
                    <th className="py-3 pr-4">Lien Position</th>
                    <th className="py-3 px-4">Recorded Lien Details</th>
                    <th className="py-3 px-4">Original Balance</th>
                    <th className="py-3 px-4">Rate & Structure</th>
                    <th className="py-3 px-4">Maturity Date</th>
                    <th className="py-3 px-4">Est. Monthly P&I</th>
                    <th className="py-3 pl-4 text-right">Financing Review</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E5EA] text-sm">
                  {/* 1st Lien Row */}
                  <tr className="hover:bg-[#F5F5F7]/50">
                    <td className="py-4 pr-4 font-bold text-[#1D1D1F]">
                      {lead.firstLien.position}
                      <div className="text-xs font-normal text-[#86868B]">
                        Recorded {lead.firstLien.recordedDate}
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="font-semibold text-[#1D1D1F]">{lead.firstLien.currentLender}</div>
                      {!lead.firstLien.originatedLender.startsWith('Recorded') && (
                        <div className="text-xs text-[#86868B]">
                          Orig: {lead.firstLien.originatedLender}
                        </div>
                      )}
                    </td>
                    <td className="py-4 px-4 font-bold tabular-nums text-[#1D1D1F]">
                      ${lead.firstLien.amount.toLocaleString()}
                    </td>
                    <td className="py-4 px-4">
                      <span className="font-extrabold text-[#059669] tabular-nums">
                        {lead.firstLien.rate.toFixed(2)}%
                      </span>
                      <div className="text-xs text-[#515154]">{lead.firstLien.rateType}</div>
                    </td>
                    <td className="py-4 px-4 font-medium tabular-nums text-[#1D1D1F]">
                      {lead.firstLien.maturityDate}
                    </td>
                    <td className="py-4 px-4 font-bold tabular-nums text-[#1D1D1F]">
                      ${lead.firstLien.monthlyPI.toLocaleString()}/mo
                    </td>
                    <td className="py-4 pl-4 text-right">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-[#ECFDF5] text-[#059669] border border-[#A7F3D0]">
                        <CheckCircle2 className="w-3.5 h-3.5" /> {lead.firstLien.verdict}
                      </span>
                      <div className="text-[11px] text-[#515154] mt-1 max-w-[220px] ml-auto">
                        {lead.firstLien.verdictNote}
                      </div>
                    </td>
                  </tr>

                  {/* 2nd Lien Row */}
                  <tr className="bg-[#FFFBEB]/40 hover:bg-[#FFFBEB]/70">
                    <td className="py-4 pr-4 font-bold text-[#92400E]">
                      {lead.secondLien.position}
                      <div className="text-xs font-normal text-[#B45309]">
                        Recorded {lead.secondLien.recordedDate}
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="font-semibold text-[#1D1D1F]">
                        {lead.secondLien.currentLender}
                      </div>
                      {!lead.secondLien.originatedLender.startsWith('Recorded') && (
                        <div className="text-xs text-[#86868B]">
                          Orig: {lead.secondLien.originatedLender}
                        </div>
                      )}
                    </td>
                    <td className="py-4 px-4 font-bold tabular-nums text-[#1D1D1F]">
                      ${lead.secondLien.amount.toLocaleString()}
                    </td>
                    <td className="py-4 px-4">
                      <span className="font-extrabold text-[#B45309] tabular-nums">
                        {hasRealSecondLien ? `${lead.secondLien.rate.toFixed(2)}%` : 'Standalone'}
                      </span>
                      <div className="text-xs text-[#515154]">{lead.secondLien.rateType}</div>
                    </td>
                    <td className="py-4 px-4 font-bold tabular-nums text-[#B45309]">
                      {lead.secondLien.maturityDate}
                    </td>
                    <td className="py-4 px-4 font-bold tabular-nums text-[#1D1D1F]">
                      {hasRealSecondLien ? `$${lead.secondLien.monthlyPI.toLocaleString()}/mo` : 'Optional $0 Res.'}
                    </td>
                    <td className="py-4 pl-4 text-right">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-[#FEF3C7] text-[#B45309] border border-[#FDE68A]">
                        <AlertTriangle className="w-3.5 h-3.5" /> {lead.secondLien.verdict}
                      </span>
                      <div className="text-[11px] text-[#515154] mt-1 max-w-[220px] ml-auto">
                        {lead.secondLien.verdictNote}
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Interactive Rescue Strategy Simulator + 1-Tap Action Panel */}
          <div className="grid lg:grid-cols-12 gap-8 items-start">
            {/* Left 7 Columns: Interactive Options + 12-Month Reserve Toggle */}
            <div className="lg:col-span-7 bg-white rounded-3xl border border-[#D2D2D7]/90 shadow-[0_8px_30px_rgb(0,0,0,0.04)] p-6 sm:p-8 space-y-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#0066CC]">
                  STEP 2 • INTERACTIVE RESTRUCTURE SIMULATOR
                </span>
                <h2 className="text-xl sm:text-2xl font-extrabold text-[#1D1D1F] mt-1">
                  Compare Your Capital Bridge Solutions Paths
                </h2>
              </div>

              {/* Option Selector Tabs */}
              <div className="grid sm:grid-cols-2 gap-3">
                {lead.options.map((opt) => {
                  const isSelected = opt.id === activeOption.id;
                  return (
                    <button
                      key={opt.id}
                      onClick={() => {
                        setSelectedOptionId(opt.id);
                        trackInteraction(`Switched to ${opt.title}`, opt.title, useInterestReserve);
                      }}
                      className={`text-left p-4 rounded-2xl border-2 transition-all ${
                        isSelected
                          ? 'border-[#0066CC] bg-[#F0F7FF]/60 shadow-sm'
                          : 'border-[#E5E5EA] bg-white hover:border-[#D2D2D7]'
                      }`}
                    >
                      <span
                        className={`inline-block text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md mb-2 ${
                          isSelected
                            ? 'bg-[#0066CC] text-white'
                            : 'bg-[#F5F5F7] text-[#515154]'
                        }`}
                      >
                        {opt.tag}
                      </span>
                      <div className="font-bold text-sm sm:text-base text-[#1D1D1F]">
                        {opt.title}
                      </div>
                      <div className="text-xs text-[#515154] mt-1 line-clamp-2">
                        {opt.subtitle}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Interactive 12-Month $0 Out-of-Pocket Payment Reserve Switch */}
              <div className="bg-[#F5F5F7] rounded-2xl p-4 sm:p-5 border border-[#D2D2D7] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#0066CC]" />
                    <span className="font-bold text-sm text-[#1D1D1F]">
                      12-Month Payment Reserve Structure (Equity-Funded)
                    </span>
                  </div>
                  <p className="text-xs text-[#515154]">
                    Rolls 12 months of new facility payments into an interest reserve from your existing{' '}
                    {lead.equityPercent}% equity—so you pay $0 out-of-pocket on the new loan for 12 months.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const nextVal = !useInterestReserve;
                    setUseInterestReserve(nextVal);
                    trackInteraction(
                      nextVal ? 'Enabled 12-Mo Reserve' : 'Disabled 12-Mo Reserve',
                      activeOption.title,
                      nextVal
                    );
                  }}
                  className={`px-4 py-2.5 rounded-xl text-xs font-extrabold uppercase tracking-wider transition-all shrink-0 ${
                    useInterestReserve
                      ? 'bg-[#059669] text-white shadow-sm'
                      : 'bg-white text-[#1D1D1F] border border-[#D2D2D7]'
                  }`}
                >
                  {useInterestReserve ? '✓ 12-Mo Reserve Active' : 'Enable 12-Mo Reserve'}
                </button>
              </div>

              {/* Active Option Output Card */}
              <div className="bg-white rounded-2xl border border-[#D2D2D7] p-5 sm:p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E5E5EA]">
                  <div>
                    <h3 className="text-lg font-extrabold text-[#1D1D1F]">{activeOption.title}</h3>
                    <p className="text-xs text-[#515154] mt-0.5">{activeOption.subtitle}</p>
                  </div>
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#F0F7FF] text-[#0066CC] border border-[#BFDBFE]">
                    Est. Closing: {activeOption.closingTimeline}
                  </span>
                </div>

                <div className="grid sm:grid-cols-3 gap-4">
                  <div className="p-4 rounded-xl bg-[#F5F5F7]">
                    <p className="text-[11px] font-bold uppercase text-[#86868B]">
                      New Facility Amount
                    </p>
                    <p className="text-xl font-extrabold text-[#1D1D1F] tabular-nums mt-1">
                      ${activeOption.newLoanAmount.toLocaleString()}
                    </p>
                    <p className="text-[11px] text-[#515154] mt-0.5">
                      {activeOption.keepsFirstLien
                        ? `1st Lien ($${lead.firstLien.amount.toLocaleString()} @ ${lead.firstLien.rate}%) Untouched`
                        : 'Consolidates 1st & 2nd Liens'}
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-[#F5F5F7]">
                    <p className="text-[11px] font-bold uppercase text-[#86868B]">
                      Out-of-Pocket Monthly P&I
                    </p>
                    <p className="text-xl font-extrabold text-[#0066CC] tabular-nums mt-1">
                      ${displayedMonthlyPayment.toLocaleString()}/mo
                    </p>
                    <p className="text-[11px] text-[#515154] mt-0.5">
                      {useInterestReserve
                        ? 'With 12-Mo Reserve on New Facility'
                        : 'Standard Monthly Amortized Payment'}
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0]">
                    <p className="text-[11px] font-bold uppercase text-[#047857]">
                      Immediate Monthly Relief
                    </p>
                    <p className="text-xl font-extrabold text-[#065F46] tabular-nums mt-1">
                      {monthlySavings > 0
                        ? `-$${monthlySavings.toLocaleString()}/mo`
                        : 'Cures Matured Balloon'}
                    </p>
                    <p className="text-[11px] text-[#047857] font-semibold mt-0.5">
                      Stops Foreclosure Clock Immediately
                    </p>
                  </div>
                </div>

                <div className="space-y-2.5 pt-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#86868B]">
                    Key Execution Advantages
                  </p>
                  {activeOption.highlights.map((bullet, i) => (
                    <div key={i} className="flex items-start gap-2.5 text-sm text-[#1D1D1F]">
                      <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
                      <span>{bullet}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Phase 1: Ultra-Low-Friction 1-Field Email Copy Capture (No Phone Required) */}
              <div className="no-print rounded-2xl bg-[#F0F7FF] border border-[#BFDBFE] p-4 sm:p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-extrabold text-[#1D1D1F]">
                      Not ready to talk yet? Email yourself a printable copy of these exact numbers.
                    </p>
                    <p className="text-xs text-[#515154]">
                      100% private &bull; No phone number required &bull; Zero credit pull
                    </p>
                  </div>
                </div>
                {quickEmailSent ? (
                  <div className="flex items-center gap-2 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] px-4 py-3 text-xs font-bold text-[#065F46]">
                    <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0" />
                    <span>
                      Sent to {quickEmail} from info@capitalbridgesolutions.com. Keep it for your records or reply anytime.
                    </span>
                  </div>
                ) : (
                  <form onSubmit={handleQuickEmailSummary} className="flex flex-col sm:flex-row gap-2.5">
                    <input
                      type="email"
                      required
                      value={quickEmail}
                      onChange={(e) => setQuickEmail(e.target.value)}
                      placeholder="Enter your email address..."
                      className="flex-1 px-4 py-2.5 rounded-xl bg-white border border-[#BFDBFE] text-sm text-[#1D1D1F] placeholder-[#86868B] focus:outline-none focus:border-[#0066CC]"
                    />
                    <button
                      type="submit"
                      disabled={quickEmailSending}
                      className="px-5 py-2.5 rounded-xl bg-[#0066CC] hover:bg-[#0055B3] text-white text-xs sm:text-sm font-bold shadow-sm transition-colors disabled:opacity-50 whitespace-nowrap"
                    >
                      {quickEmailSending ? 'Sending...' : 'Email Me This Summary'}
                    </button>
                  </form>
                )}
                {quickEmailError && (
                  <p className="text-xs font-semibold text-rose-600">{quickEmailError}</p>
                )}
              </div>
            </div>

            {/* Right 5 Columns: Confidential Partner Action Card with Visual Advisory Header */}
            <div className="lg:col-span-5 bg-white rounded-3xl border border-[#D2D2D7]/90 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden sticky top-20">
              {/* Visual Advisory Banner */}
              <div className="relative h-40 w-full bg-[#1D1D1F] overflow-hidden">
                <img
                  src="/images/cbs_advisory_desk_clean.jpg"
                  alt="Capital Bridge Solutions Advisory Desk"
                  className="w-full h-full object-cover object-center opacity-90"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                <div className="absolute bottom-3.5 left-5 right-5 text-white">
                  <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#059669] text-[10px] font-extrabold uppercase tracking-wider mb-1">
                    <Award className="w-3 h-3" /> Private Deal Review
                  </div>
                  <h3 className="text-lg font-extrabold leading-tight">
                    Request Confidential Scenario Review
                  </h3>
                  <p className="text-xs text-white/85">
                    Erol Senel, Mortgage Broker • NMLS #252085 • info@capitalbridgesolutions.com
                  </p>
                </div>
              </div>

              <div className="p-6 sm:p-8 space-y-6">
                {/* 1-Tap Smartphone Buttons */}
                <div className="grid grid-cols-2 gap-3">
                  <a
                    href="tel:9493393555"
                    onClick={() => trackInteraction('Tapped Call (949) 339-3555')}
                    className="flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-[#0066CC] hover:bg-[#0055B3] text-white font-bold text-xs sm:text-sm shadow-sm transition-all"
                  >
                    <Phone className="w-4 h-4" />
                    <span>Call (949) 339-3555</span>
                  </a>
                  <a
                    href={`sms:+19496146360?&body=${smsBody}`}
                    onClick={() => trackInteraction('Tapped 1-Tap Confidential Text -> (949) 614-6360')}
                    className="flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-[#F5F5F7] hover:bg-[#E5E5EA] text-[#1D1D1F] border border-[#D2D2D7] font-bold text-xs sm:text-sm transition-all"
                  >
                    <MessageSquare className="w-4 h-4 text-[#0066CC]" />
                    <span>1-Tap Confidential Text</span>
                  </a>
                </div>

                {!isSubmitted ? (
                  <form onSubmit={handleFormSubmit} className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#515154] mb-1">
                        Principal / Trustee Name
                      </label>
                      <input
                        type="text"
                        required
                        value={contactForm.name}
                        onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F5F7] border border-[#D2D2D7] text-sm font-medium text-[#1D1D1F] focus:outline-none focus:border-[#0066CC] focus:bg-white"
                      />
                    </div>

                    <div className="grid sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#515154] mb-1">
                          Direct Mobile / Phone
                        </label>
                        <input
                          type="tel"
                          required
                          placeholder="(555) 000-0000"
                          value={contactForm.phone}
                          onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F5F7] border border-[#D2D2D7] text-sm font-medium text-[#1D1D1F] focus:outline-none focus:border-[#0066CC] focus:bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#515154] mb-1">
                          Confidential Email
                        </label>
                        <input
                          type="email"
                          required
                          value={contactForm.email}
                          onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F5F7] border border-[#D2D2D7] text-sm font-medium text-[#1D1D1F] focus:outline-none focus:border-[#0066CC] focus:bg-white"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#515154] mb-1">
                        Selected Structure & Notes
                      </label>
                      <textarea
                        rows={3}
                        value={contactForm.notes}
                        onChange={(e) => setContactForm({ ...contactForm, notes: e.target.value })}
                        className="w-full px-3.5 py-2 rounded-xl bg-[#F5F5F7] border border-[#D2D2D7] text-xs font-medium text-[#1D1D1F] focus:outline-none focus:border-[#0066CC] focus:bg-white"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full py-3.5 px-6 rounded-2xl bg-[#1D1D1F] hover:bg-[#333336] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md transition-all"
                    >
                      <span>
                        {isSubmitting
                          ? 'Submitting Request...'
                          : 'Request My Confidential Review'}
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </button>

                    <p className="text-[11px] text-center text-[#86868B]">
                      🔒 100% Confidential. No SSN or credit pull required to review payoff figures.
                    </p>
                  </form>
                ) : (
                  <div className="bg-[#ECFDF5] border border-[#A7F3D0] rounded-2xl p-6 text-center space-y-2">
                    <CheckCircle2 className="w-10 h-10 text-[#059669] mx-auto" />
                    <h4 className="text-base font-extrabold text-[#065F46]">
                      Confidential Review Request Received
                    </h4>
                    <p className="text-xs text-[#047857]">
                      <strong>Erol Senel (NMLS #252085)</strong> and our team at Capital Bridge Solutions have
                      been notified and will review your scenario shortly.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Phase 1: 38-Second Live-Action Integrity Film ("What You've Built") */}
          <div className="no-print rounded-3xl bg-[#060B16] text-white border border-white/10 shadow-[0_24px_60px_-20px_rgba(6,11,22,0.55)] overflow-hidden">
            <div className="grid lg:grid-cols-12 items-center">
              <div className="lg:col-span-5 p-6 sm:p-8 lg:p-10 space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-mono font-semibold uppercase tracking-wider text-cyan-300">
                  <span>Meet Our Brokerage • 0:38 Film</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight text-white">
                  What You&rsquo;ve Built.
                </h2>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Unlike wholesalers or cash-buyer postcards trying to buy your equity at a steep discount, we are a licensed California mortgage brokerage (<strong>NMLS #252085</strong>) that shops 50+ lending partners so you can keep what you worked years to build.
                </p>
                <p className="text-sm italic font-serif text-emerald-300">
                  &ldquo;We&rsquo;re here to help the best possible way we can &mdash; with integrity.&rdquo;
                </p>
                <div className="pt-1 text-xs text-slate-400">
                  Erol Senel, Mortgage Broker &bull; Direct: <a href="tel:9493393555" className="text-cyan-300 font-semibold hover:underline">(949) 339-3555</a>
                </div>
              </div>

              <div className="lg:col-span-7 p-4 sm:p-6 lg:pr-8">
                <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black ring-1 ring-white/15 shadow-2xl">
                  <video
                    src="/videos/cbs-integrity-film.mp4"
                    poster="/videos/cbs-integrity-poster.jpg"
                    controls={filmPlaying}
                    playsInline
                    preload="metadata"
                    onPlay={() => {
                      if (!filmPlaying) {
                        setFilmPlaying(true);
                        trackInteraction('Watched 38s Integrity Film on Private Deal Page');
                      }
                    }}
                    className="h-full w-full object-cover"
                    id="rescue-integrity-video"
                  />
                  {!filmPlaying && (
                    <button
                      type="button"
                      onClick={() => {
                        const vid = document.getElementById('rescue-integrity-video') as HTMLVideoElement | null;
                        if (vid) {
                          vid.muted = false;
                          vid.play().catch(() => {});
                        }
                        setFilmPlaying(true);
                        trackInteraction('Played 38s Integrity Film on Private Deal Page');
                      }}
                      className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-t from-black/75 via-black/25 to-black/10 hover:bg-black/30 transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-3 pl-2.5 pr-5 py-2.5 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-xl border border-white/25 shadow-xl transition-transform hover:scale-[1.03]">
                        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-slate-950">
                          <svg className="w-5 h-5 ml-0.5" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l11.02-6.86a1 1 0 0 0 0-1.7L9.52 4.29A1 1 0 0 0 8 5.14z" />
                          </svg>
                        </span>
                        <span className="text-left">
                          <span className="block text-sm font-bold text-white">Watch the 38-Sec Film</span>
                          <span className="block text-[11px] font-mono text-slate-200">With Sound &bull; Capital Bridge Solutions</span>
                        </span>
                      </span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          VIEW 2: COMPACT PULL-TAB HARD LETTER FORMAT WITH SCANNABLE QR CODE
         ===================================================================== */}
      {viewMode === 'letter' && (
        <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-8">
          {/* Action Bar Above Letter (Hidden when printing) */}
          <div className="no-print mb-5 bg-white rounded-2xl border border-[#D2D2D7] p-4 flex flex-wrap items-center justify-between gap-4 shadow-sm">
            <div>
              <h2 className="text-sm font-bold text-[#1D1D1F]">
                Compact Pull-Tab Hard Letter + Scannable QR Code (~130 Words)
              </h2>
              <p className="text-xs text-[#515154]">
                Sized to fit cleanly inside standard pull-tab / tear-strip rigid cardboard mailers with perforation safe zones.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0066CC] hover:bg-[#0055B3] text-white text-xs font-bold shadow-sm transition-all"
              >
                <Printer className="w-4 h-4" />
                <span>Print Pull-Tab Letter PDF</span>
              </button>
            </div>
          </div>

          {/* Pull-Tab Hard Letter Safe-Zone Sheet */}
          <div className="print-sheet bg-white text-[#1D1D1F] rounded-2xl border-2 border-dashed border-[#D2D2D7] shadow-[0_12px_40px_rgb(0,0,0,0.06)] p-6 sm:p-8 space-y-3.5 leading-snug">
            {/* Compact Letterhead */}
            <div className="flex justify-between items-center border-b-2 border-[#1D1D1F] pb-3">
              <div className="flex items-center gap-3">
                <img
                  src="/Capital_Bridge_solutions_Logo_Cropped.png"
                  alt="Capital Bridge Solutions"
                  className="h-8 w-auto object-contain"
                />
                <div className="border-l border-[#D2D2D7] pl-3">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-[#0066CC]">
                    PRIVATE REAL ESTATE FINANCING & EQUITY REVIEW
                  </p>
                  <p className="text-[11px] text-[#515154] font-medium">
                    Erol Senel, Mortgage Broker • NMLS #252085
                  </p>
                </div>
              </div>
              <div className="text-right text-[11px] text-[#1D1D1F] space-y-0.5">
                <p className="font-bold">(949) 339-3555</p>
                <p className="text-[#515154]">info@capitalbridgesolutions.com</p>
              </div>
            </div>

            {/* Date & Recipient Row */}
            <div className="flex flex-col sm:flex-row sm:justify-between gap-2 text-xs">
              <div className="space-y-0.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#0066CC]">
                  CONFIDENTIAL – PRIVATE DEAL REVIEW
                </p>
                <p className="font-bold text-[#1D1D1F]">
                  {lead.ownerPerson} <span className="font-normal text-[#515154]">({lead.ownerEntity})</span>
                </p>
                <p className="text-[#333336]">
                  {lead.mailingAddress}, {lead.mailingCityStateZip}
                </p>
              </div>
              <div className="sm:text-right text-[11px] text-[#515154] space-y-0.5">
                <p className="font-semibold text-[#1D1D1F]">{lead.letterDate}</p>
                <p>APN: {lead.apn}</p>
              </div>
            </div>

            {/* Slim 3-Column Property Math Snapshot Bar */}
            <div className="grid grid-cols-3 gap-2.5 bg-[#F5F5F7] border border-[#D2D2D7] rounded-xl p-2.5 text-left">
              <div className="bg-white px-3 py-2 rounded-lg border border-[#E5E5EA]">
                <p className="text-[9px] font-bold uppercase text-[#86868B]">Protected Equity</p>
                <p className="text-sm sm:text-base font-extrabold text-[#059669]">
                  ${(lead.protectedEquity / 1000000).toFixed(2)}M ({lead.equityPercent}%)
                </p>
              </div>
              <div className="bg-white px-3 py-2 rounded-lg border border-[#E5E5EA]">
                <p className="text-[9px] font-bold uppercase text-[#0066CC]">1st Lien (Keep)</p>
                <p className="text-sm sm:text-base font-extrabold text-[#1D1D1F]">
                  {lead.firstLien.rate.toFixed(2)}% Fixed
                </p>
              </div>
              <div className="bg-white px-3 py-2 rounded-lg border border-[#E5E5EA]">
                <p className="text-[9px] font-bold uppercase text-[#B45309]">2nd Lien Target</p>
                <p className="text-sm sm:text-base font-extrabold text-[#92400E]">
                  ${lead.secondLien.amount.toLocaleString()}
                </p>
              </div>
            </div>

            {/* Personal Pull-Tab Reveal Headline */}
            <div className="bg-[#F0F7FF] border-l-4 border-[#0066CC] px-4 py-2.5 rounded-r-xl text-[13px] sm:text-sm font-extrabold text-[#1D1D1F] leading-snug">
              {lead.letterSubject}
            </div>

            {/* Short Salutation & Punchy Body */}
            <div className="space-y-2 text-xs sm:text-[12.5px] text-[#1D1D1F] leading-relaxed">
              <p className="font-semibold">Dear {lead.ownerSalutation},</p>
              {lead.letterParagraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>

            {lead.letterBullets.length > 0 && (
              <div className="bg-[#F5F5F7] border border-[#D2D2D7] rounded-xl p-3 space-y-1 text-xs">
                {lead.letterBullets.map((b, idx) => (
                  <div key={idx} className="flex items-start gap-2">
                    <span className="font-bold text-[#0066CC]">•</span>
                    <p className="text-[#1D1D1F]">{b}</p>
                  </div>
                ))}
              </div>
            )}

            {/* 2 Crisp Solutions + Closing Line */}
            <div className="space-y-2 text-xs sm:text-[12.5px] text-[#1D1D1F] leading-relaxed">
              {lead.letterSolutionIntro && (
                <p className="font-semibold">{lead.letterSolutionIntro}</p>
              )}
              <div className="bg-[#F5F5F7] border border-[#D2D2D7] rounded-xl p-3 space-y-1.5 text-xs">
                {lead.letterSolutions.map((s, idx) => (
                  <div key={idx} className="flex items-start gap-2">
                    <span className="font-extrabold text-[#059669]">{idx + 1}.</span>
                    <p>{s}</p>
                  </div>
                ))}
              </div>
              <p>{lead.letterClosing}</p>
            </div>

            {/* Compact Signature + PRIVATE DEAL QR Code Box */}
            <div className="pt-2.5 border-t border-[#E5E5EA] grid sm:grid-cols-12 gap-4 items-center">
              <div className="sm:col-span-5 space-y-1 text-xs">
                <p className="text-[#515154]">Warm regards,</p>
                <div>
                  <p className="font-extrabold text-sm text-[#1D1D1F]">Erol Senel</p>
                  <p className="text-xs font-semibold text-[#333336]">Mortgage Broker</p>
                  <p className="text-xs font-semibold text-[#0066CC]">
                    Capital Bridge Solutions • NMLS #252085
                  </p>
                  <p className="text-[11px] font-bold text-[#1D1D1F] mt-0.5">
                    (949) 339-3555 • info@capitalbridgesolutions.com
                  </p>
                </div>
              </div>

              {/* High-Contrast Apple-Clean QR Code Box */}
              <div className="sm:col-span-7 bg-[#F0F7FF] border-2 border-[#0066CC]/30 rounded-xl p-3 flex items-center gap-3.5">
                <img
                  src={qrImageUrl}
                  alt={`QR Code for ${lead.propertyShort}`}
                  className="w-20 h-20 rounded-lg bg-white p-1 border border-[#D2D2D7] shrink-0"
                />
                <div className="space-y-0.5 text-left">
                  <span className="inline-block px-2 py-0.5 rounded bg-[#0066CC] text-white text-[10px] font-extrabold uppercase tracking-wider">
                    🔒 PRIVATE DEAL
                  </span>
                  <p className="text-xs font-extrabold text-[#1D1D1F]">
                    Scan With Your Phone Camera
                  </p>
                  <p className="text-[11px] text-[#333336] leading-snug">
                    Opens custom payment options for <strong>{lead.propertyShort}</strong> (no login or credit pull).
                  </p>
                  <p className="text-[10px] font-mono font-bold text-[#0066CC] break-all">
                    capitalbridgesolutions.com/rescue/{lead.id}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
