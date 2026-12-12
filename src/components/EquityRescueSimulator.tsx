'use client';

import { useState, useMemo, FormEvent } from 'react';
import {
  Phone,
  MessageSquare,
  ShieldCheck,
  CheckCircle,
  ArrowRight,
  Lock,
  Mail,
  CapVoiceWaveIcon,
} from '@/components/icons';

export interface EquityRescueSimulatorProps {
  defaultPropertyValue?: number;
  defaultFirstBalance?: number;
  defaultFirstRate?: number;
  defaultCashNeeded?: number;
  defaultCityLabel?: string;
  scenarioTag?: string;
}

function calcMonthlyPI(principal: number, annualRatePct: number, years: number): number {
  if (principal <= 0) return 0;
  const r = annualRatePct / 100 / 12;
  const n = years * 12;
  if (r === 0) return principal / n;
  return (principal * (r * Math.pow(1 + r, n))) / (Math.pow(1 + r, n) - 1);
}

export function EquityRescueSimulator({
  defaultPropertyValue = 925000,
  defaultFirstBalance = 410000,
  defaultFirstRate = 3.25,
  defaultCashNeeded = 85000,
  defaultCityLabel = 'California',
  scenarioTag = 'Public Equity Rescue Simulator',
}: EquityRescueSimulatorProps) {
  const [propertyValue, setPropertyValue] = useState(defaultPropertyValue);
  const [firstBalance, setFirstBalance] = useState(defaultFirstBalance);
  const [firstRate, setFirstRate] = useState(defaultFirstRate);
  const [cashNeeded, setCashNeeded] = useState(defaultCashNeeded);
  const [reserveEnabled, setReserveEnabled] = useState(true);
  const [selectedOption, setSelectedOption] = useState<'second_lien' | 'full_consolidation'>('second_lien');

  // Confidential review form state
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState('');

  // 1-step low-friction "Email Me This Breakdown" state
  const [quickEmail, setQuickEmail] = useState('');
  const [sendingQuickEmail, setSendingQuickEmail] = useState(false);
  const [quickEmailSent, setQuickEmailSent] = useState(false);
  const [quickEmailError, setQuickEmailError] = useState('');

  const handleSendQuickBreakdown = async (e: FormEvent) => {
    e.preventDefault();
    setQuickEmailError('');
    if (!quickEmail.trim()) return;
    setSendingQuickEmail(true);
    try {
      const res = await fetch('/api/send-breakdown', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: quickEmail.trim(),
          calculatorType: 'equity_rescue',
          title: `${defaultCityLabel} Equity Rescue Scenario Breakdown`,
          pageUrl: typeof window !== 'undefined' ? window.location.href : undefined,
          summaryLines: [
            { label: 'Estimated Property Value', value: `$${propertyValue.toLocaleString()}` },
            { label: 'Existing 1st Mortgage', value: `$${firstBalance.toLocaleString()} @ ${firstRate.toFixed(2)}%` },
            { label: 'Protected Home Equity', value: `$${math.protectedEquity.toLocaleString()} (${math.equityPct}%)` },
            { label: 'Arrears / Payoff Needed', value: `$${cashNeeded.toLocaleString()}` },
            { label: 'Combined LTV (With Reserve)', value: `${math.combinedLtvWithReserve}%` },
            {
              label: `Option A — Keep ${firstRate.toFixed(2)}% 1st + 2nd Rescue`,
              value: reserveEnabled
                ? `$0/mo Yr-1 Rescue ($${math.optionAMonthlyOutOfPocket.toLocaleString()}/mo total)`
                : `$${math.rescueMonthlyIO.toLocaleString()}/mo IO ($${math.optionAMonthlyOutOfPocket.toLocaleString()}/mo total)`,
            },
            {
              label: 'Option B — 30-Yr Fixed Consolidation (5.99%+)',
              value: `$${math.optionBMonthlyPI.toLocaleString()}/mo est. P&I`,
            },
          ],
          highlightNote:
            math.monthlySavedKeepingFirst > 0
              ? `Keeping your ${firstRate.toFixed(2)}% first mortgage saves ~$${math.monthlySavedKeepingFirst.toLocaleString()}/month (~$${Math.round(math.fiveYearFirstRateSavings / 1000).toLocaleString()}K over 5 years) vs. refinancing into a 6.50% market rate.`
              : 'Private equity-based placements typically close in 7–10 business days with no W-2s or tax returns.',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setQuickEmailError(data.error || 'Please enter a valid email address.');
      } else {
        setQuickEmailSent(true);
        setQuickEmail('');
      }
    } catch {
      setQuickEmailError('Network error—please try again or call (949) 339-3555.');
    } finally {
      setSendingQuickEmail(false);
    }
  };

  const math = useMemo(() => {
    const safeFirst = Math.min(firstBalance, propertyValue);
    const totalDebtAfter = safeFirst + cashNeeded;
    const protectedEquity = Math.max(0, propertyValue - safeFirst);
    const equityPct = propertyValue > 0 ? Math.round((protectedEquity / propertyValue) * 100) : 0;
    const combinedLtv = propertyValue > 0 ? Math.round((totalDebtAfter / propertyValue) * 1000) / 10 : 0;

    // Option A: Keep 1st mortgage intact + 2nd-position rescue loan (illustrative 10.99% IO, optional 12-mo reserve)
    const existingFirstPI = Math.round(calcMonthlyPI(safeFirst, firstRate, 30));
    const rescueRate = 10.99;
    const rescueMonthlyIO = Math.round((cashNeeded * (rescueRate / 100)) / 12);
    const reserveAmount = reserveEnabled ? rescueMonthlyIO * 12 : 0;
    const totalSecondWithReserve = cashNeeded + reserveAmount;
    const combinedLtvWithReserve =
      propertyValue > 0
        ? Math.round(((safeFirst + totalSecondWithReserve) / propertyValue) * 1000) / 10
        : 0;
    const optionAMonthlyOutOfPocket = existingFirstPI + (reserveEnabled ? 0 : rescueMonthlyIO);

    // Comparison: What replacing their low-rate 1st + cashNeeded at 6.50% market rate would cost
    const replacedFirstOnlyPI = Math.round(calcMonthlyPI(safeFirst, 6.5, 30));
    const monthlySavedKeepingFirst = Math.max(0, replacedFirstOnlyPI - existingFirstPI);
    const fiveYearFirstRateSavings = monthlySavedKeepingFirst * 60;

    // Option B: Full 30-Year Fixed Consolidation / DSCR Takeout starting from 5.99%
    const optionBMonthlyPI = Math.round(calcMonthlyPI(totalDebtAfter, 5.99, 30));
    const qualifiesComfortably = combinedLtvWithReserve <= 75;
    const lowRateWorthProtecting = firstRate <= 5.25 && safeFirst > 0;

    return {
      protectedEquity,
      equityPct,
      combinedLtv,
      combinedLtvWithReserve,
      existingFirstPI,
      rescueMonthlyIO,
      reserveAmount,
      totalSecondWithReserve,
      optionAMonthlyOutOfPocket,
      monthlySavedKeepingFirst,
      fiveYearFirstRateSavings,
      optionBMonthlyPI,
      qualifiesComfortably,
      lowRateWorthProtecting,
    };
  }, [propertyValue, firstBalance, firstRate, cashNeeded, reserveEnabled]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!name.trim() || !phone.trim()) {
      setFormError('Please enter your name and best phone number so Erol can reach you privately.');
      return;
    }

    setSubmitting(true);
    try {
      const optionLabel =
        selectedOption === 'second_lien'
          ? `Option A: Keep ${firstRate}% 1st Mortgage + 2nd-Lien Rescue (${
              reserveEnabled ? '12-Mo $0 Reserve ON' : 'Standard IO'
            })`
          : 'Option B: Full 30-Year Fixed Consolidation / DSCR Takeout (from 5.99%)';

      const summaryNote = [
        `[${scenarioTag}]`,
        `Selected: ${optionLabel}`,
        `Est. Property Value: $${propertyValue.toLocaleString()} | 1st Mortgage: $${firstBalance.toLocaleString()} @ ${firstRate}%`,
        `Cash/Payoff Needed: $${cashNeeded.toLocaleString()} | Combined LTV: ${math.combinedLtvWithReserve}%`,
        address.trim() ? `Property Address: ${address.trim()}` : '',
        notes.trim() ? `Homeowner Notes: ${notes.trim()}` : '',
      ]
        .filter(Boolean)
        .join('\n');

      const res = await fetch('/api/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          formType: 'loan',
          data: {
            name: name.trim(),
            phone: phone.trim(),
            email: email.trim() || 'pending-contact@capitalbridgesolutions.com',
            loanType: 'Equity Rescue / Notice of Default',
            loanAmount: String(
              selectedOption === 'second_lien'
                ? math.totalSecondWithReserve
                : firstBalance + cashNeeded
            ),
            propertyAddress: address.trim() || undefined,
            creditScore: 'Not Required (Equity-Based)',
            source: scenarioTag,
            message: summaryNote,
          },
        }),
      });

      if (!res.ok) {
        throw new Error('Could not send your scenario request.');
      }

      setSubmitted(true);
    } catch {
      setFormError(
        'Could not send online right now—please call Erol directly at (949) 339-3555 or text (949) 614-6360.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const smsHref = `sms:+19496146360?&body=${encodeURIComponent(
    `Hi Erol, I used your ${defaultCityLabel} Equity Rescue simulator (Est. value $${propertyValue.toLocaleString()}, 1st $${firstBalance.toLocaleString()} @ ${firstRate}%, need ~$${cashNeeded.toLocaleString()}). Can we review options privately?`
  )}`;

  return (
    <div className="rounded-3xl bg-white border border-slate-200 shadow-2xl overflow-hidden text-slate-900">
      {/* Top Bar */}
      <div className="bg-[#060B16] text-white px-6 py-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800">
        <div>
          <div className="inline-flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-300 mb-1">
            <Lock className="w-3.5 h-3.5" />
            100% Anonymous • No Login, SSN, or Credit Pull
          </div>
          <h2 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight">
            60-Second {defaultCityLabel} Equity Rescue Simulator
          </h2>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-cyan-200">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          Erol Senel • NMLS #252085
        </span>
      </div>

      {/* Simulator Grid */}
      <div className="p-6 sm:p-8 grid lg:grid-cols-12 gap-8">
        {/* Left: Sliders */}
        <div className="lg:col-span-5 space-y-5">
          <div>
            <div className="flex justify-between text-sm font-bold text-slate-800 mb-1.5">
              <label htmlFor="sim-value">Estimated Property Value</label>
              <span className="font-mono text-blue-700">${propertyValue.toLocaleString()}</span>
            </div>
            <input
              id="sim-value"
              type="range"
              min={300000}
              max={3500000}
              step={25000}
              value={propertyValue}
              onChange={(e) => setPropertyValue(Number(e.target.value))}
              className="w-full accent-blue-600 cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-slate-400 font-mono">
              <span>$300K</span>
              <span>$3.5M</span>
            </div>
          </div>

          <div>
            <div className="flex justify-between text-sm font-bold text-slate-800 mb-1.5">
              <label htmlFor="sim-first">Existing 1st Mortgage Balance</label>
              <span className="font-mono text-blue-700">${firstBalance.toLocaleString()}</span>
            </div>
            <input
              id="sim-first"
              type="range"
              min={0}
              max={Math.max(100000, Math.round(propertyValue * 0.8))}
              step={10000}
              value={Math.min(firstBalance, Math.round(propertyValue * 0.8))}
              onChange={(e) => setFirstBalance(Number(e.target.value))}
              className="w-full accent-blue-600 cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-slate-400 font-mono">
              <span>$0 (Free &amp; Clear)</span>
              <span>80% of Value</span>
            </div>
          </div>

          <div>
            <div className="flex justify-between text-sm font-bold text-slate-800 mb-1.5">
              <label htmlFor="sim-rate">Current 1st Mortgage Rate</label>
              <span className="font-mono text-emerald-700">{firstRate.toFixed(2)}%</span>
            </div>
            <input
              id="sim-rate"
              type="range"
              min={2.25}
              max={9.5}
              step={0.05}
              value={firstRate}
              onChange={(e) => setFirstRate(Number(e.target.value))}
              className="w-full accent-emerald-600 cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-slate-400 font-mono">
              <span>2.25% (Protect!)</span>
              <span>9.50%</span>
            </div>
          </div>

          <div>
            <div className="flex justify-between text-sm font-bold text-slate-800 mb-1.5">
              <label htmlFor="sim-cash">Arrears / 2nd Lien / HEA / Taxes Needed</label>
              <span className="font-mono text-blue-700">${cashNeeded.toLocaleString()}</span>
            </div>
            <input
              id="sim-cash"
              type="range"
              min={25000}
              max={500000}
              step={5000}
              value={cashNeeded}
              onChange={(e) => setCashNeeded(Number(e.target.value))}
              className="w-full accent-blue-600 cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-slate-400 font-mono">
              <span>$25K</span>
              <span>$500K</span>
            </div>
          </div>

          {/* 12-Month $0 Reserve Toggle */}
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-start justify-between gap-3">
            <div>
              <div className="text-sm font-extrabold text-emerald-950">
                12-Month $0 Payment Reserve
              </div>
              <p className="text-xs text-emerald-800 mt-0.5 leading-relaxed">
                Fund 12 months of rescue payments from existing equity so you pay <strong>$0/mo out-of-pocket</strong> on the 2nd lien for a full year.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={reserveEnabled}
              onClick={() => setReserveEnabled((prev) => !prev)}
              className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                reserveEnabled ? 'bg-emerald-600' : 'bg-slate-300'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                  reserveEnabled ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Right: Live Equity Snapshot + Side-by-Side Options */}
        <div className="lg:col-span-7 space-y-5">
          {/* KPI Strip */}
          <div className="grid grid-cols-3 gap-3">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Protected Equity
              </div>
              <div className="font-mono text-xl sm:text-2xl font-extrabold text-emerald-700 mt-1">
                ${Math.round(math.protectedEquity / 1000).toLocaleString()}K
              </div>
              <div className="text-xs text-slate-500 font-medium">{math.equityPct}% of value</div>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Combined LTV
              </div>
              <div
                className={`font-mono text-xl sm:text-2xl font-extrabold mt-1 ${
                  math.qualifiesComfortably ? 'text-blue-700' : 'text-amber-700'
                }`}
              >
                {math.combinedLtvWithReserve}%
              </div>
              <div className="text-xs text-slate-500 font-medium">
                {math.qualifiesComfortably ? 'Strong equity fit' : 'Custom review'}
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Closing Speed
              </div>
              <div className="font-mono text-xl sm:text-2xl font-extrabold text-slate-900 mt-1">
                7–10 Days
              </div>
              <div className="text-xs text-slate-500 font-medium">Business days</div>
            </div>
          </div>

          {/* Option Cards */}
          <div className="grid sm:grid-cols-2 gap-4">
            {/* Option A */}
            <button
              type="button"
              onClick={() => setSelectedOption('second_lien')}
              className={`text-left p-5 rounded-2xl border-2 transition-all cursor-pointer ${
                selectedOption === 'second_lien'
                  ? 'border-blue-600 bg-blue-50/50 shadow-md'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold uppercase">
                  {math.lowRateWorthProtecting ? 'Recommended' : 'Option A'}
                </span>
                <span className="text-xs font-bold text-blue-700">2nd-Position Rescue</span>
              </div>
              <h3 className="font-display text-base font-extrabold text-slate-900">
                Keep Your {firstRate.toFixed(2)}% 1st Mortgage
              </h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Cure arrears, pay off delinquent taxes, or buy out a 2nd lien/HEA without touching your existing 1st mortgage.
              </p>

              <div className="mt-4 pt-3 border-t border-slate-200 space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">Rescue 2nd Payment (Yr 1):</span>
                  <span className="font-mono font-extrabold text-emerald-700">
                    {reserveEnabled ? '$0 / mo (Reserved)' : `$${math.rescueMonthlyIO.toLocaleString()} / mo`}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Total Monthly Out-of-Pocket:</span>
                  <span className="font-mono font-bold text-slate-900">
                    ${math.optionAMonthlyOutOfPocket.toLocaleString()} / mo
                  </span>
                </div>
                {math.monthlySavedKeepingFirst > 0 && (
                  <div className="mt-2 p-2 rounded-xl bg-emerald-50 border border-emerald-200 text-[11px] font-semibold text-emerald-900">
                    Keeping your {firstRate.toFixed(2)}% 1st saves ~${math.monthlySavedKeepingFirst.toLocaleString()}/mo (~${Math.round(math.fiveYearFirstRateSavings / 1000).toLocaleString()}K over 5 yrs) vs. replacing it at 6.50%.
                  </div>
                )}
              </div>
            </button>

            {/* Option B */}
            <button
              type="button"
              onClick={() => setSelectedOption('full_consolidation')}
              className={`text-left p-5 rounded-2xl border-2 transition-all cursor-pointer ${
                selectedOption === 'full_consolidation'
                  ? 'border-blue-600 bg-blue-50/50 shadow-md'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-bold uppercase">
                  {!math.lowRateWorthProtecting ? 'Recommended' : 'Option B'}
                </span>
                <span className="text-xs font-bold text-slate-600">1-Loan Refi / DSCR</span>
              </div>
              <h3 className="font-display text-base font-extrabold text-slate-900">
                Full 30-Year Fixed Consolidation
              </h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Roll your 1st mortgage, arrears, 2nd lien, or HEA into one clean 30-year fixed loan (rates from 5.99%).
              </p>

              <div className="mt-4 pt-3 border-t border-slate-200 space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">Consolidated Loan:</span>
                  <span className="font-mono font-bold text-slate-900">
                    ${(firstBalance + cashNeeded).toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Est. P&amp;I (from 5.99%):</span>
                  <span className="font-mono font-extrabold text-blue-700">
                    ${math.optionBMonthlyPI.toLocaleString()} / mo
                  </span>
                </div>
                <div className="mt-2 p-2 rounded-xl bg-slate-50 border border-slate-200 text-[11px] font-medium text-slate-700">
                  Ideal if your current 1st mortgage is above 6.5%, maturing, or carrying a balloon payment.
                </div>
              </div>
            </button>
          </div>

          {/* 1-Step Low-Friction "Email Me This Breakdown" Lead Magnet */}
          <div className="p-4 rounded-2xl bg-blue-50/80 border border-blue-200 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-blue-950">
                <Mail className="w-4 h-4 text-blue-600" />
                <span>Just checking numbers? Email yourself this exact breakdown</span>
              </div>
              <span className="text-[11px] font-medium text-blue-700">Free • Zero credit pull</span>
            </div>
            {quickEmailSent ? (
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2.5">
                <CheckCircle className="w-4 h-4 shrink-0" />
                <span>Sent! Check your inbox for your branded Capital Bridge Solutions breakdown.</span>
              </div>
            ) : (
              <form onSubmit={handleSendQuickBreakdown} className="flex flex-col sm:flex-row gap-2">
                <input
                  type="email"
                  required
                  value={quickEmail}
                  onChange={(e) => setQuickEmail(e.target.value)}
                  placeholder="Enter your email to save & receive this breakdown..."
                  className="flex-1 px-3.5 py-2.5 rounded-xl bg-white border border-blue-200 text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-600"
                />
                <button
                  type="submit"
                  disabled={sendingQuickEmail}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm disabled:opacity-50 transition-colors cursor-pointer shrink-0"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>{sendingQuickEmail ? 'Sending...' : 'Email My Breakdown'}</span>
                </button>
              </form>
            )}
            {quickEmailError && (
              <p className="text-xs font-semibold text-rose-600">{quickEmailError}</p>
            )}
          </div>

          {/* Direct Talk / Text Actions */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <a
              href="tel:+19493393555"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm transition-colors"
            >
              <Phone className="w-4 h-4" />
              Call (949) 339-3555
            </a>
            <a
              href={smsHref}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-900 text-xs font-bold transition-colors"
            >
              <MessageSquare className="w-4 h-4 text-blue-600" />
              1-Tap Confidential Text
            </a>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event('openChatWidgetVoice'))}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#060B16] hover:bg-slate-900 text-white text-xs font-bold transition-colors cursor-pointer"
            >
              <CapVoiceWaveIcon className="w-4 h-4 text-cyan-300" />
              Talk Live with Cap AI
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Confidential Review Request Strip */}
      <div className="bg-slate-50 border-t border-slate-200 p-6 sm:p-8">
        {submitted ? (
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-6 flex items-start gap-3">
            <CheckCircle className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-display text-lg font-extrabold text-emerald-950">
                Confidential Scenario Received
              </h3>
              <p className="text-sm text-emerald-900 mt-1">
                Erol Senel (NMLS #252085) has your custom numbers and will reach out privately within 24 hours—or call <strong>(949) 339-3555</strong> / text <strong>(949) 614-6360</strong> anytime.
              </p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-display text-lg font-extrabold text-slate-900">
                Get Exact Written Numbers for Your Property (100% Confidential)
              </h3>
              <span className="text-xs text-slate-500">
                No credit pull • Reviewed directly by Erol Senel, Mortgage Broker
              </span>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your Name *"
                className="px-4 py-3 rounded-xl bg-white border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-blue-600"
              />
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Direct Phone / Cell *"
                className="px-4 py-3 rounded-xl bg-white border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-blue-600"
              />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email (optional)"
                className="px-4 py-3 rounded-xl bg-white border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-blue-600"
              />
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Property Address & City"
                className="px-4 py-3 rounded-xl bg-white border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Optional: auction/deadline date, Unlock/Hometap HEA, delinquent taxes, or goals..."
                className="flex-1 px-4 py-3 rounded-xl bg-white border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-blue-600"
              />
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm shadow-lg disabled:opacity-50 transition-colors cursor-pointer shrink-0"
              >
                <span>{submitting ? 'Sending...' : 'Request Confidential Review'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {formError && <p className="text-xs font-semibold text-rose-600">{formError}</p>}

            <p className="text-[11px] text-slate-500">
              Illustrative calculations only; not a commitment to lend. Capital Bridge Solutions (Erol Senel, Mortgage Broker, NMLS #252085) is a private mortgage brokerage and is not affiliated with your current lender or any government agency.
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
