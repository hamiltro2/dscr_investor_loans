/**
 * Admin 1-Click Editable Warm Follow-Up Email Endpoint
 *
 * Allows Ricardo / Erol to review, edit, test-preview, and send personalized
 * 1-to-1 follow-up emails directly from `info@capitalbridgesolutions.com`
 * inside `/admin/leads`, automatically logging each live send into Supabase CRM.
 */

import { NextRequest, NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import { createClient } from '@supabase/supabase-js';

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
  return validSecrets.some(
    (secret) => adminKey === secret || authHeader === `Bearer ${secret}`
  );
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Converts plain-text personal email into clean, minimal 1-to-1 HTML
 * (no bulky marketing graphics -> lands cleanly in Primary Inbox).
 */
function buildPersonalEmailHtml(plainBody: string, testHeader?: string): string {
  const paragraphs = plainBody
    .trim()
    .split(/\n{2,}/)
    .map((block) => {
      const escaped = escapeHtml(block)
        .replace(
          /(https?:\/\/[^\s<]+)/g,
          '<a href="$1" style="color:#1d4ed8;text-decoration:underline;">$1</a>'
        )
        .replace(/\n/g, '<br />');
      return `<p style="margin:0 0 14px 0;line-height:1.6;">${escaped}</p>`;
    })
    .join('');

  const banner = testHeader
    ? `<div style="margin:0 0 18px 0;padding:10px 14px;background:#fef3c7;border:1px solid #f59e0b;border-radius:8px;font-size:12px;color:#92400e;">${escapeHtml(
        testHeader
      )}</div>`
    : '';

  return `<div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:15px;color:#0f172a;max-width:620px;">${banner}${paragraphs}</div>`;
}

async function sendViaSmtp(params: {
  from: string;
  replyTo: string;
  to: string;
  bcc?: string;
  subject: string;
  text: string;
  html: string;
}) {
  const smtpHost = process.env.SMTP_HOST?.trim();
  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASSWORD?.trim();
  const smtpPort = Number(process.env.SMTP_PORT || 587);

  if (!smtpHost || !smtpUser || !smtpPass) {
    throw new Error('SMTP credentials are not configured');
  }

  const isSecurePort = smtpPort === 465;
  const transporter = nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: isSecurePort,
    requireTLS: !isSecurePort,
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
  });

  const info = await transporter.sendMail({
    from: params.from,
    replyTo: params.replyTo,
    to: params.to,
    bcc: params.bcc,
    subject: params.subject,
    text: params.text,
    html: params.html,
  });

  return { provider: 'smtp', messageId: info.messageId };
}

