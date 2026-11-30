'use client';

import { useState, useEffect } from 'react';
import { Phone, ArrowRight } from '@/components/icons';

export function StickyMobileCTA() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setVisible(window.scrollY > 560);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (!visible) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 lg:hidden print:hidden">
      <div className="h-5 bg-gradient-to-t from-[#060B16] to-transparent pointer-events-none" />
      <div className="bg-[#080F20]/95 backdrop-blur-xl border-t border-white/[0.1] px-4 py-3 flex items-center gap-2.5">
        <a
          href="#quick-apply"
          className="flex-1 py-3 px-4 bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-bold text-center rounded-xl shadow-lg text-sm inline-flex items-center justify-center gap-1.5"
        >
          <span>Get Pre-Qualified</span>
          <ArrowRight className="w-4 h-4" />
        </a>
        <a
          href="tel:+19493393555"
          onClick={() =>
            typeof window !== 'undefined' &&
            (window as any).gtag &&
            (window as any).gtag('event', 'conversion', {
              send_to: 'AW-1002915679/nvg3CMaA2J4bEN-Ond4D',
            })
          }
          className="flex-shrink-0 w-12 h-11 bg-white/[0.08] border border-white/[0.12] rounded-xl flex items-center justify-center text-emerald-400"
          aria-label="Call Capital Bridge Solutions"
        >
          <Phone className="w-5 h-5" />
        </a>
      </div>
    </div>
  );
}
