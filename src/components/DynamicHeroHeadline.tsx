'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';

function HeadlineContent() {
  const searchParams = useSearchParams();
  const rawKeyword = searchParams.get('keyword');
  const rawOffer = searchParams.get('offer');
  const [keyword, setKeyword] = useState<string | null>(null);
  const [offer, setOffer] = useState<string | null>(null);

  useEffect(() => {
    if (rawKeyword) {
      const cleaned = rawKeyword
        .replace(/\+/g, ' ')
        .split(' ')
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
        .join(' ');
      setKeyword(cleaned);
    }
    if (rawOffer) {
      setOffer(rawOffer.toLowerCase());
    }
  }, [rawKeyword, rawOffer]);

  if (offer === '500credit') {
    return (
      <h1 className="font-display text-4xl sm:text-5xl lg:text-[56px] font-extrabold tracking-[-0.03em] leading-[1.06] text-white animate-fadeIn">
        500+ Credit Score{' '}
        <span className="bg-clip-text text-transparent bg-gradient-to-r from-cyan-300 via-blue-400 to-emerald-300">
          Investor Financing
        </span>
      </h1>
    );
  }

  if (offer === 'rate599') {
    return (
      <h1 className="font-display text-4xl sm:text-5xl lg:text-[56px] font-extrabold tracking-[-0.03em] leading-[1.06] text-white animate-fadeIn">
        DSCR Loans From{' '}
        <span className="bg-clip-text text-transparent bg-gradient-to-r from-emerald-300 via-cyan-300 to-blue-400">
          5.99% Fixed
        </span>
        <span className="block text-2xl sm:text-3xl font-semibold text-slate-300 mt-3 tracking-tight">
          Zero W-2s or Personal Tax Returns Required
        </span>
      </h1>
    );
  }

  if (offer === 'taxwriteoffs') {
    return (
      <h1 className="font-display text-4xl sm:text-5xl lg:text-[56px] font-extrabold tracking-[-0.03em] leading-[1.06] text-white animate-fadeIn">
        Denied Over Tax Write-Offs?{' '}
        <span className="bg-clip-text text-transparent bg-gradient-to-r from-cyan-300 via-blue-400 to-emerald-300">
          Qualify on Property Cash Flow.
        </span>
      </h1>
    );
  }

  if (offer === 'secondmortgage') {
    return (
      <h1 className="font-display text-4xl sm:text-5xl lg:text-[56px] font-extrabold tracking-[-0.03em] leading-[1.06] text-white animate-fadeIn">
        Keep Your Low 1st Mortgage.{' '}
        <span className="bg-clip-text text-transparent bg-gradient-to-r from-emerald-300 via-cyan-300 to-blue-400">
          Tap Up to $1M via 2nd Lien.
        </span>
      </h1>
    );
  }

  if (keyword) {
    return (
      <h1 className="font-display text-4xl sm:text-5xl lg:text-[56px] font-extrabold tracking-[-0.03em] leading-[1.06] text-white animate-fadeIn">
        Institutional Terms on{' '}
        <span className="bg-clip-text text-transparent bg-gradient-to-r from-cyan-300 via-blue-400 to-emerald-300">
          {keyword}
        </span>
      </h1>
    );
  }

  return (
    <h1 className="font-display text-4xl sm:text-5xl lg:text-[50px] xl:text-[56px] font-extrabold tracking-[-0.032em] leading-[1.06] text-white">
      Private Capital Built for{' '}
      <span className="bg-clip-text text-transparent bg-gradient-to-r from-cyan-300 via-blue-400 to-emerald-300">
        Speed &amp; Scale.
      </span>
    </h1>
  );
}

export function DynamicHeroHeadline() {
  return (
    <Suspense
      fallback={
        <h1 className="font-display text-4xl sm:text-5xl lg:text-[50px] xl:text-[56px] font-extrabold tracking-[-0.032em] leading-[1.06] text-white">
          Private Capital Built for{' '}
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-cyan-300 via-blue-400 to-emerald-300">
            Speed &amp; Scale.
          </span>
        </h1>
      }
    >
      <HeadlineContent />
    </Suspense>
  );
}
