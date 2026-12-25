/**
 * Daily 9:00 AM PT Telegram Follow-Up Reminder Cron (`0 17 * * *` UTC)
 *
 * Scans Supabase `Lead` records for real Direct Mail QR scanners who have NOT
 * called, submitted the form, or received a follow-up email yet—once enough
 * natural time has passed (16h+ for Visit #1, 4h+ for Visit #2+/simulator
 * interaction)—and sends a crisp morning Telegram checklist with a 1-click
 * link into `/admin/leads` to click "Draft Follow-Up Email".
 *
 * Safe modes for testing:
 * - `?preview=1`   -> returns JSON breakdown only (no Telegram, no DB stamp)
 * - `?forceTest=1` -> sends a clearly labeled `[TEST PREVIEW]` Telegram card
 *                     without stamping DB reminder flags
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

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

  // Allow Vercel's built-in scheduled cron runner when CRON_SECRET isn't set
  if (!process.env.CRON_SECRET && ua.startsWith('vercel-cron/')) {
    return true;
  }

  return false;
}

function escapeMarkdown(text: string): string {
  return text.replace(/([_*`\[])/g, '\\$1');
}

function formatHoursAgo(hours: number): string {
  if (hours < 24) return `${Math.round(hours)}h ago`;
  const days = Math.floor(hours / 24);
  const rem = Math.round(hours % 24);
  return rem > 0 ? `${days}d ${rem}h ago` : `${days}d ago`;
}

export async function GET(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const previewOnly = req.nextUrl.searchParams.get('preview') === '1';
  const forceTest = req.nextUrl.searchParams.get('forceTest') === '1';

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

    const dueLeads: Array<{
      id: string;
      name: string;
      address: string;
      email: string;
      phone: string;
      hoursAgo: number;
      visitCount: number;
      isHighIntent: boolean;
      lastAction: string;
      equitySummary: string;
      activityStamp: string;
      meta: Record<string, any>;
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

      // Skip internal team test clicks & demo records
      if (meta.lastIp && INTERNAL_IGNORE_IPS.has(String(meta.lastIp))) continue;
      if (meta.rescueSlug && DEMO_SLUGS.has(String(meta.rescueSlug))) continue;

      // Skip anyone who already submitted the form, called in, or already received a follow-up email
      if (meta.formSubmitted) continue;
      if (/FOLLOW-UP EMAIL SENT|DIRECT INBOUND CALL|SUBMITTED FORM/i.test(notes)) continue;

      const activityStamp = String(meta.lastActivityAt || lead.updatedAt || lead.createdAt || '');
      const activityMs = Date.parse(activityStamp);
      if (isNaN(activityMs)) continue;

      // Avoid repeating the same reminder unless they scanned again later
      if (!forceTest && meta.lastReminderActivityAt && meta.lastReminderActivityAt === activityStamp) {
        continue;
      }

      const hoursAgo = (nowMs - activityMs) / (1000 * 60 * 60);
      const visitCount = Number(meta.visitCount || 1);
      const isHighIntent =
        visitCount >= 2 ||
        meta.lastEventType === 'interaction' ||
        Boolean(meta.selectedOption);

      // Optimal non-creepy timing windows:
      // - High-intent (Visit #2+ or clicked simulator options): 4h to 7d
      // - Standard Visit #1 scan: 16h to 7d (catches yesterday afternoon/evening at 9 AM PT)
      const minHours = isHighIntent ? 4 : 16;
      const maxHours = 168; // 7 days

      if (hoursAgo < minHours || hoursAgo > maxHours) continue;

      const cleanEmail =
        lead.email &&
        !String(lead.email).includes('pending-contact@') &&
        !String(lead.email).includes('voice-pending@')
          ? String(lead.email).trim()
          : '';

      const cleanPhone =
        lead.phone && !/not listed|not provided/i.test(String(lead.phone))
          ? String(lead.phone).trim()
          : '';

      const equityParts: string[] = [];
      if (meta.protectedEquity) {
        equityParts.push(
          `~$${Math.round(Number(meta.protectedEquity) / 1000).toLocaleString()}K equity`
        );
      }
      if (meta.firstLien?.rate) {
        equityParts.push(`${meta.firstLien.rate}% 1st`);
      }

      dueLeads.push({
        id: lead.id,
        name: lead.name || 'Property Owner',
        address: lead.address || 'Address on file',
        email: cleanEmail,
        phone: cleanPhone,
        hoursAgo,
        visitCount,
        isHighIntent,
        lastAction: String(meta.lastAction || `QR Scan (Visit #${visitCount})`),
        equitySummary: equityParts.join(' • '),
        activityStamp,
        meta,
      });
    }

    if (previewOnly) {
      return NextResponse.json({
        ok: true,
        mode: 'preview',
        checked: (rows || []).length,
        dueCount: dueLeads.length,
        dueLeads: dueLeads.map(({ meta: _meta, ...rest }) => rest),
      });
    }

    if (dueLeads.length === 0 && !forceTest) {
      return NextResponse.json({
        ok: true,
        sent: false,
        reason: 'No unfollowed QR scanners are inside the 9 AM follow-up window right now.',
        checked: (rows || []).length,
      });
    }

    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;
    if (!botToken || !chatId) {
      return NextResponse.json(
        { ok: false, error: 'TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID missing' },
        { status: 500 }
      );
    }

    const header = forceTest
      ? `🧪 *━━━ TEST • 9 AM EQUITY RESCUE REMINDER ━━━*`
      : `☀️ *━━━ EQUITY RESCUE • 9 AM FOLLOW-UP (${dueLeads.length} Warm ${
          dueLeads.length === 1 ? 'Scanner' : 'Scanners'
        }) ━━━*`;

    let bodyLines: string;
    if (dueLeads.length === 0) {
      bodyLines =
        `All caught up! No unfollowed QR scanners from the last 16h–7d need a follow-up right now.\n` +
        `_(When a new owner scans without calling/submitting, they'll appear right here at 9:00 AM PT the next morning.)_`;
    } else {
      bodyLines = dueLeads
        .slice(0, 10)
        .map((item, idx) => {
          const badge = item.isHighIntent ? '🔥' : '📬';
          const contactLine = item.email
            ? `✉️ \`${item.email}\``
            : item.phone
            ? `📞 \`${item.phone}\` (no email on file)`
            : `ℹ️ No email/phone in filing (skip-trace or postcard)`;
          return (
            `${idx + 1}. ${badge} *${escapeMarkdown(item.name)}*\n` +
            `   🏠 ${escapeMarkdown(item.address)}\n` +
            `   ⏱ ${formatHoursAgo(item.hoursAgo)} • ${escapeMarkdown(item.lastAction)}${
              item.equitySummary ? `\n   💰 ${escapeMarkdown(item.equitySummary)}` : ''
            }\n` +
            `   ${contactLine}`
          );
        })
        .join('\n\n');
    }

    const message =
      `${header}\n` +
      `Scanned their snap pack without calling, texting, or submitting the form yet:\n\n` +
      `${bodyLines}\n\n` +
      `👉 [Open /admin/leads to Draft & Send Follow-Up Email](https://www.capitalbridgesolutions.com/admin/leads)`;

    const tgRes = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: message,
        parse_mode: 'Markdown',
        disable_web_page_preview: true,
      }),
    });

    if (!tgRes.ok) {
      const errText = await tgRes.text();
      return NextResponse.json(
        { ok: false, error: `Telegram error ${tgRes.status}: ${errText.slice(0, 300)}` },
        { status: 502 }
      );
    }

    // Stamp reminded timestamp on live cron runs so we don't repeat the same reminder daily
    if (!forceTest && dueLeads.length > 0) {
      const nowIso = new Date().toISOString();
      await Promise.all(
        dueLeads.map((item) =>
          supabase
            .from('Lead')
            .update({
              currentMortgageInfo: {
                ...item.meta,
                lastReminderActivityAt: item.activityStamp,
                lastReminderSentAt: nowIso,
              },
            })
            .eq('id', item.id)
        )
      );
    }

    return NextResponse.json({
      ok: true,
      sent: true,
      forceTest,
      remindedCount: dueLeads.length,
      leads: dueLeads.map((l) => ({
        name: l.name,
        address: l.address,
        hoursAgo: Math.round(l.hoursAgo * 10) / 10,
        hasEmail: Boolean(l.email),
      })),
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Cron error';
    console.error('[Rescue Followup Reminder Cron] Error:', err);
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
