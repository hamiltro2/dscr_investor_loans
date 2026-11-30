'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Check, RotateCcw, ShieldCheck, X, Phone } from '@/components/icons';
import {
  CapVoiceWaveIcon,
  EquityLockIcon,
  NoDocShieldIcon,
  VelocityClockIcon,
  WeekendDeskIcon,
  YieldChartIcon,
} from '@/components/icons/CBSIcons';

/**
 * 1. VISUAL EXPLAINER: HOW DSCR WORKS (NO TAX RETURNS)
 * Replaces dense loan feature text cards with real-people imagery + an animated visual equation flow.
 */
export function DSCRFlowExplainer() {
  return (
    <section className="py-20 lg:py-28 bg-[#F8FAFC] text-slate-900 overflow-hidden">
      <div className="container">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Left 6 Cols: Real-People Editorial Photograph */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 relative"
          >
            <div className="relative rounded-[28px] overflow-hidden shadow-[0_28px_70px_-20px_rgba(15,23,42,0.28)] border border-slate-200/80 aspect-[4/3] bg-slate-200">
              <img
                src="/images/cbs_story_dscr_investor.jpg"
                alt="Real estate investors reviewing a Southern California duplex investment"
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />

              {/* Floating Live Qualification Glass Badge */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.35, duration: 0.5 }}
                className="absolute bottom-5 left-5 right-5 sm:right-auto bg-white/95 backdrop-blur-xl rounded-2xl p-4 shadow-xl border border-white flex items-center gap-3.5"
              >
                <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 shrink-0">
                  <NoDocShieldIcon className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-700">
                    Property Cash Flow Only
                  </div>
                  <div className="font-display font-extrabold text-slate-900 text-sm sm:text-base">
                    Zero Tax Returns • Zero W-2s
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>

          {/* Right 6 Cols: Animated Visual DSCR Flow */}
          <div className="lg:col-span-6 space-y-7">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-widest text-blue-600">
                <YieldChartIcon className="w-4 h-4" />
                How DSCR Works in 3 Seconds
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] text-slate-900 leading-tight">
                The Property Qualifies.{' '}
                <span className="text-blue-600">Not Your Tax Return.</span>
              </h2>
              <p className="text-slate-600 text-base leading-relaxed">
                Banks punish self-employed investors for smart write-offs. We review one simple ratio: does the rental income cover the mortgage?
              </p>
            </div>

            {/* Skipped Bank Paperwork Row */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400 mr-1">
                Skipped:
              </span>
              {['Personal Tax Returns', 'W-2s & Paystubs', 'Personal DTI Limits'].map((item, idx) => (
                <motion.span
                  key={item}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.1 * idx, duration: 0.35 }}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-xs font-medium text-slate-400 line-through decoration-rose-400/70"
                >
                  <X className="w-3 h-3 text-rose-500" />
                  {item}
                </motion.span>
              ))}
            </div>

            {/* Animated Visual Equation Pipeline */}
            <div className="rounded-3xl bg-white border border-slate-200/90 p-5 sm:p-6 shadow-[0_14px_40px_-15px_rgba(15,23,42,0.1)] space-y-4">
              <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2.5 sm:gap-4">
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.15, duration: 0.45 }}
                  className="rounded-2xl bg-blue-50/70 border border-blue-200/80 p-3.5 sm:p-4"
                >
                  <div className="text-[10px] font-mono uppercase tracking-wider text-blue-700 font-bold">
                    Monthly Rent
                  </div>
                  <div className="font-mono text-xl sm:text-2xl font-extrabold text-slate-900 mt-1 tabular-nums">
                    $5,400
                  </div>
                </motion.div>

                <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center font-mono font-extrabold text-slate-500 text-sm">
                  ÷
                </div>

                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.25, duration: 0.45 }}
                  className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 sm:p-4"
                >
                  <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500 font-bold">
                    Monthly PITIA
                  </div>
                  <div className="font-mono text-xl sm:text-2xl font-extrabold text-slate-900 mt-1 tabular-nums">
                    $4,200
                  </div>
                </motion.div>
              </div>

              {/* Animated Pulse Connector */}
              <div className="relative h-6 flex items-center justify-center">
                <div className="w-0.5 h-full bg-gradient-to-b from-blue-300 to-emerald-400" />
                <motion.div
                  animate={{ y: [-8, 8, -8] }}
                  transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
                  className="absolute w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.8)]"
                />
              </div>

              {/* Result Approval Pill */}
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.4, duration: 0.45 }}
                className="rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white p-4 sm:p-5 flex items-center justify-between gap-4 shadow-lg"
              >
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-widest text-emerald-100">
                    Calculated Ratio
                  </div>
                  <div className="font-mono text-2xl sm:text-3xl font-extrabold tabular-nums">
                    1.28x DSCR
                  </div>
                </div>
                <div className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 backdrop-blur-md border border-white/25 text-xs sm:text-sm font-bold">
                  <Check className="w-4 h-4 text-emerald-200" />
                  <span>From 5.99% • LLC Ready</span>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * 2. VISUAL EXPLAINER: 7-10 DAY CLOSING RACE VS 45-DAY BANK
 * Kinetic side-by-side animated timeline bars + real-people keys-in-hand photograph.
 */
