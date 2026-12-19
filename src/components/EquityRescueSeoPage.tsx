import Link from 'next/link';
import {
  EquityRescueSimulator,
  EquityRescueSimulatorProps,
} from '@/components/EquityRescueSimulator';
import { AppleBrandFilmSection } from '@/components/AppleBrandFilmSection';
import {
  CheckCircle,
  ArrowRight,
  ArrowLeft,
  Phone,
  ShieldCheck,
} from '@/components/icons';

export interface EquityRescueSeoPageProps {
  badge: string;
  headline: string;
  highlight: string;
  subtitle: string;
  trustPoints: string[];
  simulatorProps: EquityRescueSimulatorProps;
  whySectionTitle: string;
  whyIntro: string;
  cards: Array<{ title: string; body: string }>;
  caseStudyTitle: string;
  caseStudyStats: Array<{ label: string; value: string }>;
  caseStudySummary: string;
  faqs: Array<{ q: string; a: string }>;
  currentHref: string;
  areaServed?: string;
  pageTitle?: string;
}

const ALL_GUIDES = [
  { href: '/equity-rescue', label: 'California Equity Rescue Hub & Simulator' },
  { href: '/equity-rescue/keep-low-rate-mortgage', label: 'Keep Your 2%–4% First Mortgage Intact' },
  { href: '/equity-rescue/home-equity-agreement-buyout', label: 'Buy Out Unlock, Hometap & Point HEAs' },
  { href: '/equity-rescue/orange-county-equity-rescue', label: 'Orange County Equity Rescue (949 Desk)' },
  { href: '/equity-rescue/los-angeles-foreclosure-bailout', label: 'Los Angeles County Foreclosure & NOD Rescue' },
  { href: '/equity-rescue/san-diego-foreclosure-bailout', label: 'San Diego County Foreclosure & NOD Rescue' },
  { href: '/equity-rescue/riverside-inland-empire-equity-rescue', label: 'Riverside & Inland Empire Equity Rescue' },
  { href: '/equity-rescue/san-bernardino-equity-rescue', label: 'San Bernardino County Equity Rescue' },
  { href: '/equity-rescue/bay-area-equity-rescue', label: 'Bay Area Equity Rescue (Santa Clara / East Bay)' },
];

