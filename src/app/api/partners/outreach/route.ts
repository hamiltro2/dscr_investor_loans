/**
 * 1-Tap Light Mode California Partner Outreach Review & Send Endpoint
 * Supports: CA CPAs (`cpa`), CA Probate/Trust Attorneys (`attorney`), CA ADU/Rehab Contractors (`contractor`)
 *
 * GET  /api/partners/outreach?id=<id>&token=<hmac>
 * POST /api/partners/outreach
 */

import { NextRequest, NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import { verifyMarketingToken } from '@/lib/socialDraftEngine';
import {
  getPartnerOutreach,
  isValidPartnerEmail,
  PARTNER_TRACK_META,
  PartnerOutreachRecord,
  updatePartnerOutreach,
} from '@/lib/partnerOutreachEngine';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 30;

function escapeHtml(text: string): string {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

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
      return `<p style="margin:0 0 14px 0;line-height:1.6;color:#0f172a;">${escaped}</p>`;
    })
    .join('');

  const banner = testHeader
    ? `<div style="margin:0 0 18px 0;padding:10px 14px;background:#fef3c7;border:1px solid #f59e0b;border-radius:8px;font-size:12px;color:#92400e;">${escapeHtml(
        testHeader
      )}</div>`
    : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="color-scheme" content="light" />
  <meta name="supported-color-schemes" content="light" />
</head>
<body style="margin:0;padding:16px;background-color:#ffffff;color:#0f172a;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:15px;line-height:1.6;">
  <div style="max-width:620px;background-color:#ffffff;color:#0f172a;">${banner}${paragraphs}</div>