async function sendViaResend(params: {
  from: string;
  replyTo: string;
  to: string;
  bcc?: string;
  subject: string;
  text: string;
  html: string;
}) {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    throw new Error('RESEND_API_KEY is not configured');
  }

  const bccList = params.bcc
    ? params.bcc
        .split(',')
        .map((e) => e.trim())
        .filter(Boolean)
    : undefined;

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: params.from,
      reply_to: params.replyTo,
      to: params.to.split(',').map((e) => e.trim()).filter(Boolean),
      ...(bccList && bccList.length > 0 ? { bcc: bccList } : {}),
      subject: params.subject,
      text: params.text,
      html: params.html,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Resend HTTP ${res.status}: ${errText.slice(0, 300)}`);
  }

  const data = await res.json();
  return { provider: 'resend', messageId: data.id || 'resend_sent' };
}

export async function POST(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const payload = await req.json();
    const mode: 'test' | 'live' = payload?.mode === 'test' ? 'test' : 'live';
    const leadId = typeof payload?.leadId === 'string' ? payload.leadId.trim() : '';
    const rawTo = typeof payload?.to === 'string' ? payload.to.trim() : '';
    const rawSubject = typeof payload?.subject === 'string' ? payload.subject.trim() : '';
    const rawBody = typeof payload?.body === 'string' ? payload.body.trim() : '';

    if (!rawSubject || !rawBody) {
      return NextResponse.json(
        { error: 'Both subject and email message body are required.' },
        { status: 400 }
      );
    }

    const senderEmail =
      process.env.SMTP_FROM?.trim() ||
      process.env.SMTP_USER?.trim() ||
      'info@capitalbridgesolutions.com';
    const teamInbox =
      process.env.SMTP_TO?.trim() ||
      process.env.EROL_DOSSIER_EMAIL?.trim() ||
      senderEmail;

    const fromFormatted = senderEmail.includes('<')
      ? senderEmail
      : `"Erol Senel | Capital Bridge Solutions" <${senderEmail}>`;

    let finalTo = rawTo;
    let finalSubject = rawSubject;
    let finalText = rawBody;
    let testHeader: string | undefined;
    let bcc: string | undefined;

    if (mode === 'test') {
      finalTo = teamInbox;
      finalSubject = rawSubject.startsWith('[TEST PREVIEW]')
        ? rawSubject
        : `[TEST PREVIEW] ${rawSubject}`;
      testHeader = `TEST PREVIEW ONLY (NOT sent to homeowner). Intended recipient: ${
        rawTo || '(not filled in yet)'
      }`;
      finalText = `*** ${testHeader} ***\n\n${rawBody}`;
    } else {
      const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(rawTo);
      if (
        !isValidEmail ||
        rawTo.toLowerCase().includes('pending-contact@') ||
        rawTo.toLowerCase().includes('voice-pending@')
      ) {
        return NextResponse.json(
          { error: 'Please enter a valid homeowner email address before sending live.' },
          { status: 400 }
        );
      }
      // Keep Erol/team BCC'd on live sends unless sending directly to team inbox
      if (teamInbox && teamInbox.toLowerCase() !== rawTo.toLowerCase()) {
        bcc = teamInbox;
      }
    }

    const html = buildPersonalEmailHtml(rawBody, testHeader);

    let delivery: { provider: string; messageId: string };
    try {
      delivery = await sendViaSmtp({
        from: fromFormatted,
        replyTo: 'info@capitalbridgesolutions.com',
        to: finalTo,
        bcc,
        subject: finalSubject,
        text: finalText,
        html,
      });
    } catch (smtpErr) {
      console.warn('[Admin Followup Email] SMTP failed, trying Resend fallback:', smtpErr);
      delivery = await sendViaResend({
        from: fromFormatted,
        replyTo: 'info@capitalbridgesolutions.com',
        to: finalTo,
        bcc,
        subject: finalSubject,
        text: finalText,
        html,
      });
    }

    // Log live sends directly into Supabase Lead CRM notes & backfill email if it was pending
    let crmUpdated = false;
    if (mode === 'live' && leadId) {
      const supabase = getSupabase();
      if (supabase) {
        try {
          const { data: existing } = await supabase
            .from('Lead')
            .select('id, email, notes, status')
            .eq('id', leadId)
            .maybeSingle();

          if (existing) {
            const nowIso = new Date().toISOString();
            const logLine = `[${nowIso}] FOLLOW-UP EMAIL SENT to ${finalTo} | Subject: "${finalSubject}"`;
            const mergedNotes = existing.notes ? `${existing.notes}\n${logLine}` : logLine;
            const shouldBackfillEmail =
              !existing.email ||
              existing.email.includes('pending-contact@') ||
              existing.email.includes('voice-pending@');

            await supabase
              .from('Lead')
              .update({
                ...(shouldBackfillEmail ? { email: finalTo } : {}),
                notes: mergedNotes,
                updatedAt: nowIso,
              })
              .eq('id', leadId);
            crmUpdated = true;
          }
        } catch (dbErr) {
          console.warn('[Admin Followup Email] CRM log error (email still sent):', dbErr);
        }
      }
    }

    return NextResponse.json({
      ok: true,
      mode,
      provider: delivery.provider,
      messageId: delivery.messageId,
      from: senderEmail,
      to: finalTo,
      bcc: bcc || null,
      subject: finalSubject,
      crmUpdated,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to send email';
    console.error('[Admin Followup Email] Error:', error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
