'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Phone,
  Mail,
  MapPin,
  Search,
  Copy,
  Check,
  Download,
  ExternalLink,
  AlertTriangle,
  MessageSquare,
  Send,
  RefreshCw,
} from '@/components/icons';

interface QueueAlert {
  severity: 'critical' | 'opportunity';
  title: string;
  detail: string;
}

export interface CallQueueLead {
  slug: string;
  owner: string;
  recordedOwners: string;
  phone: string;
  email: string | null;
  county: string;
  apn: string;
  propertyAddress: string;
  ownerOccupied: boolean;
  estimatedValue: number;
  totalDebt: number;
  protectedEquity: number;
  equityPercent: number;
  ltvPercent: number;
  taxesDelinquent: boolean;
  delinquentTaxYear: string | null;
  firstLien: { amount: number; rate: number; lender: string; lenderType: string } | null;
  secondLien: { amount: number; rate: number; lender: string; loanType: string } | null;
  alerts: QueueAlert[];
  hasCriticalAlert: boolean;
  priorityScore: number;
  tier: 'S-Tier' | 'A-Tier' | 'B-Tier';
  contacted: boolean;
  crmStatus: string | null;
}

interface CallQueueSummary {
  total: number;
  sTierCount: number;
  criticalAlertCount: number;
  lowRateCount: number;
  highEquityCount: number;
  contactedCount: number;
}

interface AdminCallQueueProps {
  adminKey: string;
  onOutreachLogged: () => void;
  onDraftEmail: (params: {
    leadId?: string;
    name: string;
    email?: string;
    address?: string;
    rescueSlug?: string;
    firstLienRate?: number;
    protectedEquity?: number;
  }) => void;
}

type SegmentFilter = 'all' | 's_tier' | 'critical' | 'low_rate' | 'high_equity';

