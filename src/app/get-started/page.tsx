'use client';

import { MultiStepForm } from '@/components/MultiStepForm';
import { InvestorJourneyEmblem } from '@/components/icons';

export default function GetStarted() {
  return (
    <main className="min-h-screen bg-[#060B16] pb-24">
      <section className="relative overflow-hidden py-14 sm:py-16">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(37,99,235,0.2),_transparent_55%),radial-gradient(ellipse_at_bottom_right,_rgba(16,185,129,0.12),_transparent_55%)] pointer-events-none" />
        <div className="container relative">
          <div className="text-center mb-12 flex flex-col items-center">
            <InvestorJourneyEmblem className="w-16 h-16 mb-5 drop-shadow-[0_14px_30px_rgba(56,189,248,0.28)]" />
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/[0.06] border border-white/[0.12] text-xs font-mono font-semibold text-emerald-300 uppercase tracking-wider mb-3">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              24–48 Hour Custom Scenario Review • NMLS #252085
            </div>
            <h1 className="font-display text-4xl md:text-5xl font-extrabold tracking-tight mb-4 text-white">
              Start Your Investment{' '}
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-cyan-300 via-blue-400 to-emerald-300">
                Financing Journey
              </span>
            </h1>
            <p className="text-lg sm:text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed">
              Tell us about your property scenario and we&apos;ll arrange tailored rate options with zero credit pull.
            </p>
          </div>

          {/* Multi-step Form */}
          <div className="max-w-4xl mx-auto">
            <MultiStepForm />
          </div>
        </div>
      </section>
    </main>
  );
}
