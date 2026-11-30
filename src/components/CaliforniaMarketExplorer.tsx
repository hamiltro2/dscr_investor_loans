'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ArrowUpRight } from '@/components/icons';
import { CoastalPinIcon } from '@/components/icons/CBSIcons';

const markets = [
  {
    id: 'orange-county',
    name: 'Orange County',
    tag: 'Headquarters Market',
    avg: '$955K',
    yield: '4.5%',
    dscr: '1.18x',
    summary: 'Premier coastal and luxury equity markets—home to our Southern California advisory desk.',
    href: '/locations/california/orange-county',
  },
  {
    id: 'los-angeles',
    name: 'Los Angeles',
    tag: 'High-Equity Multiplex',
    avg: '$825K',
    yield: '4.8%',
    dscr: '1.15x',
    summary: 'Single-family, 2–4 unit multiplexes, and high-equity refinances from Echo Park to the Westside.',
    href: '/locations/california/los-angeles',
  },
  {
    id: 'san-diego',
    name: 'San Diego',
    tag: 'Coastal & STR Demand',
    avg: '$795K',
    yield: '5.2%',
    dscr: '1.22x',
    summary: 'Consistent rental absorption powered by biotech, defense, and coastal short-term rental yields.',
    href: '/locations/california/san-diego',
  },
  {
    id: 'san-francisco',
    name: 'San Francisco Bay',
    tag: 'Jumbo DSCR & Equity',
    avg: '$1.43M',
    yield: '3.9%',
    dscr: '1.08x',
    summary: 'High-balance coastal rentals, low-LTV equity taps, and non-QM jumbo portfolio financing.',
    href: '/locations/california/san-francisco',
  },
  {
    id: 'sacramento',
    name: 'Sacramento',
    tag: 'Top Cash-Flow Yield',
    avg: '$525K',
    yield: '6.1%',
    dscr: '1.35x',
    summary: 'Strongest California DSCR ratios with high rent-to-price yields and resilient tenant demand.',
    href: '/locations/california/sacramento',
  },
];

export function CaliforniaMarketExplorer() {
  const [activeId, setActiveId] = useState(markets[0].id);
  const active = markets.find((m) => m.id === activeId) || markets[0];

  return (
    <section className="py-20 lg:py-28 bg-[#F8FAFC] text-slate-900">
      <div className="container">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-10">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-widest text-blue-600 mb-2">
                <CoastalPinIcon className="w-4 h-4" />
                California &amp; 50-State Coverage
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] text-slate-900">
                Explore Live California Investor Markets
              </h2>
            </div>
            <Link
              href="/locations/california/dscr-loans"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-blue-600 hover:text-blue-700"
            >
              <span>Complete 2026 California Guide</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Single Unified Visual Showcase (Replaces 6 Repetitive Text Boxes!) */}
          <div className="grid lg:grid-cols-12 gap-6 items-stretch">
            {/* Left 7 Cols: Vibrant California Coastal Photograph + Animated Live HUD */}
            <div className="lg:col-span-7 relative rounded-[28px] overflow-hidden border border-slate-200 shadow-[0_24px_60px_-20px_rgba(15,23,42,0.25)] min-h-[380px] sm:min-h-[430px] flex items-end bg-slate-900">
              <img
                src="/images/cbs_story_california_luxury.jpg"
                alt="Southern California coastal real estate investment neighborhood at golden hour"
                className="absolute inset-0 w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent" />

              {/* Animated Market HUD Card */}
              <div className="relative z-10 w-full p-6 sm:p-8">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={active.id}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.25 }}
                    className="bg-white/95 backdrop-blur-xl rounded-2xl p-5 sm:p-6 shadow-2xl border border-white space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-blue-600">
                          {active.tag}
                        </span>
                        <h3 className="font-display text-2xl font-extrabold text-slate-900">
                          {active.name} DSCR Market
                        </h3>
                      </div>
                      <Link
                        href={active.href}
                        className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors"
                      >
                        <span>Market Details</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>

                    <div className="grid grid-cols-3 gap-3 bg-slate-50 rounded-xl p-3 border border-slate-200/80">
                      <div>
                        <div className="text-[10px] font-mono uppercase text-slate-400">Avg Price</div>
                        <div className="font-mono text-base sm:text-lg font-extrabold text-slate-900">
                          {active.avg}
                        </div>
                      </div>
                      <div className="border-x border-slate-200 px-3">
                        <div className="text-[10px] font-mono uppercase text-slate-400">Est. Yield</div>
                        <div className="font-mono text-base sm:text-lg font-extrabold text-emerald-600">
                          {active.yield}
                        </div>
                      </div>
                      <div className="pl-1">
                        <div className="text-[10px] font-mono uppercase text-slate-400">Avg DSCR</div>
                        <div className="font-mono text-base sm:text-lg font-extrabold text-blue-600">
                          {active.dscr}
                        </div>
                      </div>
                    </div>

                    <p className="text-slate-600 text-sm leading-relaxed">{active.summary}</p>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            {/* Right 5 Cols: Clean Interactive Metro Selector */}
            <div className="lg:col-span-5 flex flex-col justify-between gap-2.5">
              {markets.map((m) => {
                const isSelected = m.id === active.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setActiveId(m.id)}
                    className={`w-full text-left px-5 py-4 rounded-2xl border transition-all duration-200 flex items-center justify-between gap-3 cursor-pointer ${
                      isSelected
                        ? 'bg-slate-900 text-white border-slate-900 shadow-lg'
                        : 'bg-white text-slate-800 border-slate-200 hover:border-blue-300 hover:bg-blue-50/30'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`w-2.5 h-2.5 rounded-full transition-colors ${
                          isSelected ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]' : 'bg-slate-300'
                        }`}
                      />
                      <div>
                        <div className="font-display font-bold text-base">{m.name}</div>
                        <div
                          className={`text-xs ${
                            isSelected ? 'text-slate-300' : 'text-slate-500'
                          }`}
                        >
                          {m.tag}
                        </div>
                      </div>
                    </div>
                    <span
                      className={`font-mono text-xs font-bold px-2.5 py-1 rounded-lg ${
                        isSelected
                          ? 'bg-white/10 text-emerald-300'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {m.dscr}
                    </span>
                  </button>
                );
              })}

              {/* Compact 2026 Guides Link Strip */}
              <div className="pt-2 flex flex-wrap items-center gap-2 text-xs">
                <Link
                  href="/blog/best-dscr-loan-lenders-california"
                  className="px-3 py-1.5 rounded-full bg-white border border-slate-200 hover:border-blue-400 text-slate-700 font-semibold transition-colors"
                >
                  2026 CA DSCR Guide →
                </Link>
                <Link
                  href="/blog/best-lenders-self-employed-california"
                  className="px-3 py-1.5 rounded-full bg-white border border-slate-200 hover:border-blue-400 text-slate-700 font-semibold transition-colors"
                >
                  Self-Employed Loans →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