export function AdminCallQueue({
  adminKey,
  onOutreachLogged,
  onDraftEmail,
}: AdminCallQueueProps) {
  const [queue, setQueue] = useState<CallQueueLead[]>([]);
  const [summary, setSummary] = useState<CallQueueSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [segment, setSegment] = useState<SegmentFilter>('s_tier');
  const [hideContacted, setHideContacted] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [visibleCount, setVisibleCount] = useState(25);
  const [loggingSlug, setLoggingSlug] = useState<string | null>(null);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
  const [dispatchingSlug, setDispatchingSlug] = useState<string | null>(null);
  const [toast, setToast] = useState<string>('');

  const fetchQueue = useCallback(async () => {
    if (!adminKey) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/admin/call-queue', {
        headers: { 'x-admin-key': adminKey },
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not load phone outreach queue.');
      } else {
        setQueue(data.queue || []);
        setSummary(data.summary || null);
      }
    } catch {
      setError('Network error loading phone outreach queue.');
    } finally {
      setLoading(false);
    }
  }, [adminKey]);

  useEffect(() => {
    void fetchQueue();
  }, [fetchQueue]);

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return queue.filter((item) => {
      if (hideContacted && item.contacted) return false;
      if (segment === 's_tier' && item.tier !== 'S-Tier') return false;
      if (segment === 'critical' && !item.hasCriticalAlert) return false;
      if (segment === 'low_rate' && !(item.firstLien && item.firstLien.rate > 0 && item.firstLien.rate <= 4.5)) {
        return false;
      }
      if (segment === 'high_equity' && item.protectedEquity < 400_000) return false;
      if (q) {
        const hay = `${item.owner} ${item.recordedOwners} ${item.propertyAddress} ${item.phone} ${item.apn} ${item.county} ${item.firstLien?.lender || ''} ${item.secondLien?.lender || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [queue, hideContacted, segment, searchTerm]);

  const buildSmsHref = (item: CallQueueLead) => {
    const firstName = item.owner.split(/[\s&,]+/)[0] || 'there';
    const shortStreet = item.propertyAddress.split(',')[0].trim();
    const digits = item.phone.replace(/\D/g, '');
    const rateNote =
      item.firstLien?.rate && item.firstLien.rate <= 4.5
        ? ` to protect your ${item.firstLien.rate}% first mortgage`
        : '';
    const text = `Hi ${firstName}, this is Erol Senel at Capital Bridge Solutions (NMLS #252085). I mailed a confidential equity review for ${shortStreet}${rateNote}. Here's your private breakdown link (no login/credit pull): https://www.capitalbridgesolutions.com/rescue/${item.slug} — Reply STOP anytime if already handled.`;
    return `sms:+1${digits}?&body=${encodeURIComponent(text)}`;
  };

  const handleCopyVoicemailScript = async (item: CallQueueLead) => {
    const firstName = item.owner.split(/[\s&,]+/)[0] || 'there';
    const shortStreet = item.propertyAddress.split(',')[0].trim();
    const ratePitch =
      item.firstLien?.rate && item.firstLien.rate <= 4.5
        ? `especially since you have an irreplaceable ${item.firstLien.rate}% first mortgage that we can protect with a 2nd-position option instead of refinancing it away`
        : `especially given the strong equity you've built in the property`;
    const script = `Hi ${firstName}, this is Erol Senel with Capital Bridge Solutions calling about the confidential equity review I mailed over for ${shortStreet}. I just wanted to make sure it reached you—${ratePitch}. No pressure at all, feel free to call me directly at 949-339-3555 or text 949-614-6360 anytime. Thanks, ${firstName}.`;
    try {
      await navigator.clipboard.writeText(script);
      setCopiedSlug(item.slug);
      setTimeout(() => setCopiedSlug(null), 2000);
    } catch {
      // ignore
    }
  };

  const handleLogOutreach = async (
    item: CallQueueLead,
    outcome: 'voicemail' | 'texted' | 'spoke' | 'dnc'
  ) => {
    setLoggingSlug(`${item.slug}:${outcome}`);
    setToast('');
    try {
      const res = await fetch('/api/admin/call-queue', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-key': adminKey,
        },
        body: JSON.stringify({ slug: item.slug, outcome }),
      });
      const data = await res.json();
      if (res.ok) {
        setQueue((prev) =>
          prev.map((q) =>
            q.slug === item.slug
              ? { ...q, contacted: true, crmStatus: data.status }
              : q
          )
        );
        setSummary((prev) =>
          prev ? { ...prev, contactedCount: prev.contactedCount + (item.contacted ? 0 : 1) } : prev
        );
        setToast(`Logged "${data.actionLabel}" for ${item.owner} in CRM.`);
        onOutreachLogged();
      }
    } finally {
      setLoggingSlug(null);
    }
  };

  const handleDispatchErol = async (item: CallQueueLead) => {
    setDispatchingSlug(item.slug);
    setToast('');
    try {
      const res = await fetch('/api/admin/dossier', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-key': adminKey,
        },
        body: JSON.stringify({
          slug: item.slug,
          channel: 'OUTBOUND WARM FOLLOW-UP PREP',
          callerPhone: item.phone,
          notes: `Pre-call dossier pulled from Phone Outreach Queue (${item.tier}, Score ${item.priorityScore}).`,
        }),
      });
      if (res.ok) {
        setToast(`Full Underwriting Dossier emailed & Telegrammed to Erol for ${item.propertyAddress}.`);
      }
    } finally {
      setDispatchingSlug(null);
    }
  };

  const exportQueueCsv = () => {
    if (filtered.length === 0) return;
    const rows = filtered.map((item) => ({
      Tier: item.tier,
      Score: item.priorityScore,
      Owner: item.owner,
      Phone: item.phone,
      Email: item.email || '',
      PropertyAddress: item.propertyAddress,
      County: item.county,
      APN: item.apn,
      EstimatedValue: item.estimatedValue,
      ProtectedEquity: item.protectedEquity,
      EquityPct: item.equityPercent,
      LTVPct: item.ltvPercent,
      FirstLienAmount: item.firstLien?.amount || '',
      FirstLienRate: item.firstLien?.rate || '',
      FirstLienLender: item.firstLien?.lender || '',
      SecondLienAmount: item.secondLien?.amount || '',
      SecondLienLender: item.secondLien?.lender || '',
      Alerts: item.alerts.map((a) => a.title).join(' | '),
      PrivateDealURL: `https://www.capitalbridgesolutions.com/rescue/${item.slug}`,
      Contacted: item.contacted ? 'Yes' : 'No',
    }));

    const headers = Object.keys(rows[0]);
    const csv = [
      headers.join(','),
      ...rows.map((r) =>
        headers
          .map((h) => `"${String((r as Record<string, unknown>)[h] ?? '').replace(/"/g, '""')}"`)
          .join(',')
      ),
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `CBS_Phone_Outreach_Queue_${segment}_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {/* Summary Banner */}
      <div className="rounded-3xl bg-white border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full mb-1.5">
              $0 Extra Mail Cost • Already Mailed Batch #1
            </div>
            <h2 className="font-display text-xl font-extrabold text-slate-900">
              Ranked Warm Phone &amp; 1-to-1 Text Queue ({summary?.total ?? '...'} Owners)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Ranked by protected equity, sub-4.5% 1st mortgage lock-in, and urgent alerts (Unlock/Hometap HEAs, delinquent taxes, private liens). Manual 1-to-1 outreach only—scrub against DNC before dialing or texting.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void fetchQueue()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <button
              type="button"
              onClick={exportQueueCsv}
              disabled={filtered.length === 0}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold disabled:opacity-40 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV ({filtered.length})
            </button>
          </div>
        </div>

        {/* Segment Filter Pills & Search */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 's_tier', label: `S-Tier Priority (${summary?.sTierCount ?? 0})` },
              { id: 'critical', label: `Critical Alerts (${summary?.criticalAlertCount ?? 0})` },
              { id: 'low_rate', label: `Sub-4.5% 1st Lien (${summary?.lowRateCount ?? 0})` },
              { id: 'high_equity', label: `$400K+ Equity (${summary?.highEquityCount ?? 0})` },
              { id: 'all', label: `All Phones (${summary?.total ?? 0})` },
            ].map((pill) => (
              <button
                key={pill.id}
                type="button"
                onClick={() => {
                  setSegment(pill.id as SegmentFilter);
                  setVisibleCount(25);
                }}
                className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                  segment === pill.id
                    ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-400'
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={hideContacted}
                onChange={(e) => setHideContacted(e.target.checked)}
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              Hide already contacted ({summary?.contactedCount ?? 0})
            </label>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Filter street, owner, lender..."
                className="pl-8 pr-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-blue-500 w-56"
              />
            </div>
          </div>
        </div>

        {toast && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800">
            {toast}
          </div>
        )}
        {error && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
            {error}
          </div>
        )}
      </div>

      {/* Queue Cards */}
      {loading && queue.length === 0 ? (
        <div className="rounded-3xl bg-white border border-slate-200 p-10 text-center text-sm text-slate-500">
          Scoring and ranking 338 phone leads...
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-3xl bg-white border border-slate-200 p-10 text-center text-sm text-slate-500">
          No owners match this filter right now. Try switching segments or unchecking &quot;Hide already contacted&quot;.
        </div>
      ) : (
        <div className="space-y-3.5">
          {filtered.slice(0, visibleCount).map((item) => {
            const phoneDigits = item.phone.replace(/\D/g, '');
            return (
              <div
                key={item.slug}
                className="rounded-3xl bg-white border border-slate-200 p-5 shadow-sm hover:border-blue-300 transition-all"
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  {/* Left: Property & Financial Snapshot */}
                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                          item.tier === 'S-Tier'
                            ? 'bg-rose-50 text-rose-800 border-rose-200'
                            : item.tier === 'A-Tier'
                            ? 'bg-blue-50 text-blue-800 border-blue-200'
                            : 'bg-slate-100 text-slate-700 border-slate-200'
                        }`}
                      >
                        {item.tier} • Score {item.priorityScore}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700">
                        {item.county} • {item.ownerOccupied ? 'Owner-Occupied' : 'Investor / Non-Owner'}
                      </span>
                      {item.contacted && (
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          Contacted ({item.crmStatus || 'logged'})
                        </span>
                      )}
                      <span className="text-xs font-mono text-slate-400">APN {item.apn}</span>
                    </div>

                    <h3 className="font-display text-lg font-extrabold text-slate-900">
                      {item.owner}
                    </h3>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
                        <MapPin className="w-4 h-4 text-blue-600 shrink-0" />
                        {item.propertyAddress}
                      </span>
                      <a
                        href={`tel:+1${phoneDigits}`}
                        className="inline-flex items-center gap-1.5 font-mono font-bold text-emerald-700 hover:underline"
                      >
                        <Phone className="w-4 h-4" />
                        {item.phone}
                      </a>
                    </div>

                    {/* Financial Pills */}
                    <div className="flex flex-wrap gap-2 pt-1 text-xs">
                      <span className="px-3 py-1 rounded-xl bg-emerald-50 border border-emerald-200 font-bold text-emerald-800">
                        Equity: ${Math.round(item.protectedEquity / 1000).toLocaleString()}K ({item.equityPercent}%) • {item.ltvPercent}% LTV
                      </span>
                      {item.firstLien && (
                        <span className="px-3 py-1 rounded-xl bg-slate-100 border border-slate-200 font-semibold text-slate-800">
                          1st: ${item.firstLien.amount.toLocaleString()} @ {item.firstLien.rate}% ({item.firstLien.lender})
                        </span>
                      )}
                      {item.secondLien && (
                        <span className="px-3 py-1 rounded-xl bg-amber-50 border border-amber-200 font-semibold text-amber-900">
                          2nd: ${item.secondLien.amount.toLocaleString()}
                          {item.secondLien.rate ? ` @ ${item.secondLien.rate}%` : ''} ({item.secondLien.lender})
                        </span>
                      )}
                    </div>

                    {/* Critical Underwriting Alerts */}
                    {item.alerts.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {item.alerts.map((al, i) => (
                          <span
                            key={i}
                            title={al.detail}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold border ${
                              al.severity === 'critical'
                                ? 'bg-rose-50 text-rose-800 border-rose-200'
                                : 'bg-cyan-50 text-cyan-800 border-cyan-200'
                            }`}
                          >
                            {al.severity === 'critical' && <AlertTriangle className="w-3 h-3" />}
                            {al.title}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Right: 1-Tap Manual Outreach Controls */}
                  <div className="flex flex-col gap-2 shrink-0 lg:items-end">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <a
                        href={`tel:+1${phoneDigits}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        Call
                      </a>
                      <a
                        href={buildSmsHref(item)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        1-Tap Text
                      </a>
                      <button
                        type="button"
                        onClick={() => void handleCopyVoicemailScript(item)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors cursor-pointer"
                      >
                        {copiedSlug === item.slug ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                            Script Copied
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            VM Script
                          </>
                        )}
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        disabled={loggingSlug !== null}
                        onClick={() => void handleLogOutreach(item, 'voicemail')}
                        className="px-2.5 py-1 rounded-lg bg-slate-50 hover:bg-slate-200 border border-slate-200 text-[11px] font-bold text-slate-700 cursor-pointer"
                      >
                        Log VM
                      </button>
                      <button
                        type="button"
                        disabled={loggingSlug !== null}
                        onClick={() => void handleLogOutreach(item, 'texted')}
                        className="px-2.5 py-1 rounded-lg bg-slate-50 hover:bg-slate-200 border border-slate-200 text-[11px] font-bold text-slate-700 cursor-pointer"
                      >
                        Log Text
                      </button>
                      <button
                        type="button"
                        disabled={loggingSlug !== null}
                        onClick={() => void handleLogOutreach(item, 'spoke')}
                        className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-[11px] font-bold text-emerald-800 cursor-pointer"
                      >
                        Spoke (Hot)
                      </button>
                      <button
                        type="button"
                        disabled={loggingSlug !== null}
                        onClick={() => void handleLogOutreach(item, 'dnc')}
                        className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 text-[11px] font-bold text-rose-700 cursor-pointer"
                      >
                        DNC
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-0.5">
                      <button
                        type="button"
                        disabled={dispatchingSlug === item.slug}
                        onClick={() => void handleDispatchErol(item)}
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-600 hover:text-blue-700 cursor-pointer"
                      >
                        <Send className="w-3 h-3" />
                        {dispatchingSlug === item.slug ? 'Sending...' : 'Send Erol Dossier'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onDraftEmail({
                            leadId: `rescue_${item.slug}`,
                            name: item.owner,
                            email: item.email || undefined,
                            address: item.propertyAddress,
                            rescueSlug: item.slug,
                            firstLienRate: item.firstLien?.rate,
                            protectedEquity: item.protectedEquity,
                          })
                        }
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-600 hover:text-emerald-700 cursor-pointer"
                      >
                        <Mail className="w-3 h-3" />
                        Email
                      </button>
                      <a
                        href={`/rescue/${item.slug}?partner=1`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 hover:underline"
                      >
                        Deal Page
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          {filtered.length > visibleCount && (
            <div className="text-center pt-2">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + 30)}
                className="px-6 py-2.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-xs font-bold text-slate-800 shadow-sm cursor-pointer"
              >
                Load More ({filtered.length - visibleCount} remaining)
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
