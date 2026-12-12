/**
 * Admin Zero-Cost Warm Call / Text Outreach Queue API
 *
 * Ranks all real LA & Riverside direct-mail owners who already have a verified
 * phone number on file (338 owners in Batch #1) by Equity + Low-Rate 1st Lien
 * + Underwriting Urgency (Unlock/Hometap HEA, Delinquent Taxes, Private 1st).
 *
 * - GET  /api/admin/call-queue -> returns ranked phone outreach queue + CRM status
 * - POST /api/admin/call-queue -> logs 1-click manual outreach (called / voicemail / texted / dnc)
 *                                 directly into Supabase Lead CRM
 */

import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { createClient } from '@supabase/supabase-js';
import {
  getPrivateDossiers,
  findDossierBySlug,
  analyzeDossierAlerts,
  PrivateRescueDossier,
  DossierAlert,
} from '@/lib/rescueDossier';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://jubvoulgtndbgsipyfgt.supabase.co';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

const DEMO_SLUGS = new Set<string>(['31935-coast-hwy']);

function getSupabase() {
  if (!supabaseKey || supabaseKey === 'dummy-key-for-build-stage') return null;
  return createClient(supabaseUrl, supabaseKey);
}

function isAuthorized(req: NextRequest): boolean {
  const authHeader = req.headers.get('authorization');
  const adminKey = req.headers.get('x-admin-key');
  const validSecrets = [
    process.env.ADMIN_API_KEY,
    process.env.CRON_SECRET,
    process.env.MARKETING_APPROVAL_SECRET,
  ].filter(Boolean) as string[];

  if (validSecrets.length === 0) return false;
  return validSecrets.some(
    (secret) => adminKey === secret || authHeader === `Bearer ${secret}`
  );
}

function extractValidPhone(raw: unknown): string | null {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (/not listed|n\/a|on file|none/i.test(trimmed)) return null;
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 11) return null;
  const ten = digits.length === 11 && digits.startsWith('1') ? digits.slice(1) : digits;
  if (ten.length !== 10) return null;
  return `(${ten.slice(0, 3)}) ${ten.slice(3, 6)}-${ten.slice(6)}`;
}

function computePriorityScore(
  d: PrivateRescueDossier,
  alerts: DossierAlert[]
): { score: number; tier: 'S-Tier' | 'A-Tier' | 'B-Tier' } {
  let score = 15;

  // Protected equity weight
  if (d.protectedEquity >= 750_000) score += 30;
  else if (d.protectedEquity >= 400_000) score += 23;
  else if (d.protectedEquity >= 250_000) score += 16;
  else if (d.protectedEquity >= 150_000) score += 9;

  // Irreplaceable low-rate 1st mortgage lock-in
  const rate = d.firstLien?.rate || 0;
  if (rate > 0 && rate <= 3.5) score += 25;
  else if (rate > 0 && rate <= 4.5) score += 18;
  else if (rate > 0 && rate <= 5.25) score += 10;

  // Critical underwriting urgency (HEA / Delinquent Taxes / Private 1st / Aging 2nd)
  const criticalCount = alerts.filter((a) => a.severity === 'critical').length;
  if (criticalCount >= 1) score += 20;
  if (criticalCount >= 2) score += 8;

  // Low combined LTV headroom
  if (d.ltvPercent > 0 && d.ltvPercent <= 40) score += 8;

  const clamped = Math.min(100, score);
  const tier: 'S-Tier' | 'A-Tier' | 'B-Tier' =
    clamped >= 70 ? 'S-Tier' : clamped >= 50 ? 'A-Tier' : 'B-Tier';

  return { score: clamped, tier };
}

function loadPublicLeadContacts(): Map<string, { phone: string | null; email: string | null }> {
  const map = new Map<string, { phone: string | null; email: string | null }>();
  const p = path.join(process.cwd(), 'config', 'rescue-leads.json');
  if (!fs.existsSync(p)) return map;
  try {
    const arr = JSON.parse(fs.readFileSync(p, 'utf8'));
    for (const row of arr) {
      const phone = extractValidPhone(row.uncoveredPhone);
      const email =
        typeof row.uncoveredEmail === 'string' &&
        row.uncoveredEmail.includes('@') &&
        !row.uncoveredEmail.includes('pending')
          ? row.uncoveredEmail.trim()
          : null;
      map.set(String(row.id), { phone, email });
    }
  } catch {
    // ignore
  }
  return map;
}

