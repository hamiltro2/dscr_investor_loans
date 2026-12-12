import type { Metadata } from 'next';
import Link from 'next/link';
import { EquityRescueSimulator } from '@/components/EquityRescueSimulator';
import {
  BalloonRescueEmblem,
  RefinanceBridgeEmblem,
  VelocityChronoEmblem,
  CreditShieldEmblem,
  CheckCircle,
  ArrowRight,
  Phone,
  ShieldCheck,
} from '@/components/icons';

export const metadata: Metadata = {
  title: 'California Equity Rescue & Notice of Default Loans | Protect Your Low-Rate Mortgage | Capital Bridge Solutions',
  description:
    'Stop a California Notice of Default or trustee sale in 7–10 business days without losing your 2%–4% first mortgage. Run our free 60-second anonymous Equity Rescue Simulator. Erol Senel, NMLS #252085.',
  keywords: [
    'California Notice of Default loan',
    'stop foreclosure without losing 3% mortgage',
    '2nd position equity rescue loan California',
    'Los Angeles foreclosure bailout loan',
    'Riverside Notice of Default equity loan',
    'Unlock Home Equity Agreement buyout California',
    '12 month interest reserve bridge loan',
  ],
  alternates: {
    canonical: 'https://www.capitalbridgesolutions.com/equity-rescue',
  },
  openGraph: {
    title: 'California Equity Rescue Loans — Stop Notice of Default & Keep Your Low-Rate 1st Mortgage',
    description:
      'Protect $250K–$2M+ in California home equity with standalone 2nd-position reinstatement loans, optional 12-month $0 payment reserves, and 7–10 business day closings.',
    url: 'https://www.capitalbridgesolutions.com/equity-rescue',
    type: 'website',
  },
};

const SPECIALTY_GUIDES = [
  {
    href: '/equity-rescue/keep-low-rate-mortgage',
    badge: 'Most Popular',
    title: 'Keep Your 2%–4% 1st Mortgage Intact',
    desc: 'Why a surgical 2nd-position rescue loan saves $600–$1,800/mo compared to refinancing away a historic pandemic-era mortgage rate.',
  },
  {
    href: '/equity-rescue/los-angeles-foreclosure-bailout',
    badge: 'LA County',
    title: 'Los Angeles County Notice of Default Rescue',
    desc: 'Fast 7–10 day reinstatement & equity protection for LA homeowners and investors across Inglewood, Whittier, Chatsworth, Pasadena & the Valley.',
  },
  {
    href: '/equity-rescue/riverside-inland-empire-equity-rescue',
    badge: 'Riverside & IE',
    title: 'Riverside & Inland Empire Equity Rescue',
    desc: 'Cure arrears, stop trustee sales, and build 12-month payment breathing room in Corona, Riverside, Temecula, Murrieta, and Fontana.',
  },
  {
    href: '/equity-rescue/home-equity-agreement-buyout',
    badge: 'HEA / Shared Equity',
    title: 'Buy Out an Unlock, Hometap, or Point HEA',
    desc: 'Stop losing 20%–35% of your future home appreciation. Replace shared-appreciation contracts with a clean fixed-rate buyout.',
  },
];

const FAQS = [
  {
    q: 'Can I stop a California Notice of Default without refinancing my 3% first mortgage?',
    a: 'Yes. If you have meaningful equity (typically 35%+ equity), we can arrange a standalone 2nd-position equity rescue loan to cure all past-due mortgage arrears, delinquent property taxes, or maturing 2nd liens directly through title—leaving your low-rate first mortgage untouched.',
  },
  {
    q: 'How does the 12-Month $0 Out-of-Pocket Payment Reserve work?',
    a: 'Instead of adding immediate monthly payment pressure while you stabilize income or prepare to refinance/sell on your own timeline, we can capitalize 12 months of rescue loan payments into a dedicated interest reserve account funded from existing equity. Your out-of-pocket payment on the rescue loan is $0/month for the first year.',
  },
  {
    q: 'How fast can Capital Bridge Solutions close before a trustee sale date?',
    a: 'Private equity-based rescue loans typically close in 7–10 business days once title and payoff statements are ordered—far faster than traditional bank refinances that take 35–45 days and require clean recent mortgage payment history.',
  },
  {
    q: 'Do I need perfect credit, W-2s, or tax returns to qualify?',
    a: 'No. Equity rescue loans and DSCR investment takeouts focus primarily on property value, protected equity, and a clear exit plan—not W-2 income or spotless credit scores during a temporary hardship.',
  },
];

