import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Write-Off Safe 5.99% DSCR Desk for California CPAs & Tax Advisors | Capital Bridge Solutions',
  description:
    'Help self-employed California clients purchase or refinance investment properties with zero personal tax returns required. Rates from 5.99%, 0.75% origination points over $450K, 50+ lenders shopped. Erol Senel, Mortgage Broker, NMLS #252085.',
  alternates: {
    canonical: 'https://www.capitalbridgesolutions.com/partners/cpa',
  },
};

export default function CpaPartnerBriefPage() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Top Tag & Hero */}
        <section className="bg-white border border-slate-200 rounded-3xl p-8 sm:p-10 shadow-sm">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold uppercase tracking-wider mb-5">
            California CPA &amp; Tax Advisor Resource Desk
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-950 leading-tight">
            Write-Off Safe Real Estate Financing for Self-Employed Clients
          </h1>
          <p className="mt-4 text-lg text-slate-600 leading-relaxed">
            Your business-owner clients shouldn&apos;t have to choose between legitimate tax strategy and acquiring or refinancing California investment real estate. With our <strong>Zero-Tax-Return DSCR Desk</strong>, qualification is based on property rental cash flow—never Schedule C, K-1s, or adjusted gross income.
          </p>

          <div className="grid sm:grid-cols-4 gap-4 mt-8">
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
              <div className="text-xs font-bold uppercase text-slate-500">DSCR Rates From</div>
              <div className="text-2xl font-extrabold text-emerald-700 mt-1">5.99%</div>
              <div className="text-xs text-slate-600 mt-1">30-yr fixed &amp; IO options</div>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
              <div className="text-xs font-bold uppercase text-slate-500">Origination</div>
              <div className="text-2xl font-extrabold text-slate-950 mt-1">0.75% pts</div>
              <div className="text-xs text-slate-600 mt-1">On DSCR loans over $450K</div>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
              <div className="text-xs font-bold uppercase text-slate-500">Wholesale Reach</div>
              <div className="text-2xl font-extrabold text-slate-950 mt-1">50+ Lenders</div>
              <div className="text-xs text-slate-600 mt-1">Shopped side-by-side</div>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
              <div className="text-xs font-bold uppercase text-slate-500">Closing Speed</div>
              <div className="text-2xl font-extrabold text-slate-950 mt-1">7–10 Days</div>
              <div className="text-xs text-slate-600 mt-1">Business days on clean files</div>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/calculators/dscr"
              className="inline-flex items-center justify-center px-6 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm transition-colors shadow-sm"
            >
              Run Anonymous 5.99% DSCR Calculator (Zero Credit Pull) →
            </Link>
            <a
              href="tel:+19493393555"
              className="inline-flex items-center justify-center px-6 py-3.5 rounded-xl bg-white hover:bg-slate-100 text-slate-900 border border-slate-300 font-bold text-sm transition-colors"
            >
              Call Erol&apos;s Desk: (949) 339-3555
            </a>
          </div>
        </section>

        {/* How DSCR Solves the CPA Write-Off Friction */}
        <section className="grid md:grid-cols-2 gap-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <h2 className="text-lg font-extrabold text-slate-950 mb-3">
              Why Traditional Banks Stall Your Best Clients
            </h2>
            <ul className="space-y-2.5 text-sm text-slate-600 leading-relaxed">
              <li>• Aggressive depreciation, Section 179, and entity write-offs reduce personal taxable income—triggering conventional DTI rejections.</li>
              <li>• Clients get pressured by retail loan officers to amend returns or overpay taxes just to qualify.</li>
              <li>• Complex multi-entity K-1 packages create 45–60 day underwriting bottlenecks that lose competitive California escrows.</li>
            </ul>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <h2 className="text-lg font-extrabold text-emerald-800 mb-3">
              How Our Write-Off Safe DSCR Desk Works
            </h2>
            <ul className="space-y-2.5 text-sm text-slate-700 leading-relaxed">
              <li>• <strong>Zero Personal Tax Returns or W-2s:</strong> Underwriting qualifies strictly on property gross market rent vs. monthly PITIA.</li>
              <li>• <strong>LLC &amp; Trust Vesting Friendly:</strong> Close directly in single-member or multi-member LLCs without personal DTI drag.</li>
              <li>• <strong>Purchases, Cash-Out Refis &amp; 2–4 Unit / ADU Deals:</strong> Keep low-rate primary mortgages untouched with standalone 2nd-lien equity options when needed.</li>
            </ul>
          </div>
        </section>

        {/* Same-Day Scenario Desk Contact */}
        <section className="bg-white border border-slate-200 rounded-3xl p-8 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-sky-700 mb-1">
              Direct Broker Desk • Same-Day Scenarios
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
              Educational financing resource for independent tax professionals and their clients. Capital Bridge Solutions is an independent mortgage brokerage (NMLS #252085) and does not provide tax or legal advice, nor pay referral fees or kickbacks. Rates, terms, and closing timelines are subject to underwriting approval and market conditions. Equal Housing Opportunity.
            </p>
          </div>
          <div className="flex-shrink-0">
            <Link
              href="/get-started"
              className="inline-flex items-center justify-center px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm transition-colors whitespace-nowrap"
            >
              Request Client Scenario
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
