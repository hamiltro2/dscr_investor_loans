import type { Metadata } from 'next';
import { EquityRescueSeoPage } from '@/components/EquityRescueSeoPage';

export const metadata: Metadata = {
  title: 'Stop Foreclosure Without Losing Your 2%–4% Mortgage in California | 2nd-Lien Rescue | Capital Bridge Solutions',
  description:
    'Behind on payments or facing a Notice of Default with a 2.5%–4.5% California mortgage? Cure arrears in 7–10 business days with a standalone 2nd-position equity rescue loan without touching your 1st mortgage.',
  alternates: {
    canonical: 'https://www.capitalbridgesolutions.com/equity-rescue/keep-low-rate-mortgage',
  },
};

export default function KeepLowRateMortgagePage() {
  return (
    <EquityRescueSeoPage
      currentHref="/equity-rescue/keep-low-rate-mortgage"
      badge="Standalone 2nd-Position Equity Rescue • NMLS #252085"
      headline="Stop a Notice of Default"
      highlight="Without Losing Your 2%–4% First Mortgage."
      subtitle="Refinancing a $450,000 mortgage out of a 3.0% rate into today's 6.5%+ market destroys over $900/month in wealth. Our standalone 2nd-position rescue loan pays off all arrears, trustee fees, and delinquent taxes in 7–10 business days while keeping your existing first mortgage 100% intact."
      trustPoints={[
        'Existing 1st Mortgage Untouched',
        'Optional 12-Month $0 Payment Reserve',
        '7–10 Business Day Escrow Closing',
      ]}
      simulatorProps={{
        defaultPropertyValue: 950000,
        defaultFirstBalance: 420000,
        defaultFirstRate: 3.0,
        defaultCashNeeded: 75000,
        defaultCityLabel: 'Low-Rate 1st Protection',
        scenarioTag: 'SEO Page: Keep Low-Rate 1st Mortgage',
      }}
      whySectionTitle="Why Smart California Homeowners Protect Their 1st Mortgage"
      whyIntro="Most lenders and cash buyers push you to either sell at a steep discount or refinance your entire home into a brand-new high-rate loan. If you locked in a 2.5%–4.5% first mortgage between 2016 and 2022, that low interest rate is itself a $100,000+ financial asset."
      cards={[
        {
          title: 'Surgical Reinstatement Through Title',
          body: 'Escrow wires your exact reinstatement quote directly to your 1st-mortgage servicer and county tax collector, halting the Notice of Default and bringing your original low-rate loan completely current.',
        },
        {
          title: 'Zero Monthly Strain With a 12-Month Reserve',
          body: 'Fund 12 full months of 2nd-lien interest directly out of your existing equity so you only pay your low original 1st mortgage while you rebuild income, lease the property, or sell on your own terms.',
        },
        {
          title: 'No W-2s, Tax Returns, or Bank Delays',
          body: 'Traditional banks automatically decline borrowers with active late mortgage payments or a Notice of Default. Our private equity placement qualifies primarily on your California property equity.',
        },
      ]}
      caseStudyTitle="How Protecting a 3.0% First Mortgage Saves $56,000+ Over 5 Years"
      caseStudyStats={[
        { label: 'Home Value', value: '$950,000' },
        { label: 'Existing 1st Lien', value: '$420K @ 3.0%' },
        { label: 'Arrears Cured', value: '$75,000' },
        { label: '5-Yr Rate Savings', value: '~$56,000+' },
      ]}
      caseStudySummary="Instead of replacing a $420,000 first mortgage at 3.0% ($1,771/mo P&I) with a $495,000 loan at 6.5% ($3,129/mo P&I), a surgical 2nd-position rescue loan with a 12-month payment reserve cures the Notice of Default in 7–10 business days, keeps the homeowner's monthly out-of-pocket at their original $1,771 first mortgage for a full year, and avoids giving away hundreds of thousands in equity to a distressed cash buyer."
      faqs={[
        {
          q: 'Will my 1st mortgage lender allow a 2nd-position reinstatement loan?',
          a: 'Yes. In California, standard residential mortgages allow junior liens and lenders are legally required to accept a valid reinstatement cure prior to the statutory cutoff before a trustee sale. Escrow handles payoff and reinstatement documentation directly.',
        },
        {
          q: 'How much equity do I need to keep my low-rate 1st mortgage?',
          a: 'Typically 35% or more total equity (so combined 1st + 2nd loan-to-value stays around 65%–75% LTV). Use the simulator above to check your exact combined LTV in 30 seconds.',
        },
        {
          q: 'What if I also have delinquent California property taxes?',
          a: 'Delinquent county property taxes can be paid off in full right through the same escrow closing alongside your mortgage reinstatement.',
        },
      ]}
    />
  );
}