</body>
</html>`;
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

  return { provider: 'smtp', messageId: info.messageId || 'smtp_sent' };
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
      to: params.to
        .split(',')
        .map((e) => e.trim())
        .filter(Boolean),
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

async function notifyTelegramPartnerSent(partner: PartnerOutreachRecord, toEmail: string) {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();
  if (!token || !chatId) return;

  const meta = PARTNER_TRACK_META[partner.track];
  const text = [
    `<b>✅ ━━━ EMAIL SENT • ${meta.shortLabel.toUpperCase()} ━━━</b>`,
    `<b>Firm:</b> ${escapeHtml(partner.firmName)} (${escapeHtml(partner.city)}, CA)`,
    `<b>Recipient:</b> ${escapeHtml(partner.contactName)} (<code>${escapeHtml(toEmail)}</code>)`,
    `<b>Brief Sent:</b> <a href="${escapeHtml(partner.briefUrl)}">${escapeHtml(partner.briefUrl)}</a>`,
  ].join('\n');

  await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      parse_mode: 'HTML',
      disable_web_page_preview: true,
    }),
  }).catch(() => {});
}

function renderPartnerOutreachHtml(params: {
  partner: PartnerOutreachRecord;
  token: string;
  draftTo?: string;
  draftSubject?: string;
  draftBody?: string;
  banner?: { tone: 'success' | 'error' | 'info'; message: string };
}) {
  const { partner, token, banner } = params;
  const meta = PARTNER_TRACK_META[partner.track];
  const discardUrl = `/api/partners/discard?id=${encodeURIComponent(
    partner.id
  )}&token=${encodeURIComponent(token)}`;
  const alreadyEmailed = partner.status === 'emailed';
  const isDiscarded = partner.status === 'discarded';

  const toValue =
    params.draftTo !== undefined
      ? params.draftTo
      : isValidPartnerEmail(partner.contactEmail)
        ? partner.contactEmail.trim()
        : '';
  const subjectValue = params.draftSubject !== undefined ? params.draftSubject : partner.emailSubject;
  const bodyValue = params.draftBody !== undefined ? params.draftBody : partner.emailBody;

  const phoneClean =
    partner.contactPhone && !/^unverified$/i.test(partner.contactPhone.trim())
      ? partner.contactPhone.trim()
      : '';

  const statusBadge = alreadyEmailed
    ? `<span style="background:#ecfdf5;color:#047857;border:1px solid #a7f3d0;padding:4px 10px;border-radius:999px;font-size:12px;font-weight:700;">SENT TO ${escapeHtml(
        partner.emailedTo || partner.contactEmail
      )}</span>`
    : isDiscarded
      ? `<span style="background:#f1f5f9;color:#475569;border:1px solid #cbd5e1;padding:4px 10px;border-radius:999px;font-size:12px;font-weight:700;">DISCARDED</span>`
      : `<span style="background:${meta.badgeBg};color:${meta.accentColor};border:1px solid ${meta.badgeBorder};padding:4px 10px;border-radius:999px;font-size:12px;font-weight:700;">READY TO SEND</span>`;

  const bannerHtml = banner
    ? `<div style="margin-bottom:18px;padding:14px 16px;border-radius:14px;font-size:14px;line-height:1.5;border:1px solid ${
        banner.tone === 'success'
          ? '#a7f3d0;background:#ecfdf5;color:#065f46;'
          : banner.tone === 'error'
            ? '#fecdd3;background:#fff1f2;color:#9f1239;'
            : '#bae6fd;background:#f0f9ff;color:#075985;'
      }">${escapeHtml(banner.message)}</div>`
    : '';

  const sourceLinksHtml = (partner.sourceUrls || [])
    .filter((u) => /^https?:\/\//i.test(u))
    .slice(0, 4)
    .map((url, idx) => {
      let host = url;
      try {
        host = new URL(url).hostname.replace(/^www\./, '');
      } catch {}
      return `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" style="display:inline-flex;align-items:center;gap:6px;padding:8px 12px;border-radius:10px;background:#f8fafc;border:1px solid #cbd5e1;color:#1d4ed8;text-decoration:none;font-size:12px;font-weight:600;">${
        idx === 0 ? '🌐 Firm Site' : `🔎 Source ${idx + 1}`
      } (${escapeHtml(host)}) ↗</a>`;
    })
    .join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="color-scheme" content="light" />
  <meta name="robots" content="noindex,nofollow" />
  <title>${escapeHtml(meta.shortLabel)} Outreach — ${escapeHtml(partner.firmName)}</title>
</head>
<body style="margin:0;min-height:100vh;background:#f1f5f9;color:#0f172a;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;padding:20px 14px 48px;">
  <div style="max-width:760px;margin:0 auto;">
    <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:16px;">
      <div>
        <div style="font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:${meta.accentColor};font-weight:800;">${meta.emoji} ${escapeHtml(
          meta.shortLabel
        )} • ${escapeHtml(meta.productTag)}</div>
        <h1 style="margin:4px 0 0;font-size:22px;line-height:1.25;color:#0f172a;">${escapeHtml(
          partner.firmName
        )}</h1>
      </div>
      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
        <span style="background:#ffffff;color:#0369a1;border:1px solid #bae6fd;padding:4px 10px;border-radius:999px;font-size:12px;font-weight:800;">SCORE ${
          partner.opportunityScore
        }/100</span>
        ${statusBadge}
      </div>
    </div>

    ${bannerHtml}

    <div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:20px;padding:18px;margin-bottom:16px;box-shadow:0 1px 3px rgba(15,23,42,0.06);">
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;margin-bottom:14px;">
        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:12px;">
          <div style="font-size:11px;color:#64748b;text-transform:uppercase;font-weight:700;">Decision Maker</div>
          <div style="font-size:15px;font-weight:800;color:#0f172a;margin-top:3px;">${escapeHtml(
            partner.contactName
          )}</div>
          <div style="font-size:11px;color:#475569;margin-top:2px;">${escapeHtml(
            partner.contactTitle || meta.shortLabel
          )}</div>
        </div>
        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:12px;">
          <div style="font-size:11px;color:#64748b;text-transform:uppercase;font-weight:700;">California Market</div>
          <div style="font-size:15px;font-weight:800;color:#0f172a;margin-top:3px;">${escapeHtml(
            partner.city
          )}, CA</div>
          <div style="font-size:11px;color:#475569;margin-top:2px;">${escapeHtml(partner.county)}</div>
        </div>
        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:12px;">
          <div style="font-size:11px;color:#64748b;text-transform:uppercase;font-weight:700;">Focus &amp; Phone</div>
          <div style="font-size:13px;font-weight:700;color:#0f172a;margin-top:3px;">${escapeHtml(
            partner.specialty || meta.shortLabel
          )}</div>
          ${
            phoneClean
              ? `<div style="font-size:12px;margin-top:4px;"><a href="tel:${escapeHtml(
                  phoneClean.replace(/[^0-9+]/g, '')
                )}" style="color:#059669;text-decoration:none;font-weight:700;">📞 ${escapeHtml(
                  phoneClean
                )}</a></div>`
              : ''
          }
        </div>
      </div>

      ${
        partner.observedGap
          ? `<div style="font-size:13px;color:#334155;background:#f0f9ff;border:1px solid #bae6fd;border-radius:12px;padding:10px 12px;margin-bottom:14px;"><strong style="color:#0369a1;">Why they fit:</strong> ${escapeHtml(
              partner.observedGap
            )}</div>`
          : ''
      }

      <div style="display:flex;flex-wrap:wrap;gap:8px;">
        <a href="${escapeHtml(partner.briefUrl)}" target="_blank" rel="noopener noreferrer" style="display:inline-flex;align-items:center;gap:6px;padding:9px 14px;border-radius:10px;background:#059669;color:#ffffff;text-decoration:none;font-size:13px;font-weight:700;">📄 Open Partner Brief ↗</a>
        ${sourceLinksHtml}
      </div>
    </div>

    <form method="POST" action="/api/partners/outreach" style="background:#ffffff;border:1px solid #e2e8f0;border-radius:20px;padding:20px;box-shadow:0 1px 3px rgba(15,23,42,0.06);">
      <input type="hidden" name="id" value="${escapeHtml(partner.id)}" />
      <input type="hidden" name="token" value="${escapeHtml(token)}" />

      <div style="margin-bottom:14px;">
        <label for="toEmail" style="display:block;font-size:12px;font-weight:700;color:#475569;text-transform:uppercase;letter-spacing:0.05em;margin-bottom:6px;">
          To (Verified Partner Email) ${
            toValue
              ? '<span style="color:#059669;">✓ Verified & Ready</span>'
              : '<span style="color:#d97706;">(Enter verified email)</span>'
          }
        </label>
        <input id="toEmail" name="toEmail" type="email" required value="${escapeHtml(
          toValue
        )}" placeholder="partner@firm.com" style="width:100%;box-sizing:border-box;background:#ffffff;color:#0f172a;border:1px solid #cbd5e1;border-radius:12px;padding:12px 14px;font-size:15px;font-weight:600;" />
      </div>

      <div style="margin-bottom:14px;">
        <label for="subject" style="display:block;font-size:12px;font-weight:700;color:#475569;text-transform:uppercase;letter-spacing:0.05em;margin-bottom:6px;">Email Subject</label>
        <input id="subject" name="subject" type="text" required value="${escapeHtml(
          subjectValue
        )}" style="width:100%;box-sizing:border-box;background:#ffffff;color:#0f172a;border:1px solid #cbd5e1;border-radius:12px;padding:12px 14px;font-size:15px;" />
      </div>

      <div style="margin-bottom:14px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;gap:8px;flex-wrap:wrap;">
          <label for="body" style="font-size:12px;font-weight:700;color:#475569;text-transform:uppercase;letter-spacing:0.05em;">1-to-1 Light Mode Email Message</label>
          <button type="button" id="copyBtn" onclick="copyOutreachText()" style="background:#f8fafc;color:#334155;border:1px solid #cbd5e1;border-radius:8px;padding:5px 10px;font-size:12px;font-weight:600;cursor:pointer;">📋 Copy for SMS / LinkedIn</button>
        </div>
        <textarea id="body" name="body" rows="14" required style="width:100%;box-sizing:border-box;background:#ffffff;color:#0f172a;border:1px solid #cbd5e1;border-radius:12px;padding:14px;font-size:15px;line-height:1.6;font-family:inherit;resize:vertical;">${escapeHtml(
          bodyValue
        )}</textarea>
      </div>

      <div style="font-size:12px;color:#64748b;margin-bottom:18px;line-height:1.5;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:10px 12px;">
        Sends as a clean <strong>Light Mode</strong> 1-to-1 personal email from <strong style="color:#0f172a;">Erol Senel | Capital Bridge Solutions &lt;info@capitalbridgesolutions.com&gt;</strong> (NMLS #252085 • (949) 339-3555) with team BCC automatically attached.
      </div>

      <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;">
        ${
          alreadyEmailed
            ? `<div style="padding:12px 16px;border-radius:12px;background:#ecfdf5;border:1px solid #a7f3d0;color:#047857;font-size:14px;font-weight:700;">✅ Already Sent to ${escapeHtml(
                partner.emailedTo || partner.contactEmail
              )} (duplicate send locked)</div>`
            : `<button type="submit" name="mode" value="live" onclick="return confirmLiveSend()" style="background:linear-gradient(135deg,#059669,#047857);color:#ffffff;border:none;border-radius:12px;padding:14px 22px;font-size:15px;font-weight:800;cursor:pointer;box-shadow:0 2px 6px rgba(5,150,105,0.28);">🚀 Send Email to ${escapeHtml(
                meta.shortLabel
              )}</button>`
        }
        <button type="submit" name="mode" value="test" style="background:#eff6ff;color:#1d4ed8;border:1px solid #bfdbfe;border-radius:12px;padding:12px 16px;font-size:14px;font-weight:700;cursor:pointer;">🧪 Send Test Copy to Myself</button>
        <a href="${escapeHtml(discardUrl)}" style="margin-left:auto;color:#be123c;text-decoration:none;font-size:13px;font-weight:700;padding:10px 14px;border-radius:10px;background:#fff1f2;border:1px solid #fecdd3;">🗑️ Discard</a>
      </div>
    </form>
  </div>

  <script>
    function copyOutreachText() {
      var el = document.getElementById('body');
      var btn = document.getElementById('copyBtn');
      if (!el) return;
      navigator.clipboard.writeText(el.value).then(function() {
        if (btn) {
          btn.textContent = '✅ Copied!';
          setTimeout(function() { btn.textContent = '📋 Copy for SMS / LinkedIn'; }, 1800);
        }
      });
    }
    function confirmLiveSend() {
      var toInput = document.getElementById('toEmail');
      var recipient = toInput ? toInput.value.trim() : '';
      if (!recipient || recipient.indexOf('@') === -1) {
        alert('Please enter a valid partner email address before sending live.');
        if (toInput) toInput.focus();
        return false;
      }
      return confirm('Send this Light Mode 1-to-1 partner email LIVE to ' + recipient + '?');
    }
  </script>
</body>
</html>`;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id') || '';
  const token = searchParams.get('token') || '';

  if (!id || !token) {
    return new NextResponse('Missing ID or token.', { status: 400 });
  }
  if (!verifyMarketingToken(id, token)) {
    return new NextResponse('Unauthorized: Invalid approval token.', { status: 401 });
  }

  const partner = await getPartnerOutreach(id);
  if (!partner) {
    return new NextResponse('Partner prospect not found.', { status: 404 });
  }

  return new NextResponse(renderPartnerOutreachHtml({ partner, token }), {
    status: 200,
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  });
}

export async function POST(request: NextRequest) {
  const contentType = request.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');

  let id = '';
  let token = '';
  let mode: 'test' | 'live' = 'live';
  let toEmail = '';
  let subject = '';
  let body = '';

  try {
    if (isJson) {
      const payload = await request.json();
      id = String(payload?.id || '').trim();
      token = String(payload?.token || '').trim();
      mode = payload?.mode === 'test' ? 'test' : 'live';
      toEmail = String(payload?.toEmail || '').trim();
      subject = String(payload?.subject || '').trim();
      body = String(payload?.body || '').trim();
    } else {
      const form = await request.formData();
      id = String(form.get('id') || '').trim();
      token = String(form.get('token') || '').trim();
      mode = String(form.get('mode') || 'live') === 'test' ? 'test' : 'live';
      toEmail = String(form.get('toEmail') || '').trim();
      subject = String(form.get('subject') || '').trim();
      body = String(form.get('body') || '').trim();
    }
  } catch {
    return NextResponse.json({ error: 'Invalid request payload' }, { status: 400 });
  }

  if (!id || !token || !verifyMarketingToken(id, token)) {
    return isJson
      ? NextResponse.json({ error: 'Unauthorized: Invalid approval token.' }, { status: 401 })
      : new NextResponse('Unauthorized: Invalid approval token.', { status: 401 });
  }

  const partner = await getPartnerOutreach(id);
  if (!partner) {
    return isJson
      ? NextResponse.json({ error: 'Partner prospect not found.' }, { status: 404 })
      : new NextResponse('Partner prospect not found.', { status: 404 });
  }

  if (!subject || !body) {
    const msg = 'Both email subject and message body are required.';
    if (isJson) return NextResponse.json({ error: msg }, { status: 400 });
    return new NextResponse(
      renderPartnerOutreachHtml({
        partner,
        token,
        draftTo: toEmail,
        draftSubject: subject,
        draftBody: body,
        banner: { tone: 'error', message: msg },
      }),
      { status: 400, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
    );
  }

  if (mode === 'live' && partner.status === 'emailed') {
    const msg = `Already sent to ${partner.emailedTo || partner.contactEmail} on ${
      partner.emailedAt || 'earlier'
    }. Duplicate send prevented.`;
    if (isJson) return NextResponse.json({ error: msg }, { status: 409 });
    return new NextResponse(
      renderPartnerOutreachHtml({
        partner,
        token,
        draftTo: toEmail,
        draftSubject: subject,
        draftBody: body,
        banner: { tone: 'info', message: msg },
      }),
      { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
    );
  }

  if (mode === 'live' && !isValidPartnerEmail(toEmail)) {
    const msg = 'Please enter a valid partner email address before sending live.';
    if (isJson) return NextResponse.json({ error: msg }, { status: 400 });
    return new NextResponse(
      renderPartnerOutreachHtml({
        partner,
        token,
        draftTo: toEmail,
        draftSubject: subject,
        draftBody: body,
        banner: { tone: 'error', message: msg },
      }),
      { status: 400, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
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

  let finalTo = toEmail;
  let finalSubject = subject;
  let finalText = body;
  let testHeader: string | undefined;
  let bcc: string | undefined;

  if (mode === 'test') {
    finalTo = teamInbox;
    finalSubject = subject.startsWith('[TEST PREVIEW]') ? subject : `[TEST PREVIEW] ${subject}`;
    testHeader = `TEST PREVIEW ONLY (NOT sent to partner). Intended recipient: ${
      toEmail || '(not entered yet)'
    }`;
    finalText = `*** ${testHeader} ***\n\n${body}`;
  } else if (teamInbox && teamInbox.toLowerCase() !== toEmail.toLowerCase()) {
    bcc = teamInbox;
  }

  const html = buildPersonalEmailHtml(body, testHeader);

  try {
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
      console.warn('[Partner Outreach] SMTP failed, trying Resend fallback:', smtpErr);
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

    if (mode === 'test') {
      const msg = `Test preview sent to ${finalTo} via ${delivery.provider}. Nothing was sent to ${partner.firmName}.`;
      if (isJson) {
        return NextResponse.json({
          ok: true,
          mode,
          provider: delivery.provider,
          messageId: delivery.messageId,
          to: finalTo,
        });
      }
      return new NextResponse(
        renderPartnerOutreachHtml({
          partner,
          token,
          draftTo: toEmail,
          draftSubject: subject,
          draftBody: body,
          banner: { tone: 'success', message: msg },
        }),
        { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
      );
    }

    const nowIso = new Date().toISOString();
    await updatePartnerOutreach(id, {
      status: 'emailed',
      contactEmail: toEmail,
      emailSubject: subject,
      emailBody: body,
      emailedAt: nowIso,
      emailedTo: toEmail,
      emailMessageId: delivery.messageId,
    });

    const updatedPartner: PartnerOutreachRecord = {
      ...partner,
      status: 'emailed',
      contactEmail: toEmail,
      emailSubject: subject,
      emailBody: body,
      emailedAt: nowIso,
      emailedTo: toEmail,
      emailMessageId: delivery.messageId,
    };

    await notifyTelegramPartnerSent(updatedPartner, toEmail);

    if (isJson) {
      return NextResponse.json({
        ok: true,
        mode: 'live',
        provider: delivery.provider,
        messageId: delivery.messageId,
        to: toEmail,
        bcc: bcc || null,
        briefUrl: partner.briefUrl,
      });
    }

    return new NextResponse(
      renderPartnerOutreachHtml({
        partner: updatedPartner,
        token,
        draftTo: toEmail,
        draftSubject: subject,
        draftBody: body,
        banner: {
          tone: 'success',
          message: `Live Light Mode email sent to ${toEmail} via ${delivery.provider}${
            bcc ? ` (BCC: ${bcc})` : ''
          }. Logged in Supabase & confirmed in Telegram.`,
        },
      }),
      { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
    );
  } catch (err: unknown) {
    const errMsg = err instanceof Error ? err.message : 'Email delivery failed';
    console.error('[Partner Outreach] Send failed:', err);
    if (isJson) return NextResponse.json({ error: errMsg }, { status: 500 });
    return new NextResponse(
      renderPartnerOutreachHtml({
        partner,
        token,
        draftTo: toEmail,
        draftSubject: subject,
        draftBody: body,
        banner: { tone: 'error', message: `Email send failed: ${errMsg}` },
      }),
      { status: 500, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
    );
  }
}
