'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Lock } from '@/components/icons';

declare global {
  interface Window {
    gtag?: (...args: any[]) => void;
  }
}

export function QuickCaptureForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [offer, setOffer] = useState('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const offerParam = params.get('offer');
      if (offerParam) setOffer(offerParam.toLowerCase());
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !phone) return;

    setIsSubmitting(true);

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);

      await fetch('/api/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          formType: 'quick-capture',
          data: {
            name,
            email,
            phone,
            loanType: offer === 'secondmortgage' ? 'Second Mortgage' : 'DSCR Loan',
            source:
              offer === 'secondmortgage'
                ? 'Quick Capture Form (2nd Mortgage Offer)'
                : 'Quick Capture Form (Mid-Page CTA)',
            message:
              offer === 'secondmortgage'
                ? 'Lead submitted via inline quick-capture form for California 2nd Mortgages — high intent.'
                : 'Lead submitted via inline quick-capture form — high intent, responded to "60 Second Rate Quote" CTA.',
          },
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (window.gtag) {
        window.gtag('event', 'conversion', {
          send_to: 'AW-1002915679/nvg3CMaA2J4bEN-Ond4D',
        });
      }

      setIsSuccess(true);
    } catch {
      setIsSuccess(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.35 }}
        className="rounded-3xl bg-white border border-emerald-200 shadow-2xl p-8 sm:p-10 text-center"
      >
        <div className="w-14 h-14 mx-auto mb-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center justify-center">
          <CheckCircle2 className="w-7 h-7 text-emerald-600" />
        </div>
        <h3 className="font-display text-2xl font-bold text-slate-900 mb-2">
          Scenario Request Received
        </h3>
        <p className="text-slate-600 text-base mb-1">
          A Capital Bridge Solutions advisor will review your scenario and follow up within 24 hours.
        </p>
        <p className="text-slate-400 text-xs font-mono mt-3">
          Need an immediate answer? Call (949) 339-3555
        </p>
      </motion.div>
    );
  }

  return (
    <div className="relative">
      <div className="absolute -inset-1 bg-gradient-to-r from-blue-500/25 via-cyan-400/20 to-emerald-500/25 rounded-[28px] blur-lg opacity-70 pointer-events-none" />
      <form
        onSubmit={handleSubmit}
        className="relative bg-white rounded-3xl border border-slate-200 shadow-[0_24px_60px_-20px_rgba(2,6,23,0.45)] p-6 sm:p-8"
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
          <div>
            <label htmlFor="quick-name" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
              Full Name
            </label>
            <input
              id="quick-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Alex Rivera"
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-600 focus:bg-white transition-all"
            />
          </div>

          <div>
            <label htmlFor="quick-email" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
              Email Address
            </label>
            <input
              id="quick-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="alex@domain.com"
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-600 focus:bg-white transition-all"
            />
          </div>

          <div>
            <label htmlFor="quick-phone" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
              Direct Phone
            </label>
            <input
              id="quick-phone"
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="(949) 555-0192"
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-600 focus:bg-white transition-all"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting || !name || !email || !phone}
          className="w-full py-4 px-6 bg-gradient-to-r from-emerald-500 to-teal-500 hover:brightness-105 disabled:from-slate-200 disabled:to-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed text-slate-950 font-display font-bold text-base rounded-xl shadow-[0_12px_30px_-8px_rgba(16,185,129,0.55)] active:scale-[0.99] transition-all flex items-center justify-center gap-2"
        >
          <span>{isSubmitting ? 'Submitting...' : 'Get My Free Rate Quote'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>

        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-slate-500 mt-4">
          <span className="inline-flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-emerald-600" />
            256-bit SSL Encrypted
          </span>
          <span>•</span>
          <span>No Credit Impact</span>
          <span>•</span>
          <span>
            <Link href="/privacy" className="text-blue-600 hover:underline font-medium">
              Privacy Policy
            </Link>
          </span>
        </div>
      </form>
    </div>
  );
}
