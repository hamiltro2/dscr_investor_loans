import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import {
  matchDossierFromPayload,
  dispatchErolDossier,
  formatDossierPlainText,
} from '@/lib/rescueDossier';

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://jubvoulgtndbgsipyfgt.supabase.co';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

function isAuthorized(req: NextRequest, bodySecret?: string): boolean {
  const headerKey = req.headers.get('x-admin-key') || req.headers.get('x-webhook-secret');
  const authHeader = req.headers.get('authorization');
  const querySecret = req.nextUrl.searchParams.get('secret');
  const validSecrets = [
    process.env.ADMIN_API_KEY,
    process.env.CRON_SECRET,
    process.env.MARKETING_APPROVAL_SECRET,
    process.env.WEBHOOK_SIGNING_SECRET,
  ].filter(Boolean) as string[];

  if (validSecrets.length === 0) return false;
  return validSecrets.some(
    (s) =>
      headerKey === s ||
      authHeader === `Bearer ${s}` ||
      querySecret === s ||
      bodySecret === s
  );
}

/**
 * Universal Inbound SMS / Voicemail / Phone-Forwarding Dossier Webhook
 * Works with Twilio SMS, FreedomVoice voicemail-to-email forwards (Zapier/Make/Resend),
 * iPhone Shortcuts (on (949) 614-6360), or direct JSON triggers.
 */
export async function POST(req: NextRequest) {
  try {
    const contentType = req.headers.get('content-type') || '';
    let payload: Record<string, any> = {};

    if (contentType.includes('application/x-www-form-urlencoded')) {
      const form = await req.formData();
      form.forEach((v, k) => {
        payload[k] = String(v);
      });
    } else {
      payload = await req.json().catch(() => ({}));
    }

    if (!isAuthorized(req, payload.secret)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const channel = String(payload.channel || (payload.From ? 'INBOUND SMS TEXT' : 'INBOUND CALL / TEXT'));
    const callerPhone = String(payload.phone || payload.callerPhone || payload.From || '').trim();
    const callerName = String(payload.name || payload.callerName || '').trim();
    const callerEmail = String(payload.email || '').trim();
    const address = String(payload.address || '').trim();
    const text = String(payload.text || payload.Body || payload.body || payload.message || payload.subject || '').trim();

    const matched = matchDossierFromPayload({
      slug: payload.slug,
      address,
      name: callerName,
      phone: callerPhone,
      text,
    });

    if (!matched) {
      return NextResponse.json({
        ok: true,
        matched: false,
        message: 'No matching property found in the 958-property dossier database.',
      });
    }

    const result = await dispatchErolDossier(matched, {
      channel,
      callerName: callerName || matched.recordedOwners,
      callerPhone: callerPhone || undefined,
      callerEmail: callerEmail || undefined,
      inboundNotes: text || undefined,
      sendTelegram: true,
    });

    // Also save/upgrade as a Qualified True Lead in Supabase
    if (supabaseKey && supabaseKey !== 'dummy-key-for-build-stage') {
      const supabase = createClient(supabaseUrl, supabaseKey);
      const deterministicId = `rescue_${matched.slug}`;
      const nowIso = new Date().toISOString();
      const logLine = `[${nowIso}] ${channel}${callerPhone ? ` from ${callerPhone}` : ''}${text ? ` | "${text.slice(0, 300)}"` : ''}`;

      const { data: existing } = await supabase
        .from('Lead')
        .select('id, notes, status, score, phone, email, currentMortgageInfo')
        .eq('id', deterministicId)
        .maybeSingle();

      if (existing) {
        await supabase
          .from('Lead')
          .update({
            phone: callerPhone || existing.phone || '',
            email: callerEmail || existing.email,
            status: ['closed_won', 'closed_lost'].includes(existing.status) ? existing.status : 'qualified',
            score: Math.max(Number(existing.score || 0), 96),
            notes: existing.notes ? `${existing.notes}\n${logLine}` : logLine,
            updatedAt: nowIso,
          })
          .eq('id', deterministicId);
      } else {
        const addrMatch = matched.propertyAddress.match(/,\s*([^,]+),\s*([A-Z]{2})\s*(\d{5}(?:-\d{4})?)?/i);
        await supabase.from('Lead').insert([
          {
            id: deterministicId,
            name: callerName || matched.formattedOwner,
            email: callerEmail || 'pending-contact@capitalbridgesolutions.com',
            phone: callerPhone || '',
            channel: 'direct_mail_qr',
            productType: 'balloon_refi',
            address: matched.propertyAddress,
            city: addrMatch?.[1]?.trim() || null,
            state: addrMatch?.[2]?.toUpperCase() || 'CA',
            zip: addrMatch?.[3]?.trim() || null,
            propertyType: matched.propertyType,
            loanAmountRequested: matched.totalDebt || null,
            timeline: 'urgent',
            currentMortgageInfo: {
              rescueSlug: matched.slug,
              apn: matched.apn,
              county: matched.county,
              ownerOccupied: matched.ownerOccupied,
              mailingAddress: matched.mailingAddress,
              estimatedValue: matched.estimatedValue,
              protectedEquity: matched.protectedEquity,
              equityPercent: matched.equityPercent,
              ltvPercent: matched.ltvPercent,
              firstLien: matched.firstLien,
              secondLien: matched.secondLien,
              lastAction: channel,
              lastActivityAt: nowIso,
            },
            notes: logLine,
            score: 96,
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
      matched: true,
      slug: matched.slug,
      propertyAddress: matched.propertyAddress,
      emailed: result.emailed,
      telegrammed: result.telegrammed,
      plainText: formatDossierPlainText(matched, {
        channel,
        callerName: callerName || matched.recordedOwners,
        callerPhone: callerPhone || undefined,
        inboundNotes: text || undefined,
      }),
    });
  } catch (err) {
    console.error('[inbound/dossier] Error:', err);
    return NextResponse.json({ ok: false, error: 'Internal error' }, { status: 500 });
  }
}
