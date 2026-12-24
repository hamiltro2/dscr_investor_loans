'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Phone, Mail, ArrowUpRight } from '@/components/icons';
import {
  BridgeVaultIcon,
  CapVoiceWaveIcon,
  VerifiedNmlsBadgeIcon,
} from '@/components/icons/CBSIcons';

declare global {
  interface Window {
    gtag?: (...args: any[]) => void;
  }
}

export function Footer() {
  const currentYear = new Date().getFullYear();
  const pathname = usePathname();

  if (pathname && pathname.startsWith('/rescue')) {
    return null;
  }

  return (
    <footer className="mt-auto w-full border-t border-white/[0.08] bg-[#050914] text-slate-300 print:hidden">
      <div className="container py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 pb-14 border-b border-white/[0.07]">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-5">
            <img
              src="/logo_transparent.png"
              alt="Capital Bridge Solutions"
              className="h-16 w-auto object-contain"
            />
            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
              California and nationwide real estate investor mortgage brokerage. Asset-based DSCR financing, private bridge capital, and surgical 2nd-lien equity solutions engineered for speed.
            </p>

            {/* Institutional Credential Pill */}
            <div className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-white/[0.03] border border-white/[0.08]">
              <VerifiedNmlsBadgeIcon className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="text-xs font-mono text-slate-200">
                NMLS #252085 • Equal Housing Opportunity
              </span>
            </div>

            <div className="space-y-2.5 pt-1">
              <a
                href="tel:+19493393555"
                className="flex items-center gap-2.5 text-white hover:text-cyan-400 transition-colors font-mono font-semibold text-base w-fit"
                onClick={() =>
                  window.gtag &&
                  window.gtag('event', 'conversion', {
                    send_to: 'AW-1002915679/nvg3CMaA2J4bEN-Ond4D',
                  })
                }
              >
                <Phone className="w-4 h-4 text-emerald-400" />
                <span>(949) 339-3555</span>
              </a>
              <a
                href="mailto:info@capitalbridgesolutions.com"
                className="flex items-center gap-2.5 text-slate-400 hover:text-white transition-colors text-sm w-fit"
              >
                <Mail className="w-4 h-4 text-blue-400" />
                <span>info@capitalbridgesolutions.com</span>
              </a>
            </div>

            {/* Social Links */}
            <div className="flex items-center gap-3 pt-2">
              <a
                href="https://www.instagram.com/capitalbridgesol/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="w-9 h-9 rounded-lg bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-slate-400 hover:text-white hover:border-blue-400/40 transition-all"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zM5.838 12a6.162 6.162 0 1112.324 0 6.162 6.162 0 01-12.324 0zM12 16a4 4 0 110-8 4 4 0 010 8zm4.965-10.405a1.44 1.44 0 112.881.001 1.44 1.44 0 01-2.881-.001z" />
                </svg>
              </a>
              <a
                href="https://www.facebook.com/profile.php?id=61595310603391"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="w-9 h-9 rounded-lg bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-slate-400 hover:text-white hover:border-blue-400/40 transition-all"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
              </a>
              <a
                href="https://x.com/capbridgesol"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="X"
                className="w-9 h-9 rounded-lg bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-slate-400 hover:text-white hover:border-blue-400/40 transition-all"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a
                href="https://www.youtube.com/@capitalbridgesolutions"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
                className="w-9 h-9 rounded-lg bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-slate-400 hover:text-white hover:border-red-400/50 transition-all"
              >
                <svg aria-hidden="true" className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                </svg>
              </a>
              <a
                href="https://www.tiktok.com/@capitalbridgesolutions"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TikTok"
                className="w-9 h-9 rounded-lg bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-slate-400 hover:text-white hover:border-blue-400/40 transition-all"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Column 2: Navigation */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-xs font-mono font-semibold uppercase tracking-widest text-slate-400">
              Platform
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/" className="text-slate-300 hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/services" className="text-slate-300 hover:text-white transition-colors">
                  Loan Programs
                </Link>
              </li>
              <li>
                <Link href="/equity-rescue" className="text-emerald-300 hover:text-emerald-200 font-medium transition-colors">
                  CA Equity Rescue &amp; NOD Loans
                </Link>
              </li>
              <li>
                <Link href="/calculators" className="text-slate-300 hover:text-white transition-colors">
                  DSCR Calculators
                </Link>
              </li>
              <li>
                <Link href="/credit-solutions" className="text-slate-300 hover:text-white transition-colors">
                  Credit Solutions
                </Link>
              </li>
              <li>
                <Link href="/locations" className="text-slate-300 hover:text-white transition-colors">
                  Markets Served
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-slate-300 hover:text-white transition-colors">
                  About Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Tools & Resources */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-xs font-mono font-semibold uppercase tracking-widest text-slate-400">
              Investor Tools
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new Event('openChatWidget'))}
                  className="inline-flex items-center gap-2 text-cyan-300 hover:text-cyan-200 font-medium transition-colors cursor-pointer"
                >
                  <CapVoiceWaveIcon className="w-4 h-4" />
                  <span>Ask Cap AI Advisor</span>
                </button>
              </li>
              <li>
                <Link href="/investor-analysis" className="text-slate-300 hover:text-white transition-colors">
                  AI Deal Analysis Desk
                </Link>
              </li>
              <li>
                <Link href="/chrome-extension" className="text-slate-300 hover:text-white transition-colors">
                  Chrome Deal Extension
                </Link>
              </li>
              <li>
                <Link href="/partner-network" className="text-slate-300 hover:text-white transition-colors">
                  Broker &amp; Partner Network
                </Link>
              </li>
              <li>
                <Link href="/blog" className="text-slate-300 hover:text-white transition-colors">
                  DSCR Guides &amp; Insights
                </Link>
              </li>
              <li>
                <Link href="/get-started" className="inline-flex items-center gap-1 text-emerald-400 hover:text-emerald-300 font-semibold transition-colors">
                  <span>Start Scenario Review</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Advisory Desk Highlights */}
          <div className="lg:col-span-3">
            <div className="rounded-2xl bg-gradient-to-br from-blue-500/[0.08] via-[#0B1222] to-emerald-500/[0.06] border border-white/[0.08] p-5 space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-500/15 border border-blue-400/25 flex items-center justify-center text-cyan-400">
                  <BridgeVaultIcon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-white">Direct Investor Desk</p>
                  <p className="text-xs text-slate-400">Mon – Sat Availability</p>
                </div>
              </div>
              <ul className="space-y-2 text-xs text-slate-300">
                <li className="flex items-center justify-between border-b border-white/[0.06] pb-1.5">
                  <span className="text-slate-400">Pre-Qualification</span>
                  <span className="font-mono font-semibold text-white">24–48 Hours</span>
                </li>
                <li className="flex items-center justify-between border-b border-white/[0.06] pb-1.5">
                  <span className="text-slate-400">Fast Closings</span>
                  <span className="font-mono font-semibold text-emerald-400">7–10 Bus. Days</span>
                </li>
                <li className="flex items-center justify-between">
                  <span className="text-slate-400">Points (&gt;$450K)</span>
                  <span className="font-mono font-semibold text-cyan-300">0.75% Origination</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Legal Row */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>
            © {currentYear} Capital Bridge Solutions. All rights reserved. | NMLS #252085 • Equal Housing Opportunity.
          </p>
          <div className="flex items-center gap-6">
            <Link href="/privacy" className="hover:text-slate-200 transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-slate-200 transition-colors">
              Terms of Service
            </Link>
            <Link href="/compliance" className="hover:text-slate-200 transition-colors">
              Licensing &amp; NMLS
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
