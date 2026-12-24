import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Keep Your 3% Mortgage — California ADU & Rehab Financing Desk | Capital Bridge Solutions',
  description:
    'Help California homeowners and real estate investors fund $150K–$400K ADU and remodel bids without refinancing away a low-rate 1st mortgage. Standalone 2nd liens, bridge rehab draws, and 5.99% DSCR takeout. Erol Senel, NMLS #252085.',
  alternates: {
    canonical: 'https://www.capitalbridgesolutions.com/partners/contractors',
  },
};

export default function ContractorPartnerBriefPage() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Top Tag & Hero */}
        <section className="bg-white border border-slate-200 rounded-3xl p-8 sm:p-10 shadow-sm">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold uppercase tracking-wider mb-5">
            California ADU Builder &amp; Rehab Contractor Resource Desk
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-950 leading-tight">
            Fund $150K–$400K ADU &amp; Remodel Bids Without Touching Their 3% First Mortgage
          </h1>
          <p className="mt-4 text-lg text-slate-600 leading-relaxed">
            California homeowners and rental owners frequently pause solid ADU and renovation quotes because they refuse to give up a 2.5%–4% first mortgage. Our desk structures <strong>up-front equity capital</strong> so your clients can fund deposits and construction draws cleanly—without resetting their existing first loan.
          </p>

          <div className="grid sm:grid-cols-3 gap-4 mt-8">
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5">
              <div className="text-xs font-bold uppercase text-sky-700">Path 1 • Equity-Rich Owners</div>
              <div className="text-lg font-extrabold text-slate-950 mt-1">Standalone 2nd Liens</div>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                Leave the existing 3% first mortgage untouched and unlock lump-sum equity up front for ADU builds, garage conversions, and major remodels.
              </p>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5">
              <div className="text-xs font-bold uppercase text-amber-700">Path 2 • Investors &amp; Flips</div>
              <div className="text-lg font-extrabold text-slate-950 mt-1">Bridge &amp; Rehab Draws</div>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                High-velocity private capital for investor acquisitions, multi-unit ADU additions, and value-add remodels closing in 7–10 business days.
              </p>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5">
              <div className="text-xs font-bold uppercase text-emerald-700">Path 3 • Stabilized Rentals</div>
              <div className="text-lg font-extrabold text-slate-950 mt-1">5.99% DSCR Takeout</div>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                Once an investment ADU is rented, refinance with zero tax returns required (rates from 5.99%, 0.75% origination points over $450K).
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/equity-rescue/keep-low-rate-mortgage"
              className="inline-flex items-center justify-center px-6 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm transition-colors shadow-sm"
            >
              See Keep-Your-Low-Rate Math Guide →
            </Link>
            <Link
              href="/calculators/dscr"
              className="inline-flex items-center justify-center px-6 py-3.5 rounded-xl bg-white hover:bg-slate-100 text-slate-900 border border-slate-300 font-bold text-sm transition-colors"
            >
              Run ADU Rental DSCR Calculator
            </Link>
          </div>
        </section>

        {/* How Builders Use This */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
          <h2 className="text-lg font-extrabold text-slate-950 mb-4">
            How California Builders &amp; Contractors Share This With Stalled Proposals
          </h2>
          <div className="grid sm:grid-cols-3 gap-5 text-sm text-slate-600">
            <div>
              <div className="font-bold text-slate-900 mb-1">1. Share the Link on Estimates</div>
              <p className="leading-relaxed">
                Attach this page to ADU or remodel proposals when clients hesitate over paying all cash or refinancing a 3% mortgage.
              </p>
            </div>
            <div>
              <div className="font-bold text-slate-900 mb-1">2. Same-Day Zero-Pull Scenario</div>
              <p className="leading-relaxed">
                Our desk compares 50+ wholesale lenders and shows exact up-front cash and monthly payment math—without hurting their credit score.
              </p>
            </div>
            <div>
              <div className="font-bold text-slate-900 mb-1">3. Fast Funding to Start Construction</div>
              <p className="leading-relaxed">
                Clean files close in as little as 7–10 business days so your client has capital ready for permits, deposit, and build milestones.
              </p>
            </div>
          </div>
        </section>

        {/* Broker Desk Contact */}
        <section className="bg-white border border-slate-200 rounded-3xl p-8 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-sky-700 mb-1">
              Direct Broker Desk • 50+ Wholesale Lenders
            </div>
            <h2 className="text-xl font-extrabold text-slate-950">
              Erol Senel — Mortgage Broker (NMLS #252085)
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Capital Bridge Solutions • Direct: <strong>(949) 339-3555</strong> •{' '}
              <a
                href="mailto:info@capitalbridgesolutions.com"
                className="text-sky-700 underline font-semibold"
              >
                info@capitalbridgesolutions.com
              </a>
            </p>
            <p className="text-xs text-slate-500 mt-3 max-w-2xl leading-relaxed">
              Independent mortgage brokerage financing resource (Capital Bridge Solutions, NMLS #252085). Capital Bridge Solutions does not perform construction services and does not pay contractor referral fees or kickbacks. Loan approval, equity requirements, rates, and timelines are subject to underwriting guidelines. Equal Housing Opportunity.
            </p>
          </div>
          <div className="flex-shrink-0">
            <a
              href="tel:+19493393555"
              className="inline-flex items-center justify-center px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm transition-colors whitespace-nowrap"
            >
              Call (949) 339-3555
            </a>
          </div>
        </section>
      </div>
    </main>
  );
}
