'use client';

import { useState } from 'react';
import { Calculator } from '@/components/Calculator';
import { AppleBrandFilmSection } from '@/components/AppleBrandFilmSection';
import { SocialShare } from '@/components/SocialShare';
import { StructuredData } from '@/components/StructuredData';
import Link from 'next/link';
import {
  ArrowLeft,
  TrendingUp,
  Building,
  DollarSign,
  DSCRAnalyticsDialEmblem,
} from '@/components/icons';

export default function DSCRCalculatorPage() {
  const [calculationResult, setCalculationResult] = useState<{
    dscr: number;
    qualified: boolean;
    monthlyPayment: number;
    noi: number;
  } | null>(null);

  const calculateDSCR = (values: Record<string, number | string>) => {
    const monthlyRent = Number(values.monthlyRent) || 0;
    const annualRent = monthlyRent * 12;
    
    // Calculate operating expenses (45% of gross rent)
    const operatingExpenses = annualRent * 0.45;
    const noi = annualRent - operatingExpenses;
    
    const loanAmount = Number(values.loanAmount) || 0;
    const interestRate = Number(values.interestRate) || 0;
    const loanTerm = Number(values.loanTerm) || 30;
    
    // Calculate monthly interest-only payment
    const monthlyPayment = (loanAmount * (interestRate / 100)) / 12;
    const annualDebtService = monthlyPayment * 12;
    
    // Calculate DSCR
    const dscr = annualDebtService > 0 ? (noi / annualDebtService) : 0;
    const qualified = dscr >= 1.0; // We can work with 1.0 DSCR
    
    setCalculationResult({
      dscr: Number(dscr.toFixed(2)),
      qualified,
      monthlyPayment,
      noi,
    });
    
    return {
      result: Number(dscr.toFixed(2)),
      details: {
        'Monthly Payment (Interest Only)': monthlyPayment,
        'Annual Gross Rent': annualRent,
        'Operating Expenses (45%)': operatingExpenses,
        'Net Operating Income (NOI)': noi,
        'Annual Debt Service': annualDebtService,
      },
    };
  };

  // Structured data for the calculator
  const calculatorStructuredData = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "DSCR Loan Calculator",
    "description": "Calculate your property's debt service coverage ratio (DSCR) to determine qualification for investment property loans",
    "url": "https://www.capitalbridgesolutions.com/calculators/dscr",
    "applicationCategory": "FinanceApplication",
    "operatingSystem": "Any",
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "USD"
    },
    "creator": {
      "@type": "Organization",
      "name": "Capital Bridge Solutions",
      "url": "https://www.capitalbridgesolutions.com"
    },
    "featureList": [
      "Calculate DSCR instantly",
      "No personal income verification",
      "Interest-only payment calculations",
      "45% operating expense ratio",
      "Qualification assessment"
    ],
    "screenshot": "https://www.capitalbridgesolutions.com/dscr-calculator-screenshot.png"
  };

  // FAQ structured data
  const faqStructuredData = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": "What is a good DSCR ratio?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Most lenders require a minimum DSCR of 1.25, but Capital Bridge Solutions can work with DSCRs as low as 1.0. A DSCR above 1.0 means the property generates enough income to cover the loan payments."
        }
      },
      {
        "@type": "Question",
        "name": "How is DSCR calculated?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "DSCR is calculated by dividing Net Operating Income (NOI) by Annual Debt Service. NOI is rental income minus operating expenses (typically 45% of gross rent)."
        }
      },
      {
        "@type": "Question",
        "name": "What expenses are included in the DSCR calculation?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Operating expenses typically include property taxes, insurance, maintenance, vacancy allowance, property management fees, and utilities. We use 45% of gross rent as a standard estimate."
        }
      }
    ]
  };

  const shareUrl = 'https://www.capitalbridgesolutions.com/calculators/dscr';
  const shareTitle = 'DSCR Loan Calculator - Check if your property qualifies for investment financing';
  const shareDescription = 'Free DSCR calculator for real estate investors. No income verification required.';

  return (
    <main className="min-h-screen bg-gradient-to-br from-dark-950 via-dark-900 to-dark-950">
      <StructuredData data={calculatorStructuredData} />
      <StructuredData data={faqStructuredData} />
      
      {/* Hero Section */}
      <section className="relative py-12 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-500/10 to-primary-600/10" />
        
        <div className="container relative z-10">
          <Link 
            href="/calculators" 
            className="inline-flex items-center gap-2 text-primary-400 hover:text-primary-300 transition-colors mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to All Calculators
          </Link>
          
          <div className="max-w-4xl">
            <div className="flex items-center gap-4 mb-5">
              <DSCRAnalyticsDialEmblem className="w-16 h-16 drop-shadow-[0_12px_28px_rgba(56,189,248,0.28)]" />
              <h1 className="font-display text-4xl md:text-5xl font-extrabold text-white tracking-tight">
                DSCR Loan Calculator
              </h1>
            </div>
            
            <p className="text-xl text-slate-300 mb-8">
              Calculate your property&apos;s Debt Service Coverage Ratio instantly. 
              See if you qualify for investment property financing without income verification.
            </p>
            
            {/* Key Benefits */}
            <div className="grid md:grid-cols-3 gap-5 mb-8">
              <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-white/[0.04] border border-white/[0.08]">
                <div className="w-9 h-9 rounded-xl bg-cyan-500/15 border border-cyan-400/25 flex items-center justify-center shrink-0">
                  <TrendingUp className="w-5 h-5 text-cyan-300" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-white">No Income Docs</h3>
                  <p className="text-sm text-slate-300">Qualify based on property cash flow</p>
                </div>
              </div>
              <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-white/[0.04] border border-white/[0.08]">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-400/25 flex items-center justify-center shrink-0">
                  <Building className="w-5 h-5 text-emerald-300" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-white">1.0+ DSCR</h3>
                  <p className="text-sm text-slate-300">Flexible coverage ratios accepted</p>
                </div>
              </div>
              <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-white/[0.04] border border-white/[0.08]">
                <div className="w-9 h-9 rounded-xl bg-blue-500/15 border border-blue-400/25 flex items-center justify-center shrink-0">
                  <DollarSign className="w-5 h-5 text-blue-300" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-white">Interest Only</h3>
                  <p className="text-sm text-slate-300">Optimize monthly cash flow</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Calculator Section — Crisp Porcelain White Light Mode */}
      <section className="py-14 sm:py-16 bg-[#F8FAFC] text-slate-900 border-b border-slate-200">
        <div className="container">
          <div className="max-w-5xl mx-auto">
            <div className="grid lg:grid-cols-3 gap-8">
              {/* Calculator */}
              <div className="lg:col-span-2">
                <Calculator
                  theme="light"
                  title="Calculate Your DSCR"
                  description="Enter your property details below to calculate the debt service coverage ratio."
                  fields={[
                    {
                      name: 'monthlyRent',
                      label: 'Monthly Rental Income',
                      type: 'number',
                      prefix: '$',
                      min: 1000,
                      step: 100,
                    },
                    {
                      name: 'loanAmount',
                      label: 'Loan Amount (Max 80% LTV)',
                      type: 'number',
                      prefix: '$',
                      min: 100000,
                      step: 5000,
                    },
                    {
                      name: 'interestRate',
                      label: 'Interest Rate',
                      type: 'number',
                      suffix: '%',
                      min: 1,
                      max: 15,
                      step: 0.125,
                    },
                    {
                      name: 'loanTerm',
                      label: 'Loan Term',
                      type: 'select',
                      options: [
                        { value: '30', label: '30 Years' },
                        { value: '25', label: '25 Years' },
                        { value: '20', label: '20 Years' },
                        { value: '15', label: '15 Years' },
                      ],
                    },
                  ]}
                  onCalculate={calculateDSCR}
                  resultTitle="DSCR:"
                  resultPrefix=""
                  resultSuffix=""
                  tips={[
                    'Most lenders require a minimum DSCR of 1.25, and we can structure approvals down to 1.0',
                    'DSCR loans offer both 30-year fixed and interest-only payment options',
                    'Operating expenses calculated at 45% include taxes, insurance, maintenance, and vacancy',
                    'A DSCR above 1.0 means the property income covers the monthly debt payments',
                  ]}
                />

                {/* Qualification Result */}
                {calculationResult && (
                  <div
                    className={`mt-6 p-6 rounded-2xl border ${
                      calculationResult.qualified
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                        : 'bg-amber-50 border-amber-200 text-amber-950'
                    }`}
                  >
                    <h3
                      className={`font-display text-xl font-bold mb-2 ${
                        calculationResult.qualified ? 'text-emerald-800' : 'text-amber-800'
                      }`}
                    >
                      {calculationResult.qualified
                        ? 'Your Property Likely Qualifies!'
                        : 'Your Property May Qualify With Custom Structuring'}
                    </h3>
                    <p className="text-slate-700 mb-4 text-sm sm:text-base">
                      {calculationResult.qualified
                        ? `Based on the DSCR of ${calculationResult.dscr}, your property appears well positioned for our DSCR loan program.`
                        : `With a DSCR of ${calculationResult.dscr}, our advisory desk can still review flexible investor structuring options.`}
                    </p>
                    <Link
                      href="/get-started"
                      className="inline-flex items-center px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-display font-bold text-sm shadow-md hover:brightness-110 transition-all"
                    >
                      Get Pre-Approved Now
                    </Link>
                  </div>
                )}
              </div>

              {/* Sidebar */}
              <div className="space-y-6">
                {/* Social Sharing */}
                <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm">
                  <h3 className="font-display text-lg font-bold text-slate-900 mb-4">Share This Calculator</h3>
                  <SocialShare
                    url={shareUrl}
                    title={shareTitle}
                    description={shareDescription}
                  />
                </div>

                {/* Quick Facts */}
                <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm">
                  <h3 className="font-display text-lg font-bold text-slate-900 mb-4">DSCR Loan Facts</h3>
                  <ul className="space-y-3 text-sm text-slate-700 font-medium">
                    <li className="flex items-start gap-2.5">
                      <span className="text-blue-600 font-bold">•</span>
                      <span>No personal income verification required</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="text-blue-600 font-bold">•</span>
                      <span>Qualify strictly on property cash flow</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="text-blue-600 font-bold">•</span>
                      <span>Built for self-employed &amp; portfolio investors</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="text-blue-600 font-bold">•</span>
                      <span>620+ credit score (flexible options available)</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="text-blue-600 font-bold">•</span>
                      <span>Up to 80% LTV available</span>
                    </li>
                  </ul>
                </div>

                {/* CTA */}
                <div className="rounded-3xl bg-gradient-to-br from-[#0B152C] to-[#060B16] border border-white/10 p-6 text-white shadow-xl">
                  <h3 className="font-display text-lg font-bold text-white mb-2">Ready to Apply?</h3>
                  <p className="text-sm text-slate-300 mb-5 leading-relaxed">
                    Get pre-approved in 24–48 hours with zero tax returns and zero impact to your credit.
                  </p>
                  <Link
                    href="/get-started"
                    className="block w-full text-center py-3 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-display font-bold text-sm hover:brightness-110 transition-all"
                  >
                    Start Application
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Film #4 — Grounded Self-Employed DSCR Commercial ("Zero Tax Returns. 5.99% DSCR." • 0:32) */}
      <AppleBrandFilmSection variant="dscr-599" includeSchema />

      {/* Educational Content — Crisp White High-Contrast Guide */}
      <section className="py-16 pb-28 bg-white text-slate-900">
        <div className="container">
          <div className="max-w-5xl mx-auto">
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mb-8">
              Understanding DSCR Calculations
            </h2>

            <div className="grid md:grid-cols-2 gap-8 mb-12">
              <div className="rounded-3xl bg-[#F8FAFC] border border-slate-200 p-7">
                <h3 className="font-display text-xl font-bold text-slate-900 mb-3">What is DSCR?</h3>
                <p className="text-slate-700 mb-5 leading-relaxed">
                  The Debt Service Coverage Ratio (DSCR) measures a property&apos;s ability to cover its mortgage payments using its rental income. It&apos;s calculated by dividing Net Operating Income (NOI) by Annual Debt Service.
                </p>
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                  <code className="font-mono font-bold text-blue-800 text-sm sm:text-base">
                    DSCR = NOI ÷ Annual Debt Service
                  </code>
                </div>
              </div>

              <div className="rounded-3xl bg-[#F8FAFC] border border-slate-200 p-7">
                <h3 className="font-display text-xl font-bold text-slate-900 mb-3">How We Calculate NOI</h3>
                <p className="text-slate-700 mb-4 leading-relaxed">
                  Net Operating Income is your rental income minus operating expenses. We use a conservative 45% estimate covering:
                </p>
                <ul className="space-y-2 text-sm text-slate-700 font-medium">
                  <li>• Property taxes &amp; insurance</li>
                  <li>• Maintenance &amp; repairs</li>
                  <li>• Vacancy allowance</li>
                  <li>• Property management</li>
                  <li>• Utilities &amp; operating reserves</li>
                </ul>
              </div>
            </div>

            {/* DSCR Ranges */}
            <div className="rounded-3xl bg-[#F8FAFC] border border-slate-200 p-7 sm:p-8">
              <h3 className="font-display text-xl font-bold text-slate-900 mb-5">DSCR Qualification Ranges</h3>
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 p-4 bg-emerald-50 border border-emerald-200 rounded-xl">
                  <span className="font-mono font-bold text-slate-900">1.25+ DSCR</span>
                  <span className="text-emerald-800 font-semibold text-sm">Excellent — Best pricing &amp; maximum LTV</span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 p-4 bg-blue-50 border border-blue-200 rounded-xl">
                  <span className="font-mono font-bold text-slate-900">1.10 – 1.24 DSCR</span>
                  <span className="text-blue-800 font-semibold text-sm">Good — Standard institutional qualification</span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 p-4 bg-amber-50 border border-amber-200 rounded-xl">
                  <span className="font-mono font-bold text-slate-900">1.00 – 1.09 DSCR</span>
                  <span className="text-amber-800 font-semibold text-sm">Acceptable — Structured review available</span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 p-4 bg-rose-50 border border-rose-200 rounded-xl">
                  <span className="font-mono font-bold text-slate-900">Below 1.00 DSCR</span>
                  <span className="text-rose-800 font-semibold text-sm">No-Ratio DSCR — Special investor programs available</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
