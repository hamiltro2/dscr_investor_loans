'use client';

import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight } from '@/components/icons';
import {
  VerifiedNmlsBadgeIcon,
  YieldChartIcon,
  VelocityClockIcon,
  DirectAdvisorIcon,
} from '@/components/icons/CBSIcons';

export function TrustBar() {
  const [isVisible, setIsVisible] = useState(false);
  const pathname = usePathname();

  const isSuppressed =
    pathname &&
    (['/investor', '/dscr', '/apply', '/rates'].includes(pathname) ||
      pathname.startsWith('/rescue'));

  useEffect(() => {
    const handleScroll = () => {
      setIsVisible(window.scrollY > 520);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (isSuppressed) return null;

  const metrics = [
    {
      icon: <YieldChartIcon className="w-4 h-4 text-emerald-400" />,
      label: 'Volume Funded',
      value: '$500M+',
    },
    {
      icon: <DirectAdvisorIcon className="w-4 h-4 text-cyan-400" />,
      label: 'Investors Served',
      value: '3,500+',
    },
    {
      icon: <VelocityClockIcon className="w-4 h-4 text-amber-400" />,
      label: 'Fast Closing',
      value: '7–10 Days',
    },
    {
      icon: <VerifiedNmlsBadgeIcon className="w-4 h-4 text-blue-400" />,
      label: 'Licensed',
      value: 'NMLS #252085',
    },
  ];

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 40 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="hidden lg:flex fixed bottom-5 inset-x-0 justify-center pl-4 pr-24 z-40 pointer-events-none print:hidden"
        >
          <div className="pointer-events-auto flex items-center gap-5 px-5 py-2.5 rounded-2xl bg-[#080F20]/95 backdrop-blur-2xl border border-white/[0.12] shadow-[0_20px_50px_-10px_rgba(0,0,0,0.75)]">
            <div className="flex items-center gap-5 divide-x divide-white/[0.08]">
              {metrics.map((m, idx) => (
                <div
                  key={m.label}
                  className={`flex items-center gap-2.5 ${idx > 0 ? 'pl-5' : ''}`}
                >
                  <div className="w-7 h-7 rounded-lg bg-white/[0.05] border border-white/[0.08] flex items-center justify-center shrink-0">
                    {m.icon}
                  </div>
                  <div className="leading-tight">
                    <div className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                      {m.label}
                    </div>
                    <div className="text-xs font-mono font-bold text-white">{m.value}</div>
                  </div>
                </div>
              ))}
            </div>

            <a
              href="/get-started"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-bold text-xs shadow-lg hover:brightness-110 transition-all shrink-0"
            >
              <span>Check Your Rate</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
