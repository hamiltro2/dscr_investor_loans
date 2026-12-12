import type { Metadata } from 'next';
import { EquityRescueSeoPage } from '@/components/EquityRescueSeoPage';

export const metadata: Metadata = {
  title: 'Buy Out Unlock, Hometap, or Point Home Equity Agreement (HEA) in California | Capital Bridge Solutions',
  description:
    'Own a California home with an Unlock, Hometap, Point, or Unison Home Equity Agreement (HEA)? Stop losing 20%–35% of future home appreciation with a fast fixed-rate buyout or 2nd-lien refinance.',
  alternates: {
    canonical: 'https://www.capitalbridgesolutions.com/equity-rescue/home-equity-agreement-buyout',
  },
};

export default function HomeEquityAgreementBuyoutPage() {
  return (
    <EquityRescueSeoPage
      currentHref="/equity-rescue/home-equity-agreement-buyout"
      badge="California HEA / Shared-Appreciation Buyout Desk • NMLS #252085"
      headline="Buy Out Your Unlock, Hometap, or Point"
      highlight="Home Equity Agreement (HEA) Before It Costs More."
      subtitle="Home Equity Agreements aren't traditional mortgages—they're shared-appreciation contracts that claim a growing slice of your California home's value every year, and can complicate refinancing or curing a Notice of Default. Buy out your HEA cleanly while keeping your low-rate 1st mortgage intact."
      trustPoints={[
        'Unlock, Hometap, Point & Unison Buyouts',
        'Keep Low-Rate 1st Mortgages Intact',
        'Stop Future Appreciation Loss Today',
      ]}
      simulatorProps={{
        defaultPropertyValue: 966000,
        defaultFirstBalance: 380000,
        defaultFirstRate: 4.57,
        defaultCashNeeded: 165000,
        defaultCityLabel: 'California HEA Buyout',
        scenarioTag: 'SEO Page: Home Equity Agreement (HEA) Buyout',
      }}
      whySectionTitle="Why California Homeowners Buy Out Shared-Appreciation HEAs Early"
      whyIntro="Unlock, Hometap, Point, and Unison contracts look painless at first because they have no monthly payment—until you see the ballooning payoff formula tied to your home's future value, or until a 1st-mortgage default or maturity clock hits."
      cards={[
        {
          title: 'Cap Your Equity Loss Immediately',
          body: 'Every $100,000 your California home appreciates can add $20,000–$35,000+ to an HEA buyout quote. Replacing a shared-equity contract with a clean fixed or 2nd-lien structure locks 100% of future appreciation back in your family.',
        },
        {
          title: 'Cure 1st-Mortgage Defaults Alongside HEA Payoff',
          body: 'Many HEA contracts contain strict default clauses triggered by 1st-mortgage late payments or delinquent taxes. We request the exact HEA payoff/buyout quote early and structure a clean title payoff.',
        },
        {
          title: 'Protect Your Low-Rate 1st Mortgage',
          body: 'We can often replace your HEA with a standalone 2nd-position loan—keeping your existing 3%–4.75% 1st mortgage intact—or consolidate both into a single 30-year fixed loan starting from 5.99%.',
        },
      ]}
      caseStudyTitle="Whittier, CA Homeowner With $165K Unlock HEA & 4.57% 1st Mortgage"
      caseStudyStats={[
        { label: 'Home Value', value: '$966,000' },
        { label: 'Existing 1st Lien', value: '$380K @ 4.57%' },
        { label: 'Recorded Unlock HEA', value: '$165,808' },
        { label: 'Protected Equity', value: '$420K (43.5%)' },
      ]}
      caseStudySummary="Because Unlock Partnership Solutions is a shared-appreciation Home Equity Agreement rather than an amortized 2nd loan, the exact buyout quote factors in home appreciation—not just the recorded face amount. Requesting the official buyout statement early allows Capital Bridge Solutions to either cure 1st-mortgage arrears cleanly or buy out the HEA into a fixed structure without losing more future California appreciation."
      faqs={[
        {
          q: 'Is my Unlock, Hometap, or Point payoff the exact dollar amount recorded on title?',
          a: 'Usually no. The recorded lien amount is often a cap or initial investment figure, while the actual buyout price depends on a fresh appraisal and your contract equity-share percentage. We help you request and review the official buyout quote before structuring financing.',
        },
        {
          q: 'Can I buy out my HEA without losing my low-rate 1st mortgage?',
          a: 'Yes—if your combined loan-to-value works (typically under 75% LTV), a standalone 2nd-position loan can pay off the HEA directly through title while keeping your 1st mortgage untouched.',
        },
        {
          q: 'What if I am also behind on my 1st mortgage while holding an HEA?',
          a: 'Act quickly. A Notice of Default on your 1st mortgage can trigger cross-default provisions in your HEA agreement. We specialize in fast 7–10 business day solutions that address both liens cleanly.',
        },
      ]}
    />
  );
}
