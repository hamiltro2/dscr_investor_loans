'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Phone, ShieldCheck, X } from '@/components/icons';
import { DynamicHeroHeadline } from '@/components/DynamicHeroHeadline';
import { HeroLeadForm } from '@/components/HeroLeadForm';
import { AppleBrandFilmSection } from '@/components/AppleBrandFilmSection';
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
          BAND 1: VIBRANT REAL-PEOPLE EDITORIAL HERO + DOCKED RATE-QUOTE BAR
         ===================================================================== */}
      <section className="relative isolate overflow-hidden pt-8 pb-14 lg:pt-12 lg:pb-16">
        {/* Clean Architectural Atmospheric Backdrop (Keeps Focus on Crisp Photography & Typography) */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_rgba(37,99,235,0.22),_transparent_55%),radial-gradient(ellipse_at_bottom_right,_rgba(16,185,129,0.14),_transparent_55%)]" />
          <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_20%,#000_40%,transparent_100%)]" />
          <div className="absolute -top-24 left-1/4 w-[520px] h-[340px] rounded-full bg-blue-600/20 blur-[130px] pointer-events-none" />
          <div className="absolute top-1/3 right-10 w-[440px] h-[320px] rounded-full bg-cyan-400/15 blur-[130px] pointer-events-none" />
        </div>

        <div className="container relative max-w-6xl mx-auto">
          {/* Top Split Row: Editorial Copy (Left 6) + Unobstructed Full-Color Real-People Showcase (Right 6) */}
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left 6 Columns: Headline + Metrics + Direct Actions */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 space-y-5 text-center lg:text-left"
            >
              <div className="inline-flex flex-wrap items-center justify-center lg:justify-start gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.08] border border-white/[0.15] backdrop-blur-md">
                <VerifiedNmlsBadgeIcon className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="text-xs font-mono font-semibold text-white tracking-wide">
                  NMLS #252085 • California &amp; All 50 States
                </span>
                <span className="hidden sm:inline-block w-1 h-1 rounded-full bg-slate-400" />
                <span className="hidden sm:inline text-xs font-semibold text-emerald-300">
                  Open Mon–Sat
                </span>
              </div>

              <div className="space-y-3.5">
                <DynamicHeroHeadline />
                <p className="text-base sm:text-lg text-slate-200 max-w-xl mx-auto lg:mx-0 leading-relaxed">
                  DSCR rental loans, 2nd-lien equity rescue, and fast private investor capital—closing in{' '}
                  <span className="text-white font-semibold">7–10 business days</span> with zero tax returns.
                </p>
              </div>

              {/* Clean Minimal 3-Figure Bar */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-6 sm:gap-7 pt-1">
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

              {/* Primary CTA + Live Voice AI + Direct Phone */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-1">
                <a
                  href="#hero-quote"
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById('hero-quote')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    setTimeout(() => document.getElementById('hero-loan-type')?.focus(), 350);
                  }}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-blue-600 via-blue-600 to-cyan-500 hover:brightness-110 text-white font-display font-bold text-sm shadow-[0_12px_30px_-8px_rgba(37,99,235,0.65)] transition-all"
                >
                  <span>Get Custom Rate Options</span>
                  <ArrowRight className="w-4 h-4" />
                </a>

                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new Event('openChatWidget'))}
                  className="group inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-white/[0.08] hover:bg-white/[0.15] border border-cyan-400/35 text-white font-semibold text-sm backdrop-blur-md transition-all cursor-pointer"
                >
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400" />
                  </span>
                  <CapVoiceWaveIcon className="w-4 h-4 text-cyan-300" />
                  <span>Ask Cap AI Live</span>
                </button>

                <a
                  href="tel:+19493393555"
                  onClick={() =>
                    window.gtag &&
                    window.gtag('event', 'conversion', {
                      send_to: 'AW-1002915679/nvg3CMaA2J4bEN-Ond4D',
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-3 rounded-xl text-sm font-mono font-semibold text-slate-200 hover:text-emerald-300 transition-colors"
                >
                  <Phone className="w-4 h-4 text-emerald-400" />
                  <span>(949) 339-3555</span>
                </a>
              </div>
            </motion.div>

            {/* Right 6 Columns: Full-Color Sunlit Real-People Editorial Portrait Showcase */}
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6"
            >
              <div className="relative">
                {/* Soft Luminous Ambient Halo */}
                <div className="absolute -inset-2 bg-gradient-to-tr from-blue-500/30 via-cyan-400/20 to-emerald-400/25 rounded-[32px] blur-2xl opacity-75 pointer-events-none" />

                {/* Unobstructed Vibrant Editorial Photo Frame */}
                <div className="relative aspect-[4/3] w-full rounded-[26px] overflow-hidden border border-white/20 shadow-[0_32px_80px_-20px_rgba(2,6,23,0.9)] bg-slate-900">
                  <Image
                    src="/images/cbs_hero_california_investors.jpg"
                    alt="California real estate investors smiling outside their modern architectural investment home"
                    fill
                    priority
                    quality={95}
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover object-top"
                  />

                  {/* Subtle Bottom-Only Vignette Strictly Behind Proof Ribbon (Zero Scrim Over Faces) */}
                  <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#060B16]/80 via-[#060B16]/25 to-transparent pointer-events-none" />

                  {/* Sleek Floating Verification Pill Tucked Cleanly at Bottom Edge */}
                  <div className="absolute bottom-3.5 left-3.5 right-3.5 flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-2xl bg-[#060B16]/75 backdrop-blur-md border border-white/15">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="relative flex h-2.5 w-2.5 shrink-0">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400" />
                      </span>
                      <span className="text-xs sm:text-sm font-semibold text-white truncate">
                        Closed in 8 Days • Orange County Rental
                      </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="inline-flex items-center gap-1 text-[11px] font-mono font-bold text-emerald-300 bg-emerald-500/15 border border-emerald-400/30 px-2.5 py-0.5 rounded-full">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                        1.38x DSCR
                      </span>
                      <span className="hidden sm:inline-block text-[11px] font-medium text-slate-300">
                        Zero Tax Returns
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Docked Crisp White Horizontal Rate-Quote Bar (Integrated Right Inside Hero Fold) */}
          <motion.div
            id="hero-quote"
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="mt-9 lg:mt-11 scroll-mt-24"
          >
            <div className="relative">
              <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500/35 via-cyan-400/25 to-emerald-400/35 rounded-[24px] blur-md opacity-60 pointer-events-none" />
              <div className="relative bg-white rounded-[22px] border border-slate-200/90 shadow-[0_24px_60px_-18px_rgba(2,6,23,0.85)] px-5 py-5 sm:px-7 sm:py-6 text-slate-900">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 mb-4 border-b border-slate-100">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      24–48 Hr Scenario Review
                    </span>
                    <h2 className="font-display text-base sm:text-lg font-extrabold text-slate-900 tracking-tight">
                      Request Custom Rate Options
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowDisclosureModal(true)}
                    className="text-[11px] text-slate-400 hover:text-slate-700 underline transition-colors cursor-pointer"
                  >
                    Advertiser Disclosure
                  </button>
                </div>

                <HeroLeadForm layout="horizontal" />
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* =====================================================================
          BAND 1.5: 2-LANE PATH SELECTOR (INVESTORS VS. CA EQUITY RESCUE)
          Captures homeowners who Google "Capital Bridge Solutions" after a mailer
         ===================================================================== */}
      <section className="bg-[#F8FAFC] text-slate-900 py-10 sm:py-12 border-b border-slate-200">
        <div className="container">
          <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-5">
            {/* Lane 1: Real Estate Investors */}
            <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-7 shadow-sm hover:border-blue-300 transition-all flex flex-col justify-between gap-5">
              <div className="space-y-2.5">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-[11px] font-mono font-bold uppercase tracking-wider text-blue-700">
                  Real Estate Investors • 50 States
                </div>
                <h2 className="font-display text-2xl font-extrabold text-slate-900 tracking-tight">
                  DSCR Rental, Fix &amp; Flip &amp; Portfolio Loans
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Qualify strictly on property cash flow—zero W-2s or tax returns. Rates starting at{' '}
                  <strong className="text-slate-900">5.99%</strong>, just{' '}
                  <strong className="text-slate-900">0.75% points</strong> on loans over $450K, closing in 7–10 business days.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/calculators/dscr"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-bold transition-colors"
                >
                  <span>Run DSCR Calculator</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/services"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs sm:text-sm font-bold transition-colors"
                >
                  <span>Explore Loan Programs</span>
                </Link>
              </div>
            </div>

            {/* Lane 2: California Homeowners (NOD / Equity Rescue / HEA) */}
            <div className="rounded-3xl bg-[#060B16] text-white border border-emerald-400/30 p-6 sm:p-7 shadow-lg relative overflow-hidden flex flex-col justify-between gap-5">
              <div className="absolute -top-12 -right-12 w-44 h-44 rounded-full bg-emerald-500/15 blur-2xl pointer-events-none" />
              <div className="space-y-2.5 relative z-10">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-300">
                  California Homeowners • Received Our Letter?
                </div>
                <h2 className="font-display text-2xl font-extrabold text-white tracking-tight">
                  Stop Notice of Default &amp; Keep Your 2%–4% Mortgage
                </h2>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Protect your equity with a standalone 2nd-position rescue loan in{' '}
                  <strong className="text-white">7–10 business days</strong>, optional{' '}
                  <strong className="text-emerald-300">12-month $0 payment reserve</strong>, or clean Unlock / Hometap / Point HEA buyout.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 relative z-10">
                <Link
                  href="/equity-rescue"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:brightness-110 text-slate-950 text-xs sm:text-sm font-extrabold shadow-md transition-all"
                >
                  <span>Launch 60-Sec Equity Rescue Simulator</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href="tel:+19493393555"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs sm:text-sm font-mono font-bold transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-emerald-400" />
                  <span>(949) 339-3555</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          BAND 1.75: APPLE-STYLE CINEMA BRAND FILM ("WHAT YOU'VE BUILT")
         ===================================================================== */}
      <AppleBrandFilmSection variant="home" includeSchema={true} />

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
