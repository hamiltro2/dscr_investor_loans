'use client';

import { MultiStepForm } from '@/components/MultiStepForm';
import {
  InvestorJourneyEmblem,
  ShieldCheck,
  Clock,
  CheckCircle2,
} from '@/components/icons';

export default function GetStarted() {
  return (
    <main className="min-h-screen bg-[#060B16]">
      {/* Band 1 (Dark Obsidian Hero) */}
      <section className="relative overflow-hidden border-b border-white/[0.08] py-14 sm:py-16 bg-[#060B16]">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(37,99,235,0.22),_transparent_55%),radial-gradient(ellipse_at_bottom_right,_rgba(16,185,129,0.14),_transparent_55%)] pointer-events-none" />
        <div className="container relative">
          <div className="text-center flex flex-col items-center">
            <InvestorJourneyEmblem className="w-16 h-16 mb-5 drop-shadow-[0_14px_30px_rgba(56,189,248,0.28)]" />
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/[0.07] border border-white/[0.14] text-xs font-mono font-semibold text-emerald-300 uppercase tracking-wider mb-3">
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
        </div>
      </section>

      {/* Band 2 (Crisp Porcelain White Light Mode Section + Framed Application Console) */}
      <section className="py-14 sm:py-16 pb-28 bg-[#F8FAFC] text-slate-900">
        <div className="container max-w-5xl mx-auto">
          {/* High-Contrast Trust Highlights on Crisp White */}
          <div className="grid sm:grid-cols-3 gap-4 mb-10">
            <div className="flex items-center gap-3.5 bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <div className="font-display font-bold text-slate-900 text-sm">Zero Credit Pull</div>
                <div className="text-xs text-slate-600">Soft scenario review only</div>
              </div>
            </div>
            <div className="flex items-center gap-3.5 bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center shrink-0">
                <Clock className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <div className="font-display font-bold text-slate-900 text-sm">7–10 Business Days</div>
                <div className="text-xs text-slate-600">Fast private investor closings</div>
              </div>
            </div>
            <div className="flex items-center gap-3.5 bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-cyan-50 border border-cyan-200 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5 text-cyan-700" />
              </div>
              <div>
                <div className="font-display font-bold text-slate-900 text-sm">No Tax Returns</div>
                <div className="text-xs text-slate-600">Qualify on property cash flow</div>
              </div>
            </div>
          </div>

          {/* Elevated Obsidian Interactive Form Card Framed Inside Crisp White Band */}
          <div className="max-w-4xl mx-auto rounded-3xl bg-[#080F20] border border-slate-900/15 shadow-[0_28px_70px_-20px_rgba(15,23,42,0.35)] p-5 sm:p-8">
            <MultiStepForm />
          </div>
        </div>
      </section>
    </main>
  );
}
