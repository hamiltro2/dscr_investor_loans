'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Plus, Minus, Phone, ArrowRight } from '@/components/icons';
import { trackFAQClick } from './IntentTracking';

interface FAQItem {
  question: string;
  answer: string;
}

export function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs: FAQItem[] = [
    {
      question: 'Can I qualify for a DSCR loan if I am self-employed or write off income?',
      answer:
        'Absolutely. Unlike conventional banks, our DSCR investment loans do not require personal tax returns, W-2s, or employment verification. Qualification is reviewed strictly on the property’s rental income and equity position, making it ideal for self-employed investors, 1099 earners, and business owners.',
    },
    {
      question: 'What credit score is required for DSCR or private equity financing?',
      answer:
        'Our standard DSCR purchase programs start at a 620 credit score, and for refinances or equity-backed solutions we can review scenarios down to 500 depending on loan-to-value and property cash flow.',
    },
    {
      question: 'How fast can Capital Bridge Solutions review and close a deal?',
      answer:
        'We deliver initial scenario reviews within 24–48 hours and can arrange closings in as fast as 7–10 business days on time-sensitive bridge, hard money, and 2nd-lien equity rescue transactions, or 2–3 weeks on standard 30-year DSCR loans.',
    },
    {
      question: 'Can I keep my low-rate 1st mortgage when curing a default or pulling equity?',
      answer:
        'Yes. If you hold a 2.5%–4.5% first mortgage, we do not force you to refinance out of it. We can arrange a standalone 2nd-position loan—with an optional 12-month equity-funded payment reserve—to cure arrears, pay off a maturing 2nd lien, or unlock equity while leaving your 1st mortgage completely untouched.',
    },
    {
      question: 'How much do you charge in origination points, and are there hidden fees?',
      answer:
        'We believe in transparent, institutional pricing. On qualifying DSCR loans over $450,000, our origination starts at just 0.75%—often saving thousands compared to typical 2–3 point structures. All third-party title, escrow, and appraisal costs are disclosed clearly upfront.',
    },
    {
      question: 'Why work with Capital Bridge Solutions instead of a large institutional call center?',
      answer:
        'Instead of sitting in a ticket queue with a script-reading call center rep, you work 1-on-1 with an experienced real estate financing specialist who reviews deals with you directly—including full Saturday availability when competitive offers have to go out.',
    },
    {
      question: 'Do you finance Airbnb / short-term rentals and multi-property portfolios?',
      answer:
        'Yes. We regularly structure loans using projected short-term rental (Airbnb / VRBO) revenue, finance 1–4 unit properties, mixed-use, and small commercial assets, and support LLC vesting with no cap on total financed properties.',
    },
    {
      question: 'What down payment is required for an investment property purchase?',
      answer:
        'Down payments start as low as 15% for strong DSCR profiles, with 20%–25% standard across most California and nationwide markets. Cash-out refinances typically go up to 75%–80% LTV depending on property type and DSCR.',
    },
  ];

  const toggleFAQ = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
    if (openIndex !== index) {
      trackFAQClick(faqs[index].question);
    }
  };

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };

  return (
    <div className="w-full">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <span className="inline-block text-xs font-mono font-semibold uppercase tracking-widest text-blue-600 mb-3">
            Clarity &amp; Transparency
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mb-3">
            Frequently Asked Questions
          </h2>
          <p className="text-base sm:text-lg text-slate-600">
            Straight answers on rates, timelines, no-tax-return qualification, and equity structures.
          </p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <div
                key={index}
                className={`rounded-2xl border transition-all duration-200 ${
                  isOpen
                    ? 'bg-white border-blue-200 shadow-[0_12px_30px_-12px_rgba(37,99,235,0.14)]'
                    : 'bg-white border-slate-200/90 hover:border-slate-300'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleFAQ(index)}
                  className="w-full px-6 py-5 text-left flex items-center justify-between gap-4 cursor-pointer"
                  aria-expanded={isOpen}
                >
                  <h3 className="font-display text-base sm:text-lg font-bold text-slate-900 pr-2">
                    {faq.question}
                  </h3>
                  <span
                    className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                      isOpen
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  </span>
                </button>

                {isOpen && (
                  <div className="px-6 pb-6 pt-0">
                    <p className="text-slate-600 text-sm sm:text-[15px] leading-relaxed">
                      {faq.answer}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Bottom Advisory Strip */}
        <div className="mt-12 rounded-3xl bg-[#060B16] border border-slate-800 p-8 sm:p-10 text-center text-white relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600/15 via-transparent to-emerald-500/15 pointer-events-none" />
          <div className="relative space-y-5">
            <h3 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">
              Have a Specific Deal You Want Reviewed Today?
            </h3>
            <p className="text-slate-300 text-sm sm:text-base max-w-xl mx-auto">
              Speak directly with our California &amp; nationwide investor desk—no call centers, no obligation.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-1">
              <a
                href="tel:+19493393555"
                className="btn-primary text-sm px-6 py-3"
                onClick={() =>
                  window.gtag &&
                  window.gtag('event', 'conversion', {
                    send_to: 'AW-1002915679/nvg3CMaA2J4bEN-Ond4D',
                  })
                }
              >
                <Phone className="w-4 h-4" />
                <span>Call (949) 339-3555</span>
              </a>
              <Link href="/get-started" className="btn-emerald text-sm px-6 py-3">
                <span>Start 60-Second Review</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
