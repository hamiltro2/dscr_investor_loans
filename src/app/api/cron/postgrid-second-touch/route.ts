/**
 * Automated Daily 10:00 AM PT PostGrid 2nd-Touch Follow-Up Mail Cron (`0 18 * * *` UTC)
 *
 * Identifies real Direct Mail QR scanners who have NOT submitted the form,
 * called in, or already received a 2nd-touch physical letter:
 *   - High-intent (Visit #2+ or simulator interaction): 36h to 14d after scan
 *   - Standard Visit #1 scan: 72h (3 days) to 14d after scan
 *
 * Built-in Safety Switch:
 *   - In PostGrid TEST mode (`test_sk_...`): automatically creates $0 sandbox
 *     letters + rendered PDF proofs so Erol & Ricardo can verify every letter.
 *   - In PostGrid LIVE mode (`live_sk_...`): only auto-mails live USPS postage
 *     when `POSTGRID_AUTO_SEND=true`; otherwise alerts Telegram with a 1-click
 *     review list in `/admin/leads`.
 *
 * Query helpers for testing:
 *   - `?preview=1` -> returns eligible leads JSON without calling PostGrid or stamping DB
 *   - `?forceTest=1&limit=1` -> creates 1 sandbox proof letter against the newest real scanner
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import {
  getPostGridConfig,
  resolveMailingTarget,
  buildDefaultSecondTouchBody,
  renderSecondTouchLetterHtml,
  sendPostGridLetter,
} from '@/lib/postgrid';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://jubvoulgtndbgsipyfgt.supabase.co';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

const INTERNAL_IGNORE_IPS = new Set<string>([
  '24.130.181.96',
  ...(process.env.INTERNAL_IGNORE_IPS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
]);

const DEMO_SLUGS = new Set<string>(['31935-coast-hwy']);

function getSupabase() {
  if (!supabaseKey || supabaseKey === 'dummy-key-for-build-stage') return null;
  return createClient(supabaseUrl, supabaseKey);
}

function isAuthorized(req: NextRequest): boolean {
  const authHeader = req.headers.get('authorization');
  const adminKey = req.headers.get('x-admin-key');
  const ua = (req.headers.get('user-agent') || '').toLowerCase();

  const validSecrets = [
    process.env.CRON_SECRET,
    process.env.ADMIN_API_KEY,
    process.env.MARKETING_APPROVAL_SECRET,
  ].filter(Boolean) as string[];

  if (validSecrets.some((s) => adminKey === s || authHeader === `Bearer ${s}`)) {
    return true;
  }

  if (!process.env.CRON_SECRET && ua.startsWith('vercel-cron/')) {
    return true;
  }

  return false;
}

export async function GET(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const previewOnly = req.nextUrl.searchParams.get('preview') === '1';
  const forceTest = req.nextUrl.searchParams.get('forceTest') === '1';
  const limitParam = Number(req.nextUrl.searchParams.get('limit') || '10');
  const maxBatch = Math.min(25, Math.max(1, Number.isFinite(limitParam) ? limitParam : 10));

  const cfg = getPostGridConfig();
  if (!cfg.configured) {
    return NextResponse.json(
      { ok: false, error: 'POSTGRID_API_KEY is not configured' },
      { status: 500 }
    );
  }

  const supabase = getSupabase();
  if (!supabase) {
    return NextResponse.json({ ok: false, error: 'Supabase not configured' }, { status: 500 });
  }

  try {
    const nowMs = Date.now();
    const lookbackIso = new Date(nowMs - 14 * 24 * 60 * 60 * 1000).toISOString();

    const { data: rows, error } = await supabase
      .from('Lead')
      .select('*')
      .gte('updatedAt', lookbackIso)
      .order('updatedAt', { ascending: false })
      .limit(200);

    if (error) {
      return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
    }

    const candidates: Array<{
      lead: any;
      meta: Record<string, any>;
      hoursAgo: number;
      visitCount: number;
      isHighIntent: boolean;
      resolved: ReturnType<typeof resolveMailingTarget>;
    }> = [];

    for (const lead of rows || []) {
      const isDirectMail =
        lead.channel === 'direct_mail_qr' ||
        String(lead.id || '').startsWith('rescue_') ||
        String(lead.notes || '').includes('[NOD PRIVATE DEAL]');

      if (!isDirectMail) continue;
      if (['closed_won', 'closed_lost', 'disqualified'].includes(lead.status)) continue;

      const meta = (lead.currentMortgageInfo || {}) as Record<string, any>;
      const notes = String(lead.notes || '');

      if (meta.lastIp && INTERNAL_IGNORE_IPS.has(String(meta.lastIp))) continue;
      if (meta.rescueSlug && DEMO_SLUGS.has(String(meta.rescueSlug))) continue;

      // Skip anyone who already engaged directly or already received a 2nd-touch letter
      if (meta.formSubmitted) continue;
      if (/DIRECT INBOUND CALL|SUBMITTED FORM|DO NOT MAIL|OPTED OUT/i.test(notes)) continue;
      if (!forceTest && meta.postgridSecondTouch?.letterId) continue;

      const activityStamp = String(meta.lastActivityAt || lead.updatedAt || lead.createdAt || '');
      const activityMs = Date.parse(activityStamp);
      if (isNaN(activityMs)) continue;

      const hoursAgo = (nowMs - activityMs) / (1000 * 60 * 60);
      const visitCount = Number(meta.visitCount || 1);
      const isHighIntent =
        visitCount >= 2 || meta.lastEventType === 'interaction' || Boolean(meta.selectedOption);

      const minHours = forceTest ? 0 : isHighIntent ? 36 : 72;
      const maxHours = 336; // 14 days
      if (hoursAgo < minHours || hoursAgo > maxHours) continue;

      const resolved = resolveMailingTarget({
        rescueSlug: meta.rescueSlug,
        leadId: lead.id,
        fallbackName: lead.name,
        fallbackAddress: lead.address,
      });

      if (!resolved.mailingAddress?.addressLine1 || !resolved.mailingAddress?.postalOrZip) {
        continue;
      }

      candidates.push({ lead, meta, hoursAgo, visitCount, isHighIntent, resolved });
      if (candidates.length >= maxBatch) break;
    }

    if (previewOnly || candidates.length === 0) {
      return NextResponse.json({
        ok: true,
        mode: cfg.mode,
        autoSendEnabled: cfg.autoSendEnabled,
        previewOnly,
        eligibleCount: candidates.length,
        candidates: candidates.map((c) => ({
          id: c.lead.id,
          name: c.resolved.recipientName,
          propertyAddress: c.resolved.propertyAddress,
          mailingAddress: c.resolved.mailingAddress,
          hoursAgo: Math.round(c.hoursAgo),
          visitCount: c.visitCount,
          isHighIntent: c.isHighIntent,
        })),
      });
    }

    // If LIVE key is installed but POSTGRID_AUTO_SEND !== 'true', notify Telegram for 1-click manual approval
    if (cfg.mode === 'live' && !cfg.autoSendEnabled) {
      const botToken = process.env.TELEGRAM_BOT_TOKEN;
      const chatId = process.env.TELEGRAM_CHAT_ID;
      if (botToken && chatId) {
        const list = candidates
          .map(
            (c, i) =>
              `${i + 1}. *${c.resolved.recipientName}* — ${c.resolved.propertyShort} (${Math.round(
                c.hoursAgo
              )}h ago)`
          )
          .join('\n');
        await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: chatId,
            text: `📮 *━━━ POSTGRID MAIL • 2ND-TOUCH APPROVAL (${candidates.length}) ━━━*\n\n${list}\n\nOpen [Admin CRM](https://www.capitalbridgesolutions.com/admin/leads) to click *Mail 2nd-Touch Letter*, or set \`POSTGRID_AUTO_SEND=true\` for hands-free daily mailing.`,
            parse_mode: 'Markdown',
            disable_web_page_preview: true,
          }),
        }).catch(() => {});
      }

      return NextResponse.json({
        ok: true,
        mode: cfg.mode,
        autoSendEnabled: false,
        queuedForManualApproval: candidates.length,
      });
    }

    // Execute PostGrid sends (in TEST sandbox $0 or LIVE when POSTGRID_AUTO_SEND=true)
    const results: Array<{
      leadId: string;
      name: string;
      ok: boolean;
      letterId?: string;
      pdfUrl?: string;
      error?: string;
    }> = [];

    for (const c of candidates) {
      const bodyText = buildDefaultSecondTouchBody({
        firstName: c.resolved.firstName,
        propertyShort: c.resolved.propertyShort,
        protectedEquity: c.resolved.protectedEquity,
        equityPercent: c.resolved.equityPercent,
        firstLienRate: c.resolved.firstLienRate,
      });

      const html = renderSecondTouchLetterHtml({
        propertyAddress: c.resolved.propertyAddress,
        bodyText,
        rescueSlug: c.resolved.rescueSlug,
      });

      const sendRes = await sendPostGridLetter({
        to: c.resolved.mailingAddress!,
        html,
        description: `CBS Auto 2nd-Touch — ${c.resolved.recipientName} (${c.resolved.propertyShort})`,
        metadata: {
          leadId: c.lead.id,
          rescueSlug: c.resolved.rescueSlug,
          touch: '2',
          source: 'daily_cron',
        },
        idempotencyKey: forceTest
          ? `cbs_test_${c.lead.id}_${Date.now()}`
          : `cbs_2nd_touch_${cfg.mode}_${c.lead.id}`,
      });

      results.push({
        leadId: c.lead.id,
        name: c.resolved.recipientName,
        ok: sendRes.ok,
        letterId: sendRes.letterId,
        pdfUrl: sendRes.pdfUrl,
        error: sendRes.error,
      });

      // Stamp DB on non-forceTest sends so each homeowner is mailed at most once
      if (sendRes.ok && !forceTest) {
        const nowIso = new Date().toISOString();
        const modeLabel = sendRes.mode === 'live' ? 'LIVE USPS' : 'TEST SANDBOX';
        const addrStr = `${c.resolved.mailingAddress!.addressLine1}, ${
          c.resolved.mailingAddress!.city
        }, ${c.resolved.mailingAddress!.provinceOrState} ${
          c.resolved.mailingAddress!.postalOrZip
        }`;
        await supabase
          .from('Lead')
          .update({
            notes: `${c.lead.notes || ''}\n[${nowIso}] AUTO POSTGRID 2ND-TOUCH (${modeLabel}) | ID: ${
              sendRes.letterId
            } | To: ${addrStr}`.trim(),
            currentMortgageInfo: {
              ...c.meta,
              postgridSecondTouch: {
                letterId: sendRes.letterId,
                mode: sendRes.mode,
                status: sendRes.status,
                pdfUrl: sendRes.pdfUrl || null,
                sentAt: nowIso,
                toAddress: addrStr,
                source: 'daily_cron',
              },
            },
            updatedAt: nowIso,
          })
          .eq('id', c.lead.id);
      }
    }

    // Send crisp Telegram digest
    const sentOk = results.filter((r) => r.ok);
    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;
    if (botToken && chatId && sentOk.length > 0) {
      const heading =
        cfg.mode === 'live'
          ? `📮 *━━━ POSTGRID MAIL • ${sentOk.length} LIVE LETTERS SENT ━━━*`
          : `🧪 *━━━ POSTGRID TEST • ${sentOk.length} SANDBOX PROOFS ($0) ━━━*`;

      const lines = sentOk
        .map(
          (r, i) =>
            `${i + 1}. *${r.name}* — \`${r.letterId}\`${
              r.pdfUrl ? ` • [PDF Proof](${r.pdfUrl})` : ''
            }`
        )
        .join('\n');

      await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text: `${heading}\n\n${lines}\n\n🔗 [Open Admin Leads CRM](https://www.capitalbridgesolutions.com/admin/leads)`,
          parse_mode: 'Markdown',
          disable_web_page_preview: true,
        }),
      }).catch(() => {});
    }

    return NextResponse.json({
      ok: true,
      mode: cfg.mode,
      forceTest,
      processed: results.length,
      succeeded: sentOk.length,
      results,
    });
  } catch (err: unknown) {
    console.error('[PostGrid Cron] Error:', err);
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Cron error' },
      { status: 500 }
    );
  }
}
