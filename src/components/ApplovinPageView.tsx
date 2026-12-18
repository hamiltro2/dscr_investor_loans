'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { trackPageView } from '@/utils/applovin';

/**
 * Automatically track page views with AppLovin Axon Pixel
 * This component should be added to the root layout
 */
export function ApplovinPageView() {
  const pathname = usePathname();

  useEffect(() => {
    // Suppress third-party ad pixels on private /rescue/* deal pages (strict PII hygiene)
    if (pathname?.startsWith('/rescue')) return;
    trackPageView();
  }, [pathname]);

  return null;
}
