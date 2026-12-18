/**
 * Admin 1-Click PostGrid 2nd-Touch Physical Mail Endpoint
 *
 * Allows Erol / Ricardo inside `/admin/leads` to preview, edit, and trigger a
 * discreet, compliant USPS First-Class follow-up letter via PostGrid for any
 * silent QR scanner (zero email or phone required).
 *
 * Automatically detects PostGrid TEST (`test_sk_...`, $0 sandbox + live PDF proof)
 * vs LIVE (`live_sk_...`, real USPS mailing) from `POSTGRID_API_KEY`.
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import {
  getPostGridConfig,
  resolveMailingTarget,
  buildDefaultSecondTouchBody,
  renderSecondTouchLetterHtml,
  sendPostGridLetter,
  splitFullName,
} from '@/lib/postgrid';

export const runtime = 'nodejs';

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://jubvoulgtndbgsipyfgt.supabase.co';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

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
  return validSecrets.some((s) => adminKey === s || authHeader === `Bearer ${s}`);
}

export async function GET(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const cfg = getPostGridConfig();
  return NextResponse.json({
    configured: cfg.configured,
    mode: cfg.mode,
    autoSendEnabled: cfg.autoSendEnabled,
    returnAddress: cfg.returnAddress,
  });
}

export async function POST(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const action: 'draft' | 'send' = body.action === 'send' ? 'send' : 'draft';
    const leadId = String(body.leadId || '').trim();
    const rescueSlug = String(body.rescueSlug || '').trim();
    const fallbackName = String(body.name || '').trim();
    const fallbackAddress = String(body.address || '').trim();

    const cfg = getPostGridConfig();

    const resolved = resolveMailingTarget({
      rescueSlug,
      leadId,
      fallbackName,
      fallbackAddress,
    });

    const defaultBody = buildDefaultSecondTouchBody({
      firstName: resolved.firstName,
      propertyShort: resolved.propertyShort,
      protectedEquity: resolved.protectedEquity || (body.protectedEquity ? Number(body.protectedEquity) : undefined),
      equityPercent: resolved.equityPercent,
      firstLienRate: resolved.firstLienRate || (body.firstLienRate ? Number(body.firstLienRate) : undefined),
    });

    if (action === 'draft') {
      return NextResponse.json({
        ok: true,
        configured: cfg.configured,
        mode: cfg.mode,
        recipientName: resolved.recipientName,
        propertyAddress: resolved.propertyAddress,
        rescueSlug: resolved.rescueSlug,
        mailingAddress: resolved.mailingAddress || {
          firstName: resolved.firstName,
          lastName: '',
          addressLine1: '',
          city: '',
          provinceOrState: 'CA',
          postalOrZip: '',
          countryCode: 'US',
        },
        letterBody: defaultBody,
      });
    }

    // action === 'send'
    const recipientName = String(body.recipientName || resolved.recipientName || '').trim();
    const addressLine1 = String(body.addressLine1 || resolved.mailingAddress?.addressLine1 || '').trim();
    const addressLine2 = String(body.addressLine2 || '').trim();
    const city = String(body.city || resolved.mailingAddress?.city || '').trim();
    const provinceOrState = String(
      body.provinceOrState || resolved.mailingAddress?.provinceOrState || 'CA'
    )
      .trim()
      .toUpperCase();
    const postalOrZip = String(body.postalOrZip || resolved.mailingAddress?.postalOrZip || '').trim();
    const letterBody = String(body.letterBody || defaultBody).trim();
    const propertyAddress = String(body.propertyAddress || resolved.propertyAddress || '').trim();

    if (!addressLine1 || !city || !provinceOrState || !postalOrZip) {
      return NextResponse.json(
        { error: 'Complete mailing address (street, city, state, ZIP) is required.' },
        { status: 400 }
      );
    }

    const { firstName, lastName } = splitFullName(recipientName);

    const html = renderSecondTouchLetterHtml({
      propertyAddress,
      bodyText: letterBody,
      rescueSlug: resolved.rescueSlug || rescueSlug || undefined,
    });

    const result = await sendPostGridLetter({
      to: {
        firstName,
        lastName,
        addressLine1,
        ...(addressLine2 ? { addressLine2 } : {}),
        city,
        provinceOrState,
        postalOrZip,
        countryCode: 'US',
      },
      html,
      description: `CBS 2nd-Touch Follow-Up — ${recipientName} (${resolved.propertyShort})`,
      metadata: {
        leadId: leadId || 'manual',
        rescueSlug: resolved.rescueSlug || rescueSlug || '',
        touch: '2',
        source: 'admin_crm',
      },
    });

    if (!result.ok) {
      return NextResponse.json(
        { ok: false, mode: result.mode, error: result.error || 'PostGrid send failed' },
        { status: 502 }
      );
    }

    // Stamp Supabase Lead CRM so we track delivery & never double-mail
    const supabase = getSupabase();
    if (supabase && leadId) {
      try {
        const { data: existing } = await supabase
          .from('Lead')
          .select('id, notes, currentMortgageInfo, status')
          .eq('id', leadId)
          .maybeSingle();

        if (existing) {
          const nowIso = new Date().toISOString();
          const prevMeta = (existing.currentMortgageInfo || {}) as Record<string, any>;
          const modeLabel = result.mode === 'live' ? 'LIVE USPS' : 'TEST SANDBOX';
          const logLine = `[${nowIso}] POSTGRID 2ND-TOUCH LETTER (${modeLabel}) | ID: ${
            result.letterId
          } | To: ${addressLine1}, ${city}, ${provinceOrState} ${postalOrZip}${
            result.pdfUrl ? ` | Proof: ${result.pdfUrl}` : ''
          }`;

          await supabase
            .from('Lead')
            .update({
              notes: `${existing.notes || ''}\n${logLine}`.trim(),
              status: existing.status === 'new' ? 'contacted' : existing.status,
              currentMortgageInfo: {
                ...prevMeta,
                postgridSecondTouch: {
                  letterId: result.letterId,
                  mode: result.mode,
                  status: result.status,
                  pdfUrl: result.pdfUrl || null,
                  sentAt: nowIso,
                  toAddress: `${addressLine1}, ${city}, ${provinceOrState} ${postalOrZip}`,
                },
              },
              updatedAt: nowIso,
            })
            .eq('id', leadId);
        }
      } catch (dbErr) {
        console.warn('[PostGrid Follow-Up] Non-fatal Supabase stamp warning:', dbErr);
      }
    }

    // Send Telegram notification with clickable PostGrid rendered PDF proof
    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;
    if (botToken && chatId) {
      const tag =
        result.mode === 'live'
          ? '📮 *POSTGRID 2ND-TOUCH LETTER MAILED (LIVE USPS)*'
          : '🧪 *POSTGRID 2ND-TOUCH LETTER CREATED (TEST SANDBOX — $0)*';

      const lines = [
        tag,
        ``,
        `*Recipient:* ${recipientName}`,
        `*Mailed To:* ${addressLine1}, ${city}, ${provinceOrState} ${postalOrZip}`,
        propertyAddress ? `*Property:* ${propertyAddress}` : '',
        `*PostGrid ID:* \`${result.letterId}\``,
        result.pdfUrl ? `📄 [Open Rendered Letter PDF Proof](${result.pdfUrl})` : '',
      ]
        .filter(Boolean)
        .join('\n');

      await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text: lines,
          parse_mode: 'Markdown',
          disable_web_page_preview: true,
        }),
      }).catch(() => {});
    }

    return NextResponse.json({
      ok: true,
      mode: result.mode,
      letterId: result.letterId,
      status: result.status,
      pdfUrl: result.pdfUrl || null,
      expectedDeliveryDate: result.expectedDeliveryDate || null,
    });
  } catch (err: unknown) {
    console.error('[PostGrid Admin Follow-Up] Error:', err);
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Unexpected PostGrid error' },
      { status: 500 }
    );
  }
}
