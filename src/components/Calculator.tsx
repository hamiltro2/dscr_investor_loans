'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Calculator as CalculatorIcon, Mail, CheckCircle } from '@/components/icons';

interface CalculatorField {
  name: string;
  label: string;
  type: 'number' | 'select';
  prefix?: string;
  suffix?: string;
  options?: { value: string; label: string }[];
  min?: number;
  max?: number;
  step?: number;
}

interface CalculatorProps {
  title: string;
  description: string;
  fields: CalculatorField[];
  onCalculate: (values: Record<string, number | string>) => { result: number; details?: Record<string, number | string> };
  resultPrefix?: string;
  resultSuffix?: string;
  resultTitle?: string;
  tips?: string[];
  theme?: 'dark' | 'light';
  titleClassName?: string;
  descriptionClassName?: string;
  inputClassName?: string;
  labelClassName?: string;
  resultClassName?: string;
  tipsClassName?: string;
}

export function Calculator({
  title,
  description,
  fields,
  onCalculate,
  resultPrefix = '$',
  resultSuffix = '',
  resultTitle = 'Result',
  tips = [],
  theme = 'dark',
  titleClassName = '',
  descriptionClassName = '',
  inputClassName = '',
  labelClassName = '',
  resultClassName = '',
  tipsClassName = '',
}: CalculatorProps) {
  const [values, setValues] = useState<Record<string, number | string>>({});
  const [result, setResult] = useState<number | null>(null);
  const [details, setDetails] = useState<Record<string, number | string>>({});
  const [isCalculated, setIsCalculated] = useState(false);
  const [breakdownEmail, setBreakdownEmail] = useState('');
  const [sendingBreakdown, setSendingBreakdown] = useState(false);
  const [breakdownSent, setBreakdownSent] = useState(false);
  const [breakdownError, setBreakdownError] = useState('');

  const isLight = theme === 'light';

  const handleEmailBreakdown = async (e: React.FormEvent) => {
    e.preventDefault();
    setBreakdownError('');
    if (!breakdownEmail.trim() || result === null) return;
    setSendingBreakdown(true);
    try {
      const formattedResult = `${resultPrefix}${
        typeof result === 'number' && result > 1
          ? formatCurrency(result).replace('$', '')
          : result.toFixed(2)
      }${resultSuffix}`;

      const summaryLines = [
        { label: resultTitle.replace(/:$/, ''), value: formattedResult },
        ...Object.entries(details).map(([key, value]) => ({
          label: key,
          value:
            typeof value === 'number' && value > 1
              ? formatCurrency(value)
              : typeof value === 'number'
              ? formatPercentage(value)
              : String(value),
        })),
      ];

      const calcType = title.toLowerCase().includes('hard money') ? 'hard_money' : 'dscr';
      const res = await fetch('/api/send-breakdown', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: breakdownEmail.trim(),
          calculatorType: calcType,
          title: `${title} — Custom Breakdown`,
          pageUrl: typeof window !== 'undefined' ? window.location.href : undefined,
          summaryLines,
          highlightNote:
            calcType === 'dscr'
              ? 'DSCR rates start at 5.99% with just 0.75% origination on loans over $450K and zero personal tax returns.'
              : 'Hard money & bridge loans fund up to 90% ARV and close in 7–10 business days.',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setBreakdownError(data.error || 'Please enter a valid email address.');
      } else {
        setBreakdownSent(true);
        setBreakdownEmail('');
      }
    } catch {
      setBreakdownError('Could not send right now—please try again.');
    } finally {
      setSendingBreakdown(false);
    }
  };

  const handleChange = (name: string, value: string) => {
    setValues((prev) => ({
      ...prev,
      [name]: value,
    }));
    setIsCalculated(false);
  };

  const handleCalculate = () => {
    const { result, details = {} } = onCalculate(values);
    setResult(result);
    setDetails(details);
    setIsCalculated(true);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatPercentage = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'percent',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value / 100);
  };

  return (
    <div
      className={
        isLight
          ? 'rounded-3xl bg-white border border-slate-200/90 shadow-[0_20px_50px_-20px_rgba(15,23,42,0.12)] p-6 sm:p-8 text-slate-900'
          : 'card p-6 bg-dark-900/50'
      }
    >
      <div className="flex items-center gap-3 mb-3">
        <div
          className={
            isLight
              ? 'w-10 h-10 rounded-xl bg-blue-50 border border-blue-200/80 flex items-center justify-center shrink-0'
              : 'flex items-center justify-center shrink-0'
          }
        >
          <CalculatorIcon className={isLight ? 'w-5 h-5 text-blue-600' : 'w-6 h-6 text-primary-500'} />
        </div>
        <h3
          className={`font-display text-xl sm:text-2xl font-extrabold tracking-tight ${
            isLight ? 'text-slate-900' : 'text-dark-50'
          } ${titleClassName}`}
        >
          {title}
        </h3>
      </div>
      <p
        className={`mb-6 text-sm sm:text-base leading-relaxed ${
          isLight ? 'text-slate-600' : 'text-dark-200'
        } ${descriptionClassName}`}
      >
        {description}
      </p>

      <div className="grid gap-5 mb-6">
        {fields.map((field) => (
          <div key={field.name}>
            <label
              htmlFor={field.name}
              className={`block text-xs font-semibold uppercase tracking-wider mb-1.5 ${
                isLight ? 'text-slate-700' : 'text-dark-100'
              } ${labelClassName}`}
            >
              {field.label}
            </label>
            <div className="relative">
              {field.prefix && (
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <span className={isLight ? 'text-slate-500 font-semibold' : 'text-gray-500'}>
                    {field.prefix}
                  </span>
                </div>
              )}
              {field.type === 'select' ? (
                <select
                  id={field.name}
                  value={values[field.name] || ''}
                  onChange={(e) => handleChange(field.name, e.target.value)}
                  className={
                    isLight
                      ? `block w-full rounded-xl bg-slate-50 hover:bg-white border border-slate-300 text-slate-900 font-medium shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-600 focus:bg-white text-sm pl-3.5 pr-10 py-2.5 transition-all ${inputClassName}`
                      : `block w-full rounded-md border-0 shadow-sm ring-1 ring-inset focus:ring-2 focus:ring-inset focus:ring-primary-500 sm:text-sm sm:leading-6 pl-3 pr-10 py-2 ${inputClassName}`
                  }
                >
                  <option value="">Select...</option>
                  {field.options?.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="number"
                  id={field.name}
                  min={field.min}
                  max={field.max}
                  step={field.step}
                  value={values[field.name] || ''}
                  onChange={(e) => handleChange(field.name, e.target.value)}
                  className={
                    isLight
                      ? `block w-full rounded-xl bg-slate-50 hover:bg-white border border-slate-300 text-slate-900 font-medium placeholder-slate-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-600 focus:bg-white text-sm ${
                          field.prefix ? 'pl-8' : 'pl-3.5'
                        } ${field.suffix ? 'pr-12' : 'pr-3.5'} py-2.5 transition-all ${inputClassName}`
                      : `block w-full rounded-md border-0 shadow-sm ring-1 ring-inset focus:ring-2 focus:ring-inset focus:ring-primary-500 sm:text-sm sm:leading-6 ${
                          field.prefix ? 'pl-8' : 'pl-3'
                        } ${field.suffix ? 'pr-12' : 'pr-3'} py-2 ${inputClassName}`
                  }
                  placeholder="0"
                />
              )}
              {field.suffix && (
                <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none">
                  <span className={isLight ? 'text-slate-500 font-semibold' : 'text-gray-500'}>
                    {field.suffix}
                  </span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={handleCalculate}
        className={
          isLight
            ? 'w-full py-3.5 px-6 mb-6 rounded-xl bg-gradient-to-r from-blue-600 via-blue-600 to-cyan-500 hover:brightness-110 text-white font-display font-bold text-base shadow-[0_12px_28px_-8px_rgba(37,99,235,0.55)] transition-all cursor-pointer'
            : 'w-full btn-primary mb-6'
        }
      >
        Calculate
      </button>

      {isCalculated && result !== null && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className={
            isLight
              ? 'rounded-2xl bg-slate-50 border border-slate-200 p-5 mb-6'
              : 'rounded-lg bg-dark-800 p-4 mb-6'
          }
        >
          <div className="text-center mb-4">
            <div
              className={`font-mono text-2xl sm:text-3xl font-extrabold ${
                isLight ? 'text-blue-700' : 'text-primary-500'
              } ${resultClassName}`}
            >
              {resultTitle} {resultPrefix}
              {typeof result === 'number' && result > 1
                ? formatCurrency(result).replace('$', '')
                : result.toFixed(2)}
              {resultSuffix}
            </div>
          </div>

          {Object.entries(details).length > 0 && (
            <div className={`border-t pt-4 ${isLight ? 'border-slate-200' : 'border-dark-700'}`}>
              <div
                className={`text-xs font-bold uppercase tracking-wider mb-2.5 ${
                  isLight ? 'text-slate-500' : 'text-dark-200'
                }`}
              >
                Breakdown
              </div>
              <div className="space-y-2">
                {Object.entries(details).map(([key, value]) => (
                  <div key={key} className="flex justify-between text-sm">
                    <span className={isLight ? 'text-slate-600' : 'text-dark-300'}>{key}:</span>
                    <span className={`font-mono font-semibold ${isLight ? 'text-slate-900' : 'text-dark-100'}`}>
                      {typeof value === 'number' && value > 1
                        ? formatCurrency(value)
                        : typeof value === 'number'
                        ? formatPercentage(value)
                        : value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 1-Step Email Breakdown Lead Magnet */}
          <div
            className={`mt-5 pt-4 border-t ${
              isLight ? 'border-slate-200' : 'border-dark-700'
            }`}
          >
            {breakdownSent ? (
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2.5">
                <CheckCircle className="w-4 h-4 shrink-0" />
                <span>Breakdown emailed! Check your inbox for your Capital Bridge Solutions summary.</span>
              </div>
            ) : (
              <form onSubmit={handleEmailBreakdown} className="space-y-2">
                <div
                  className={`flex items-center gap-1.5 text-xs font-bold ${
                    isLight ? 'text-slate-700' : 'text-slate-200'
                  }`}
                >
                  <Mail className="w-3.5 h-3.5 text-blue-600" />
                  <span>Email me this exact breakdown (free, no credit pull)</span>
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="email"
                    required
                    value={breakdownEmail}
                    onChange={(e) => setBreakdownEmail(e.target.value)}
                    placeholder="you@domain.com"
                    className={
                      isLight
                        ? 'flex-1 px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-600'
                        : 'flex-1 px-3.5 py-2 rounded-lg bg-dark-900 border border-dark-600 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-primary-500'
                    }
                  />
                  <button
                    type="submit"
                    disabled={sendingBreakdown}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm disabled:opacity-50 transition-colors cursor-pointer shrink-0"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>{sendingBreakdown ? 'Sending...' : 'Email Breakdown'}</span>
                  </button>
                </div>
                {breakdownError && (
                  <p className="text-xs font-semibold text-rose-500">{breakdownError}</p>
                )}
              </form>
            )}
          </div>
        </motion.div>
      )}

      {tips.length > 0 && (
        <div
          className={
            isLight
              ? 'rounded-2xl bg-blue-50/70 border border-blue-200/70 p-4 sm:p-5'
              : 'rounded-lg bg-dark-800/50 p-4'
          }
        >
          <div
            className={`text-xs font-bold uppercase tracking-wider mb-2 ${
              isLight ? 'text-blue-800' : 'text-white'
            } ${tipsClassName}`}
          >
            Underwriting Notes
          </div>
          <ul
            className={`list-disc list-inside space-y-1.5 ${
              isLight ? 'text-slate-700' : 'text-white'
            } ${tipsClassName}`}
          >
            {tips.map((tip, index) => (
              <li key={index} className={`text-sm leading-relaxed ${isLight ? 'text-slate-700' : 'text-white'} ${tipsClassName}`}>
                {tip}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
