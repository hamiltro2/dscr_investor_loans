'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  CheckCircle,
  Clock,
  Phone,
  Mail,
  MapPin,
  Download,
  Lock,
  ExternalLink,
  RefreshCw,
  Search,
  Send,
  Copy,
  AlertTriangle,
  X,
} from '@/components/icons';
import { AdminCallQueue } from '@/components/AdminCallQueue';

interface DossierLookupItem {
  dossier: {
    slug: string;
    apn: string;
    county: string;
    recordedOwners: string;
    ownerOccupied: boolean;
    propertyAddress: string;
    mailingAddress: string;
    propertyType: string;
    beds: number | null;
    baths: number | null;
    sqFt: number | null;
    yearBuilt: number | null;
    purchaseDate: string | null;
    purchasePrice: number | null;
    estimatedValue: number;
    totalDebt: number;
    protectedEquity: number;
    equityPercent: number;
    ltvPercent: number;
    annualTaxes: number;
    taxesDelinquent: boolean;
    delinquentTaxYear: string | null;
    firstLien: any;
    secondLien: any;
  };
  alerts: { severity: 'critical' | 'opportunity'; title: string; detail: string }[];
  plainText: string;
}

interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string;
  channel?: string;
  address?: string;
  city?: string;
  state?: string;
  zip?: string;
  propertyType?: string;
  loanAmountRequested?: number;
  productType?: string;
  status: 'qualified' | 'follow_up' | 'disqualified' | 'new' | 'closed_won' | 'closed_lost';
  score?: number;
  notes?: string;
  currentMortgageInfo?: Record<string, any>;
  createdAt: string;
  updatedAt?: string;
}

