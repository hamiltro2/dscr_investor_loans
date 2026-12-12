import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import {
  searchDossiers,
  findDossierBySlug,
  analyzeDossierAlerts,
  formatDossierPlainText,
  dispatchErolDossier,
} from '@/lib/rescueDossier';

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://jubvoulgtndbgsipyfgt.supabase.co';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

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

/** GET /api/admin/dossier?q=14113+reis — Instant live-call / cold-text lookup across all 958 properties */
export async function GET(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const q = req.nextUrl.searchParams.get('q') || '';
  if (q.trim().length < 2) {
    return NextResponse.json({ results: [] });
  }

  const matches = searchDossiers(q, 6).map((d) => ({
    dossier: d,
    alerts: analyzeDossierAlerts(d),
    plainText: formatDossierPlainText(d),
  }));

  return NextResponse.json({ results: matches });
}

/** POST /api/admin/dossier — 1-Tap Email + Telegram Dossier to Erol & Save as Qualified True Lead */
export async function POST(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const {
      slug,
      channel = 'INBOUND PHONE CALL (FREEDOMVOICE)',
      callerPhone = '',
      callerEmail = '',
      notes = '',
      sendToErol = true,
      saveToCrm = true,
    } = body;

    const dossier = findDossierBySlug(slug);
    if (!dossier) {
      return NextResponse.json({ error: 'Property dossier not found' }, { status: 404 });
    }

    let dispatchResult = { emailed: false, telegrammed: false };
    if (sendToErol) {
      dispatchResult = await dispatchErolDossier(dossier, {
        channel,
        callerName: dossier.recordedOwners,
        callerPhone: callerPhone || undefined,
        callerEmail: callerEmail || undefined,
        inboundNotes: notes || undefined,
        sendTelegram: true,
      });
    }

    if (saveToCrm && supabaseKey && supabaseKey !== 'dummy-key-for-build-stage') {
      const supabase = createClient(supabaseUrl, supabaseKey);
      const deterministicId = `rescue_${dossier.slug}`;
      const nowIso = new Date().toISOString();
      const logLine = `[${nowIso}] ${channel}${callerPhone ? ` | Phone: ${callerPhone}` : ''}${notes ? ` | Notes: ${notes}` : ''}`;

      const { data: existing } = await supabase
        .from('Lead')
        .select('id, notes, status, score, phone, email')
        .eq('id', deterministicId)
        .maybeSingle();

      if (existing) {
        await supabase
          .from('Lead')
          .update({
            phone: callerPhone || existing.phone || '',
            email: callerEmail || existing.email,
            status: ['closed_won', 'closed_lost'].includes(existing.status) ? existing.status : 'qualified',
            score: Math.max(Number(existing.score || 0), 98),
            notes: existing.notes ? `${existing.notes}\n${logLine}` : logLine,
            updatedAt: nowIso,
          })
          .eq('id', deterministicId);
      } else {
        const addrMatch = dossier.propertyAddress.match(/,\s*([^,]+),\s*([A-Z]{2})\s*(\d{5}(?:-\d{4})?)?/i);
        await supabase.from('Lead').insert([
          {
            id: deterministicId,
            name: dossier.formattedOwner,
            email: callerEmail || 'pending-contact@capitalbridgesolutions.com',
            phone: callerPhone || '',
            channel: 'direct_mail_qr',
            productType: 'balloon_refi',
            address: dossier.propertyAddress,
            city: addrMatch?.[1]?.trim() || null,
            state: addrMatch?.[2]?.toUpperCase() || 'CA',
            zip: addrMatch?.[3]?.trim() || null,
            propertyType: dossier.propertyType,
            loanAmountRequested: dossier.totalDebt || null,
            timeline: 'urgent',
            currentMortgageInfo: {
              rescueSlug: dossier.slug,
              apn: dossier.apn,
              county: dossier.county,
              ownerOccupied: dossier.ownerOccupied,
              mailingAddress: dossier.mailingAddress,
              estimatedValue: dossier.estimatedValue,
              protectedEquity: dossier.protectedEquity,
              equityPercent: dossier.equityPercent,
              ltvPercent: dossier.ltvPercent,
              firstLien: dossier.firstLien,
              secondLien: dossier.secondLien,
              lastAction: channel,
              lastActivityAt: nowIso,
            },
            notes: logLine,
            score: 98,
            status: 'qualified',
            consentGiven: true,
            consentAt: nowIso,
            createdAt: nowIso,
            updatedAt: nowIso,
          },
        ]);
      }
    }

    return NextResponse.json({
      ok: true,
      emailed: dispatchResult.emailed,
      telegrammed: dispatchResult.telegrammed,
      plainText: formatDossierPlainText(dossier, {
        channel,
        callerName: dossier.recordedOwners,
        callerPhone: callerPhone || undefined,
        callerEmail: callerEmail || undefined,
        inboundNotes: notes || undefined,
      }),
    });
  } catch (err) {
    console.error('[admin/dossier] Error:', err);
    return NextResponse.json({ error: 'Failed to dispatch dossier' }, { status: 500 });
  }
}
