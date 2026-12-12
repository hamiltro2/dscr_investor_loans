'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, Phone, ArrowRight, Copy, Check } from '@/components/icons';
import { CapVoiceWaveIcon } from '@/components/icons/CBSIcons';

const navigation = [
  { name: 'Services', href: '/services' },
  { name: 'Equity Rescue', href: '/equity-rescue' },
  { name: 'Calculators', href: '/calculators' },
  { name: 'Credit Solutions', href: '/credit-solutions' },
  { name: 'Insights', href: '/blog' },
  { name: 'AI Deal Desk', href: '/investor-analysis' },
];

export default function Navigation() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [callMenuOpen, setCallMenuOpen] = useState(false);
  const [phoneCopied, setPhoneCopied] = useState(false);
  const callMenuRef = useRef<HTMLDivElement | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    if (!callMenuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (callMenuRef.current && !callMenuRef.current.contains(e.target as Node)) {
        setCallMenuOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCallMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [callMenuOpen]);

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText('(949) 339-3555');
      setPhoneCopied(true);
      setTimeout(() => setPhoneCopied(false), 2000);
    } catch {
      // Fallback ignored
    }
  };

  // Keep dedicated light landing pages and Private Deal pages free of the global dark navbar
  if (
    pathname &&
    (['/investor', '/dscr', '/apply', '/rates'].includes(pathname) ||
      pathname.startsWith('/rescue'))
  ) {
    return null;
  }

  return (
    <header className="sticky top-0 z-[60] w-full border-b border-white/[0.08] bg-[#060B16]/90 backdrop-blur-xl supports-[backdrop-filter]:bg-[#060B16]/80 print:hidden">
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

        {/* Mobile / Compact Header Actions */}
        <div className="flex items-center gap-2 lg:hidden">
          <div className="relative" ref={callMenuRef}>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setCallMenuOpen((prev) => !prev);
              }}
              aria-label="Call or speak with Capital Bridge Solutions"
              aria-expanded={callMenuOpen}
              className={`inline-flex items-center justify-center w-10 h-10 rounded-xl border transition-colors cursor-pointer ${
                callMenuOpen
                  ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300'
                  : 'bg-white/[0.06] hover:bg-white/[0.12] border-white/[0.1] text-emerald-400'
              }`}
            >
              <Phone className="w-4 h-4" />
            </button>

            {callMenuOpen && (
              <div className="absolute right-0 mt-2.5 w-72 rounded-2xl bg-[#0B1222] border border-slate-700/90 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.9)] ring-1 ring-white/10 p-3.5 space-y-2.5 z-[70]">
                <div className="flex items-center justify-between px-1">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Direct Underwriting Desk
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    Open Mon–Sat
                  </span>
                </div>

                <a
                  href="tel:+19493393555"
                  onClick={() => {
                    if (typeof window !== 'undefined' && (window as any).gtag) {
                      (window as any).gtag('event', 'conversion', {
                        send_to: 'AW-1002915679/nvg3CMaA2J4bEN-Ond4D',
                      });
                    }
                    setCallMenuOpen(false);
                  }}
                  className="flex items-center justify-between w-full px-3.5 py-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/30 text-white transition-colors"
                >
                  <span className="flex items-center gap-2.5">
                    <Phone className="w-4 h-4 text-emerald-400" />
                    <span className="font-mono font-semibold text-sm">(949) 339-3555</span>
                  </span>
                  <span className="text-xs font-semibold text-emerald-300">Call →</span>
                </a>

                <button
                  type="button"
                  onClick={handleCopyPhone}
                  className="flex items-center justify-between w-full px-3.5 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.08] text-slate-200 text-xs font-medium transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    {phoneCopied ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-slate-400" />
                    )}
                    <span>{phoneCopied ? 'Phone Number Copied!' : 'Copy (949) 339-3555'}</span>
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setCallMenuOpen(false);
                    window.dispatchEvent(new Event('openChatWidgetVoice'));
                  }}
                  className="flex items-center justify-center gap-2 w-full px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600/30 to-cyan-500/25 hover:from-blue-600/40 hover:to-cyan-500/35 border border-cyan-400/35 text-white text-xs font-semibold transition-all cursor-pointer"
                >
                  <CapVoiceWaveIcon className="w-4 h-4 text-cyan-300" />
                  <span>Talk Live with Cap Voice AI</span>
                </button>
              </div>
            )}
          </div>
          <button
            type="button"
            aria-label="Toggle Menu"
            onClick={() => {
              setCallMenuOpen(false);
              setMobileMenuOpen(!mobileMenuOpen);
            }}
            className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-white/[0.06] border border-white/[0.1] text-slate-200 hover:text-white cursor-pointer"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile Dropdown Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-white/[0.08] bg-[#080E1E] px-5 pt-4 pb-6 space-y-3 shadow-2xl">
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
