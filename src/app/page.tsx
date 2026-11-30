'use client';

import { useState } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Phone, X } from '@/components/icons';
import { DynamicHeroHeadline } from '@/components/DynamicHeroHeadline';
import { HeroLeadForm } from '@/components/HeroLeadForm';
import { LiveDSCRStrip } from '@/components/LiveDSCRStrip';
import {
  DSCRFlowExplainer,
  ClosingSpeedRaceExplainer,
  EquityShieldExplainer,
  SaturdayHumanSpotlight,
} from '@/components/VisualExplainers';
import { CaliforniaMarketExplorer } from '@/components/CaliforniaMarketExplorer';
import { QuickCaptureForm } from '@/components/QuickCaptureForm';
import { FAQ } from '@/components/FAQ';
import { AIOptimizedContent } from '@/components/AIOptimizedContent';
import { StickyMobileCTA } from '@/components/StickyMobileCTA';
import {
  CapVoiceWaveIcon,
  VerifiedNmlsBadgeIcon,
} from '@/components/icons/CBSIcons';

declare global {
  interface Window {
    gtag?: (...args: any[]) => void;
  }
}

export default function Home() {
  const [showDisclosureModal, setShowDisclosureModal] = useState(false);

  return (
    <main className="min-h-screen bg-[#060B16]">
      {/* =====================================================================
          BAND 1: VIBRANT REAL-PEOPLE SPLIT HERO
         ===================================================================== */}
      <section className="relative isolate overflow-hidden pt-10 pb-16 lg:pt-16 lg:pb-20">
        {/* Vibrant Real-People California Hero Backdrop */}
        <div className="absolute inset-0 -z-10">
          <Image
            src="/images/cbs_frontpage_hero_hd_1.jpg"
            alt="Real estate investors outside their investment property"
            fill
            priority
            quality={95}
            sizes="100vw"
            className="object-cover object-center opacity-45 scale-[1.01]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#060B16]/95 via-[#060B16]/75 to-[#060B16]/65" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#060B16]/50 via-transparent to-[#060B16]" />
          <div className="absolute -top-24 left-1/4 w-[560px] h-[380px] rounded-full bg-blue-600/20 blur-[130px] pointer-events-none" />
          <div className="absolute bottom-0 right-1/4 w-[480px] h-[320px] rounded-full bg-emerald-500/15 blur-[130px] pointer-events-none" />
        </div>

        <div className="container relative">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center max-w-6xl mx-auto">
            {/* Left 7 Columns: Tight Headline + Minimal Metric Strip + Live Voice CTA */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-7 space-y-6 text-center lg:text-left"
            >
              <div className="inline-flex flex-wrap items-center justify-center lg:justify-start gap-2.5 px-3.5 py-1.5 rounded-full bg-white/[0.08] border border-white/[0.15] backdrop-blur-md">
                <VerifiedNmlsBadgeIcon className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="text-xs font-mono font-semibold text-white tracking-wide">
                  NMLS #252085 • California &amp; All 50 States
                </span>
                <span className="hidden sm:inline-block w-1 h-1 rounded-full bg-slate-400" />
                <span className="hidden sm:inline text-xs font-semibold text-emerald-300">
                  Open Mon–Sat
                </span>
              </div>

              <div className="space-y-4">
                <DynamicHeroHeadline />
                <p className="text-base sm:text-lg text-slate-200 max-w-xl mx-auto lg:mx-0 leading-relaxed">
                  DSCR rental loans, 2nd-lien equity rescue, and fast private investor capital—closing in{' '}
                  <span className="text-white font-semibold">7–10 business days</span> with zero tax returns.
                </p>
              </div>

              {/* Clean Minimal 3-Figure Bar (No Heavy Card Clutter) */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-6 sm:gap-8 pt-1">
                <div>
                  <div className="font-mono text-2xl sm:text-3xl font-extrabold text-emerald-400 tabular-nums">
                    5.99%
                  </div>
                  <div className="text-xs text-slate-300 font-medium">DSCR Rates From</div>
                </div>
                <div className="h-9 w-px bg-white/15" />
                <div>
                  <div className="font-mono text-2xl sm:text-3xl font-extrabold text-cyan-300 tabular-nums">
                    7–10 Days
                  </div>
                  <div className="text-xs text-slate-300 font-medium">Business Closing</div>
                </div>
                <div className="h-9 w-px bg-white/15" />
                <div>
                  <div className="font-mono text-2xl sm:text-3xl font-extrabold text-white tabular-nums">
                    0.75%
                  </div>
                  <div className="text-xs text-slate-300 font-medium">Points (&gt;$450K)</div>
                </div>
              </div>

              {/* Direct Voice AI + Phone Triggers */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new Event('openChatWidget'))}
                  className="group inline-flex items-center gap-2.5 px-5 py-3 rounded-xl bg-white/[0.1] hover:bg-white/[0.16] border border-cyan-400/40 text-white font-semibold text-sm backdrop-blur-md transition-all cursor-pointer"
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
                  className="inline-flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-mono font-semibold text-white hover:text-emerald-300 transition-colors"
                >
                  <Phone className="w-4 h-4 text-emerald-400" />
                  <span>(949) 339-3555</span>
                </a>
              </div>
            </motion.div>

            {/* Right 5 Columns: Crisp White Elevated Lead Capture Card */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-5"
            >
              <div className="relative">
                <div className="absolute -inset-1 bg-gradient-to-br from-blue-500/40 via-cyan-400/25 to-emerald-400/35 rounded-[28px] blur-lg opacity-65 pointer-events-none" />
                <div className="relative bg-white rounded-3xl border border-slate-200/90 shadow-[0_28px_70px_-18px_rgba(2,6,23,0.85)] p-6 sm:p-7 text-slate-900">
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
            </motion.div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          BAND 2: INTERACTIVE 5-SECOND LIVE DSCR SIMULATOR
         ===================================================================== */}
      <LiveDSCRStrip />

      {/* =====================================================================
          BAND 3: VISUAL EXPLAINER #1 — HOW DSCR WORKS (REAL PEOPLE + ANIMATED FLOW)
         ===================================================================== */}
      <DSCRFlowExplainer />

      {/* =====================================================================
          BAND 4: VISUAL EXPLAINER #2 — 7–10 DAY CLOSING RACE VS 45-DAY BANK
         ===================================================================== */}
      <ClosingSpeedRaceExplainer />

      {/* =====================================================================
          BAND 5: VISUAL EXPLAINER #3 — KEEP YOUR LOW 1ST MORTGAGE (MORPHING STACK)
         ===================================================================== */}
      <EquityShieldExplainer />

      {/* =====================================================================
          BAND 6: FULL-BLEED SATURDAY HUMAN ADVISORY SPOTLIGHT + TRACK RECORD BAR
         ===================================================================== */}
      <SaturdayHumanSpotlight />

      {/* Clean Single-Row Track Record Ribbon (Zero Extra Cards!) */}
      <section className="py-10 bg-[#080F20] border-y border-white/[0.08] text-white">
        <div className="container">
          <div className="max-w-5xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
            <div>
              <div className="font-mono text-3xl sm:text-4xl font-extrabold text-emerald-400 tabular-nums">
                $500M+
              </div>
              <div className="text-xs sm:text-sm text-slate-400 font-medium mt-1">
                Volume Funded
              </div>
            </div>
            <div>
              <div className="font-mono text-3xl sm:text-4xl font-extrabold text-white tabular-nums">
                3,500+
              </div>
              <div className="text-xs sm:text-sm text-slate-400 font-medium mt-1">
                Investors Served
              </div>
            </div>
            <div>
              <div className="font-mono text-3xl sm:text-4xl font-extrabold text-cyan-300 tabular-nums">
                4.9 / 5
              </div>
              <div className="text-xs sm:text-sm text-slate-400 font-medium mt-1">
                Client Rating
              </div>
            </div>
            <div>
              <div className="font-mono text-3xl sm:text-4xl font-extrabold text-white tabular-nums">
                50 States
              </div>
              <div className="text-xs sm:text-sm text-slate-400 font-medium mt-1">
                NMLS #252085
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          BAND 7: INTERACTIVE CALIFORNIA COASTAL MARKET EXPLORER
         ===================================================================== */}
      <CaliforniaMarketExplorer />

      {/* =====================================================================
          BAND 8: STREAMLINED 60-SECOND QUOTE SECTION
         ===================================================================== */}
      <section className="relative py-20 lg:py-24 bg-[#060B16] text-white overflow-hidden" id="quick-apply">
        <div className="absolute inset-0 bg-arch-grid opacity-35 pointer-events-none" />
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[720px] h-[340px] bg-emerald-500/15 rounded-full blur-[140px] pointer-events-none" />

        <div className="container relative">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-8">
              <span className="inline-block text-xs font-mono font-bold uppercase tracking-widest text-emerald-400 mb-2">
                Zero Credit Impact
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-white mb-3">
                Get Your Custom Rate Options in 60 Seconds
              </h2>
              <p className="text-base text-slate-300 max-w-xl mx-auto">
                Share your deal basics and receive clear DSCR, bridge, or 2nd-lien options from a real advisor within 24 hours.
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
      </section>

      {/* =====================================================================
          BAND 9: CLEAN PORCELAIN FAQ SECTION
         ===================================================================== */}
      <section className="py-20 lg:py-24 bg-[#F8FAFC] text-slate-900">
        <div className="container">
          <FAQ />
        </div>
      </section>

      {/* Accessible Advertiser & Licensing Disclosure Modal */}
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

      <AIOptimizedContent />
      <StickyMobileCTA />
    </main>
  );
}