export default function EquityRescueHubPage() {
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQS.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: f.a,
      },
    })),
  };

  return (
    <main className="min-h-screen bg-[#060B16] text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      {/* Band 1: Obsidian Authority Hero */}
      <section className="relative pt-14 pb-16 sm:pt-20 sm:pb-24 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(34,211,238,0.12),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(16,185,129,0.1),transparent_50%)] pointer-events-none" />
        <div className="container max-w-6xl mx-auto px-4 relative z-10">
          <div className="max-w-3xl space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-400/30 text-xs font-semibold text-emerald-300">
              <ShieldCheck className="w-4 h-4" />
              California Private Equity Protection • Erol Senel, NMLS #252085
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.06]">
              Protect Your California Equity{' '}
              <span className="bg-gradient-to-r from-cyan-300 via-blue-400 to-emerald-300 bg-clip-text text-transparent">
                Without Losing Your Low-Rate Mortgage.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
              Facing a Notice of Default, delinquent property taxes, maturing 2nd lien, or shared-appreciation Home Equity Agreement? Don&apos;t sell your equity to a lowball cash buyer. Cure arrears in <strong className="text-white">7–10 business days</strong> with a standalone 2nd-position rescue loan and optional <strong className="text-emerald-300">12-month $0 payment reserve</strong>.
            </p>

            <div className="flex flex-wrap items-center gap-6 pt-2 text-sm">
              <div className="flex items-center gap-2 text-slate-200 font-semibold">
                <CheckCircle className="w-4 h-4 text-emerald-400" />
                Keep 2%–4% 1st Mortgages Intact
              </div>
              <div className="flex items-center gap-2 text-slate-200 font-semibold">
                <CheckCircle className="w-4 h-4 text-emerald-400" />
                7–10 Business Day Closings
              </div>
              <div className="flex items-center gap-2 text-slate-200 font-semibold">
                <CheckCircle className="w-4 h-4 text-emerald-400" />
                No Tax Returns or Credit Pull to Review
              </div>
            </div>
          </div>

          {/* Embedded Interactive Simulator */}
          <div id="simulator" className="mt-10">
            <EquityRescueSimulator />
          </div>
        </div>
      </section>

      {/* Band 2: Crisp Porcelain White — How It Works */}
      <section className="bg-[#F8FAFC] text-slate-900 py-20 border-y border-slate-200">
        <div className="container max-w-6xl mx-auto px-4 space-y-12">
          <div className="max-w-2xl">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-blue-700">
              Built For High-Equity California Owners
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 mt-2">
              4 Ways We Protect Your Home &amp; Wealth
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                emblem: <BalloonRescueEmblem className="w-14 h-14" />,
                title: '2nd-Position NOD Bailout',
                desc: 'Pay off 1st-mortgage arrears, trustee fees, and back taxes at escrow while leaving your existing low-rate 1st mortgage untouched.',
              },
              {
                emblem: <CreditShieldEmblem className="w-14 h-14" />,
                title: '12-Month $0 Reserve',
                desc: 'Build a full year of interest payments into the loan so you have zero extra monthly cash strain while stabilizing.',
              },
              {
                emblem: <RefinanceBridgeEmblem className="w-14 h-14" />,
                title: 'HEA & 2nd-Lien Buyout',
                desc: 'Exit Unlock, Hometap, or Point shared-appreciation contracts or maturing HELOC balloons before they eat more of your equity.',
              },
              {
                emblem: <VelocityChronoEmblem className="w-14 h-14" />,
                title: '30-Yr DSCR Takeout (5.99%+)',
                desc: 'For rental & investment properties, transition smoothly into long-term 30-year fixed DSCR financing starting at 5.99% with no tax returns.',
              },
            ].map((card) => (
              <div
                key={card.title}
                className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm space-y-4"
              >
                {card.emblem}
                <h3 className="font-display text-lg font-extrabold text-slate-900">{card.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{card.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Band 3: Obsidian — Deep-Dive California Guides */}
      <section className="bg-[#060B16] text-white py-20">
        <div className="container max-w-6xl mx-auto px-4 space-y-10">
          <div className="max-w-2xl">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-300">
              Local California Playbooks
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold mt-2">
              Explore Your Exact Situation
            </h2>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {SPECIALTY_GUIDES.map((g) => (
              <Link
                key={g.href}
                href={g.href}
                className="group rounded-3xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 hover:border-cyan-400/40 p-7 transition-all flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <span className="inline-block px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/30 text-xs font-bold text-cyan-300">
                    {g.badge}
                  </span>
                  <h3 className="font-display text-xl font-extrabold text-white group-hover:text-cyan-200 transition-colors">
                    {g.title}
                  </h3>
                  <p className="text-sm text-slate-300 leading-relaxed">{g.desc}</p>
                </div>
                <span className="inline-flex items-center gap-2 text-sm font-bold text-emerald-300">
                  Read Guide &amp; Run Numbers
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Band 4: Porcelain White — FAQs & Direct Broker Contact */}
      <section className="bg-[#F8FAFC] text-slate-900 py-20 border-t border-slate-200">
        <div className="container max-w-4xl mx-auto px-4 space-y-10">
          <h2 className="font-display text-3xl font-extrabold text-slate-900 text-center">
            California Equity Rescue FAQs
          </h2>

          <div className="space-y-4">
            {FAQS.map((f) => (
              <div
                key={f.q}
                className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-2"
              >
                <h3 className="font-display text-base font-extrabold text-slate-900">{f.q}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{f.a}</p>
              </div>
            ))}
          </div>

          <div className="rounded-3xl bg-[#060B16] text-white p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div>
              <div className="text-xs font-mono uppercase tracking-wider text-emerald-300 mb-1">
                Private Review Desk • Open Mon–Sat
              </div>
              <h3 className="font-display text-2xl font-extrabold">
                Need Numbers Today? Call Erol Directly.
              </h3>
              <p className="text-sm text-slate-300 mt-1">
                Erol Senel, Mortgage Broker • Capital Bridge Solutions • NMLS #252085
              </p>
            </div>
            <a
              href="tel:+19493393555"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-bold text-sm shadow-lg shrink-0"
            >
              <Phone className="w-4 h-4" />
              (949) 339-3555
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
