'use client';

import { useState } from 'react';
import { ArrowRight } from '@/components/icons';
import { YieldChartIcon } from '@/components/icons/CBSIcons';

export function LiveDSCRStrip() {
  const [propertyValue, setPropertyValue] = useState(750000);
  const [monthlyRent, setMonthlyRent] = useState(5200);
  const [downPercent, setDownPercent] = useState(20);

  const interestRate = 0.0599;
  const loanAmount = Math.round(propertyValue * (1 - downPercent / 100));
  const monthlyRate = interestRate / 12;
  const termMonths = 360;
  const monthlyPI =
    (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, termMonths)) /
    (Math.pow(1 + monthlyRate, termMonths) - 1);
  const monthlyTaxIns = (propertyValue * 0.0135) / 12;
  const pitia = monthlyPI + monthlyTaxIns;
  const dscr = pitia > 0 ? monthlyRent / pitia : 0;
  const monthlyCashFlow = Math.round(monthlyRent - pitia);

  const tier =
    dscr >= 1.2
      ? {
          label: 'Premier Pricing Tier',
          badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
          accent: 'text-emerald-400',
        }
      : dscr >= 1.0
      ? {
          label: 'DSCR Qualified',
          badge: 'bg-cyan-500/15 text-cyan-300 border-cyan-400/30',
          accent: 'text-cyan-300',
        }
      : {
          label: 'No-Ratio Program Eligible',
          badge: 'bg-amber-500/15 text-amber-300 border-amber-400/30',
          accent: 'text-amber-300',
        };

  return (
    <section className="relative py-12 bg-[#060B16] border-y border-white/[0.07]">
      <div className="container">
        <div className="max-w-6xl mx-auto rounded-3xl bg-gradient-to-br from-[#0D162B] via-[#0A1224] to-[#080E1D] border border-white/[0.1] p-6 sm:p-8 lg:p-10 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.75)] relative overflow-hidden">
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400/40 to-transparent" />

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 mb-7 border-b border-white/[0.08]">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-blue-500/15 border border-blue-400/25 flex items-center justify-center text-cyan-400 shrink-0">
                <YieldChartIcon className="w-6 h-6" />
              </div>
              <div>
                <div className="text-[11px] font-mono uppercase tracking-widest text-cyan-400 font-semibold">
                  Interactive Deal Desk Preview
                </div>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
                  Test Your Property&apos;s DSCR in 5 Seconds
                </h2>
              </div>
            </div>
            <span
              className={`inline-flex items-center px-3.5 py-1.5 rounded-full text-xs font-mono font-semibold border w-fit ${tier.badge}`}
            >
              {tier.label}
            </span>
          </div>

          <div className="grid lg:grid-cols-12 gap-8 items-center">
            {/* Sliders */}
            <div className="lg:col-span-7 space-y-5">
              <div>
                <div className="flex justify-between text-xs sm:text-sm mb-2">
                  <span className="text-slate-300 font-medium">Property Value / Purchase Price</span>
                  <span className="font-mono font-bold text-white">
                    ${propertyValue.toLocaleString()}
                  </span>
                </div>
                <input
                  type="range"
                  min={200000}
                  max={3000000}
                  step={25000}
                  value={propertyValue}
                  onChange={(e) => setPropertyValue(Number(e.target.value))}
                  className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs sm:text-sm mb-2">
                  <span className="text-slate-300 font-medium">Estimated Gross Monthly Rent</span>
                  <span className="font-mono font-bold text-white">
                    ${monthlyRent.toLocaleString()}/mo
                  </span>
                </div>
                <input
                  type="range"
                  min={1500}
                  max={25000}
                  step={100}
                  value={monthlyRent}
                  onChange={(e) => setMonthlyRent(Number(e.target.value))}
                  className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-400"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <span className="text-xs sm:text-sm text-slate-300 font-medium">
                  Down Payment / Equity
                </span>
                <div className="flex items-center gap-2">
                  {[15, 20, 25, 30].map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => setDownPercent(pct)}
                      className={`px-3.5 py-1.5 rounded-lg font-mono text-xs font-bold transition-all ${
                        downPercent === pct
                          ? 'bg-blue-500 text-white shadow-md'
                          : 'bg-white/[0.05] text-slate-300 border border-white/[0.08] hover:bg-white/[0.1]'
                      }`}
                    >
                      {pct}%
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Live Tabular Output */}
            <div className="lg:col-span-5 rounded-2xl bg-[#060B16]/90 border border-white/[0.09] p-5 sm:p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4 pb-4 border-b border-white/[0.08]">
                <div>
                  <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                    Calculated DSCR
                  </div>
                  <div className={`font-mono text-3xl sm:text-4xl font-extrabold tabular-nums mt-1 ${tier.accent}`}>
                    {dscr.toFixed(2)}x
                  </div>
                </div>
                <div>
                  <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                    Est. Cash Flow
                  </div>
                  <div
                    className={`font-mono text-2xl sm:text-3xl font-bold tabular-nums mt-1.5 ${
                      monthlyCashFlow >= 0 ? 'text-white' : 'text-amber-300'
                    }`}
                  >
                    {monthlyCashFlow >= 0 ? '+' : '-'}${Math.abs(monthlyCashFlow).toLocaleString()}
                    <span className="text-xs text-slate-400 font-normal">/mo</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-300">
                <span>Est. Loan ({100 - downPercent}% LTV @ 5.99%)</span>
                <span className="font-mono font-bold text-white">${loanAmount.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between text-xs text-slate-300">
                <span>Est. Monthly PITIA</span>
                <span className="font-mono font-bold text-white">${Math.round(pitia).toLocaleString()}/mo</span>
              </div>

              <a
                href="#quick-apply"
                className="btn-emerald w-full text-sm mt-2"
              >
                <span>Review This Scenario With an Advisor</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
