/**
 * Instant "Email Me This Breakdown" Lead-Capture & Branded Delivery API
 *
 * Used by `/equity-rescue` Simulator and `/calculators` (DSCR & Hard Money):
 * 1. Saves the visitor's email (+ optional phone/address + exact numbers) permanently
 *    in Supabase `Lead` CRM (visible & exportable in `/admin/leads`).
 * 2. Sends the visitor a clean branded breakdown email from `info@capitalbridgesolutions.com`.
 * 3. Fires an instant Telegram alert to your team (+ auto-matches Erol's 958-property
 *    dossier database if an address/name/phone matches).
 */

import { NextRequest, NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import { createClient } from '@supabase/supabase-js';
import { matchDossierFromPayload, dispatchErolDossier } from '@/lib/rescueDossier';

export const runtime = 'nodejs';

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://jubvoulgtndbgsipyfgt.supabase.co';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

function getSupabase() {
  if (!supabaseKey || supabaseKey === 'dummy-key-for-build-stage') return null;
  return createClient(supabaseUrl, supabaseKey);
}

function escapeHtml(text: string): string {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

interface SummaryLine {
  label: string;
  value: string;
}

function buildBreakdownEmailHtml(params: {
  title: string;
  summaryLines: SummaryLine[];
  highlightNote?: string;
  pageUrl?: string;
}): { html: string; text: string } {
  const rowsHtml = params.summaryLines
    .map(
      (line) => `
      <tr>
        <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;color:#475569;font-size:14px;">${escapeHtml(
          line.label
        )}</td>
        <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;color:#0f172a;font-size:14px;font-weight:700;text-align:right;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;">${escapeHtml(
          line.value
        )}</td>
      </tr>`
    )
    .join('');

  const highlightHtml = params.highlightNote
    ? `<div style="margin:18px 0;padding:14px 16px;background:#ecfdf5;border:1px solid #a7f3d0;border-radius:12px;color:#065f46;font-size:14px;line-height:1.55;">${escapeHtml(
        params.highlightNote
      )}</div>`
    : '';

  const html = `
  <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;max-width:620px;margin:0 auto;color:#0f172a;">
    <div style="background:#060B16;color:#ffffff;padding:22px 24px;border-radius:16px 16px 0 0;">
      <div style="font-size:11px;letter-spacing:0.08em;text-transform:uppercase;color:#6ee7b7;font-weight:700;margin-bottom:6px;">
        Capital Bridge Solutions • NMLS #252085
      </div>
      <h1 style="margin:0;font-size:20px;line-height:1.3;font-weight:800;">${escapeHtml(
        params.title
      )}</h1>
    </div>

    <div style="background:#ffffff;border:1px solid #e2e8f0;border-top:none;border-radius:0 0 16px 16px;padding:24px;">
      <p style="margin:0 0 16px 0;font-size:15px;line-height:1.6;color:#334155;">
        Here is the custom scenario breakdown you just ran on Capital Bridge Solutions (saved for your reference—no credit pull or commitment required):
      </p>

      <table style="width:100%;border-collapse:collapse;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
        <tbody>${rowsHtml}</tbody>
      </table>

      ${highlightHtml}

      <p style="margin:18px 0 14px 0;font-size:14px;line-height:1.6;color:#334155;">
        Want exact written numbers or a fast 7–10 business day closing timeline for this property? Simply reply directly to this email, call our underwriting desk at <strong>(949) 339-3555</strong>, or send a confidential text to <strong>(949) 614-6360</strong>.
      </p>

      ${
        params.pageUrl
          ? `<p style="margin:0 0 18px 0;font-size:13px;"><a href="${escapeHtml(
              params.pageUrl
            )}" style="color:#1d4ed8;font-weight:600;text-decoration:underline;">Re-open this calculator anytime →</a></p>`
          : ''
      }

      <div style="border-top:1px solid #e2e8f0;padding-top:16px;margin-top:18px;font-size:13px;color:#475569;line-height:1.6;">
        <strong style="color:#0f172a;">Erol Senel</strong><br/>
        Mortgage Broker • Capital Bridge Solutions (NMLS #252085)<br/>
        Direct: (949) 339-3555 | Confidential Text: (949) 614-6360<br/>
        info@capitalbridgesolutions.com | www.capitalbridgesolutions.com
      </div>

      <p style="margin:14px 0 0 0;font-size:11px;color:#94a3b8;line-height:1.5;">
        Illustrative estimate only; not a commitment to lend. Rates and terms subject to review and qualification. Equal Housing Opportunity.
      </p>
    </div>
  </div>`;

  const text = [
    params.title,
    'Capital Bridge Solutions (Erol Senel, Mortgage Broker • NMLS #252085)',
    '',
    ...params.summaryLines.map((l) => `- ${l.label}: ${l.value}`),
    ...(params.highlightNote ? ['', params.highlightNote] : []),
    '',
    'Want exact written terms or a 7-10 business day closing quote? Reply directly to this email, call (949) 339-3555, or text (949) 614-6360.',
    ...(params.pageUrl ? [`Calculator link: ${params.pageUrl}`] : []),
  ].join('\n');

  return { html, text };
}

async function sendEmailWithFallback(params: {
  from: string;
  replyTo: string;
  to: string;
  subject: string;
  text: string;
  html: string;
}) {
  const smtpHost = process.env.SMTP_HOST?.trim();
  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASSWORD?.trim();
  const smtpPort = Number(process.env.SMTP_PORT || 587);

  if (smtpHost && smtpUser && smtpPass) {
    try {
      const isSecurePort = smtpPort === 465;
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: isSecurePort,
        requireTLS: !isSecurePort,
        auth: { user: smtpUser, pass: smtpPass },
      });
      const info = await transporter.sendMail({
        from: params.from,
        replyTo: params.replyTo,
        to: params.to,
        subject: params.subject,
        text: params.text,
        html: params.html,
      });
      return { provider: 'smtp', messageId: info.messageId };
    } catch (smtpErr) {
      console.warn('[send-breakdown] SMTP failed, falling back to Resend:', smtpErr);
    }
  }

  const resendKey = process.env.RESEND_API_KEY?.trim();
  if (!resendKey) {
    throw new Error('No email transport configured');
  }

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${resendKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: params.from,
      reply_to: params.replyTo,
      to: [params.to],
      subject: params.subject,
      text: params.text,
      html: params.html,
    }),
  });

  if (!res.ok) {
    throw new Error(`Resend HTTP ${res.status}`);
  }
  const data = await res.json();
  return { provider: 'resend', messageId: data.id || 'resend_ok' };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    const phone = typeof body?.phone === 'string' ? body.phone.trim() : '';
    const name = typeof body?.name === 'string' ? body.name.trim() : '';
    const propertyAddress =
      typeof body?.propertyAddress === 'string' ? body.propertyAddress.trim() : '';
    const calculatorType =
      typeof body?.calculatorType === 'string' ? body.calculatorType.trim() : 'dscr';
    const title =
      typeof body?.title === 'string' && body.title.trim()
        ? body.title.trim()
        : 'Your Custom Financing Breakdown';
    const highlightNote =
      typeof body?.highlightNote === 'string' ? body.highlightNote.trim() : undefined;
    const pageUrl = typeof body?.pageUrl === 'string' ? body.pageUrl.trim() : undefined;
    const rawLines = Array.isArray(body?.summaryLines) ? body.summaryLines : [];

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      return NextResponse.json(
        { error: 'Please enter a valid email address so we can send your breakdown.' },
        { status: 400 }
      );
    }

    const summaryLines: SummaryLine[] = rawLines
      .filter((l: any) => l && typeof l.label === 'string' && l.value !== undefined)
      .slice(0, 14)
      .map((l: any) => ({ label: String(l.label).trim(), value: String(l.value).trim() }));

    const nowIso = new Date().toISOString();
    const summaryText = summaryLines.map((l) => `${l.label}: ${l.value}`).join(' | ');
    const leadNotes = `[CALCULATOR BREAKDOWN SENT ${nowIso}] ${title}\n${summaryText}${
      highlightNote ? `\nNote: ${highlightNote}` : ''
    }${pageUrl ? `\nPage: ${pageUrl}` : ''}`;

    const productType =
      calculatorType === 'equity_rescue'
        ? 'balloon_refi'
        : calculatorType === 'hard_money'
        ? 'hard_money'
        : 'dscr';

    // 1. Permanently save email + scenario to Supabase Lead CRM (visible in /admin/leads)
    let savedLeadId: string | null = null;
    const supabase = getSupabase();
    if (supabase) {
      try {
        const { data: existing } = await supabase
          .from('Lead')
          .select('id, name, phone, notes, status, score')
          .eq('email', email)
          .order('createdAt', { ascending: false })
          .limit(1)
          .maybeSingle();

        if (existing) {
          const mergedNotes = existing.notes ? `${existing.notes}\n\n${leadNotes}` : leadNotes;
          await supabase
            .from('Lead')
            .update({
              name: name || existing.name,
              phone: phone || existing.phone,
              ...(propertyAddress ? { address: propertyAddress } : {}),
              notes: mergedNotes,
              score: Math.max(Number(existing.score || 0), 85),
              consentGiven: true,
              consentAt: nowIso,
              updatedAt: nowIso,
            })
            .eq('id', existing.id);
          savedLeadId = existing.id;
        } else {
          const newId = `calc_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
          const inferredName =
            name ||
            email
              .split('@')[0]
              .replace(/[._-]+/g, ' ')
              .replace(/\b\w/g, (c: string) => c.toUpperCase());

          await supabase.from('Lead').insert([
            {
              id: newId,
              name: inferredName,
              email,
              phone: phone || '',
              channel: 'calculator_breakdown',
              productType,
              address: propertyAddress || null,
              notes: leadNotes,
              status: 'follow_up',
              score: 85,
              consentGiven: true,
              consentAt: nowIso,
              createdAt: nowIso,
              updatedAt: nowIso,
            },
          ]);
          savedLeadId = newId;
        }
      } catch (dbErr) {
        console.warn('[send-breakdown] Supabase CRM save warning:', dbErr);
      }
    }

    // 2. Email the visitor their custom branded breakdown from info@capitalbridgesolutions.com
    const senderEmail =
      process.env.SMTP_FROM?.trim() ||
      process.env.SMTP_USER?.trim() ||
      'info@capitalbridgesolutions.com';
    const fromFormatted = senderEmail.includes('<')
      ? senderEmail
      : `"Erol Senel | Capital Bridge Solutions" <${senderEmail}>`;

    const subject = `${title} — Capital Bridge Solutions`;
    const { html, text } = buildBreakdownEmailHtml({
      title,
      summaryLines,
      highlightNote,
      pageUrl,
    });

    const delivery = await sendEmailWithFallback({
      from: fromFormatted,
      replyTo: 'info@capitalbridgesolutions.com',
      to: email,
      subject,
      text,
      html,
    });

    // 3. Fire instant Telegram alert so your team sees the captured email immediately
    try {
      const botToken = process.env.TELEGRAM_BOT_TOKEN;
      const chatId = process.env.TELEGRAM_CHAT_ID;
      if (botToken && chatId) {
        const tgText = [
          `📊 *━━━ CALCULATOR LEAD • EMAIL CAPTURED ━━━*`,
          ``,
          `✉️ *Email:* \`${email}\``,
          ...(phone ? [`📞 *Phone:* \`${phone}\``] : []),
          ...(propertyAddress ? [`🏠 *Property:* ${propertyAddress}`] : []),
          `📊 *Calculator:* ${title}`,
          ...summaryLines.slice(0, 6).map((l) => `• ${l.label}: *${l.value}*`),
          ``,
          `💾 _Saved to Lead CRM (/admin/leads)_`,
        ].join('\n');

        await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: chatId,
            text: tgText,
            parse_mode: 'Markdown',
            disable_web_page_preview: true,
          }),
        });
      }
    } catch (tgErr) {
      console.warn('[send-breakdown] Telegram warning:', tgErr);
    }

    // 4. Optional auto-match against 958 private dossiers
    if (propertyAddress || phone || name) {
      try {
        const matched = matchDossierFromPayload({
          address: propertyAddress,
          name,
          phone,
          text: summaryText,
        });
        if (matched) {
          await dispatchErolDossier(matched, {
            channel: 'CALCULATOR BREAKDOWN MAGNET',
            callerName: name || matched.recordedOwners,
            callerPhone: phone || undefined,
            callerEmail: email,
            inboundNotes: summaryText,
            sendTelegram: true,
          });
        }
      } catch {
        // non-blocking
      }
    }

    return NextResponse.json({
      ok: true,
      leadId: savedLeadId,
      provider: delivery.provider,
      message: 'Your custom breakdown has been emailed to you!',
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to email breakdown';
    console.error('[send-breakdown] Error:', error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