export async function GET(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const dossiers = getPrivateDossiers();
    const publicContacts = loadPublicLeadContacts();

    // Load existing Supabase CRM statuses for rescue_ leads so contacted owners are clearly tagged
    const crmBySlug = new Map<
      string,
      { status: string; notes: string; updatedAt: string; email?: string }
    >();
    const supabase = getSupabase();
    if (supabase) {
      const { data: crmRows } = await supabase
        .from('Lead')
        .select('id, status, notes, updatedAt, email, currentMortgageInfo')
        .or('id.like.rescue_%,channel.eq.direct_mail_qr')
        .limit(1000);

      for (const r of crmRows || []) {
        const slug =
          (r.currentMortgageInfo as Record<string, any>)?.rescueSlug ||
          (String(r.id || '').startsWith('rescue_') ? String(r.id).replace(/^rescue_/, '') : '');
        if (slug) {
          crmBySlug.set(slug, {
            status: r.status || 'follow_up',
            notes: String(r.notes || ''),
            updatedAt: String(r.updatedAt || ''),
            email: r.email || undefined,
          });
        }
      }
    }

    const queue = [];

    for (const d of dossiers) {
      if (DEMO_SLUGS.has(d.slug)) continue;

      const pub = publicContacts.get(d.slug);
      const phone = extractValidPhone(d.filingPhone) || pub?.phone || null;
      if (!phone) continue;

      const alerts = analyzeDossierAlerts(d);
      const { score, tier } = computePriorityScore(d, alerts);
      const crm = crmBySlug.get(d.slug);

      const cleanEmail =
        (crm?.email && !crm.email.includes('pending-contact@') && !crm.email.includes('voice-pending@')
          ? crm.email
          : null) ||
        pub?.email ||
        null;

      const contacted = Boolean(
        crm &&
          (crm.status === 'closed_won' ||
            crm.status === 'disqualified' ||
            /OUTREACH LOGGED|DIRECT INBOUND CALL|FOLLOW-UP EMAIL SENT|SUBMITTED FORM/i.test(
              crm.notes
            ))
      );

      queue.push({
        slug: d.slug,
        owner: d.formattedOwner || d.recordedOwners,
        recordedOwners: d.recordedOwners,
        phone,
        email: cleanEmail,
        county: d.county,
        apn: d.apn,
        propertyAddress: d.propertyAddress,
        ownerOccupied: d.ownerOccupied,
        estimatedValue: d.estimatedValue,
        totalDebt: d.totalDebt,
        protectedEquity: d.protectedEquity,
        equityPercent: d.equityPercent,
        ltvPercent: d.ltvPercent,
        taxesDelinquent: d.taxesDelinquent,
        delinquentTaxYear: d.delinquentTaxYear,
        firstLien: d.firstLien
          ? {
              amount: d.firstLien.amount,
              rate: d.firstLien.rate,
              lender: d.firstLien.lender,
              lenderType: d.firstLien.lenderType,
            }
          : null,
        secondLien: d.secondLien
          ? {
              amount: d.secondLien.amount,
              rate: d.secondLien.rate,
              lender: d.secondLien.lender,
              loanType: d.secondLien.loanType,
            }
          : null,
        alerts,
        hasCriticalAlert: alerts.some((a) => a.severity === 'critical'),
        priorityScore: score,
        tier,
        contacted,
        crmStatus: crm?.status || null,
        lastUpdated: crm?.updatedAt || null,
      });
    }

    queue.sort((a, b) => {
      if (b.priorityScore !== a.priorityScore) return b.priorityScore - a.priorityScore;
      return b.protectedEquity - a.protectedEquity;
    });

    const summary = {
      total: queue.length,
      sTierCount: queue.filter((q) => q.tier === 'S-Tier').length,
      criticalAlertCount: queue.filter((q) => q.hasCriticalAlert).length,
      lowRateCount: queue.filter((q) => q.firstLien && q.firstLien.rate > 0 && q.firstLien.rate <= 4.5).length,
      highEquityCount: queue.filter((q) => q.protectedEquity >= 400_000).length,
      contactedCount: queue.filter((q) => q.contacted).length,
    };

    return NextResponse.json({ ok: true, summary, queue });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to build call queue';
    console.error('[Admin Call Queue] GET error:', err);
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const slug = typeof body?.slug === 'string' ? body.slug.trim() : '';
    const outcome = typeof body?.outcome === 'string' ? body.outcome.trim().toLowerCase() : 'called';
    const customNote = typeof body?.note === 'string' ? body.note.trim() : '';

    if (!slug) {
      return NextResponse.json({ error: 'Property slug is required' }, { status: 400 });
    }

    const dossier = findDossierBySlug(slug);
    if (!dossier) {
      return NextResponse.json({ error: 'Property dossier not found' }, { status: 404 });
    }

    const publicContacts = loadPublicLeadContacts();
    const phone =
      extractValidPhone(dossier.filingPhone) || publicContacts.get(slug)?.phone || 'Not provided';
    const email = publicContacts.get(slug)?.email || 'pending-contact@capitalbridgesolutions.com';

    const supabase = getSupabase();
    if (!supabase) {
      return NextResponse.json({ error: 'Supabase not configured' }, { status: 500 });
    }

    const deterministicId = `rescue_${dossier.slug}`;
    const nowIso = new Date().toISOString();

    const labelMap: Record<string, string> = {
      called: 'MANUAL CALL ATTEMPTED',
      voicemail: 'VOICEMAIL LEFT',
      texted: 'MANUAL 1-TO-1 TEXT SENT',
      spoke: 'SPOKE WITH OWNER (HOT)',
      dnc: 'DO NOT CONTACT / OPTED OUT',
    };
    const actionLabel = labelMap[outcome] || 'OUTREACH LOGGED';
    const logLine = `[${nowIso}] OUTREACH LOGGED: ${actionLabel}${
      customNote ? ` — ${customNote}` : ''
    }`;

    const { data: existing } = await supabase
      .from('Lead')
      .select('*')
      .eq('id', deterministicId)
      .maybeSingle();

    const nextStatus =
      outcome === 'dnc'
        ? 'disqualified'
        : outcome === 'spoke'
        ? 'qualified'
        : existing?.status && ['qualified', 'closed_won'].includes(existing.status)
        ? existing.status
        : 'follow_up';

    const mergedNotes = existing?.notes ? `${existing.notes}\n${logLine}` : `[NOD PRIVATE DEAL]\n${logLine}`;

    const mergedMeta = {
      ...((existing?.currentMortgageInfo as Record<string, any>) || {}),
      rescueSlug: dossier.slug,
      apn: dossier.apn,
      county: dossier.county,
      ownerOccupied: dossier.ownerOccupied,
      estimatedValue: dossier.estimatedValue,
      protectedEquity: dossier.protectedEquity,
      equityPercent: dossier.equityPercent,
      ltvPercent: dossier.ltvPercent,
      firstLien: dossier.firstLien
        ? {
            amount: dossier.firstLien.amount,
            rate: dossier.firstLien.rate,
            lender: dossier.firstLien.lender,
          }
        : null,
      secondLien: dossier.secondLien
        ? {
            amount: dossier.secondLien.amount,
            rate: dossier.secondLien.rate,
            lender: dossier.secondLien.lender,
          }
        : null,
      lastOutreachOutcome: outcome,
      lastOutreachAt: nowIso,
    };

    if (existing) {
      await supabase
        .from('Lead')
        .update({
          phone: existing.phone && existing.phone !== 'Not provided' ? existing.phone : phone,
          status: nextStatus,
          score: outcome === 'spoke' ? 95 : Math.max(Number(existing.score || 0), 75),
          notes: mergedNotes,
          currentMortgageInfo: mergedMeta,
          updatedAt: nowIso,
        })
        .eq('id', deterministicId);
    } else {
      await supabase.from('Lead').insert([
        {
          id: deterministicId,
          name: dossier.formattedOwner || dossier.recordedOwners,
          email,
          phone,
          channel: 'direct_mail_qr',
          productType: 'balloon_refi',
          address: dossier.propertyAddress,
          state: 'CA',
          propertyType: dossier.propertyType || 'Single Family',
          loanAmountRequested: dossier.totalDebt || dossier.firstLien?.amount || null,
          status: nextStatus,
          score: outcome === 'spoke' ? 95 : 75,
          notes: mergedNotes,
          currentMortgageInfo: mergedMeta,
          consentGiven: false,
          createdAt: nowIso,
          updatedAt: nowIso,
        },
      ]);
    }

    return NextResponse.json({
      ok: true,
      id: deterministicId,
      status: nextStatus,
      actionLabel,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to log outreach';
    console.error('[Admin Call Queue] POST error:', err);
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