export function EquityRescueSeoPage({
  badge,
  headline,
  highlight,
  subtitle,
  trustPoints,
  simulatorProps,
  whySectionTitle,
  whyIntro,
  cards,
  caseStudyTitle,
  caseStudyStats,
  caseStudySummary,
  faqs,
  currentHref,
  areaServed,
  pageTitle,
}: EquityRescueSeoPageProps) {
  const canonicalUrl = `https://www.capitalbridgesolutions.com${currentHref}`;
  const resolvedTitle = pageTitle || `${headline} ${highlight}`;
  const resolvedArea = areaServed || simulatorProps.defaultCityLabel || 'California';

  const structuredGraph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'FAQPage',
        mainEntity: faqs.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: f.a,
          },
        })),
      },
      {
        '@type': 'FinancialService',
        name: `${resolvedTitle} — Capital Bridge Solutions`,
        url: canonicalUrl,
        description: subtitle,
        areaServed: resolvedArea,
        telephone: '+1-949-339-3555',
        email: 'info@capitalbridgesolutions.com',
        provider: {
          '@type': 'Organization',
          name: 'Capital Bridge Solutions',
          url: 'https://www.capitalbridgesolutions.com',
          identifier: 'NMLS #252085',
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: 'https://www.capitalbridgesolutions.com/',
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'California Equity Rescue',
            item: 'https://www.capitalbridgesolutions.com/equity-rescue',
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: resolvedTitle,
            item: canonicalUrl,
          },
        ],
      },
    ],
  };

  return (
    <main className="min-h-screen bg-[#060B16] text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredGraph) }}
      />

      {/* Hero + Simulator */}
      <section className="relative pt-12 pb-16 sm:pt-16 sm:pb-20 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(34,211,238,0.12),transparent_55%)] pointer-events-none" />
        <div className="container max-w-6xl mx-auto px-4 relative z-10">
          <Link
            href="/equity-rescue"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 hover:text-cyan-200 mb-6"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            All California Equity Rescue Programs
          </Link>

          <div className="max-w-3xl space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-400/30 text-xs font-semibold text-emerald-300">
              <ShieldCheck className="w-4 h-4" />
              {badge}
            </div>

            <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.08]">
              {headline}{' '}
              <span className="bg-gradient-to-r from-cyan-300 via-blue-400 to-emerald-300 bg-clip-text text-transparent">
                {highlight}
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-300 leading-relaxed">{subtitle}</p>

            <div className="flex flex-wrap items-center gap-5 pt-1 text-sm">
              {trustPoints.map((pt) => (
                <span key={pt} className="inline-flex items-center gap-2 text-slate-200 font-semibold">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                  {pt}
                </span>
              ))}
            </div>
          </div>

          <div id="simulator" className="mt-10">
            <EquityRescueSimulator {...simulatorProps} />
          </div>
        </div>
      </section>

      {/* Film #3 — Grounded Real-People Commercial ("Keep Your 3% Mortgage." • 0:31) */}
      <AppleBrandFilmSection variant="equity-3pct" includeSchema />

      {/* Porcelain White Deep Dive */}
      <section className="bg-[#F8FAFC] text-slate-900 py-20 border-y border-slate-200">
        <div className="container max-w-6xl mx-auto px-4 space-y-12">
          <div className="max-w-3xl space-y-3">
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
              {whySectionTitle}
            </h2>
            <p className="text-base text-slate-600 leading-relaxed">{whyIntro}</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {cards.map((c) => (
              <div
                key={c.title}
                className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm space-y-3"
              >
                <h3 className="font-display text-lg font-extrabold text-slate-900">{c.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{c.body}</p>
              </div>
            ))}
          </div>

          {/* Real-World Scenario Breakdown */}
          <div className="rounded-3xl bg-[#060B16] text-white p-8 space-y-6">
            <div>
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-300">
                Illustrative California Scenario
              </span>
              <h3 className="font-display text-2xl font-extrabold mt-1">{caseStudyTitle}</h3>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {caseStudyStats.map((st) => (
                <div
                  key={st.label}
                  className="p-4 rounded-2xl bg-white/[0.05] border border-white/10"
                >
                  <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                    {st.label}
                  </div>
                  <div className="font-mono text-xl font-extrabold text-cyan-300 mt-1">
                    {st.value}
                  </div>
                </div>
              ))}
            </div>

            <p className="text-sm text-slate-300 leading-relaxed">{caseStudySummary}</p>
          </div>
        </div>
      </section>

      {/* FAQs + Related Guides */}
      <section className="bg-[#060B16] text-white py-20">
        <div className="container max-w-4xl mx-auto px-4 space-y-12">
          <div className="space-y-4">
            <h2 className="font-display text-3xl font-extrabold text-center">
              Frequently Asked Questions
            </h2>
            {faqs.map((f) => (
              <div
                key={f.q}
                className="rounded-2xl bg-white/[0.04] border border-white/10 p-6 space-y-2"
              >
                <h3 className="font-display text-base font-extrabold text-white">{f.q}</h3>
                <p className="text-sm text-slate-300 leading-relaxed">{f.a}</p>
              </div>
            ))}
          </div>

          <div className="rounded-3xl bg-white/[0.04] border border-white/10 p-6 space-y-4">
            <h3 className="font-display text-lg font-extrabold">Related California Equity Rescue Guides</h3>
            <div className="grid sm:grid-cols-2 gap-3">
              {ALL_GUIDES.filter((g) => g.href !== currentHref).map((g) => (
                <Link
                  key={g.href}
                  href={g.href}
                  className="flex items-center justify-between gap-2 p-3.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 text-sm font-semibold text-cyan-200 transition-colors"
                >
                  <span>{g.label}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </Link>
              ))}
            </div>
          </div>

          <div className="rounded-3xl bg-gradient-to-r from-blue-600/25 via-cyan-500/20 to-emerald-500/20 border border-cyan-400/30 p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div>
              <div className="text-xs font-mono uppercase tracking-wider text-emerald-300">
                Capital Bridge Solutions • NMLS #252085
              </div>
              <h3 className="font-display text-2xl font-extrabold mt-1">
                Speak Privately with Erol Senel Today
              </h3>
              <p className="text-sm text-slate-300 mt-1">
                Direct Line: (949) 339-3555 • Confidential Text: (949) 614-6360
              </p>
            </div>
            <a
              href="tel:+19493393555"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white text-slate-900 font-bold text-sm hover:bg-slate-100 transition-colors shrink-0"
            >
              <Phone className="w-4 h-4 text-blue-700" />
              Call (949) 339-3555
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
