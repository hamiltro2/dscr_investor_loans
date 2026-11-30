'use client';

import {
  CreditShieldEmblem,
  FinancialBlueprintEmblem,
  PrecisionCompassEmblem,
  ExpertAdvisoryEmblem,
  VelocityChronoEmblem,
  ProvenTrackRecordEmblem,
} from '@/components/icons';
import dynamic from 'next/dynamic';
import { Suspense } from 'react';

const CreditSolutionsForm = dynamic(
  () => import('@/components/CreditSolutionsForm'),
  {
    loading: () => (
      <div className="rounded-3xl bg-[#0D172E] border border-white/10 p-8 animate-pulse">
        <div className="h-8 w-3/4 bg-white/10 rounded mb-6" />
        <div className="space-y-4">
          {[...Array(4)].map((_, i) => (
            <div key={i}>
              <div className="h-4 w-1/4 bg-white/10 rounded mb-2" />
              <div className="h-10 bg-white/10 rounded" />
            </div>
          ))}
        </div>
      </div>
    ),
  }
);

export default function CreditSolutions() {
  return (
    <main className="min-h-screen bg-[#060B16] pb-28">
      {/* Header */}
      <section className="relative overflow-hidden border-b border-white/[0.07] py-14 sm:py-16">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_rgba(16,185,129,0.16),_transparent_55%),radial-gradient(ellipse_at_bottom_right,_rgba(37,99,235,0.18),_transparent_55%)] pointer-events-none" />
        <div className="container relative max-w-6xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-400/25 text-xs font-mono font-semibold text-emerald-300 uppercase tracking-wider mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            Investor Credit &amp; Qualification Strategy
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight mb-3 text-white">
            Bad Credit? No Problem!
          </h1>
          <p className="text-lg sm:text-xl text-slate-300 max-w-2xl leading-relaxed">
            We specialize in helping investors with credit challenges unlock smart financing solutions while elevating their credit profile.
          </p>
        </div>
      </section>

      {/* Solutions Grid with MIT Multi-Layer CBS Emblems */}
      <section className="py-14">
        <div className="container max-w-6xl mx-auto">
          <div className="grid md:grid-cols-3 gap-6 lg:gap-8 mb-16">
            <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0D172E] to-[#080F20] border border-white/[0.1] hover:border-emerald-400/45 p-7 sm:p-8 shadow-2xl transition-all duration-300">
              <div className="absolute -top-16 -right-16 w-44 h-44 rounded-full bg-emerald-500/10 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
              <div className="relative">
                <CreditShieldEmblem className="w-16 h-16 mb-5 drop-shadow-[0_12px_28px_rgba(16,185,129,0.28)] transition-transform duration-300 group-hover:scale-105" />
                <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-300 mb-1.5">
                  Score Optimization
                </div>
                <h3 className="text-xl font-display font-extrabold mb-3 text-white tracking-tight">
                  Professional Credit Repair Advice
                </h3>
                <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                  Get expert guidance and actionable blueprints for raising your credit score through proven investor-tested strategies.
                </p>
              </div>
            </div>

            <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0D172E] to-[#080F20] border border-white/[0.1] hover:border-blue-400/45 p-7 sm:p-8 shadow-2xl transition-all duration-300">
              <div className="absolute -top-16 -right-16 w-44 h-44 rounded-full bg-blue-500/10 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
              <div className="relative">
                <FinancialBlueprintEmblem className="w-16 h-16 mb-5 drop-shadow-[0_12px_28px_rgba(96,165,250,0.28)] transition-transform duration-300 group-hover:scale-105" />
                <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-blue-300 mb-1.5">
                  Underwriting Literacy
                </div>
                <h3 className="text-xl font-display font-extrabold mb-3 text-white tracking-tight">
                  Financial Education
                </h3>
                <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                  Learn best practices for maintaining institutional-grade credit profiles and structuring stronger real estate deals.
                </p>
              </div>
            </div>

            <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0D172E] to-[#080F20] border border-white/[0.1] hover:border-cyan-400/45 p-7 sm:p-8 shadow-2xl transition-all duration-300">
              <div className="absolute -top-16 -right-16 w-44 h-44 rounded-full bg-cyan-500/10 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
              <div className="relative">
                <PrecisionCompassEmblem className="w-16 h-16 mb-5 drop-shadow-[0_12px_28px_rgba(56,189,248,0.28)] transition-transform duration-300 group-hover:scale-105" />
                <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-cyan-300 mb-1.5">
                  Tailored Roadmaps
                </div>
                <h3 className="text-xl font-display font-extrabold mb-3 text-white tracking-tight">
                  Personalized Solutions
                </h3>
                <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                  Receive customized credit improvement and asset-based bridge strategies built around your exact timeline and portfolio goals.
                </p>
              </div>
            </div>
          </div>

          {/* Lead Capture Form */}
          <div className="max-w-2xl mx-auto">
            <Suspense fallback={<div className="text-center text-slate-400 py-8">Loading...</div>}>
              <CreditSolutionsForm />
            </Suspense>
          </div>
        </div>
      </section>

      {/* Trust Signals */}
      <section className="border-t border-white/[0.07] bg-[#080F20]/70 py-16">
        <div className="container max-w-6xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-display font-extrabold mb-10 text-white tracking-tight">
            Why Choose Us?
          </h2>

          {/* Team Image Showcase */}
          <div className="mb-16">
            <div className="relative max-w-4xl mx-auto">
              <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/[0.08] to-white/[0.02] backdrop-blur-sm border border-white/15 shadow-2xl transition-all duration-500">
                <div className="relative p-6 sm:p-8">
                  <div className="relative overflow-hidden rounded-2xl">
                    <img
                      src="/Capital_Bridge_solutions_team_new.png"
                      alt="Capital Bridge Solutions Expert Team"
                      className="w-full h-auto rounded-2xl shadow-lg transition-transform duration-500 group-hover:scale-[1.02]"
                    />
                  </div>

                  <div className="mt-6 text-center">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-400/25 mb-3">
                      <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
                      <span className="text-cyan-300 font-mono font-semibold text-xs uppercase tracking-wider">
                        Our Expert Team
                      </span>
                    </div>
                    <p className="text-slate-200 text-base sm:text-lg leading-relaxed max-w-2xl mx-auto">
                      Dedicated professionals with years of experience in credit solutions and real estate investor lending.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
            <div className="flex flex-col items-center p-6 rounded-3xl bg-white/[0.03] border border-white/[0.08]">
              <ExpertAdvisoryEmblem className="w-14 h-14 mb-4 drop-shadow-[0_10px_24px_rgba(56,189,248,0.22)]" />
              <h3 className="font-display text-lg font-bold mb-2 text-white">Expert Team</h3>
              <p className="text-slate-300 text-sm">
                Years of specialized experience in investor credit strategy and asset-based lending.
              </p>
            </div>
            <div className="flex flex-col items-center p-6 rounded-3xl bg-white/[0.03] border border-white/[0.08]">
              <VelocityChronoEmblem className="w-14 h-14 mb-4 drop-shadow-[0_10px_24px_rgba(14,165,233,0.22)]" />
              <h3 className="font-display text-lg font-bold mb-2 text-white">Fast Results</h3>
              <p className="text-slate-300 text-sm">
                Rapid financing options and action plans to keep your acquisitions moving forward.
              </p>
            </div>
            <div className="flex flex-col items-center p-6 rounded-3xl bg-white/[0.03] border border-white/[0.08]">
              <ProvenTrackRecordEmblem className="w-14 h-14 mb-4 drop-shadow-[0_10px_24px_rgba(16,185,129,0.22)]" />
              <h3 className="font-display text-lg font-bold mb-2 text-white">Proven Success</h3>
              <p className="text-slate-300 text-sm">
                Over $500M+ funded helping 3,500+ real estate investors close and scale nationwide.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
