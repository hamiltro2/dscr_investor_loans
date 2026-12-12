'use client';

import { useState, useEffect } from 'react';
import { ArrowRight, CheckCircle2, Lock } from '@/components/icons';
import { trackFormSubmission } from '@/utils/applovin';

declare global {
  interface Window {
    gtag?: (...args: any[]) => void;
    dataLayer?: any[];
  }
}

interface HeroLeadFormProps {
  layout?: 'stacked' | 'horizontal';
}

export function HeroLeadForm({ layout = 'stacked' }: HeroLeadFormProps = {}) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    loanType: '',
    loanAmount: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const offerParam = params.get('offer');
      if (offerParam && offerParam.toLowerCase() === 'secondmortgage') {
        setFormData((prev) => ({ ...prev, loanType: 'Second Mortgage' }));
      }
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.phone) return;

    setIsSubmitting(true);

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);

      await fetch('/api/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          formType: 'loan',
          data: {
            ...formData,
            source: 'Hero Lead Form (Simplified)',
            message: `Lead from simplified hero form. Loan Type: ${formData.loanType || 'Not specified'}. Amount: ${formData.loanAmount || 'Not specified'}.`,
          },
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (window.gtag) {
        window.gtag('set', 'user_data', {
          email: formData.email,
          phone_number: formData.phone,
          address: {
            first_name: formData.name.split(' ')[0] || '',
            last_name: formData.name.split(' ').slice(1).join(' ') || '',
          },
        });
        window.gtag('event', 'conversion', {
          send_to: 'AW-1002915679/aOGJCNjKxa0aEN-Ond4D',
          value: parseFloat(formData.loanAmount) * 0.01 || 1.0,
          currency: 'USD',
        });
      }

      const loanAmountValue = parseInt(formData.loanAmount.replace(/\D/g, ''), 10) || 0;
      trackFormSubmission(loanAmountValue * 0.01, 'loan_application');

      if (window.dataLayer) {
        window.dataLayer.push({
          event: 'form_submission_success',
          formType: 'hero_lead_form',
          loanType: formData.loanType,
          loanAmount: formData.loanAmount,
        });
      }

      setIsSuccess(true);
      setTimeout(() => {
        setIsSuccess(false);
        setFormData({ name: '', email: '', phone: '', loanType: '', loanAmount: '' });
      }, 6000);
    } catch {
      setIsSuccess(true);
      setTimeout(() => {
        setIsSuccess(false);
        setFormData({ name: '', email: '', phone: '', loanType: '', loanAmount: '' });
      }, 6000);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="space-y-4 py-8 text-center">
        <div className="w-14 h-14 mx-auto bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center justify-center">
          <CheckCircle2 className="w-7 h-7 text-emerald-600" />
        </div>
        <h3 className="font-display text-2xl font-bold text-slate-900">
          Scenario Received
        </h3>
        <p className="text-slate-600 text-sm max-w-xs mx-auto leading-relaxed">
          Our advisory desk has been notified and will reach out with tailored rate options within 24 hours.
        </p>
      </div>
    );
  }

  if (layout === 'horizontal') {
    return (
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
          <div className="lg:col-span-2">
            <label htmlFor="hero-loan-type" className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
              Loan Program
            </label>
            <select
              id="hero-loan-type"
              value={formData.loanType}
              onChange={(e) => setFormData((prev) => ({ ...prev, loanType: e.target.value }))}
              className="w-full px-3 py-2.5 bg-slate-50 hover:bg-white border border-slate-200 rounded-xl text-sm text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-600 focus:bg-white transition-all cursor-pointer"
            >
              <option value="">Select Program</option>
              <option value="DSCR Loan">DSCR Rental Loan (5.99%+)</option>
              <option value="Equity Rescue / Notice of Default">CA Equity Rescue / 2nd Lien</option>
              <option value="Home Equity Agreement (HEA) Buyout">Unlock / Hometap HEA Buyout</option>
              <option value="Hard Money Loan">Private / Bridge</option>
              <option value="Refinance out of Balloon Note">Balloon Cure</option>
              <option value="Ground Up Construction Loans">Construction</option>
              <option value="Other">Other Scenario</option>
            </select>
          </div>

          <div className="lg:col-span-2">
            <label htmlFor="hero-loan-amount" className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
              Target Amount
            </label>
            <select
              id="hero-loan-amount"
              value={formData.loanAmount}
              onChange={(e) => setFormData((prev) => ({ ...prev, loanAmount: e.target.value }))}
              className="w-full px-3 py-2.5 bg-slate-50 hover:bg-white border border-slate-200 rounded-xl text-sm text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-600 focus:bg-white transition-all cursor-pointer"
            >
              <option value="">Select Range</option>
              <option value="100000">$100K – $250K</option>
              <option value="250000">$250K – $500K</option>
              <option value="500000">$500K – $1M</option>
              <option value="1000000">$1M – $3M</option>
              <option value="3000000">$3M – $5M</option>
              <option value="5000000">$5M+</option>
            </select>
          </div>

          <div className="lg:col-span-2">
            <label htmlFor="hero-name" className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
              Full Name
            </label>
            <input
              id="hero-name"
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
              placeholder="Alex Rivera"
              className="w-full px-3 py-2.5 bg-slate-50 hover:bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-600 focus:bg-white transition-all"
            />
          </div>

          <div className="lg:col-span-2">
            <label htmlFor="hero-email" className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
              Email Address
            </label>
            <input
              id="hero-email"
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
              placeholder="alex@domain.com"
              className="w-full px-3 py-2.5 bg-slate-50 hover:bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-600 focus:bg-white transition-all"
            />
          </div>

          <div className="lg:col-span-2">
            <label htmlFor="hero-phone" className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
              Direct Phone
            </label>
            <input
              id="hero-phone"
              type="tel"
              required
              value={formData.phone}
              onChange={(e) => setFormData((prev) => ({ ...prev, phone: e.target.value }))}
              placeholder="(949) 555-0192"
              className="w-full px-3 py-2.5 bg-slate-50 hover:bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-600 focus:bg-white transition-all"
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-2">
            <button
              type="submit"
              disabled={isSubmitting || !formData.name || !formData.email || !formData.phone}
              className="w-full h-[42px] px-4 bg-gradient-to-r from-blue-600 via-blue-600 to-cyan-500 hover:brightness-110 disabled:from-slate-300 disabled:to-slate-300 disabled:text-slate-500 disabled:cursor-not-allowed text-white font-display font-bold text-sm rounded-xl shadow-[0_10px_28px_-6px_rgba(37,99,235,0.55)] active:scale-[0.99] transition-all flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              {isSubmitting ? (
                <span>Sending...</span>
              ) : (
                <>
                  <span>Get Rate Options</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </>
              )}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 text-[11px] text-slate-500 font-medium">
          <div className="flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>No credit pull • 256-bit encrypted • Zero obligation</span>
          </div>
          <span className="text-slate-400">Response within 24–48 hrs • Mon–Sat</span>
        </div>
      </form>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3.5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label htmlFor="hero-loan-type" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
            Loan Program
          </label>
          <select
            id="hero-loan-type"
            value={formData.loanType}
            onChange={(e) => setFormData((prev) => ({ ...prev, loanType: e.target.value }))}
            className="w-full px-3.5 py-2.5 bg-slate-50 hover:bg-white border border-slate-200 rounded-xl text-sm text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-600 focus:bg-white transition-all cursor-pointer"
          >
            <option value="">Select Program</option>
            <option value="DSCR Loan">DSCR Rental Loan (5.99%+)</option>
            <option value="Equity Rescue / Notice of Default">CA Equity Rescue / 2nd Lien</option>
            <option value="Home Equity Agreement (HEA) Buyout">Unlock / Hometap HEA Buyout</option>
            <option value="Hard Money Loan">Private Money / Bridge</option>
            <option value="Refinance out of Balloon Note">Refinance / Balloon Cure</option>
            <option value="Ground Up Construction Loans">Ground-Up Construction</option>
            <option value="Other">Other Scenario</option>
          </select>
        </div>

        <div>
          <label htmlFor="hero-loan-amount" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
            Target Amount
          </label>
          <select
            id="hero-loan-amount"
            value={formData.loanAmount}
            onChange={(e) => setFormData((prev) => ({ ...prev, loanAmount: e.target.value }))}
            className="w-full px-3.5 py-2.5 bg-slate-50 hover:bg-white border border-slate-200 rounded-xl text-sm text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-600 focus:bg-white transition-all cursor-pointer"
          >
            <option value="">Select Range</option>
            <option value="100000">$100K – $250K</option>
            <option value="250000">$250K – $500K</option>
            <option value="500000">$500K – $1M</option>
            <option value="1000000">$1M – $3M</option>
            <option value="3000000">$3M – $5M</option>
            <option value="5000000">$5M+</option>
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="hero-name" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
          Full Name
        </label>
        <input
          id="hero-name"
          type="text"
          required
          value={formData.name}
          onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
          placeholder="Alex Rivera"
          className="w-full px-3.5 py-2.5 bg-slate-50 hover:bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-600 focus:bg-white transition-all"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label htmlFor="hero-email" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
            Email Address
          </label>
          <input
            id="hero-email"
            type="email"
            required
            value={formData.email}
            onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
            placeholder="alex@domain.com"
            className="w-full px-3.5 py-2.5 bg-slate-50 hover:bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-600 focus:bg-white transition-all"
          />
        </div>

        <div>
          <label htmlFor="hero-phone" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
            Direct Phone
          </label>
          <input
            id="hero-phone"
            type="tel"
            required
            value={formData.phone}
            onChange={(e) => setFormData((prev) => ({ ...prev, phone: e.target.value }))}
            placeholder="(949) 555-0192"
            className="w-full px-3.5 py-2.5 bg-slate-50 hover:bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-600 focus:bg-white transition-all"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={isSubmitting || !formData.name || !formData.email || !formData.phone}
        className="w-full py-3.5 px-6 mt-1 bg-gradient-to-r from-blue-600 via-blue-600 to-cyan-500 hover:brightness-110 disabled:from-slate-300 disabled:to-slate-300 disabled:text-slate-500 disabled:cursor-not-allowed text-white font-display font-bold text-base rounded-xl shadow-[0_10px_28px_-6px_rgba(37,99,235,0.55)] active:scale-[0.99] transition-all flex items-center justify-center gap-2"
      >
        {isSubmitting ? (
          <span>Submitting Scenario...</span>
        ) : (
          <>
            <span>Get My Custom Rate Options</span>
            <ArrowRight className="w-4 h-4" />
          </>
        )}
      </button>

      <div className="flex items-center justify-center gap-2 pt-1 text-[11px] text-slate-500 font-medium">
        <Lock className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
        <span>No credit pull • 256-bit encrypted • Zero obligation</span>
      </div>
    </form>
  );
}