export function ClosingSpeedRaceExplainer() {
  const [raceKey, setRaceKey] = useState(0);

  return (
    <section className="relative py-20 lg:py-28 bg-[#060B16] text-white overflow-hidden">
      <div className="absolute inset-0 bg-arch-grid opacity-45 pointer-events-none" />
      <div className="absolute top-0 right-1/4 w-[520px] h-[360px] bg-blue-600/15 rounded-full blur-[130px] pointer-events-none" />

      <div className="container relative">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Left 6 Cols: Animated Speed Race */}
          <div className="lg:col-span-6 space-y-7 order-2 lg:order-1">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-widest text-cyan-400">
                <VelocityClockIcon className="w-4 h-4" />
                Speed Wins California Real Estate
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] leading-tight">
                Close Like Cash.{' '}
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-emerald-300 to-cyan-300">
                  Leave 45-Day Banks Behind.
                </span>
              </h2>
              <p className="text-slate-300 text-base leading-relaxed">
                Sellers accept certainty and speed. Watch how our streamlined asset review gets keys in your hands while retail banks are still asking for tax transcripts.
              </p>
            </div>

            {/* Animated Timeline Comparison Box */}
            <div
              key={raceKey}
              className="rounded-3xl bg-[#0B1222]/90 border border-white/[0.1] p-6 space-y-6 shadow-2xl"
            >
              {/* Track 1: Capital Bridge Solutions */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs sm:text-sm">
                  <span className="font-display font-bold text-white flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.9)]" />
                    Capital Bridge Solutions
                  </span>
                  <span className="font-mono font-bold text-emerald-400">7–10 Business Days</span>
                </div>
                <div className="h-4 w-full rounded-full bg-slate-800/90 overflow-hidden p-0.5">
                  <motion.div
                    initial={{ width: '0%' }}
                    whileInView={{ width: '100%' }}
                    viewport={{ once: true }}
                    transition={{ duration: 1.25, ease: [0.16, 1, 0.3, 1] }}
                    className="h-full rounded-full bg-gradient-to-r from-blue-500 via-cyan-400 to-emerald-400 shadow-[0_0_18px_rgba(16,185,129,0.55)]"
                  />
                </div>
                <div className="grid grid-cols-3 text-[11px] font-mono text-slate-300 pt-0.5">
                  <span>Day 1 • Review</span>
                  <span className="text-center">Day 4 • Valuation</span>
                  <span className="text-right text-emerald-400 font-bold">Day 7–10 • Funded ✓</span>
                </div>
              </div>

              {/* Track 2: Traditional Retail Bank */}
              <div className="space-y-2.5 pt-4 border-t border-white/[0.08]">
                <div className="flex items-center justify-between text-xs sm:text-sm">
                  <span className="font-medium text-slate-400">Traditional Retail Bank</span>
                  <span className="font-mono text-rose-400 font-semibold">45–60+ Days</span>
                </div>
                <div className="h-3.5 w-full rounded-full bg-slate-800/80 overflow-hidden p-0.5">
                  <motion.div
                    initial={{ width: '0%' }}
                    whileInView={{ width: '34%' }}
                    viewport={{ once: true }}
                    transition={{ duration: 2.2, ease: 'linear' }}
                    className="h-full rounded-full bg-slate-600"
                  />
                </div>
                <div className="grid grid-cols-3 text-[11px] font-mono text-slate-500 pt-0.5">
                  <span>Wk 2 • Tax Audit</span>
                  <span className="text-center">Wk 4 • Committee</span>
                  <span className="text-right text-rose-400/80">Deal Lost to Cash</span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setRaceKey((k) => k + 1)}
                  className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-400 hover:text-cyan-300 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Replay timeline</span>
                </button>
                <Link
                  href="/get-started"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 hover:text-emerald-300"
                >
                  <span>Start 24-Hr Review</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>

          {/* Right 6 Cols: Real-People Keys-in-Hand Editorial Photograph */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 order-1 lg:order-2 relative"
          >
            <div className="relative rounded-[28px] overflow-hidden shadow-[0_30px_80px_-20px_rgba(0,0,0,0.85)] border border-white/[0.12] aspect-[4/3] bg-slate-900">
              <img
                src="/images/cbs_story_speed_closing.jpg"
                alt="California real estate investor holding property keys on a sunlit terrace"
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#060B16]/75 via-transparent to-transparent" />

              <div className="absolute bottom-5 left-5 right-5 sm:right-auto bg-[#0B1222]/90 backdrop-blur-xl rounded-2xl px-4 py-3.5 border border-white/15 flex items-center gap-3">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                <div className="text-xs sm:text-sm font-medium text-white">
                  <span className="font-mono font-bold text-emerald-300">9 Days</span> from scenario review to recorded deed
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/**
 * 3. VISUAL EXPLAINER: PROTECT YOUR LOW-RATE 1ST MORTGAGE (INTERACTIVE MORPHING STACK)
 * Interactive spring-animated capital stack + Laguna terrace real-people photo.
 */
export function EquityShieldExplainer() {
  const [strategy, setStrategy] = useState<'keep-first' | 'consolidate'>('keep-first');

  return (
    <section className="py-20 lg:py-28 bg-[#F8FAFC] text-slate-900 overflow-hidden">
      <div className="container">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Left 6 Cols: Real-People Coastal Terrace Photo */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6"
          >
            <div className="relative rounded-[28px] overflow-hidden shadow-[0_28px_70px_-20px_rgba(15,23,42,0.28)] border border-slate-200/80 aspect-[4/3] bg-slate-200">
              <img
                src="/images/cbs_coastal_equity_saved.jpg"
                alt="Investor and mortgage advisor on coastal California terrace with property keys"
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute top-4 right-4 bg-white/95 backdrop-blur-md text-emerald-800 border border-emerald-200 px-3.5 py-1.5 rounded-full text-xs font-extrabold shadow-md inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Low-Rate 1st Mortgage Protected</span>
              </div>
            </div>
          </motion.div>

          {/* Right 6 Cols: Interactive Animated Capital Stack */}
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-widest text-emerald-600">
                <EquityLockIcon className="w-4 h-4" />
                Surgical 2nd-Lien &amp; Equity Rescue
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] text-slate-900 leading-tight">
                Unlock Equity or Cure Arrears{' '}
                <span className="text-emerald-600">Without Losing a 2.9% Loan.</span>
              </h2>
              <p className="text-slate-600 text-base leading-relaxed">
                Toggle below to see how we structure a surgical 2nd-position solution—complete with an optional 12-month $0 out-of-pocket reserve—versus a 30-year DSCR consolidation.
              </p>
            </div>

            {/* Interactive Mode Toggle */}
            <div className="inline-flex p-1.5 rounded-2xl bg-slate-200/80 border border-slate-300/60 gap-1">
              <button
                type="button"
                onClick={() => setStrategy('keep-first')}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  strategy === 'keep-first'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Keep 2.90% 1st Mortgage
              </button>
              <button
                type="button"
                onClick={() => setStrategy('consolidate')}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  strategy === 'consolidate'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                30-Yr DSCR Consolidation
              </button>
            </div>

            {/* Animated Capital Stack Visualizer */}
            <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-[0_14px_40px_-15px_rgba(15,23,42,0.1)] space-y-4">
              <AnimatePresence mode="wait">
                {strategy === 'keep-first' ? (
                  <motion.div
                    key="keep-first"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.28 }}
                    className="space-y-2.5"
                  >
                    <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3.5 flex items-center justify-between">
                      <div>
                        <div className="text-[10px] font-mono font-bold uppercase text-emerald-700">
                          Your Protected Net Equity
                        </div>
                        <div className="font-display font-extrabold text-emerald-950 text-base">
                          60%–70%+ Equity Cushion Preserved
                        </div>
                      </div>
                      <span className="font-mono text-xs font-bold text-emerald-700 bg-white px-2.5 py-1 rounded-lg border border-emerald-200">
                        SAFE
                      </span>
                    </div>

                    <div className="rounded-2xl bg-amber-50 border border-amber-200 px-4 py-3.5 flex items-center justify-between">
                      <div>
                        <div className="text-[10px] font-mono font-bold uppercase text-amber-700">
                          Surgical 2nd Lien • 7–10 Day Close
                        </div>
                        <div className="font-display font-extrabold text-amber-950 text-base">
                          Cures Arrears / Unlocks Cash + 12-Mo $0 Reserve
                        </div>
                      </div>
                      <span className="font-mono text-xs font-bold text-amber-800 bg-white px-2.5 py-1 rounded-lg border border-amber-200">
                        $0/MO*
                      </span>
                    </div>

                    <div className="rounded-2xl bg-blue-600 text-white px-4 py-3.5 flex items-center justify-between shadow-md">
                      <div>
                        <div className="text-[10px] font-mono font-bold uppercase text-blue-100">
                          Existing Low-Rate 1st Mortgage
                        </div>
                        <div className="font-display font-extrabold text-base">
                          2.90% Fixed Rate — Completely Untouched
                        </div>
                      </div>
                      <span className="font-mono text-xs font-bold bg-white/15 px-2.5 py-1 rounded-lg">
                        LOCKED
                      </span>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="consolidate"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.28 }}
                    className="space-y-2.5"
                  >
                    <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3.5 flex items-center justify-between">
                      <div>
                        <div className="text-[10px] font-mono font-bold uppercase text-emerald-700">
                          Your Protected Net Equity
                        </div>
                        <div className="font-display font-extrabold text-emerald-950 text-base">
                          Long-Term Wealth &amp; Appreciation Protected
                        </div>
                      </div>
                      <span className="font-mono text-xs font-bold text-emerald-700 bg-white px-2.5 py-1 rounded-lg border border-emerald-200">
                        SAFE
                      </span>
                    </div>

                    <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-600 text-white px-4 py-6 flex items-center justify-between shadow-md">
                      <div>
                        <div className="text-[10px] font-mono font-bold uppercase text-cyan-100">
                          Single 30-Year Fixed DSCR Loan
                        </div>
                        <div className="font-display font-extrabold text-lg mt-0.5">
                          One Lower Monthly Payment • Zero Balloons
                        </div>
                        <div className="text-xs text-blue-100 mt-1">
                          Reviewed on property rent roll — zero personal tax returns required.
                        </div>
                      </div>
                      <span className="font-mono text-xs font-bold bg-white/15 px-2.5 py-1 rounded-lg shrink-0">
                        5.99%+
                      </span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * 4. FULL-BLEED HUMAN ADVISORY SPOTLIGHT (REPLACES 4-CARD ADVANTAGE GRID)
 * Real candid Saturday advisory photo with clean floating glass overlay.
 */
