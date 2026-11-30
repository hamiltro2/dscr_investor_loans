'use client';

import { useState } from 'react';
import { SubmitLoader } from './SubmitLoader';
import { SuccessMessage } from './SuccessMessage';
import { motion } from 'framer-motion';
import { trackFormSubmission } from '@/utils/applovin';

declare global {
  interface Window {
    gtag?: (...args: any[]) => void;
  }
}

interface CreditSolutionsFormProps {
  theme?: 'dark' | 'light';
}

export default function CreditSolutionsForm({ theme = 'light' }: CreditSolutionsFormProps = {}) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    creditScore: '',
    message: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const isLight = theme === 'light';

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      phone: '',
      creditScore: '',
      message: '',
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/send-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          formType: 'credit',
          data: formData,
        }),
      });

      const result = await response.json();

      if (result.success) {
        if (window.gtag) {
          window.gtag('event', 'conversion', {
            send_to: 'AW-1002915679/aOGJCNjKxa0aEN-Ond4D',
          });
        }
        trackFormSubmission(75, 'credit_solutions');
        resetForm();
        setShowSuccess(true);
      } else {
        alert('There was an error sending your message. Please try again.');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('There was an error sending your message. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  if (showSuccess) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
      >
        <SuccessMessage
          title="Thank You!"
          message="We've received your information and will contact you soon to discuss your credit solutions."
          onClose={() => setShowSuccess(false)}
        />
      </motion.div>
    );
  }

  const labelClass = isLight
    ? 'block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5'
    : 'block text-sm font-medium text-dark-200 mb-1';

  const inputClass = isLight
    ? 'w-full px-4 py-3 bg-slate-50 hover:bg-white border border-slate-300 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-600 focus:bg-white transition-all'
    : 'w-full px-4 py-3 bg-dark-900 border border-dark-700 rounded-lg text-white focus:outline-none focus:border-primary-500 transition-colors';

  return (
    <div
      className={
        isLight
          ? 'bg-white border border-slate-200/90 rounded-3xl p-7 sm:p-9 shadow-[0_24px_60px_-20px_rgba(15,23,42,0.14)] text-slate-900'
          : 'bg-dark-800 border border-primary-500/20 rounded-2xl p-8 shadow-2xl'
      }
    >
      <div className="mb-6">
        {isLight && (
          <div className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full mb-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            Zero Credit Pull • Confidential Review
          </div>
        )}
        <h2
          className={`font-display text-2xl sm:text-3xl font-extrabold tracking-tight ${
            isLight ? 'text-slate-900' : 'text-dark-50'
          }`}
        >
          Get Your Free Credit Assessment
        </h2>
        {isLight && (
          <p className="text-slate-600 text-sm sm:text-base mt-1.5">
            Share your goals and our advisory desk will review asset-based options plus fast score-improvement steps.
          </p>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="name" className={labelClass}>
            Full Name
          </label>
          <input
            type="text"
            id="name"
            name="name"
            required
            disabled={isSubmitting}
            placeholder="Alex Rivera"
            className={inputClass}
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="email" className={labelClass}>
              Email
            </label>
            <input
              type="email"
              id="email"
              name="email"
              required
              disabled={isSubmitting}
              placeholder="alex@domain.com"
              className={inputClass}
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
          </div>

          <div>
            <label htmlFor="phone" className={labelClass}>
              Phone Number
            </label>
            <input
              type="tel"
              id="phone"
              name="phone"
              required
              disabled={isSubmitting}
              placeholder="(949) 555-0192"
              className={inputClass}
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            />
          </div>
        </div>

        <div>
          <label htmlFor="creditScore" className={labelClass}>
            Current Credit Score (Approximate)
          </label>
          <select
            id="creditScore"
            name="creditScore"
            required
            disabled={isSubmitting}
            className={inputClass}
            value={formData.creditScore}
            onChange={handleChange}
          >
            <option value="">Select Credit Score Range</option>
            <option value="300-579">300-579 (Poor)</option>
            <option value="580-669">580-669 (Fair)</option>
            <option value="670-739">670-739 (Good)</option>
            <option value="740-799">740-799 (Very Good)</option>
            <option value="800-850">800-850 (Excellent)</option>
            <option value="unknown">I Don&apos;t Know</option>
          </select>
        </div>

        <div>
          <label htmlFor="message" className={labelClass}>
            Tell us about your investment goals
          </label>
          <textarea
            id="message"
            name="message"
            rows={4}
            required
            disabled={isSubmitting}
            className={inputClass}
            value={formData.message}
            onChange={(e) => setFormData({ ...formData, message: e.target.value })}
            placeholder="Tell us about your credit situation and goals..."
            suppressHydrationWarning
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className={
            isLight
              ? 'w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-blue-600 via-blue-600 to-cyan-500 hover:brightness-110 text-white font-display font-bold text-base shadow-[0_12px_28px_-8px_rgba(37,99,235,0.55)] transition-all cursor-pointer relative'
              : 'w-full btn-primary relative'
          }
        >
          {isSubmitting ? <SubmitLoader /> : 'Get Started'}
        </button>
      </form>
    </div>
  );
}
