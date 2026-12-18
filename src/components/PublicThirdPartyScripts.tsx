'use client';

import { usePathname } from 'next/navigation';
import Script from 'next/script';

/**
 * Loads public-site third-party analytics / discovery external scripts ONLY on
 * non-private routes, guaranteeing zero external script requests (and zero
 * Referer leakage of street-address slugs) on `/rescue/*`.
 */
export function PublicThirdPartyScripts() {
  const pathname = usePathname();
  if (pathname?.startsWith('/rescue')) {
    return null;
  }

  return (
    <>
      <Script
        async
        src="https://www.llmdiscovery.ai/track.js"
        data-site-id="6ttmqgon3p1i"
        strategy="afterInteractive"
      />
      <Script
        src="https://www.googletagmanager.com/gtag/js?id=G-7NK1LHZNVS"
        strategy="afterInteractive"
      />
    </>
  );
}
