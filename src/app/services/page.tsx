'use client';

import { useState } from 'react';
import {
  CheckCircle2,
  ArrowRight,
  DSCRPropertyEmblem,
  HardMoneyVelocityEmblem,
  RefinanceBridgeEmblem,
  BalloonRescueEmblem,
} from '@/components/icons';
import ConsultationForm from '@/components/ConsultationForm';

export default function Services() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedService, setSelectedService] = useState('');

  const openConsultation = (service: string) => {
    setSelectedService(service);
    setIsFormOpen(true);
  };

  return (
    <main className="min-h-screen bg-[#060B16]">
      {/* =====================================================================
          BAND 1 (DARK OBSIDIAN HERO): SERVICES OVERVIEW
         ===================================================================== */}
      <section className="relative overflow-hidden border-b border-white/[0.08] py-14 sm:py-16 bg-[#060B16]">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_rgba(37,99,235,0.22),_transparent_55%),radial-gradient(ellipse_at_bottom_right,_rgba(16,185,129,0.14),_transparent_55%)] pointer-events-none" />
        <div className="container relative max-w-6xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.07] border border-white/[0.14] text-xs font-mono font-semibold text-cyan-300 uppercase tracking-wider mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            Investor Capital Suite • NMLS #252085
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight mb-3 text-white">
            Our Lending Solutions
          </h1>
          <p className="text-lg sm:text-xl text-slate-300 max-w-2xl leading-relaxed">
            Institutional-grade financing structures built for California and nationwide real estate investors—with zero personal tax returns required.
          </p>
        </div>
      </section>

      {/* =====================================================================
          BAND 2 (CRISP PORCELAIN WHITE LIGHT MODE): CORE LENDING PROGRAMS
         ===================================================================== */}
      <section className="py-16 sm:py-20 bg-[#F8FAFC] text-slate-900 border-b border-slate-200">
        <div className="container max-w-6xl mx-auto">
          <div className="max-w-2xl mb-10">
            <span className="inline-block text-xs font-mono font-bold uppercase tracking-widest text-blue-700 bg-blue-50 border border-blue-200 px-3 py-1 rounded-full mb-3">
              Core Investor Programs
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Tailored Capital for Every Stage of Your Portfolio
            </h2>
          </div>

          <div className="space-y-7">
            {/* DSCR Loans */}
            <div className="group relative overflow-hidden rounded-3xl bg-white border border-slate-200/90 hover:border-blue-400/70 p-7 sm:p-10 shadow-[0_18px_45px_-18px_rgba(15,23,42,0.12)] hover:shadow-[0_24px_60px_-18px_rgba(37,99,235,0.18)] transition-all duration-300">
              <div className="flex flex-col sm:flex-row items-start gap-6 sm:gap-8">
                <DSCRPropertyEmblem className="w-16 h-16 sm:w-[72px] sm:h-[72px] drop-shadow-[0_12px_24px_rgba(15,23,42,0.22)] transition-transform duration-300 group-hover:scale-105" />
                <div className="flex-1 min-w-0">
                  <div className="inline-flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-wider text-blue-700 bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-full mb-2.5">
                    Rates From 5.99% • Cash-Flow Qualified
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-display font-extrabold mb-3 text-slate-900 tracking-tight">
                    DSCR Loans
                  </h3>
                  <p className="text-slate-600 text-base sm:text-lg leading-relaxed mb-6 max-w-3xl">
                    Debt Service Coverage Ratio loans are engineered for real estate investors looking to qualify strictly on the property&apos;s rental income potential rather than personal tax returns or W-2s.
                  </p>
                  <div className="grid sm:grid-cols-2 gap-3.5 mb-7 max-w-2xl">
                    {[
                      'No personal tax returns required',
                      '24–48 hour scenario review',
                      'Competitive 30-year fixed & IO rates',
                      'Close in LLC, Trust, or individual name',
                    ].map((item) => (
                      <div key={item} className="flex items-center gap-2.5">
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                        <span className="text-slate-800 font-medium text-sm sm:text-base">{item}</span>
                      </div>
                    ))}
                  </div>
                  <button
                    onClick={() => openConsultation('DSCR Loan')}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 via-blue-600 to-cyan-500 hover:brightness-110 text-white font-display font-bold text-sm sm:text-base shadow-[0_12px_28px_-8px_rgba(37,99,235,0.5)] transition-all cursor-pointer"
                  >
                    <span>Get DSCR Rate Options</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Hard Money Loans */}
            <div className="group relative overflow-hidden rounded-3xl bg-white border border-slate-200/90 hover:border-amber-400/70 p-7 sm:p-10 shadow-[0_18px_45px_-18px_rgba(15,23,42,0.12)] hover:shadow-[0_24px_60px_-18px_rgba(245,158,11,0.16)] transition-all duration-300">
              <div className="flex flex-col sm:flex-row items-start gap-6 sm:gap-8">
                <HardMoneyVelocityEmblem className="w-16 h-16 sm:w-[72px] sm:h-[72px] drop-shadow-[0_12px_24px_rgba(15,23,42,0.22)] transition-transform duration-300 group-hover:scale-105" />
                <div className="flex-1 min-w-0">
                  <div className="inline-flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-wider text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full mb-2.5">
                    7–10 Business Day Closings • Asset-Based
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-display font-extrabold mb-3 text-slate-900 tracking-tight">
                    Hard Money &amp; Private Bridge Loans
                  </h3>
                  <p className="text-slate-600 text-base sm:text-lg leading-relaxed mb-6 max-w-3xl">
                    High-velocity private capital for fix-and-flip projects, urgent acquisitions, and bridge financing when traditional bank timelines can&apos;t keep up.
                  </p>
                  <div className="grid sm:grid-cols-2 gap-3.5 mb-7 max-w-2xl">
                    {[
                      'Fast 7–10 business day funding',
                      'Asset-based equity underwriting',
                      'Flexible credit & property condition',
                      'Bridge & rehab draw structures',
                    ].map((item) => (
                      <div key={item} className="flex items-center gap-2.5">
                        <CheckCircle2 className="w-5 h-5 text-amber-600 shrink-0" />
                        <span className="text-slate-800 font-medium text-sm sm:text-base">{item}</span>
                      </div>
                    ))}
                  </div>
                  <button
                    onClick={() => openConsultation('Hard Money Loan')}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 via-blue-600 to-cyan-500 hover:brightness-110 text-white font-display font-bold text-sm sm:text-base shadow-[0_12px_28px_-8px_rgba(37,99,235,0.5)] transition-all cursor-pointer"
                  >
                    <span>Request Private Money Quote</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Refinancing Solutions */}
            <div className="group relative overflow-hidden rounded-3xl bg-white border border-slate-200/90 hover:border-emerald-400/70 p-7 sm:p-10 shadow-[0_18px_45px_-18px_rgba(15,23,42,0.12)] hover:shadow-[0_24px_60px_-18px_rgba(16,185,129,0.16)] transition-all duration-300">
              <div className="flex flex-col sm:flex-row items-start gap-6 sm:gap-8">
                <RefinanceBridgeEmblem className="w-16 h-16 sm:w-[72px] sm:h-[72px] drop-shadow-[0_12px_24px_rgba(15,23,42,0.22)] transition-transform duration-300 group-hover:scale-105" />
                <div className="flex-1 min-w-0">
                  <div className="inline-flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full mb-2.5">
                    Cash-Out • Rate-Term • Standalone 2nd Liens
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-display font-extrabold mb-3 text-slate-900 tracking-tight">
                    Refinancing &amp; Equity Unlock Solutions
                  </h3>
                  <p className="text-slate-600 text-base sm:text-lg leading-relaxed mb-6 max-w-3xl">
                    Optimize your real estate portfolio with cash-out refinancing, rate-and-term restructuring, or standalone 2nd liens that protect your low-rate first mortgage.
                  </p>
                  <div className="grid sm:grid-cols-2 gap-3.5 mb-7 max-w-2xl">
                    {[
                      'Unlock equity without resetting low 1st liens',
                      'Cash-out refinance up to 75–80% LTV',
                      'Multi-property portfolio & blanket loans',
                      'Exit high-rate bridge or balloon notes cleanly',
                    ].map((item) => (
                      <div key={item} className="flex items-center gap-2.5">
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                        <span className="text-slate-800 font-medium text-sm sm:text-base">{item}</span>
                      </div>
                    ))}
                  </div>
                  <button
                    onClick={() => openConsultation('Refinancing')}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 via-blue-600 to-cyan-500 hover:brightness-110 text-white font-display font-bold text-sm sm:text-base shadow-[0_12px_28px_-8px_rgba(37,99,235,0.5)] transition-all cursor-pointer"
                  >
                    <span>Explore Refinance Options</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          BAND 3 (DARK OBSIDIAN CONTRAST BAND): FEATURED BALLOON RESCUE SHOWCASE
         ===================================================================== */}
      <section className="py-16 sm:py-20 pb-28 bg-[#060B16]">
        <div className="container max-w-6xl mx-auto">
          <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0E1830] to-[#080F20] border border-white/[0.12] shadow-2xl transition-all duration-500 hover:border-emerald-400/35">
            <div className="relative p-8 sm:p-12 lg:p-14">
              <div className="flex flex-col items-center text-center mb-10">
                <BalloonRescueEmblem className="w-16 h-16 mb-5 drop-shadow-[0_12px_28px_rgba(16,185,129,0.28)] transition-transform duration-300 group-hover:scale-105" />
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-400/25 mb-4">
                  <span className="text-emerald-300 font-mono font-semibold text-xs uppercase tracking-wider">
                    Balloon Payment &amp; Equity Rescue
                  </span>
                </div>
                <h2 className="text-3xl sm:text-4xl font-display font-extrabold mb-3 text-white tracking-tight">
                  Flexible Payment Structures
                </h2>
                <p className="text-lg text-slate-300 max-w-3xl mx-auto leading-relaxed">
                  Optimize your cash flow or cure a maturing balloon note with custom capital structures engineered for active investors.
                </p>
              </div>

              <div className="relative max-w-5xl mx-auto">
                <div className="relative overflow-hidden rounded-2xl bg-white/[0.04] backdrop-blur-sm border border-white/15 p-4 sm:p-6 shadow-2xl">
                  <img
                    src="/Balloon_payment-phone-number.png"
                    alt="Balloon Payment Solutions - Contact Information"
                    className="w-full h-auto rounded-xl shadow-xl transition-transform duration-500 group-hover:scale-[1.01]"
                  />
                </div>
              </div>

              <div className="mt-10 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-center gap-5">
                <div className="flex items-center gap-2.5 text-slate-200">
                  <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
                  <span className="text-base sm:text-lg font-medium">
                    Ready to explore balloon payment options?
                  </span>
                </div>
                <button
                  onClick={() => openConsultation('Balloon Payment Consultation')}
                  className="inline-flex items-center gap-2 px-7 py-3 bg-gradient-to-r from-blue-600 to-cyan-500 hover:brightness-110 text-white font-display font-bold rounded-xl shadow-[0_12px_30px_-8px_rgba(37,99,235,0.65)] transition-all cursor-pointer"
                >
                  <span>Schedule Consultation</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Consultation Form Modal */}
      <ConsultationForm
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        serviceType={selectedService}
      />
    </main>
  );
}
