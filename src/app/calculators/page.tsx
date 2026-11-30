'use client';

import { Calculator } from '@/components/Calculator';
import { MultiStepForm } from '@/components/MultiStepForm';
import Link from 'next/link';
import {
  ArrowRight,
  DSCRAnalyticsDialEmblem,
  BridgeValuationCubeEmblem,
} from '@/components/icons';

export default function Calculators() {
  const calculateDSCR = (values: Record<string, number | string>) => {
    const monthlyRent = Number(values.monthlyRent) || 0;
    const annualRent = monthlyRent * 12;
    
    // Calculate operating expenses (45% of gross rent to account for all expenses)
    // This includes: property tax, insurance, maintenance, vacancy, management fees, utilities, etc.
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

  return (
    <main className="flex min-h-screen flex-col bg-[#060B16]">
      {/* =====================================================================
          BAND 1 (DARK OBSIDIAN HERO): CALCULATOR HUB + MIT EMBLEMS
         ===================================================================== */}
      <section className="relative overflow-hidden border-b border-white/[0.08] py-14 sm:py-16 bg-[#060B16]">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(37,99,235,0.2),_transparent_55%),radial-gradient(ellipse_at_bottom_right,_rgba(16,185,129,0.12),_transparent_55%)] pointer-events-none" />
        <div className="container relative mx-auto px-4 max-w-6xl">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.07] border border-white/[0.14] text-xs font-mono font-semibold text-cyan-300 uppercase tracking-wider mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              Interactive Underwriting Tools
            </div>
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-white mb-4">
              Investment Property Calculators
            </h1>
            <p className="text-lg sm:text-xl text-slate-300 leading-relaxed">
              Model property cash flow, DSCR coverage ratios, and bridge acquisition leverage in seconds.
            </p>
          </div>

          {/* Calculator Hub Cards with MIT Multi-Layer CBS Emblems */}
          <div className="grid md:grid-cols-2 gap-6 lg:gap-8">
            <Link href="/calculators/dscr" className="group block">
              <div className="relative h-full overflow-hidden rounded-3xl p-7 sm:p-8 bg-gradient-to-br from-[#0D172E] to-[#080F20] border border-white/[0.1] hover:border-cyan-400/45 shadow-2xl transition-all duration-300">
                <div className="absolute -top-20 -right-20 w-56 h-56 rounded-full bg-cyan-500/10 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
                <div className="relative flex flex-col sm:flex-row items-start gap-5">
                  <DSCRAnalyticsDialEmblem className="w-16 h-16 drop-shadow-[0_14px_28px_rgba(56,189,248,0.28)] transition-transform duration-300 group-hover:scale-105" />
                  <div className="flex-1">
                    <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-cyan-300 mb-1.5">
                      Cash-Flow Ratio Engine
                    </div>
                    <h2 className="font-display text-2xl font-extrabold text-white mb-2.5 tracking-tight">
                      DSCR Loan Calculator
                    </h2>
                    <p className="text-slate-300 text-sm sm:text-base leading-relaxed mb-5">
                      Calculate your Debt Service Coverage Ratio to see if your property qualifies for DSCR financing. No personal income verification required.
                    </p>
                    <div className="inline-flex items-center gap-2 text-cyan-300 group-hover:text-emerald-300 font-semibold text-sm transition-colors">
                      <span>Launch DSCR Calculator</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </div>
              </div>
            </Link>

            <Link href="/calculators/hard-money" className="group block">
              <div className="relative h-full overflow-hidden rounded-3xl p-7 sm:p-8 bg-gradient-to-br from-[#0D172E] to-[#080F20] border border-white/[0.1] hover:border-amber-400/45 shadow-2xl transition-all duration-300">
                <div className="absolute -top-20 -right-20 w-56 h-56 rounded-full bg-amber-500/10 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
                <div className="relative flex flex-col sm:flex-row items-start gap-5">
                  <BridgeValuationCubeEmblem className="w-16 h-16 drop-shadow-[0_14px_28px_rgba(245,158,11,0.28)] transition-transform duration-300 group-hover:scale-105" />
                  <div className="flex-1">
                    <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-amber-300 mb-1.5">
                      ARV &amp; LTV Leverage Model
                    </div>
                    <h2 className="font-display text-2xl font-extrabold text-white mb-2.5 tracking-tight">
                      Hard Money Loan Calculator
                    </h2>
                    <p className="text-slate-300 text-sm sm:text-base leading-relaxed mb-5">
                      Estimate loan amounts, down payment, and carrying costs for fix &amp; flip or bridge acquisitions. Fast asset-based funding.
                    </p>
                    <div className="inline-flex items-center gap-2 text-amber-300 group-hover:text-cyan-300 font-semibold text-sm transition-colors">
                      <span>Launch Hard Money Calculator</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* =====================================================================
          BAND 2 (CRISP PORCELAIN WHITE LIGHT MODE): SIDE-BY-SIDE QUICK CALCULATORS
         ===================================================================== */}
      <section className="py-16 sm:py-20 pb-28 bg-[#F8FAFC] text-slate-900">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="inline-block text-xs font-mono font-bold uppercase tracking-widest text-blue-700 bg-blue-50 border border-blue-200 px-3 py-1 rounded-full mb-3">
              Instant Scenario Modeling
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 mb-2 tracking-tight">
              Quick Calculators
            </h2>
            <p className="text-slate-600 text-base sm:text-lg">
              Run side-by-side DSCR and private bridge estimates with instant underwriting breakdowns.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            <Calculator
              theme="light"
              title="DSCR Loan Calculator"
              description="Calculate your Debt Service Coverage Ratio (DSCR) to determine if your property's income can support the loan payments. DSCR loans require a minimum 20% down payment, and a DSCR of 1.25 or higher is typically preferred. Payments are interest-only."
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
                'Most lenders require a minimum DSCR of 1.25, and we can also structure deals down to 1.0 DSCR',
                'DSCR loans offer 30-year fixed and interest-only payment options',
                'Operating expenses estimated at 45% of gross rent include taxes, insurance, maintenance, and vacancy',
                'A DSCR above 1.0 means the property income covers the monthly debt service',
              ]}
            />

            <Calculator
              theme="light"
              title="Hard Money Loan Calculator"
              description="Estimate your maximum loan amount, monthly payments, and total costs for a hard money loan. Hard money loans typically offer up to 70% of the purchase price with interest-only payments."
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
                'Qualification is driven by property equity and ARV rather than personal income',
                'Factor renovation and holding costs into your overall exit strategy',
              ]}
            />
          </div>
        </div>
      </section>
    </main>
  );
}
