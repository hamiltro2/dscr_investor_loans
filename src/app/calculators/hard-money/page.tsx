'use client';

import { useState } from 'react';
import { Calculator } from '@/components/Calculator';
import { SocialShare } from '@/components/SocialShare';
import { StructuredData } from '@/components/StructuredData';
import Link from 'next/link';
import {
  ArrowLeft,
  Clock,
  DollarSign,
  ShieldCheck,
  BridgeValuationCubeEmblem,
} from '@/components/icons';

export default function HardMoneyCalculatorPage() {
  const [calculationResult, setCalculationResult] = useState<{
    loanAmount: number;
    downPayment: number;
    monthlyPayment: number;
    totalCost: number;
    profitPotential: number;
  } | null>(null);

  const calculateHardMoney = (values: Record<string, number | string>) => {
    const purchasePrice = Number(values.purchasePrice) || 0;
    const arv = Number(values.arv) || 0;
    const interestRate = Number(values.interestRate) || 0;
    const loanTerm = Number(values.loanTerm) || 12;
    
    // Use standard 70% LTV for hard money loans
    const ltvRatio = 70;
    const maxLoanAmount = (purchasePrice * (ltvRatio / 100));
    
    // Calculate monthly interest-only payment
    const monthlyPayment = (maxLoanAmount * (interestRate / 100)) / 12;
    
    // Calculate total interest for the term
    const totalInterest = monthlyPayment * loanTerm;
    const totalCost = maxLoanAmount + totalInterest;

    // Calculate key ratios
    const actualLTV = purchasePrice > 0 ? (maxLoanAmount / purchasePrice) * 100 : 0;
    const loanToARV = arv > 0 ? (maxLoanAmount / arv) * 100 : 0;
    const requiredDownPayment = purchasePrice - maxLoanAmount;
    const profitPotential = arv - totalCost - requiredDownPayment;
    
    setCalculationResult({
      loanAmount: maxLoanAmount,
      downPayment: requiredDownPayment,
      monthlyPayment,
      totalCost,
      profitPotential,
    });
    
    return {
      result: maxLoanAmount,
      details: {
        'Loan Amount': maxLoanAmount,
        'Down Payment Required': requiredDownPayment,
        'Monthly Payment (Interest Only)': monthlyPayment,
        'Total Interest': totalInterest,
        'Total Cost (Principal + Interest)': totalCost,
        'Loan to Purchase Price': actualLTV.toFixed(1) + '%',
        'Loan to ARV': loanToARV.toFixed(1) + '%'
      },
    };
  };

  // Structured data for the calculator
  const calculatorStructuredData = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Hard Money Loan Calculator",
    "description": "Calculate hard money loan amounts, payments, and costs for fix & flip real estate investments",
    "url": "https://www.capitalbridgesolutions.com/calculators/hard-money",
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
      "Calculate loan amounts up to 70% LTV",
      "Interest-only payment calculations",
      "Total project cost analysis",
      "Profit potential estimation",
      "Multiple loan term options"
    ],
    "screenshot": "https://www.capitalbridgesolutions.com/hard-money-calculator-screenshot.png"
  };

  // FAQ structured data
  const faqStructuredData = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": "What is the typical LTV for hard money loans?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Hard money loans typically offer up to 70% of the purchase price. This means you'll need a 30% down payment. The loan amount is based on the purchase price, not the after-repair value (ARV)."
        }
      },
      {
        "@type": "Question",
        "name": "How fast can I get a hard money loan?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Hard money loans can close in as little as 5-7 days, compared to 30-45 days for traditional loans. This speed makes them ideal for competitive real estate markets and time-sensitive opportunities."
        }
      },
      {
        "@type": "Question",
        "name": "What are typical hard money loan rates?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Hard money loan rates typically range from 10-15% annually, with interest-only payments. While higher than traditional mortgages, the speed and flexibility often justify the cost for short-term projects."
        }
      }
    ]
  };

  const shareUrl = 'https://www.capitalbridgesolutions.com/calculators/hard-money';
  const shareTitle = 'Hard Money Loan Calculator - Fix & Flip Financing Calculator';
  const shareDescription = 'Free hard money loan calculator for real estate investors. Calculate your project financing instantly.';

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
              <BridgeValuationCubeEmblem className="w-16 h-16 drop-shadow-[0_12px_28px_rgba(245,158,11,0.28)]" />
              <h1 className="font-display text-4xl md:text-5xl font-extrabold text-white tracking-tight">
                Hard Money Loan Calculator
              </h1>
            </div>
            
            <p className="text-xl text-slate-300 mb-8">
              Calculate loan amounts and costs for your fix &amp; flip or bridge projects. 
              Get funded fast with asset-based private capital.
            </p>
            
            {/* Key Benefits */}
            <div className="grid md:grid-cols-3 gap-5 mb-8">
              <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-white/[0.04] border border-white/[0.08]">
                <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-400/25 flex items-center justify-center shrink-0">
                  <Clock className="w-5 h-5 text-amber-300" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-white">7–10 Day Closing</h3>
                  <p className="text-sm text-slate-300">Fast funding for time-sensitive deals</p>
                </div>
              </div>
              <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-white/[0.04] border border-white/[0.08]">
                <div className="w-9 h-9 rounded-xl bg-cyan-500/15 border border-cyan-400/25 flex items-center justify-center shrink-0">
                  <DollarSign className="w-5 h-5 text-cyan-300" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-white">Up to 70% LTV</h3>
                  <p className="text-sm text-slate-300">Asset-backed acquisition leverage</p>
                </div>
              </div>
              <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-white/[0.04] border border-white/[0.08]">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-400/25 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5 text-emerald-300" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-white">Asset-Based</h3>
                  <p className="text-sm text-slate-300">Qualify on equity &amp; ARV value</p>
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
                  title="Calculate Your Hard Money Loan"
                  description="Enter your project details to calculate loan amount and estimated financing costs."
                  resultTitle="Hard Money Loan Amount"
                  fields={[
                    {
                      name: 'purchasePrice',
                      label: 'Purchase Price',
                      type: 'number',
                      prefix: '$',
                      min: 0,
                    },
                    {
                      name: 'arv',
                      label: 'After Repair Value (ARV)',
                      type: 'number',
                      prefix: '$',
                      min: 0,
                    },
                    {
                      name: 'interestRate',
                      label: 'Interest Rate',
                      type: 'number',
                      suffix: '%',
                      min: 0,
                      max: 100,
                      step: 0.125,
                    },
                    {
                      name: 'loanTerm',
                      label: 'Loan Term (Months)',
                      type: 'select',
                      options: [
                        { value: '12', label: '12 Months' },
                        { value: '18', label: '18 Months' },
                        { value: '24', label: '24 Months' },
                        { value: '36', label: '36 Months' },
                      ],
                    },
                  ]}
                  onCalculate={calculateHardMoney}
                  resultPrefix="$"
                  tips={[
                    'Hard money loans typically lend up to 70% of the purchase price',
                    'Payments are interest-only with a short-term balloon exit',
                    'Approval focuses on property equity & ARV rather than personal tax returns',
                    'Factor renovation, holding, and closing costs into your project budget',
                  ]}
                />

                {/* Profit Analysis */}
                {calculationResult && calculationResult.profitPotential > 0 && (
                  <div className="mt-6 p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-950">
                    <h3 className="font-display text-xl font-bold text-emerald-800 mb-2">
                      Profit Potential Analysis
                    </h3>
                    <div className="space-y-2 text-slate-700">
                      <p>
                        Estimated Profit Potential:{' '}
                        <span className="font-mono text-emerald-700 font-extrabold">
                          ${calculationResult.profitPotential.toLocaleString()}
                        </span>
                      </p>
                      <p className="text-sm leading-relaxed">
                        This assumes selling at ARV after paying off the loan and recovering your down payment. Remember to factor in renovation costs, holding costs, and selling expenses.
                      </p>
                    </div>
                    <Link
                      href="/get-started"
                      className="inline-flex items-center px-5 py-2.5 mt-4 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-display font-bold text-sm shadow-md hover:brightness-110 transition-all"
                    >
                      Apply for Funding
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
                  <h3 className="font-display text-lg font-bold text-slate-900 mb-4">Hard Money Facts</h3>
                  <ul className="space-y-3 text-sm text-slate-700 font-medium">
                    <li className="flex items-start gap-2.5">
                      <span className="text-amber-600 font-bold">•</span>
                      <span>Close in 7–10 business days vs. 30–45 days</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="text-amber-600 font-bold">•</span>
                      <span>Based on property equity, not W-2 income</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="text-amber-600 font-bold">•</span>
                      <span>Interest-only monthly payments</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="text-amber-600 font-bold">•</span>
                      <span>Ideal for fix &amp; flip and bridge acquisitions</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="text-amber-600 font-bold">•</span>
                      <span>Flexible exit into long-term DSCR loans</span>
                    </li>
                  </ul>
                </div>

                {/* CTA */}
                <div className="rounded-3xl bg-gradient-to-br from-[#0B152C] to-[#060B16] border border-white/10 p-6 text-white shadow-xl">
                  <h3 className="font-display text-lg font-bold text-white mb-2">Need Fast Funding?</h3>
                  <p className="text-sm text-slate-300 mb-5 leading-relaxed">
                    Get custom private-capital options within 24–48 hours and close in 7–10 business days.
                  </p>
                  <Link
                    href="/get-started"
                    className="block w-full text-center py-3 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-display font-bold text-sm hover:brightness-110 transition-all"
                  >
                    Apply Now
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Educational Content — Crisp White High-Contrast Guide */}
      <section className="py-16 pb-28 bg-white text-slate-900">
        <div className="container">
          <div className="max-w-5xl mx-auto">
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mb-8">
              Understanding Hard Money Loans
            </h2>

            <div className="grid md:grid-cols-2 gap-8 mb-12">
              <div className="rounded-3xl bg-[#F8FAFC] border border-slate-200 p-7">
                <h3 className="font-display text-xl font-bold text-slate-900 mb-4">When to Use Hard Money</h3>
                <ul className="space-y-3 text-slate-700 text-sm sm:text-base">
                  <li className="flex items-start gap-2.5">
                    <span className="text-emerald-600 font-bold">✓</span>
                    <span>Fix &amp; flip projects needing fast execution</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-emerald-600 font-bold">✓</span>
                    <span>Competitive markets requiring cash-like closing timelines</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-emerald-600 font-bold">✓</span>
                    <span>Properties needing rehab before qualifying for DSCR loans</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-emerald-600 font-bold">✓</span>
                    <span>Bridge financing while selling or refinancing another asset</span>
                  </li>
                </ul>
              </div>

              <div className="rounded-3xl bg-[#F8FAFC] border border-slate-200 p-7">
                <h3 className="font-display text-xl font-bold text-slate-900 mb-4">Common Exit Strategies</h3>
                <ul className="space-y-3 text-slate-700 text-sm sm:text-base">
                  <li className="flex items-start gap-2.5">
                    <span className="font-mono font-bold text-blue-600">1.</span>
                    <span><strong className="text-slate-900">Sell the property</strong> — Most common for fix &amp; flips</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="font-mono font-bold text-blue-600">2.</span>
                    <span><strong className="text-slate-900">Refinance into DSCR loan</strong> — Hold as a cash-flowing rental</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="font-mono font-bold text-blue-600">3.</span>
                    <span><strong className="text-slate-900">Conventional refinance</strong> — When qualifying with W-2 income</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="font-mono font-bold text-blue-600">4.</span>
                    <span><strong className="text-slate-900">Portfolio consolidation</strong> — Roll multiple assets into one note</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Cost Breakdown */}
            <div className="rounded-3xl bg-[#F8FAFC] border border-slate-200 p-7 sm:p-8">
              <h3 className="font-display text-xl font-bold text-slate-900 mb-5">Typical Project Cost Breakdown</h3>
              <div className="space-y-3 text-sm sm:text-base">
                <div className="flex justify-between text-slate-700">
                  <span>Purchase Price (Example: $200,000)</span>
                  <span className="font-mono font-bold text-slate-900">$200,000</span>
                </div>
                <div className="flex justify-between text-slate-700">
                  <span>Down Payment (30%)</span>
                  <span className="font-mono font-bold text-slate-900">$60,000</span>
                </div>
                <div className="flex justify-between text-slate-700">
                  <span>Loan Amount (70%)</span>
                  <span className="font-mono font-bold text-slate-900">$140,000</span>
                </div>
                <div className="flex justify-between text-slate-700">
                  <span>Interest (12% for 6 months)</span>
                  <span className="font-mono font-bold text-slate-900">$8,400</span>
                </div>
                <div className="flex justify-between text-slate-700">
                  <span>Origination Points (2–3%)</span>
                  <span className="font-mono font-bold text-slate-900">$2,800 – $4,200</span>
                </div>
                <div className="border-t border-slate-200 pt-3 mt-3">
                  <div className="flex justify-between text-slate-900 font-bold text-base sm:text-lg">
                    <span>Estimated Financing Cost</span>
                    <span className="font-mono text-blue-700">$11,200 – $12,600</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
