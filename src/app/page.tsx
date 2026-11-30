'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, ArrowUpRight, CheckCircle2, Phone, X } from 'lucide-react';
import { DynamicHeroHeadline } from '@/components/DynamicHeroHeadline';
import { HeroLeadForm } from '@/components/HeroLeadForm';
import { LiveDSCRStrip } from '@/components/LiveDSCRStrip';
import { QuickCaptureForm } from '@/components/QuickCaptureForm';
import { FAQ } from '@/components/FAQ';
import { AIOptimizedContent } from '@/components/AIOptimizedContent';
import { StickyMobileCTA } from '@/components/StickyMobileCTA';
import {
  BridgeVaultIcon,
  CapVoiceWaveIcon,
  CoastalPinIcon,
  DirectAdvisorIcon,
  EquityLockIcon,
  NoDocShieldIcon,
  PortfolioKeyIcon,
  TransparentPointsIcon,
  VelocityClockIcon,
  VerifiedNmlsBadgeIcon,
  WeekendDeskIcon,
  YieldChartIcon,
} from '@/components/icons/CBSIcons';

declare global {
  interface Window {
    gtag?: (...args: any[]) => void;
  }
}

export default function Home() {
  const [showDisclosureModal, setShowDisclosureModal] = useState(false);

  const programs = [
    {
      icon: YieldChartIcon,
      accent: 'text-blue-600 bg-blue-50 border-blue-200/80',
      badge: 'Rates from 5.99%',
      title: 'DSCR Rental Loans',
      description:
        'Qualify strictly on property cash flow—zero W-2s, tax returns, or personal DTI limits. Ideal for 1–4 units, long-term rentals, and Airbnb / STR portfolios.',
      bullets: ['30-year fixed & IO options', 'Up to 85% LTV purchase / 80% cash-out', 'Close cleanly inside an LLC'],
      href: '/services',
    },
    {
      icon: EquityLockIcon,
      accent: 'text-emerald-600 bg-emerald-50 border-emerald-200/80',
      badge: 'Keep Your Low 1st',
      title: '2nd-Lien & Equity Rescue',
      description:
        'Protect an existing 2.5%–4.5% first mortgage while curing arrears, paying off a matured 2nd lien, or unlocking capital with optional 12-month payment reserves.',
      bullets: ['Leave low-rate 1st mortgage intact', 'Optional 12-mo $0 out-of-pocket reserve', 'Close in 7–10 business days'],
      href: '/services',
    },
    {
      icon: VelocityClockIcon,
      accent: 'text-amber-600 bg-amber-50 border-amber-200/80',
      badge: '7–10 Bus. Days',
      title: 'Private Money & Bridge',
      description:
        'Compete directly against all-cash buyers on fix-and-flips, value-add projects, and tight-escrow acquisitions without 45-day bank committees.',
      bullets: ['Purchase + rehab funding structures', 'Balloon note & maturity takeouts', 'Fast asset-focused review'],
      href: '/services',
    },
    {
      icon: NoDocShieldIcon,
      accent: 'text-cyan-700 bg-cyan-50 border-cyan-200/80',
      badge: '0.75% Pts > $450K',
      title: 'Self-Employed & No-Doc',
      description:
        'Engineered for entrepreneurs, 1099 operators, and multi-entity investors whose smart tax write-offs disqualify them at traditional retail banks.',
      bullets: ['No tax returns or paystubs', 'Bank statement & asset-depletion paths', 'Unlimited financed properties'],
      href: '/blog/best-lenders-self-employed-california',
    },
  ];

  const advantages = [
    {
      icon: DirectAdvisorIcon,
      title: '1-on-1 Investor Advisory Desk',
      description:
        'Work directly with seasoned real estate financing specialists who review deal math alongside you—never bounced around a call-center ticket queue.',
    },
    {
      icon: WeekendDeskIcon,
      title: 'Full Saturday Availability',
      description:
        'Competitive deals happen on weekends. While big-box institutions shut down Friday at 5 PM, our desk runs numbers and reviews scenarios on Saturdays.',
    },
    {
      icon: TransparentPointsIcon,
      title: '0.75% Points on Loans Over $450K',
      description:
        'Institutional-grade pricing transparency with zero junk fees—saving investors thousands upfront compared to typical 2–3 point retail structures.',
    },
    {
      icon: PortfolioKeyIcon,
      title: 'Built for Complex Portfolios & LLCs',
      description:
        'Seamless closing in LLCs, Trusts, and multi-entity structures with no cap on total properties financed across California and all 50 states.',
    },
  ];

  const caMarkets = [
    {
      name: 'Los Angeles',
      avg: '$825K',
      yield: '4.8%',
      dscr: '1.15x',
      desc: 'Single-family, 2–4 unit multiplexes, and coastal value-add from Echo Park to Venice.',
      href: '/locations/california/los-angeles',
    },
    {
      name: 'Orange County',
      avg: '$955K',
      yield: '4.5%',
      dscr: '1.18x',
      desc: 'Premier coastal and luxury equity markets—home to our Southern California headquarters.',
      href: '/locations/california/orange-county',
    },
    {
      name: 'San Diego',
      avg: '$795K',
      yield: '5.2%',
      dscr: '1.22x',
      desc: 'Strong rental fundamentals driven by biotech, defense, and coastal vacation demand.',
      href: '/locations/california/san-diego',
    },
    {
      name: 'San Francisco',
      avg: '$1.43M',
      yield: '3.9%',
      dscr: '1.08x',
      desc: 'High-equity Bay Area rentals, jumbo DSCR, and low-LTV equity structures.',
      href: '/locations/california/san-francisco',
    },
    {
      name: 'Sacramento',
      avg: '$525K',
      yield: '6.1%',
      dscr: '1.35x',
      desc: 'Leading California cash-flow yields with high DSCR ratios and strong renter absorption.',
      href: '/locations/california/sacramento',
    },
    {
      name: 'Complete CA Guide',
      avg: 'All 58',
      yield: 'Counties',
      dscr: '5.99%+',
      desc: 'Full 2026 California DSCR requirements, county rent benchmarks, and program comparisons.',
      href: '/locations/california/dscr-loans',
    },
  ];

  const testimonials = [
    {
      author: {
        name: 'Michael Thompson',
        role: 'Portfolio Investor',
        location: 'San Francisco, CA',
      },
      body: 'Their DSCR loan structures helped me scale from 3 to 12 properties in 18 months. Clean numbers, responsive direct communication, and zero tax-return friction.',
      highlight: 'Scaled 3 → 12 Properties',
    },
    {
      author: {
        name: 'Sandra Martinez',
        role: 'Commercial Developer',
        location: 'Austin, TX',
      },
      body: 'The financing terms fit our mixed-use timeline down to the day. Their team understood entity vesting and draw schedules immediately without bank committee delays.',
      highlight: '$14M Mixed-Use Funded',
    },
    {
      author: {
        name: 'Robert Chen',
        role: 'Multi-Family Principal',
        location: 'Seattle, WA',
      },
      body: 'Restructuring our apartment portfolio was seamless. Transparent upfront pricing and market-leading terms unlocked significant monthly cash-flow improvements.',
      highlight: '$2.3M Annual Debt Relief',
    },
  ];

  return (
    <main className="min-h-screen bg-[#060B16]">
      {/* =====================================================================
          BAND 1: ABOVE-THE-FOLD SPLIT ARCHITECTURAL HERO (LUMINOUS OBSIDIAN)
         ===================================================================== */}
      <section className="relative isolate overflow-hidden pt-10 pb-16 lg:pt-16 lg:pb-20">
        {/* Subtle Architectural Background + Luminous Mesh */}
        <div className="absolute inset-0 -z-10">
          <Image
            src="/images/cbs_frontpage_hero_hd_1.jpg"
            alt="California investment real estate"
            fill
            priority
            quality={95}
            sizes="100vw"
            className="object-cover object-center opacity-25 scale-[1.02]"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#060B16]/90 via-[#060B16]/80 to-[#060B16]" />
          <div className="absolute inset-0 bg-arch-grid opacity-70" />
          <div className="absolute -top-32 left-1/4 w-[620px] h-[420px] rounded-full bg-blue-600/20 blur-[130px] pointer-events-none" />
          <div className="absolute bottom-0 right-1/5 w-[520px] h-[360px] rounded-full bg-emerald-500/15 blur-[130px] pointer-events-none" />
        </div>

        <div className="container relative">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center max-w-6xl mx-auto">
            {/* Left 7 Columns: Authority, Headline, Vibrant Metric Pills & Instant Actions */}
            <div className="lg:col-span-7 space-y-7 text-center lg:text-left">
              {/* Institutional Live Credential Pill */}
              <div className="inline-flex flex-wrap items-center justify-center lg:justify-start gap-2.5 px-3.5 py-1.5 rounded-full bg-white/[0.05] border border-white/[0.12] backdrop-blur-md">
                <VerifiedNmlsBadgeIcon className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="text-xs font-mono font-semibold text-slate-200 tracking-wide">
                  NMLS #252085 • California &amp; All 50 States
                </span>
                <span className="hidden sm:inline-block w-1 h-1 rounded-full bg-slate-500" />
                <span className="hidden sm:inline text-xs font-medium text-emerald-300">
                  Open Mon–Sat
                </span>
              </div>

              <div className="space-y-4">
                <DynamicHeroHeadline />
                <p className="text-base sm:text-lg text-slate-300 max-w-xl mx-auto lg:mx-0 leading-relaxed">
                  Asset-based DSCR loans, surgical 2nd-lien equity solutions, and private investor capital. Review your scenario in 24 hours and close in{' '}
                  <span className="text-white font-semibold">7–10 business days</span> with zero tax returns required.
                </p>
              </div>

              {/* 3 Vibrant Tabular Highlight Pills */}
              <div className="grid grid-cols-3 gap-3 max-w-xl mx-auto lg:mx-0">
                <div className="rounded-2xl bg-white/[0.04] border border-white/[0.1] p-3.5 sm:p-4 backdrop-blur-md text-left">
                  <div className="text-[10px] sm:text-[11px] font-mono uppercase tracking-wider text-slate-400">
                    DSCR From
                  </div>
                  <div className="font-mono text-xl sm:text-2xl font-extrabold text-emerald-400 tabular-nums mt-0.5">
                    5.99%
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">30-Yr Fixed</div>
                </div>

                <div className="rounded-2xl bg-white/[0.04] border border-white/[0.1] p-3.5 sm:p-4 backdrop-blur-md text-left">
                  <div className="text-[10px] sm:text-[11px] font-mono uppercase tracking-wider text-slate-400">
                    Fast Closing
                  </div>
                  <div className="font-mono text-xl sm:text-2xl font-extrabold text-cyan-300 tabular-nums mt-0.5">
                    7–10d
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">Business Days</div>
                </div>

                <div className="rounded-2xl bg-white/[0.04] border border-white/[0.1] p-3.5 sm:p-4 backdrop-blur-md text-left">
                  <div className="text-[10px] sm:text-[11px] font-mono uppercase tracking-wider text-slate-400">
                    Points (&gt;$450K)
                  </div>
                  <div className="font-mono text-xl sm:text-2xl font-extrabold text-white tabular-nums mt-0.5">
                    0.75%
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">No Junk Fees</div>
                </div>
              </div>

              {/* Instant Voice AI + Direct Phone Action Row */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new Event('openChatWidget'))}
                  className="group inline-flex items-center gap-2.5 px-5 py-3 rounded-xl bg-white/[0.07] hover:bg-white/[0.13] border border-cyan-400/35 text-white font-semibold text-sm backdrop-blur-md transition-all cursor-pointer"
                >
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400" />
                  </span>
                  <CapVoiceWaveIcon className="w-5 h-5 text-cyan-300" />
                  <span>Analyze a Deal Live with Cap AI</span>
                </button>

                <a
                  href="tel:+19493393555"
                  onClick={() =>
                    window.gtag &&
                    window.gtag('event', 'conversion', {
                      send_to: 'AW-1002915679/nvg3CMaA2J4bEN-Ond4D',
                    })
                  }
                  className="inline-flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-mono font-semibold text-slate-200 hover:text-white transition-colors"
                >
                  <Phone className="w-4 h-4 text-emerald-400" />
                  <span>(949) 339-3555</span>
                </a>
              </div>
            </div>

            {/* Right 5 Columns: Crisp Porcelain-White High-Trust Lead Capture Card */}
            <div className="lg:col-span-5">
              <div className="relative">
                <div className="absolute -inset-1 bg-gradient-to-br from-blue-500/40 via-cyan-400/25 to-emerald-400/35 rounded-[28px] blur-lg opacity-65 pointer-events-none" />
                <div className="relative bg-white rounded-3xl border border-slate-200/90 shadow-[0_28px_70px_-18px_rgba(2,6,23,0.8)] p-6 sm:p-7 text-slate-900">
                  <div className="flex items-start justify-between gap-3 pb-4 mb-5 border-b border-slate-100">
                    <div>
                      <div className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full mb-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        24–48 Hr Scenario Review
                      </div>
                      <h2 className="font-display text-xl font-extrabold text-slate-900 tracking-tight">
                        Request Custom Rate Options
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowDisclosureModal(true)}
                      className="text-[11px] text-slate-400 hover:text-slate-700 underline transition-colors shrink-0 pt-1 cursor-pointer"
                    >
                      Disclosure
                    </button>
                  </div>

                  <HeroLeadForm />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          BAND 2: INTERACTIVE LIVE DSCR DEAL DESK STRIP
         ===================================================================== */}
      <LiveDSCRStrip />

      {/* =====================================================================
          BAND 3: CLEAN PORCELAIN-WHITE INSTITUTIONAL PROGRAMS & METRICS BENTO
         ===================================================================== */}
      <section className="relative py-20 lg:py-24 bg-[#F8FAFC] text-slate-900 bg-arch-grid-light">
        <div className="container">
          <div className="max-w-6xl mx-auto space-y-14">
            {/* Section Header */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="max-w-2xl">
                <span className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-widest text-blue-600 mb-3">
                  <BridgeVaultIcon className="w-4 h-4" />
                  Specialized Capital Suite
                </span>
                <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-[-0.03em] text-slate-900 leading-tight">
                  Engineered for Real Estate Investors Who Move Faster Than Banks.
                </h2>
              </div>
              <Link
                href="/services"
                className="inline-flex items-center gap-2 text-sm font-bold text-blue-600 hover:text-blue-700 shrink-0"
              >
                <span>Explore All Loan Programs</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* 4 Bento Program Cards with Bespoke Dual-Tone SVG Icons */}
            <div className="grid md:grid-cols-2 gap-6">
              {programs.map((program) => {
                const IconComp = program.icon;
                return (
                  <div
                    key={program.title}
                    className="group bg-white rounded-3xl border border-slate-200/90 p-7 sm:p-8 shadow-[0_10px_35px_-15px_rgba(15,23,42,0.08)] hover:shadow-[0_20px_50px_-15px_rgba(37,99,235,0.16)] hover:border-blue-300/80 transition-all duration-300 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-4 mb-5">
                        <div
                          className={`w-13 h-13 p-3 rounded-2xl border ${program.accent} transition-transform duration-300 group-hover:scale-105`}
                        >
                          <IconComp className="w-7 h-7" />
                        </div>
                        <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-slate-100 text-slate-700 border border-slate-200">
                          {program.badge}
                        </span>
                      </div>

                      <h3 className="font-display text-2xl font-extrabold text-slate-900 mb-2.5">
                        {program.title}
                      </h3>
                      <p className="text-slate-600 text-sm sm:text-[15px] leading-relaxed mb-6">
                        {program.description}
                      </p>

                      <ul className="space-y-2.5 mb-7">
                        {program.bullets.map((bullet) => (
                          <li key={bullet} className="flex items-center gap-2.5 text-sm text-slate-700 font-medium">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <Link
                      href={program.href}
                      className="inline-flex items-center gap-1.5 text-sm font-bold text-blue-600 group-hover:text-blue-700 pt-4 border-t border-slate-100"
                    >
                      <span>View Program Terms</span>
                      <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </Link>
                  </div>
                );
              })}
            </div>

            {/* Unified Institutional Track-Record Strip */}
            <div className="rounded-3xl bg-[#060B16] text-white p-7 sm:p-10 shadow-2xl border border-slate-800 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-600/15 via-transparent to-emerald-500/15 pointer-events-none" />
              <div className="relative grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8 text-center lg:text-left divide-y lg:divide-y-0 lg:divide-x divide-white/10">
                <div className="pt-2 lg:pt-0">
                  <div className="font-mono text-3xl sm:text-4xl font-extrabold text-emerald-400 tabular-nums">
                    $500M+
                  </div>
                  <div className="text-xs sm:text-sm text-slate-300 font-medium mt-1">
                    Investment Volume Funded
                  </div>
                </div>
                <div className="pt-4 lg:pt-0 lg:pl-8">
                  <div className="font-mono text-3xl sm:text-4xl font-extrabold text-white tabular-nums">
                    3,500+
                  </div>
                  <div className="text-xs sm:text-sm text-slate-300 font-medium mt-1">
                    Real Estate Investors Served
                  </div>
                </div>
                <div className="pt-4 lg:pt-0 lg:pl-8">
                  <div className="font-mono text-3xl sm:text-4xl font-extrabold text-cyan-300 tabular-nums">
                    24–48h
                  </div>
                  <div className="text-xs sm:text-sm text-slate-300 font-medium mt-1">
                    Scenario &amp; Term Review
                  </div>
                </div>
                <div className="pt-4 lg:pt-0 lg:pl-8">
                  <div className="font-mono text-3xl sm:text-4xl font-extrabold text-white tabular-nums">
                    50 States
                  </div>
                  <div className="text-xs sm:text-sm text-slate-300 font-medium mt-1">
                    Nationwide Reach • NMLS #252085
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          BAND 4: THE CAPITAL BRIDGE ADVANTAGE (LUMINOUS OBSIDIAN)
         ===================================================================== */}
      <section className="relative py-20 lg:py-24 bg-[#060B16] text-white overflow-hidden">
        <div className="absolute inset-0 bg-arch-grid opacity-50 pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[780px] h-[360px] bg-blue-600/15 rounded-full blur-[140px] pointer-events-none" />

        <div className="container relative">
          <div className="max-w-6xl mx-auto">
            <div className="text-center max-w-3xl mx-auto mb-14">
              <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-blue-500/10 border border-blue-400/25 text-cyan-300 text-xs font-mono font-semibold uppercase tracking-widest mb-4">
                The Capital Bridge Advantage
              </span>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-[-0.03em] leading-tight mb-4">
                Direct Advisory Precision.{' '}
                <span className="text-slate-400">Zero Call-Center Friction.</span>
              </h2>
              <p className="text-base sm:text-lg text-slate-300 leading-relaxed">
                Large institutional lenders force investors into rigid call-center scripts and 45-day queues. We pair direct deal-structuring expertise with flexible capital across California and nationwide.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {advantages.map((adv) => {
                const IconComp = adv.icon;
                return (
                  <div
                    key={adv.title}
                    className="group rounded-3xl bg-[#0B1222]/90 border border-white/[0.08] hover:border-cyan-400/35 p-7 sm:p-8 transition-all duration-300 relative overflow-hidden"
                  >
                    <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500/20 to-cyan-400/10 border border-blue-400/25 flex items-center justify-center text-cyan-300 mb-5 group-hover:scale-105 transition-transform">
                      <IconComp className="w-6 h-6" />
                    </div>
                    <h3 className="font-display text-xl font-bold text-white mb-2.5">
                      {adv.title}
                    </h3>
                    <p className="text-slate-400 text-sm sm:text-[15px] leading-relaxed">
                      {adv.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          BAND 5: CALIFORNIA MARKET INTELLIGENCE & 2026 GUIDES (PORCELAIN)
         ===================================================================== */}
      <section className="py-20 lg:py-24 bg-[#F8FAFC] text-slate-900">
        <div className="container">
          <div className="max-w-6xl mx-auto space-y-16">
            {/* California Market Data Cards */}
            <div>
              <div className="text-center max-w-2xl mx-auto mb-12">
                <span className="inline-block text-xs font-mono font-bold uppercase tracking-widest text-blue-600 mb-3">
                  Local California Mastery
                </span>
                <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mb-3">
                  California DSCR Market Benchmarks
                </h2>
                <p className="text-base text-slate-600">
                  Explore rental yield, DSCR thresholds, and property financing insights across California&apos;s top investment metros.
                </p>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
                {caMarkets.map((m) => (
                  <Link
                    key={m.name}
                    href={m.href}
                    className="group bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs hover:shadow-[0_18px_40px_-15px_rgba(37,99,235,0.18)] hover:border-blue-300 transition-all duration-300 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-4">
                        <div className="flex items-center gap-2.5">
                          <span className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600">
                            <CoastalPinIcon className="w-5 h-5" />
                          </span>
                          <h3 className="font-display text-lg font-extrabold text-slate-900 group-hover:text-blue-600 transition-colors">
                            {m.name}
                          </h3>
                        </div>
                        <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 transition-colors" />
                      </div>

                      <div className="grid grid-cols-3 gap-2 mb-4 bg-slate-50 rounded-xl p-2.5 border border-slate-100 text-center">
                        <div>
                          <div className="text-[10px] font-mono uppercase text-slate-400">Avg</div>
                          <div className="font-mono text-xs font-bold text-slate-900">{m.avg}</div>
                        </div>
                        <div className="border-x border-slate-200/80">
                          <div className="text-[10px] font-mono uppercase text-slate-400">Yield</div>
                          <div className="font-mono text-xs font-bold text-emerald-700">{m.yield}</div>
                        </div>
                        <div>
                          <div className="text-[10px] font-mono uppercase text-slate-400">DSCR</div>
                          <div className="font-mono text-xs font-bold text-blue-700">{m.dscr}</div>
                        </div>
                      </div>

                      <p className="text-slate-600 text-sm leading-relaxed">{m.desc}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* 2026 Research & Investor Guides */}
            <div className="pt-6 border-t border-slate-200">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                <div>
                  <span className="text-xs font-mono font-bold uppercase tracking-widest text-emerald-600">
                    2026 Playbooks
                  </span>
                  <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                    Latest DSCR &amp; Self-Employed Guides
                  </h2>
                </div>
                <Link
                  href="/blog"
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-blue-600 hover:text-blue-700"
                >
                  <span>View All Articles</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              <div className="grid md:grid-cols-3 gap-5">
                <Link
                  href="/blog/best-dscr-loan-lenders-california"
                  className="group bg-white rounded-2xl border border-slate-200 p-6 hover:border-blue-300 hover:shadow-lg transition-all"
                >
                  <span className="inline-block text-[11px] font-mono font-bold text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-md mb-3">
                    2026 Comparison
                  </span>
                  <h3 className="font-display text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors mb-2">
                    Best DSCR Loan Programs in California (2026)
                  </h3>
                  <p className="text-slate-600 text-sm leading-relaxed mb-4">
                    Compare rates, LTV caps, origination points, and closing speed across California&apos;s top investor programs.
                  </p>
                  <span className="text-blue-600 text-xs font-bold inline-flex items-center gap-1">
                    Read Guide <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </Link>

                <Link
                  href="/blog/best-lenders-self-employed-california"
                  className="group bg-white rounded-2xl border border-slate-200 p-6 hover:border-blue-300 hover:shadow-lg transition-all"
                >
                  <span className="inline-block text-[11px] font-mono font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-md mb-3">
                    Self-Employed
                  </span>
                  <h3 className="font-display text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors mb-2">
                    Best Financing for Self-Employed Investors (2026)
                  </h3>
                  <p className="text-slate-600 text-sm leading-relaxed mb-4">
                    Bank statement, DSCR, and asset-based options built for 1099 contractors and LLC owners with tax write-offs.
                  </p>
                  <span className="text-blue-600 text-xs font-bold inline-flex items-center gap-1">
                    Read Complete Guide <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </Link>

                <Link
                  href="/blog/no-income-verification-loans"
                  className="group bg-white rounded-2xl border border-slate-200 p-6 hover:border-blue-300 hover:shadow-lg transition-all"
                >
                  <span className="inline-block text-[11px] font-mono font-bold text-cyan-700 bg-cyan-50 px-2.5 py-0.5 rounded-md mb-3">
                    No-Doc Playbook
                  </span>
                  <h3 className="font-display text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors mb-2">
                    No Income Verification Investment Loans
                  </h3>
                  <p className="text-slate-600 text-sm leading-relaxed mb-4">
                    How to qualify purely on rental yield and equity without submitting personal tax returns, W-2s, or paystubs.
                  </p>
                  <span className="text-blue-600 text-xs font-bold inline-flex items-center gap-1">
                    Read Guide <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          BAND 6: INVESTOR OUTCOMES + 60-SECOND QUOTE FORM (OBSIDIAN)
         ===================================================================== */}
      <section className="relative py-20 lg:py-24 bg-[#060B16] text-white overflow-hidden" id="quick-apply">
        <div className="absolute inset-0 bg-arch-grid opacity-40 pointer-events-none" />
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[740px] h-[360px] bg-emerald-500/15 rounded-full blur-[140px] pointer-events-none" />

        <div className="container relative">
          <div className="max-w-6xl mx-auto space-y-16">
            {/* Testimonials */}
            <div>
              <div className="text-center max-w-2xl mx-auto mb-12">
                <span className="text-xs font-mono font-bold uppercase tracking-widest text-emerald-400">
                  Verified Investor Results
                </span>
                <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight mt-2">
                  Trusted by Investors Nationwide
                </h2>
              </div>

              <div className="grid lg:grid-cols-3 gap-6">
                {testimonials.map((t) => (
                  <div
                    key={t.author.name}
                    className="rounded-3xl bg-[#0B1222]/90 border border-white/[0.08] p-7 flex flex-col justify-between space-y-6"
                  >
                    <div className="space-y-4">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-mono font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-400/25">
                        {t.highlight}
                      </span>
                      <p className="text-slate-200 text-sm sm:text-[15px] leading-relaxed">
                        &ldquo;{t.body}&rdquo;
                      </p>
                    </div>
                    <div className="pt-4 border-t border-white/[0.07]">
                      <div className="font-display font-bold text-white text-sm">
                        {t.author.name}
                      </div>
                      <div className="text-xs text-slate-400 mt-0.5">
                        {t.author.role} • {t.author.location}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 60-Second Quote Box */}
            <div className="max-w-4xl mx-auto">
              <div className="text-center mb-8">
                <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-white mb-3">
                  Get Your Free Rate Quote in 60 Seconds
                </h2>
                <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto">
                  No credit pull. No obligations. Receive clear DSCR, bridge, or 2nd-lien options tailored to your property.
                </p>
              </div>

              <QuickCaptureForm />

              <div className="text-center mt-5">
                <button
                  type="button"
                  onClick={() => setShowDisclosureModal(true)}
                  className="text-xs text-slate-400 hover:text-slate-200 underline transition-colors cursor-pointer"
                >
                  Advertiser &amp; Licensing Disclosure
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          BAND 7: MODERN PORCELAIN FAQ SECTION
         ===================================================================== */}
      <section className="py-20 lg:py-24 bg-[#F8FAFC] text-slate-900">
        <div className="container">
          <FAQ />
        </div>
      </section>

      {/* Working Accessible Advertiser & Licensing Disclosure Modal */}
      {showDisclosureModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowDisclosureModal(false)}
        >
          <div
            className="bg-white text-slate-900 rounded-3xl border border-slate-200 max-w-lg w-full p-6 sm:p-8 shadow-2xl space-y-4 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-blue-600">
                  Licensing &amp; Regulatory Notice
                </p>
                <h3 className="font-display text-xl font-extrabold text-slate-900 mt-0.5">
                  Advertiser Disclosure
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close Disclosure"
                onClick={() => setShowDisclosureModal(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-sm text-slate-600 leading-relaxed">
              <p>
                <strong className="text-slate-900">Capital Bridge Solutions</strong> (Erol Senel, Mortgage Broker,{' '}
                <span className="font-mono font-semibold text-slate-900">NMLS #252085</span>) is a private mortgage brokerage arranging investment and residential real estate financing options.
              </p>
              <p>
                Displayed interest rates, DSCR estimates, points, and closing timelines (such as 5.99% starting rates or 7–10 business day closings) are illustrative only and do not constitute a commitment to lend. All loan structures are subject to property review, valuation, title clearance, and program qualification.
              </p>
              <p className="text-xs text-slate-500 pt-1">
                Equal Housing Opportunity. Direct inquiries: (949) 339-3555 or info@capitalbridgesolutions.com.
              </p>
            </div>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => setShowDisclosureModal(false)}
                className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* AI Optimized Content - Hidden structured semantic layer */}
      <AIOptimizedContent />

      {/* Sticky Mobile CTA */}
      <StickyMobileCTA />
    </main>
  );
}