export function SaturdayHumanSpotlight() {
  return (
    <section className="py-16 lg:py-24 bg-[#060B16] text-white">
      <div className="container">
        <div className="max-w-6xl mx-auto">
          <div className="relative rounded-[32px] overflow-hidden border border-white/[0.12] shadow-[0_32px_90px_-20px_rgba(0,0,0,0.85)] min-h-[460px] lg:min-h-[520px] flex items-end">
            <img
              src="/images/cbs_story_saturday_advisor.jpg"
              alt="Capital Bridge Solutions mortgage advisor meeting with investors on a sunlit Saturday morning"
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#060B16] via-[#060B16]/55 to-transparent lg:bg-gradient-to-r lg:from-[#060B16]/95 lg:via-[#060B16]/65 lg:to-transparent" />

            <div className="relative z-10 p-7 sm:p-10 lg:p-14 max-w-2xl space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-xs font-mono font-semibold text-amber-300">
                <WeekendDeskIcon className="w-4 h-4" />
                <span>Real Advisors • Open Saturdays</span>
              </div>

              <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-[-0.03em] leading-[1.08] text-white">
                Real People Who Know Real Estate—Even on Weekends.
              </h2>

              <p className="text-slate-200 text-base leading-relaxed">
                No call centers. No automated rejections. Work 1-on-1 with our NMLS #252085 advisory desk—with transparent <strong className="text-white">0.75% points on loans over $450K</strong> and live Saturday deal reviews.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href="tel:+19493393555"
                  className="btn-emerald text-sm px-6 py-3"
                >
                  <Phone className="w-4 h-4" />
                  <span>Call (949) 339-3555</span>
                </a>
                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new Event('openChatWidget'))}
                  className="btn-secondary text-sm px-5 py-3 cursor-pointer"
                >
                  <CapVoiceWaveIcon className="w-4 h-4 text-cyan-300" />
                  <span>Talk to Cap AI Now</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
