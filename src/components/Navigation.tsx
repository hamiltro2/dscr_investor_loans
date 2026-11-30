'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, Phone, ArrowRight } from '@/components/icons';
import { CapVoiceWaveIcon } from '@/components/icons/CBSIcons';

const navigation = [
  { name: 'Services', href: '/services' },
  { name: 'Calculators', href: '/calculators' },
  { name: 'Credit Solutions', href: '/credit-solutions' },
  { name: 'Insights', href: '/blog' },
  { name: 'AI Deal Desk', href: '/investor-analysis' },
];

export default function Navigation() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  // Keep dedicated light landing pages and Private Deal pages free of the global dark navbar
  if (
    pathname &&
    (['/investor', '/dscr', '/apply', '/rates'].includes(pathname) ||
      pathname.startsWith('/rescue'))
  ) {
    return null;
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/[0.08] bg-[#060B16]/85 backdrop-blur-xl supports-[backdrop-filter]:bg-[#060B16]/75 print:hidden">
      <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-blue-500/30 to-transparent pointer-events-none" />
      <nav className="container flex h-[84px] sm:h-[92px] items-center justify-between gap-4">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-3 group shrink-0 -ml-2">
          <img
            src="/logo_transparent.png"
            alt="Capital Bridge Solutions"
            className="h-16 sm:h-[76px] lg:h-[82px] w-auto object-contain transition-transform duration-200 group-hover:scale-[1.03]"
          />
        </Link>

        {/* Desktop Nav Links */}
        <div className="hidden xl:flex items-center gap-1">
          {navigation.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== '/' && pathname?.startsWith(item.href));
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`relative px-3.5 py-2 rounded-lg text-sm font-medium transition-colors duration-200 ${
                  isActive
                    ? 'text-white bg-white/[0.07]'
                    : 'text-slate-300 hover:text-white hover:bg-white/[0.04]'
                }`}
              >
                {item.name}
                {isActive && (
                  <span className="absolute inset-x-3 -bottom-[27px] h-[2px] bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full" />
                )}
              </Link>
            );
          })}
        </div>

        {/* Desktop Action Cluster */}
        <div className="hidden lg:flex items-center gap-2.5 shrink-0">
          {/* Cap AI Trigger */}
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event('openChatWidget'))}
            className="group inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.1] hover:border-cyan-400/40 text-slate-100 text-sm font-semibold transition-all duration-200 cursor-pointer"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
            </span>
            <CapVoiceWaveIcon className="w-4 h-4 text-cyan-400 group-hover:scale-110 transition-transform" />
            <span>Ask Cap AI</span>
          </button>

          {/* Direct Line */}
          <a
            href="tel:+19493393555"
            className="hidden 2xl:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-mono font-medium text-slate-300 hover:text-white transition-colors"
            onClick={() =>
              typeof window !== 'undefined' &&
              (window as any).gtag &&
              (window as any).gtag('event', 'conversion', {
                send_to: 'AW-1002915679/nvg3CMaA2J4bEN-Ond4D',
              })
            }
          >
            <Phone className="w-3.5 h-3.5 text-emerald-400" />
            <span>(949) 339-3555</span>
          </a>

          {/* Primary CTA */}
          <Link
            href="/get-started"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-500 text-white text-sm font-semibold shadow-[0_8px_22px_-6px_rgba(37,99,235,0.6)] hover:brightness-110 active:scale-[0.98] transition-all"
          >
            <span>Get Pre-Qualified</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Mobile Menu Trigger */}
        <div className="flex items-center gap-2 lg:hidden">
          <a
            href="tel:+19493393555"
            aria-label="Call Capital Bridge Solutions"
            className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-white/[0.06] border border-white/[0.1] text-emerald-400"
          >
            <Phone className="w-4 h-4" />
          </a>
          <button
            type="button"
            aria-label="Toggle Menu"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-white/[0.06] border border-white/[0.1] text-slate-200 hover:text-white"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile Dropdown Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-white/[0.08] bg-[#080E1E]/98 backdrop-blur-2xl px-5 pt-4 pb-6 space-y-3 shadow-2xl">
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              window.dispatchEvent(new Event('openChatWidget'));
            }}
            className="w-full flex items-center justify-center gap-2.5 py-3.5 px-4 rounded-xl bg-gradient-to-r from-blue-600/25 to-cyan-500/20 border border-cyan-400/35 text-white font-semibold text-sm"
          >
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            <CapVoiceWaveIcon className="w-5 h-5 text-cyan-300" />
            <span>Talk or Chat with Cap AI</span>
          </button>

          <div className="divide-y divide-white/[0.06]">
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between py-3 text-base font-medium text-slate-200 hover:text-white"
              >
                <span>{item.name}</span>
                <ArrowRight className="w-4 h-4 text-slate-500" />
              </Link>
            ))}
          </div>

          <Link
            href="/get-started"
            onClick={() => setMobileMenuOpen(false)}
            className="btn-emerald w-full text-sm mt-2"
          >
            <span>Get Pre-Qualified Today</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      )}
    </header>
  );
}