const STATUS_OPTIONS = [
  { value: 'qualified', label: 'Qualified (Hot)', color: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  { value: 'follow_up', label: 'Follow Up', color: 'bg-amber-50 text-amber-800 border-amber-200' },
  { value: 'new', label: 'New', color: 'bg-blue-50 text-blue-800 border-blue-200' },
  { value: 'closed_won', label: 'Closed Won', color: 'bg-indigo-50 text-indigo-800 border-indigo-200' },
  { value: 'disqualified', label: 'Disqualified', color: 'bg-slate-100 text-slate-600 border-slate-200' },
];

export default function LeadsAdminPage() {
  const [adminKey, setAdminKey] = useState('');
  const [keyInput, setKeyInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(false);
  const [channelFilter, setChannelFilter] = useState<'all' | 'direct_mail_qr' | 'voice_ai' | 'calculator' | 'call_queue'>('direct_mail_qr');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [savingId, setSavingId] = useState<string | null>(null);

  // Instant Live-Call / Cold-Text Dossier Lookup state
  const [dossierQuery, setDossierQuery] = useState('');
  const [dossierResults, setDossierResults] = useState<DossierLookupItem[]>([]);
  const [searchingDossier, setSearchingDossier] = useState(false);
  const [callerPhoneInput, setCallerPhoneInput] = useState('');
  const [callerNoteInput, setCallerNoteInput] = useState('');
  const [callerChannel, setCallerChannel] = useState('INBOUND PHONE CALL (FREEDOMVOICE)');
  const [dispatchingSlug, setDispatchingSlug] = useState<string | null>(null);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
  const [dispatchNotice, setDispatchNotice] = useState<string>('');

  // 1-Click Editable Follow-Up Email Composer state
  const [emailModalOpen, setEmailModalOpen] = useState(false);
  const [emailLeadId, setEmailLeadId] = useState<string>('');
  const [emailLeadName, setEmailLeadName] = useState<string>('');
  const [emailTo, setEmailTo] = useState<string>('');
  const [emailSubject, setEmailSubject] = useState<string>('');
  const [emailBody, setEmailBody] = useState<string>('');
  const [sendingEmailMode, setSendingEmailMode] = useState<'test' | 'live' | null>(null);
  const [emailStatus, setEmailStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // 1-Click Editable PostGrid 2nd-Touch Physical Letter Composer state
  const [pgModalOpen, setPgModalOpen] = useState(false);
  const [pgLoadingDraft, setPgLoadingDraft] = useState(false);
  const [pgSending, setPgSending] = useState(false);
  const [pgMode, setPgMode] = useState<'test' | 'live'>('test');
  const [pgLeadId, setPgLeadId] = useState('');
  const [pgRescueSlug, setPgRescueSlug] = useState('');
  const [pgPropertyAddress, setPgPropertyAddress] = useState('');
  const [pgRecipientName, setPgRecipientName] = useState('');
  const [pgAddress1, setPgAddress1] = useState('');
  const [pgCity, setPgCity] = useState('');
  const [pgState, setPgState] = useState('CA');
  const [pgZip, setPgZip] = useState('');
  const [pgBody, setPgBody] = useState('');
  const [pgResult, setPgResult] = useState<{
    type: 'success' | 'error';
    text: string;
    pdfUrl?: string | null;
    letterId?: string;
  } | null>(null);

  const openPostGridComposer = async (params: {
    leadId: string;
    name: string;
    address?: string;
    rescueSlug?: string;
    firstLienRate?: number;
    protectedEquity?: number;
  }) => {
    setPgModalOpen(true);
    setPgLoadingDraft(true);
    setPgResult(null);
    setPgLeadId(params.leadId);
    setPgRescueSlug(params.rescueSlug || '');
    setPgPropertyAddress(params.address || '');
    setPgRecipientName(params.name);

    try {
      const res = await fetch('/api/admin/postgrid-followup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-key': adminKey,
        },
        body: JSON.stringify({
          action: 'draft',
          leadId: params.leadId,
          rescueSlug: params.rescueSlug,
          name: params.name,
          address: params.address,
          firstLienRate: params.firstLienRate,
          protectedEquity: params.protectedEquity,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not load letter draft');

      setPgMode(data.mode === 'live' ? 'live' : 'test');
      setPgRecipientName(data.recipientName || params.name);
      setPgPropertyAddress(data.propertyAddress || params.address || '');
      setPgRescueSlug(data.rescueSlug || params.rescueSlug || '');
      setPgAddress1(data.mailingAddress?.addressLine1 || '');
      setPgCity(data.mailingAddress?.city || '');
      setPgState(data.mailingAddress?.provinceOrState || 'CA');
      setPgZip(data.mailingAddress?.postalOrZip || '');
      setPgBody(data.letterBody || '');
    } catch (err: unknown) {
      setPgResult({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to prepare PostGrid draft.',
      });
    } finally {
      setPgLoadingDraft(false);
    }
  };

  const handleSendPostGridLetter = async () => {
    setPgSending(true);
    setPgResult(null);
    try {
      const res = await fetch('/api/admin/postgrid-followup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-key': adminKey,
        },
        body: JSON.stringify({
          action: 'send',
          leadId: pgLeadId,
          rescueSlug: pgRescueSlug,
          recipientName: pgRecipientName,
          propertyAddress: pgPropertyAddress,
          addressLine1: pgAddress1,
          city: pgCity,
          provinceOrState: pgState,
          postalOrZip: pgZip,
          letterBody: pgBody,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'PostGrid send failed');

      const label = data.mode === 'live' ? 'LIVE USPS First-Class' : 'TEST SANDBOX ($0)';
      setPgResult({
        type: 'success',
        text: `Letter created via PostGrid (${label}) — ID: ${data.letterId}`,
        pdfUrl: data.pdfUrl || null,
        letterId: data.letterId,
      });
      await fetchLeads(adminKey);
    } catch (err: unknown) {
      setPgResult({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to send letter via PostGrid.',
      });
    } finally {
      setPgSending(false);
    }
  };

  const openFollowUpComposer = (params: {
    leadId?: string;
    name: string;
    email?: string;
    address?: string;
    rescueSlug?: string;
    firstLienRate?: number;
    protectedEquity?: number;
  }) => {
    const cleanName = (params.name || 'Homeowner').trim();
    const firstName = cleanName.split(/[\s&,]+/)[0] || 'there';
    const fullAddress = (params.address || '').trim();
    const shortStreet = fullAddress ? fullAddress.split(',')[0].trim() : '';
    const cleanEmail =
      params.email &&
      !params.email.includes('pending-contact@') &&
      !params.email.includes('voice-pending@')
        ? params.email.trim()
        : '';

    const subject = shortStreet
      ? `Capital Bridge Solutions — Confidential Review for ${shortStreet}`
      : `Capital Bridge Solutions — Confidential Financing Review (${firstName})`;

    const rateLine =
      params.firstLienRate && params.firstLienRate > 0 && params.firstLienRate <= 5.5
        ? `With the equity you've built—and especially if you'd like to protect your existing ${params.firstLienRate}% first mortgage—there are usually cleaner private options than rushing into a sale or letting penalties stack up.`
        : `With the equity you've built in the property, there are usually cleaner private options than rushing into a sale or letting lender fees stack up.`;

    const linkBlock = params.rescueSlug
      ? `\n\nYou can also view the private scenario sheet I prepared anytime here (no login or credit pull required):\nhttps://www.capitalbridgesolutions.com/rescue/${params.rescueSlug}`
      : '';

    const introLine = fullAddress
      ? `I sent a confidential letter over earlier this week regarding ${fullAddress} and wanted to send a quick personal note in case it got buried in the mail.`
      : `Thanks for connecting with Capital Bridge Solutions—I wanted to send a quick personal note so you have my direct contact details handy.`;

    const body = `Hi ${firstName},\n\n${introLine}\n\n${rateLine}${linkBlock}\n\nNo pressure at all—if you'd like to walk through exact numbers privately, you can call me directly at (949) 339-3555 or send a confidential text to (949) 614-6360. If you already have everything handled, just reply "all set" and I won't follow up again.\n\nBest regards,\nErol Senel\nMortgage Broker • Capital Bridge Solutions (NMLS #252085)\nDirect: (949) 339-3555 | Text: (949) 614-6360\ninfo@capitalbridgesolutions.com`;

    setEmailLeadId(params.leadId || '');
    setEmailLeadName(cleanName);
    setEmailTo(cleanEmail);
    setEmailSubject(subject);
    setEmailBody(body);
    setEmailStatus(null);
    setEmailModalOpen(true);
  };

  const handleSendFollowUpEmail = async (mode: 'test' | 'live') => {
    if (!adminKey) return;
    setSendingEmailMode(mode);
    setEmailStatus(null);

    try {
      const res = await fetch('/api/admin/followup-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-key': adminKey,
        },
        body: JSON.stringify({
          mode,
          leadId: emailLeadId || undefined,
          to: emailTo,
          subject: emailSubject,
          body: emailBody,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setEmailStatus({ type: 'error', text: data.error || 'Failed to send email.' });
      } else if (mode === 'test') {
        setEmailStatus({
          type: 'success',
          text: `Test preview sent to your team inbox (${data.to}) via ${data.provider.toUpperCase()}. Homeowner was NOT emailed.`,
        });
      } else {
        setEmailStatus({
          type: 'success',
          text: `Sent to ${data.to} from ${data.from} (team BCC'd)${data.crmUpdated ? ' & logged in CRM.' : '.'}`,
        });
        await fetchLeads(adminKey);
      }
    } catch {
      setEmailStatus({ type: 'error', text: 'Network error sending follow-up email.' });
    } finally {
      setSendingEmailMode(null);
    }
  };

  const handleDossierSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!adminKey || dossierQuery.trim().length < 2) return;
    setSearchingDossier(true);
    setDispatchNotice('');
    try {
      const res = await fetch(`/api/admin/dossier?q=${encodeURIComponent(dossierQuery.trim())}`, {
        headers: { 'x-admin-key': adminKey },
      });
      if (res.ok) {
        const data = await res.json();
        setDossierResults(data.results || []);
      }
    } finally {
      setSearchingDossier(false);
    }
  };

  const handleSendDossierToErol = async (item: DossierLookupItem) => {
    if (!adminKey) return;
    setDispatchingSlug(item.dossier.slug);
    setDispatchNotice('');
    try {
      const res = await fetch('/api/admin/dossier', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-admin-key': adminKey },
        body: JSON.stringify({
          slug: item.dossier.slug,
          channel: callerChannel,
          callerPhone: callerPhoneInput.trim(),
          notes: callerNoteInput.trim(),
          sendToErol: true,
          saveToCrm: true,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setDispatchNotice(
          `Sent Full Dossier for ${item.dossier.propertyAddress} (${data.emailed ? 'Emailed ✓' : 'Email skipped'} • ${data.telegrammed ? 'Telegram ✓' : 'Telegram skipped'}) & saved as Qualified Lead!`
        );
        setCallerPhoneInput('');
        setCallerNoteInput('');
        await fetchLeads(adminKey);
      }
    } finally {
      setDispatchingSlug(null);
    }
  };

  const handleCopyDossier = async (item: DossierLookupItem) => {
    try {
      await navigator.clipboard.writeText(item.plainText);
      setCopiedSlug(item.dossier.slug);
      setTimeout(() => setCopiedSlug(null), 2500);
    } catch {}
  };

  const fetchLeads = useCallback(async (secret: string) => {
    if (!secret) return;
    setLoading(true);
    setAuthError('');
    try {
      const response = await fetch('/api/admin/leads', {
        headers: { 'x-admin-key': secret },
      });
      if (response.status === 401) {
        setAuthError('Invalid passkey. Please enter your CBS Admin / Marketing secret key.');
        sessionStorage.removeItem('cbs_admin_key');
        setAdminKey('');
        setLeads([]);
        return;
      }
      const data = await response.json();
      setLeads(data.leads || []);
      sessionStorage.setItem('cbs_admin_key', secret);
      setAdminKey(secret);
    } catch {
      setAuthError('Network error loading leads.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const saved = sessionStorage.getItem('cbs_admin_key');
    if (saved) {
      setKeyInput(saved);
      fetchLeads(saved);
    }
  }, [fetchLeads]);

  const handleStatusChange = async (leadId: string, nextStatus: string) => {
    setSavingId(leadId);
    try {
      const res = await fetch('/api/admin/leads', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-key': adminKey,
        },
        body: JSON.stringify({ id: leadId, status: nextStatus }),
      });
      if (res.ok) {
        setLeads((prev) =>
          prev.map((l) => (l.id === leadId ? { ...l, status: nextStatus as Lead['status'] } : l))
        );
      }
    } finally {
      setSavingId(null);
    }
  };

  const handleBackfillTodayLeads = async () => {
    if (!adminKey) return;
    setLoading(true);
    try {
      await fetch('/api/admin/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-admin-key': adminKey },
        body: JSON.stringify({
          slug: '3523-w-113th-st',
          status: 'follow_up',
          score: 80,
          note: '[2026-12-09 4:44 PM] VERIFIED QR CODE SCAN (Los Angeles, CA • T-Mobile Android) — 1975 Prop 13 Duplex, 73.76% equity (~$638K), $227K 1st @ 6.29%, delinquent taxes since 2021.',
        }),
      });
      await fetch('/api/admin/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-admin-key': adminKey },
        body: JSON.stringify({
          slug: '9352-notre-dame-ave',
          status: 'qualified',
          score: 98,
          note: '[2026-12-09 9:49 PM] VERIFIED QR SCAN + FORM SUBMISSION (Los Angeles, CA • Android) — Selected 30-Year Fixed Full Debt Consolidation + 12-Month $0 Reserve. 1st: $325K T&S Bluestone Trust (Private Party), 2nd: $42.5K Citibank HELOC, 2025 delinquent taxes.',
        }),
      });
      await fetch('/api/admin/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-admin-key': adminKey },
        body: JSON.stringify({
          slug: '14113-reis-st',
          status: 'qualified',
          score: 98,
          note: '[2026-12-11 4:31 PM] DIRECT INBOUND CALL (FreedomVoice) — Diego Armando Castro Rubio & Luis Castro Ramtrez. $380K @ 4.57% 1st (Broker Solutions / NAF) + $165,808 Unlock Partnership Solutions HEA 2nd lien (request Unlock buyout quote early!). Taxes paid current.',
        }),
      });
      await fetchLeads(adminKey);
    } finally {
      setLoading(false);
    }
  };

  const filteredLeads = leads.filter((lead) => {
    const matchesChannel =
      channelFilter === 'all' ||
      (channelFilter === 'voice_ai'
        ? lead.channel === 'voice_ai_cap' ||
          lead.channel === 'voice_chat_ultravox' ||
          lead.id.startsWith('voice_')
        : channelFilter === 'calculator'
        ? lead.channel === 'calculator_breakdown' || lead.id.startsWith('calc_')
        : lead.channel === 'direct_mail_qr' ||
          lead.id.startsWith('rescue_') ||
          (lead.notes || '').includes('[NOD PRIVATE DEAL]'));
    const matchesStatus = statusFilter === 'all' || lead.status === statusFilter;
    return matchesChannel && matchesStatus;
  });

  const exportToCSV = () => {
    if (filteredLeads.length === 0) return;
    const csvData = filteredLeads.map((lead) => {
      const meta = lead.currentMortgageInfo || {};
      return {
        Name: lead.name,
        Phone: lead.phone || '',
        Email: lead.email === 'pending-contact@capitalbridgesolutions.com' ? '' : lead.email,
        Channel: lead.channel || 'web',
        Status: lead.status,
        Score: lead.score || '',
        Property_Address: lead.address || '',
        APN: meta.apn || '',
        Occupancy: meta.ownerOccupied === true ? 'Owner-Occupied' : meta.ownerOccupied === false ? 'Non-Owner' : '',
        Est_Value: meta.estimatedValue || '',
        Protected_Equity: meta.protectedEquity || '',
        Equity_Pct: meta.equityPercent ? `${meta.equityPercent}%` : '',
        Combined_LTV: meta.ltvPercent ? `${meta.ltvPercent}%` : '',
        First_Lien: meta.firstLien ? `$${meta.firstLien.amount} @ ${meta.firstLien.rate}% (${meta.firstLien.lender || ''})` : '',
        Second_Lien: meta.secondLien ? `$${meta.secondLien.amount} @ ${meta.secondLien.rate}% (${meta.secondLien.lender || ''})` : '',
        Selected_Option: meta.selectedOption || '',
        Last_Action: meta.lastAction || '',
        Scan_Location: meta.scanLocation || '',
        Private_Deal_URL: meta.rescueSlug ? `https://www.capitalbridgesolutions.com/rescue/${meta.rescueSlug}?partner=1` : '',
        Last_Activity: lead.updatedAt || lead.createdAt,
        Notes: (lead.notes || '').replace(/\r?\n/g, ' | '),
      };
    });

    const headers = Object.keys(csvData[0]);
    const csv = [
      headers.join(','),
      ...csvData.map((row) =>
        headers.map((header) => `"${String(row[header as keyof typeof row] ?? '').replace(/"/g, '""')}"`).join(',')
      ),
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `CBS-True-Leads-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  if (!adminKey) {
    return (
      <main className="min-h-screen bg-[#060B16] flex items-center justify-center px-4 py-20">
        <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl border border-slate-200 text-slate-900">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-center mb-5">
            <Lock className="w-6 h-6 text-blue-600" />
          </div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900 mb-1.5">
            CBS True Leads CRM
          </h1>
          <p className="text-sm text-slate-600 mb-6">
            Enter your admin passkey to view, track, and export verified Direct Mail QR scans and form submissions.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              fetchLeads(keyInput.trim());
            }}
            className="space-y-4"
          >
            <input
              type="password"
              required
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
              placeholder="Enter admin passkey..."
              className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-600"
            />
            {authError && <p className="text-xs font-semibold text-rose-600">{authError}</p>}
            <button
              type="submit"
              disabled={loading || !keyInput.trim()}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-display font-bold shadow-md hover:brightness-110 transition-all cursor-pointer disabled:opacity-50"
            >
              {loading ? 'Unlocking...' : 'Unlock Lead CRM'}
            </button>
          </form>
        </div>
      </main>
    );
  }

  const qrLeadsCount = leads.filter(
    (l) => l.channel === 'direct_mail_qr' || l.id.startsWith('rescue_') || (l.notes || '').includes('[NOD PRIVATE DEAL]')
  ).length;
  const voiceLeadsCount = leads.filter(
    (l) => l.channel === 'voice_ai_cap' || l.channel === 'voice_chat_ultravox' || l.id.startsWith('voice_')
  ).length;
  const calcLeadsCount = leads.filter(
    (l) => l.channel === 'calculator_breakdown' || l.id.startsWith('calc_')
  ).length;
  const hotCount = filteredLeads.filter((l) => l.status === 'qualified' || (l.score || 0) >= 90).length;

  return (
    <main className="min-h-screen bg-[#F8FAFC] text-slate-900 pb-28">
      {/* Dark Executive Header */}
      <section className="bg-[#060B16] text-white border-b border-white/10 py-10">
        <div className="container max-w-6xl mx-auto px-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-emerald-300 bg-emerald-500/10 border border-emerald-400/25 px-3 py-1 rounded-full mb-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Live Supabase CRM • Auto-Saved True Leads
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight">
              Capital Bridge True Leads Pipeline
            </h1>
            <p className="text-slate-300 text-sm mt-1">
              Every real QR scan, option click, and Confidential Review submission is automatically captured and deduplicated.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={handleBackfillTodayLeads}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white transition-all cursor-pointer"
            >
              <CheckCircle className="w-4 h-4 text-emerald-400" />
              <span>Sync First 3 Leads</span>
            </button>
            <button
              onClick={() => fetchLeads(adminKey)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white transition-all cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
            <button
              onClick={exportToCSV}
              disabled={filteredLeads.length === 0}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:brightness-110 text-xs font-bold text-white shadow-md transition-all cursor-pointer disabled:opacity-40"
            >
              <Download className="w-4 h-4" />
              <span>Export CSV ({filteredLeads.length})</span>
            </button>
          </div>
        </div>
      </section>

      <div className="container max-w-6xl mx-auto px-4 py-8 space-y-6">
        {/* ⚡ Instant Live-Call / Cold-Text Underwriting Dossier Lookup for Erol */}
        <div className="rounded-3xl bg-white border border-blue-200 shadow-[0_14px_40px_-18px_rgba(37,99,235,0.18)] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-blue-700 bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-full mb-1">
                Live Call &amp; Text Instant Lookup • All 958 Properties
              </div>
              <h2 className="font-display text-xl font-extrabold text-slate-900">
                Pull &amp; Send Full Underwriting Dossier to Erol
              </h2>
            </div>
          </div>

          <form onSubmit={handleDossierSearch} className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={dossierQuery}
                onChange={(e) => setDossierQuery(e.target.value)}
                placeholder="Type street address, owner last name, or APN (e.g. 14113 reis, Rubio, 8156-022-009)..."
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-600 focus:bg-white"
              />
            </div>
            <button
              type="submit"
              disabled={searchingDossier || dossierQuery.trim().length < 2}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:brightness-110 text-white font-display font-bold text-sm shadow-sm transition-all cursor-pointer disabled:opacity-50 whitespace-nowrap"
            >
              {searchingDossier ? 'Searching...' : 'Pull Dossier'}
            </button>
          </form>

          {dispatchNotice && (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold">
              {dispatchNotice}
            </div>
          )}

          {dossierResults.length > 0 && (
            <div className="space-y-4 pt-2 border-t border-slate-100">
              <div className="grid sm:grid-cols-3 gap-2.5">
                <select
                  value={callerChannel}
                  onChange={(e) => setCallerChannel(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs font-semibold text-slate-800"
                >
                  <option value="INBOUND PHONE CALL (FREEDOMVOICE)">Inbound Phone Call (FreedomVoice)</option>
                  <option value="INBOUND TEXT SMS ((949) 614-6360)">Inbound Text SMS ((949) 614-6360)</option>
                  <option value="VOICEMAIL CALLBACK">Voicemail Callback</option>
                </select>
                <input
                  type="tel"
                  value={callerPhoneInput}
                  onChange={(e) => setCallerPhoneInput(e.target.value)}
                  placeholder="Caller phone # (optional)"
                  className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900"
                />
                <input
                  type="text"
                  value={callerNoteInput}
                  onChange={(e) => setCallerNoteInput(e.target.value)}
                  placeholder="Quick call note (optional)"
                  className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900"
                />
              </div>

              {dossierResults.map((item) => (
                <div
                  key={item.dossier.slug}
                  className="rounded-2xl bg-slate-50 border border-slate-200 p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="font-display text-lg font-extrabold text-slate-900">
                        {item.dossier.propertyAddress}
                      </div>
                      <div className="text-xs font-semibold text-slate-600 mt-0.5">
                        Owners: <span className="text-slate-900">{item.dossier.recordedOwners}</span> •{' '}
                        {item.dossier.ownerOccupied ? 'Owner-Occupied' : 'Non-Owner'} • APN {item.dossier.apn}
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleCopyDossier(item)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-xs font-bold text-slate-800 transition-colors cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>{copiedSlug === item.dossier.slug ? 'Copied!' : 'Copy for Text'}</span>
                      </button>
                      <button
                        type="button"
                        disabled={dispatchingSlug === item.dossier.slug}
                        onClick={() => handleSendDossierToErol(item)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-xs font-bold text-white shadow-sm transition-colors cursor-pointer disabled:opacity-50"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>
                          {dispatchingSlug === item.dossier.slug
                            ? 'Sending...'
                            : 'Email + Telegram to Erol & Save'}
                        </span>
                      </button>
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
                    <div className="bg-white rounded-xl p-3 border border-slate-200">
                      <div className="text-slate-500 font-semibold">Valuation &amp; Equity</div>
                      <div className="font-mono font-bold text-emerald-700 mt-0.5">
                        ~${Math.round(item.dossier.protectedEquity / 1000).toLocaleString()}K ({item.dossier.equityPercent}%)
                      </div>
                      <div className="text-slate-600">
                        Val ~${Math.round(item.dossier.estimatedValue / 1000).toLocaleString()}K • {item.dossier.ltvPercent}% LTV
                      </div>
                    </div>
                    <div className="bg-white rounded-xl p-3 border border-slate-200">
                      <div className="text-slate-500 font-semibold">1st Mortgage</div>
                      <div className="font-mono font-bold text-slate-900 mt-0.5">
                        {item.dossier.firstLien
                          ? `$${item.dossier.firstLien.amount.toLocaleString()} @ ${item.dossier.firstLien.rate}%`
                          : 'None'}
                      </div>
                      <div className="text-slate-600 truncate">
                        {item.dossier.firstLien?.lender || 'Recorded Lender'}
                        {item.dossier.firstLien?.docNumber ? ` • Doc ${item.dossier.firstLien.docNumber}` : ''}
                      </div>
                    </div>
                    <div className="bg-white rounded-xl p-3 border border-slate-200">
                      <div className="text-slate-500 font-semibold">2nd Lien</div>
                      <div className="font-mono font-bold text-slate-900 mt-0.5">
                        {item.dossier.secondLien
                          ? `$${item.dossier.secondLien.amount.toLocaleString()} @ ${item.dossier.secondLien.rate}%`
                          : 'None Recorded'}
                      </div>
                      <div className="text-slate-600 truncate">
                        {item.dossier.secondLien?.lender || '—'}
                      </div>
                    </div>
                    <div className="bg-white rounded-xl p-3 border border-slate-200">
                      <div className="text-slate-500 font-semibold">Property Taxes</div>
                      <div
                        className={`font-bold mt-0.5 ${
                          item.dossier.taxesDelinquent ? 'text-rose-700' : 'text-emerald-700'
                        }`}
                      >
                        {item.dossier.taxesDelinquent
                          ? `DELINQUENT (${item.dossier.delinquentTaxYear || 'Yes'})`
                          : 'Paid Current'}
                      </div>
                      <div className="text-slate-600">${item.dossier.annualTaxes.toLocaleString()}/yr</div>
                    </div>
                  </div>

                  {item.alerts.length > 0 && (
                    <div className="space-y-2">
                      {item.alerts.map((a, idx) => (
                        <div
                          key={idx}
                          className={`p-3 rounded-xl border text-xs leading-relaxed ${
                            a.severity === 'critical'
                              ? 'bg-rose-50 border-rose-200 text-rose-950'
                              : 'bg-emerald-50 border-emerald-200 text-emerald-950'
                          }`}
                        >
                          <div className="font-bold flex items-center gap-1.5 mb-0.5">
                            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                            <span>{a.title}</span>
                          </div>
                          <div>{a.detail}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Stats & Channel Filter */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex items-center bg-white p-1.5 rounded-2xl border border-slate-200 shadow-sm">
            <button
              onClick={() => setChannelFilter('direct_mail_qr')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                channelFilter === 'direct_mail_qr'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Direct Mail QR Leads ({qrLeadsCount})
            </button>
            <button
              onClick={() => setChannelFilter('voice_ai')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                channelFilter === 'voice_ai'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Cap Voice AI ({voiceLeadsCount})
            </button>
            <button
              onClick={() => setChannelFilter('calculator')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                channelFilter === 'calculator'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Calculator Emails ({calcLeadsCount})
            </button>
            <button
              onClick={() => setChannelFilter('call_queue')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                channelFilter === 'call_queue'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-emerald-700 hover:text-emerald-900'
              }`}
            >
              Phone Outreach Queue (338)
            </button>
            <button
              onClick={() => setChannelFilter('all')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                channelFilter === 'all'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Website Leads ({leads.length})
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {['all', 'qualified', 'follow_up', 'new', 'closed_won'].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                  statusFilter === st
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'
                }`}
              >
                {st === 'all'
                  ? `All (${filteredLeads.length})`
                  : st === 'qualified'
                  ? `Hot / Qualified (${hotCount})`
                  : st.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>

        {/* Leads List / Phone Outreach Queue */}
        {channelFilter === 'call_queue' ? (
          <AdminCallQueue
            adminKey={adminKey}
            onOutreachLogged={() => void fetchLeads(adminKey)}
            onDraftEmail={openFollowUpComposer}
          />
        ) : filteredLeads.length === 0 ? (
          <div className="rounded-3xl bg-white border border-slate-200 p-12 text-center shadow-sm">
            <Clock className="w-10 h-10 text-slate-400 mx-auto mb-3" />
            <h2 className="font-display text-lg font-bold text-slate-900 mb-1">No matching leads yet</h2>
            <p className="text-sm text-slate-600">
              Click <strong>Sync Betty &amp; Victoria</strong> above to log today&apos;s two Day-1 leads, or switch to All Website Leads.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredLeads.map((lead) => {
              const meta = lead.currentMortgageInfo || {};
              const cleanEmail =
                lead.email && lead.email !== 'pending-contact@capitalbridgesolutions.com'
                  ? lead.email
                  : '';
              const statusObj = STATUS_OPTIONS.find((s) => s.value === lead.status) || STATUS_OPTIONS[2];

              return (
                <div
                  key={lead.id}
                  className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm hover:border-blue-300 transition-all"
                >
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                    <div className="space-y-2 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${statusObj.color}`}>
                          {statusObj.label}
                        </span>
                        {lead.score && (
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-slate-100 text-slate-800 border border-slate-200">
                            Score {lead.score}
                          </span>
                        )}
                        {meta.formSubmitted && (
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                            Form Submitted
                          </span>
                        )}
                        {meta.postgridSecondTouch?.letterId && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-800 border border-indigo-200">
                            <span>
                              2nd Letter ({meta.postgridSecondTouch.mode === 'live' ? 'USPS Live' : 'Test Proof'})
                            </span>
                            {meta.postgridSecondTouch.pdfUrl && (
                              <a
                                href={meta.postgridSecondTouch.pdfUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="underline hover:text-indigo-950 ml-1"
                              >
                                PDF
                              </a>
                            )}
                          </span>
                        )}
                        {meta.apn && (
                          <span className="text-xs font-mono text-slate-500">APN: {meta.apn}</span>
                        )}
                        <span className="text-xs text-slate-400">
                          Updated {new Date(lead.updatedAt || lead.createdAt).toLocaleString()}
                        </span>
                      </div>

                      <h3 className="font-display text-xl font-extrabold text-slate-900">
                        {lead.name}
                      </h3>

                      {lead.address && (
                        <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-700">
                          <MapPin className="w-4 h-4 text-blue-600 shrink-0" />
                          <span>{lead.address}</span>
                        </div>
                      )}

                      {/* Equity & Lien Summary Pills */}
                      {(meta.protectedEquity || meta.firstLien) && (
                        <div className="flex flex-wrap gap-2 pt-1 text-xs">
                          {meta.protectedEquity && (
                            <span className="px-3 py-1 rounded-xl bg-emerald-50 border border-emerald-200 font-semibold text-emerald-800">
                              Equity: ${Math.round(meta.protectedEquity / 1000).toLocaleString()}K ({meta.equityPercent}%)
                            </span>
                          )}
                          {meta.firstLien && (
                            <span className="px-3 py-1 rounded-xl bg-slate-100 border border-slate-200 font-medium text-slate-800">
                              1st: ${Number(meta.firstLien.amount).toLocaleString()} @ {meta.firstLien.rate}%
                              {meta.firstLien.lender ? ` (${meta.firstLien.lender})` : ''}
                            </span>
                          )}
                          {meta.secondLien && (
                            <span className="px-3 py-1 rounded-xl bg-amber-50 border border-amber-200 font-medium text-amber-900">
                              2nd: ${Number(meta.secondLien.amount).toLocaleString()} @ {meta.secondLien.rate}%
                            </span>
                          )}
                          {meta.selectedOption && (
                            <span className="px-3 py-1 rounded-xl bg-blue-50 border border-blue-200 font-bold text-blue-800">
                              Selected: {meta.selectedOption}
                            </span>
                          )}
                        </div>
                      )}

                      {/* Contact Row */}
                      <div className="flex flex-wrap items-center gap-4 pt-1 text-sm">
                        {lead.phone ? (
                          <a
                            href={`tel:${lead.phone}`}
                            className="inline-flex items-center gap-1.5 font-mono font-bold text-blue-700 hover:underline"
                          >
                            <Phone className="w-4 h-4" />
                            <span>{lead.phone}</span>
                          </a>
                        ) : (
                          <span className="text-xs text-slate-400">Phone pending skip-trace / form</span>
                        )}
                        {cleanEmail && (
                          <a
                            href={`mailto:${cleanEmail}`}
                            className="inline-flex items-center gap-1.5 font-medium text-slate-700 hover:text-blue-700"
                          >
                            <Mail className="w-4 h-4" />
                            <span>{cleanEmail}</span>
                          </a>
                        )}
                      </div>

                      {lead.notes && (
                        <div className="mt-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-700 whitespace-pre-line font-mono leading-relaxed max-h-36 overflow-y-auto">
                          {lead.notes}
                        </div>
                      )}
                    </div>

                    {/* Right Action Controls */}
                    <div className="flex flex-row lg:flex-col items-center lg:items-end gap-2.5 shrink-0">
                      <select
                        value={lead.status}
                        disabled={savingId === lead.id}
                        onChange={(e) => handleStatusChange(lead.id, e.target.value)}
                        className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs font-bold text-slate-800 focus:outline-none focus:border-blue-600 cursor-pointer"
                      >
                        {STATUS_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        onClick={() =>
                          openFollowUpComposer({
                            leadId: lead.id,
                            name: lead.name,
                            email: cleanEmail,
                            address: lead.address,
                            rescueSlug: meta.rescueSlug,
                            firstLienRate: meta.firstLien?.rate ? Number(meta.firstLien.rate) : undefined,
                            protectedEquity: meta.protectedEquity ? Number(meta.protectedEquity) : undefined,
                          })
                        }
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-xs font-bold text-white shadow-sm transition-colors cursor-pointer"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        <span>Draft Follow-Up Email</span>
                      </button>

                      {(lead.address || meta.rescueSlug) && (
                        <button
                          type="button"
                          onClick={() =>
                            openPostGridComposer({
                              leadId: lead.id,
                              name: lead.name,
                              address: lead.address,
                              rescueSlug: meta.rescueSlug,
                              firstLienRate: meta.firstLien?.rate ? Number(meta.firstLien.rate) : undefined,
                              protectedEquity: meta.protectedEquity ? Number(meta.protectedEquity) : undefined,
                            })
                          }
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-xs font-bold text-white shadow-sm transition-colors cursor-pointer"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>
                            {meta.postgridSecondTouch?.letterId
                              ? 'Mail Another Letter (PostGrid)'
                              : 'Mail 2nd-Touch Letter (PostGrid)'}
                          </span>
                        </button>
                      )}

                      {meta.rescueSlug && (
                        <a
                          href={`/rescue/${meta.rescueSlug}?partner=1`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-200 text-xs font-bold text-blue-700 transition-colors"
                        >
                          <span>Open Private Deal</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 1-Click Editable Warm Follow-Up Email Modal */}
      {emailModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Draft Warm Follow-Up Email"
        >
          <div className="w-full max-w-2xl rounded-3xl bg-white border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
            <div className="bg-[#060B16] text-white px-6 py-4 flex items-center justify-between">
              <div>
                <div className="text-[11px] font-mono uppercase tracking-wider text-emerald-300">
                  From: Erol Senel • info@capitalbridgesolutions.com
                </div>
                <h2 className="font-display text-lg font-extrabold">
                  Warm Follow-Up Email — {emailLeadName}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setEmailModalOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                aria-label="Close email composer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 overflow-y-auto flex-1">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                  To (Homeowner Email)
                </label>
                <input
                  type="email"
                  value={emailTo}
                  onChange={(e) => setEmailTo(e.target.value)}
                  placeholder="Enter homeowner email (e.g. from filing or skip-trace)"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Subject Line (Clear & Personal)
                </label>
                <input
                  type="text"
                  value={emailSubject}
                  onChange={(e) => setEmailSubject(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm font-semibold text-slate-900 focus:outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Editable Email Message
                  </label>
                  <span className="text-[11px] text-slate-400">
                    Never mentions QR tracking • Team auto-BCC&apos;d on live send
                  </span>
                </div>
                <textarea
                  rows={12}
                  value={emailBody}
                  onChange={(e) => setEmailBody(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-800 leading-relaxed focus:outline-none focus:border-blue-600 font-sans"
                />
              </div>

              {emailStatus && (
                <div
                  className={`p-3.5 rounded-xl text-xs font-semibold border ${
                    emailStatus.type === 'success'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : 'bg-rose-50 border-rose-200 text-rose-700'
                  }`}
                >
                  {emailStatus.text}
                </div>
              )}
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                disabled={sendingEmailMode !== null || !emailSubject.trim() || !emailBody.trim()}
                onClick={() => handleSendFollowUpEmail('test')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-xs font-bold text-slate-800 disabled:opacity-50 transition-colors cursor-pointer"
              >
                <Mail className="w-4 h-4 text-blue-600" />
                <span>
                  {sendingEmailMode === 'test' ? 'Sending Preview...' : 'Send Test Preview to Us'}
                </span>
              </button>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setEmailModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={
                    sendingEmailMode !== null ||
                    !emailTo.trim() ||
                    !emailSubject.trim() ||
                    !emailBody.trim()
                  }
                  onClick={() => handleSendFollowUpEmail('live')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm disabled:opacity-50 transition-colors cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>
                    {sendingEmailMode === 'live'
                      ? 'Sending Live...'
                      : 'Send Live from info@capitalbridgesolutions.com'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 1-Click Editable PostGrid 2nd-Touch Physical Letter Modal */}
      {pgModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Send 2nd-Touch Physical Letter via PostGrid"
        >
          <div className="w-full max-w-2xl rounded-3xl bg-white border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
            <div className="bg-[#060B16] text-white px-6 py-4 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider ${
                      pgMode === 'live'
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                        : 'bg-amber-500/20 text-amber-300 border border-amber-400/30'
                    }`}
                  >
                    {pgMode === 'live' ? 'POSTGRID LIVE USPS FIRST-CLASS' : 'POSTGRID TEST SANDBOX ($0 PROOF)'}
                  </span>
                </div>
                <h2 className="font-display text-lg font-extrabold">
                  2nd-Touch Physical Follow-Up Letter — {pgRecipientName}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setPgModalOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                aria-label="Close PostGrid composer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 overflow-y-auto flex-1">
              {pgLoadingDraft ? (
                <div className="py-12 text-center text-sm text-slate-500">
                  Loading verified mailing address &amp; drafting discreet follow-up letter...
                </div>
              ) : (
                <>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                        Recipient Name
                      </label>
                      <input
                        type="text"
                        value={pgRecipientName}
                        onChange={(e) => setPgRecipientName(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-indigo-600"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                        Mailing Street Address
                      </label>
                      <input
                        type="text"
                        value={pgAddress1}
                        onChange={(e) => setPgAddress1(e.target.value)}
                        placeholder="123 Main St"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-indigo-600"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-6 gap-3">
                    <div className="col-span-3">
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                        City
                      </label>
                      <input
                        type="text"
                        value={pgCity}
                        onChange={(e) => setPgCity(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-indigo-600"
                      />
                    </div>
                    <div className="col-span-1">
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                        State
                      </label>
                      <input
                        type="text"
                        value={pgState}
                        onChange={(e) => setPgState(e.target.value.toUpperCase())}
                        maxLength={2}
                        className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-indigo-600"
                      />
                    </div>
                    <div className="col-span-2">
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                        ZIP Code
                      </label>
                      <input
                        type="text"
                        value={pgZip}
                        onChange={(e) => setPgZip(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-indigo-600"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Editable Letter Body (Includes CBS Letterhead + Private QR Code)
                      </label>
                      <span className="text-[11px] text-slate-400">
                        Plain window envelope • Never mentions QR tracking
                      </span>
                    </div>
                    <textarea
                      rows={11}
                      value={pgBody}
                      onChange={(e) => setPgBody(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-800 leading-relaxed focus:outline-none focus:border-indigo-600 font-sans"
                    />
                  </div>

                  {pgResult && (
                    <div
                      className={`p-4 rounded-xl text-xs font-semibold border space-y-2 ${
                        pgResult.type === 'success'
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                          : 'bg-rose-50 border-rose-200 text-rose-700'
                      }`}
                    >
                      <p>{pgResult.text}</p>
                      {pgResult.pdfUrl && (
                        <a
                          href={pgResult.pdfUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold"
                        >
                          <span>View Rendered USPS Letter PDF Proof</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <span className="text-[11px] text-slate-500">
                Return Address: Capital Bridge Solutions • Campbell, CA 95008
              </span>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setPgModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  disabled={
                    pgSending ||
                    pgLoadingDraft ||
                    !pgAddress1.trim() ||
                    !pgCity.trim() ||
                    !pgZip.trim() ||
                    !pgBody.trim()
                  }
                  onClick={handleSendPostGridLetter}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm disabled:opacity-50 transition-colors cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>
                    {pgSending
                      ? 'Submitting to PostGrid...'
                      : pgMode === 'live'
                      ? 'Mail Live USPS Letter'
                      : 'Generate Free PostGrid Test Letter & PDF Proof'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
