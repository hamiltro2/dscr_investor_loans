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
    <main className="min-h-screen bg-[#060B16] pb-28">
      {/* Header */}
      <section className="relative overflow-hidden border-b border-white/[0.07] py-14 sm:py-16">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_rgba(37,99,235,0.2),_transparent_55%),radial-gradient(ellipse_at_bottom_right,_rgba(16,185,129,0.12),_transparent_55%)] pointer-events-none" />
        <div className="container relative max-w-6xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.06] border border-white/[0.12] text-xs font-mono font-semibold text-cyan-300 uppercase tracking-wider mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            Investor Capital Suite • NMLS #252085
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight mb-3 text-white">
            Our Lending Solutions
          </h1>
          <p className="text-lg sm:text-xl text-slate-300 max-w-2xl">
            Institutional-grade financing structures built for California and nationwide real estate investors.
          </p>
        </div>
      </section>

      {/* Featured Balloon Payment Card */}
      <section className="py-14">
        <div className="container max-w-6xl mx-auto">
          <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0E1830] to-[#080F20] border border-white/[0.12] shadow-2xl transition-all duration-500 hover:border-emerald-400/35">
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 via-transparent to-blue-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />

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
                <div className="absolute -inset-6 bg-gradient-to-r from-blue-500/15 via-cyan-500/10 to-emerald-500/15 rounded-3xl blur-2xl opacity-0 group-hover:opacity-100 transition-all duration-700 pointer-events-none" />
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

      {/* Core Lending Solutions Stack */}
      <section className="py-6">
        <div className="container max-w-6xl mx-auto space-y-8">
          {/* DSCR Loans */}
          <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0D172E] to-[#080F20] border border-white/[0.1] hover:border-cyan-400/40 p-7 sm:p-10 shadow-2xl transition-all duration-300">
            <div className="absolute -top-24 -right-24 w-64 h-64 rounded-full bg-cyan-500/10 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
            <div className="relative flex flex-col sm:flex-row items-start gap-6 sm:gap-8">
              <DSCRPropertyEmblem className="w-16 h-16 sm:w-[72px] sm:h-[72px] drop-shadow-[0_14px_30px_rgba(56,189,248,0.25)] transition-transform duration-300 group-hover:scale-105" />
              <div className="flex-1 min-w-0">
                <div className="inline-flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-wider text-cyan-300 bg-cyan-500/10 border border-cyan-400/25 px-2.5 py-0.5 rounded-full mb-2.5">
                  Rates From 5.99% • Cash-Flow Qualified
                </div>
                <h2 className="text-2xl sm:text-3xl font-display font-extrabold mb-3 text-white tracking-tight">
                  DSCR Loans
                </h2>
                <p className="text-slate-300 text-base sm:text-lg leading-relaxed mb-6 max-w-3xl">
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
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                      <span className="text-slate-200 text-sm sm:text-base">{item}</span>
                    </div>
                  ))}
                </div>
                <button
                  onClick={() => openConsultation('DSCR Loan')}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 via-blue-600 to-cyan-500 hover:brightness-110 text-white font-display font-bold text-sm sm:text-base shadow-[0_12px_28px_-8px_rgba(37,99,235,0.65)] transition-all cursor-pointer"
                >
                  <span>Get DSCR Rate Options</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Hard Money Loans */}
          <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0D172E] to-[#080F20] border border-white/[0.1] hover:border-amber-400/40 p-7 sm:p-10 shadow-2xl transition-all duration-300">
            <div className="absolute -top-24 -right-24 w-64 h-64 rounded-full bg-amber-500/10 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
            <div className="relative flex flex-col sm:flex-row items-start gap-6 sm:gap-8">
              <HardMoneyVelocityEmblem className="w-16 h-16 sm:w-[72px] sm:h-[72px] drop-shadow-[0_14px_30px_rgba(245,158,11,0.25)] transition-transform duration-300 group-hover:scale-105" />
              <div className="flex-1 min-w-0">
                <div className="inline-flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-wider text-amber-300 bg-amber-500/10 border border-amber-400/25 px-2.5 py-0.5 rounded-full mb-2.5">
                  7–10 Business Day Closings • Asset-Based
                </div>
                <h2 className="text-2xl sm:text-3xl font-display font-extrabold mb-3 text-white tracking-tight">
                  Hard Money &amp; Private Bridge Loans
                </h2>
                <p className="text-slate-300 text-base sm:text-lg leading-relaxed mb-6 max-w-3xl">
                  High-velocity private capital for fix-and-flip projects, urgent acquisitions, and bridge financing when bank timelines can&apos;t keep up.
                </p>
                <div className="grid sm:grid-cols-2 gap-3.5 mb-7 max-w-2xl">
                  {[
                    'Fast 7–10 business day funding',
                    'Asset-based equity underwriting',
                    'Flexible credit & property condition',
                    'Bridge & rehab draw structures',
                  ].map((item) => (
                    <div key={item} className="flex items-center gap-2.5">
                      <CheckCircle2 className="w-5 h-5 text-amber-400 shrink-0" />
                      <span className="text-slate-200 text-sm sm:text-base">{item}</span>
                    </div>
                  ))}
                </div>
                <button
                  onClick={() => openConsultation('Hard Money Loan')}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 via-blue-600 to-cyan-500 hover:brightness-110 text-white font-display font-bold text-sm sm:text-base shadow-[0_12px_28px_-8px_rgba(37,99,235,0.65)] transition-all cursor-pointer"
                >
                  <span>Request Private Money Quote</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Refinancing Solutions */}
          <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0D172E] to-[#080F20] border border-white/[0.1] hover:border-emerald-400/40 p-7 sm:p-10 shadow-2xl transition-all duration-300">
            <div className="absolute -top-24 -right-24 w-64 h-64 rounded-full bg-emerald-500/10 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
            <div className="relative flex flex-col sm:flex-row items-start gap-6 sm:gap-8">
              <RefinanceBridgeEmblem className="w-16 h-16 sm:w-[72px] sm:h-[72px] drop-shadow-[0_14px_30px_rgba(16,185,129,0.25)] transition-transform duration-300 group-hover:scale-105" />
              <div className="flex-1 min-w-0">
                <div className="inline-flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-300 bg-emerald-500/10 border border-emerald-400/25 px-2.5 py-0.5 rounded-full mb-2.5">
                  Cash-Out • Rate-Term • Standalone 2nd Liens
                </div>
                <h2 className="text-2xl sm:text-3xl font-display font-extrabold mb-3 text-white tracking-tight">
                  Refinancing &amp; Equity Unlock Solutions
                </h2>
                <p className="text-slate-300 text-base sm:text-lg leading-relaxed mb-6 max-w-3xl">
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
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                      <span className="text-slate-200 text-sm sm:text-base">{item}</span>
                    </div>
                  ))}
                </div>
                <button
                  onClick={() => openConsultation('Refinancing')}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 via-blue-600 to-cyan-500 hover:brightness-110 text-white font-display font-bold text-sm sm:text-base shadow-[0_12px_28px_-8px_rgba(37,99,235,0.65)] transition-all cursor-pointer"
                >
                  <span>Explore Refinance Options</span>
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
