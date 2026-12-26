/**
 * One-Time Admin OAuth Callback for Direct YouTube Shorts Publishing
 *
 * Exchanges Google OAuth `code` for a permanent refresh token, verifies the
 * connected YouTube channel (`@capitalbridgesolutions`), and renders a clean
 * copy-once setup screen for storing `CBS_YOUTUBE_REFRESH_TOKEN` in Vercel.
 */

import { NextRequest, NextResponse } from 'next/server';
import {
  exchangeYouTubeAuthCode,
  getConnectedYouTubeChannel,
  verifyYouTubeOAuthState,
} from '@/lib/youtubeShortsPublisher';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderHtml(title: string, bodyHtml: string, status = 200) {
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="robots" content="noindex, nofollow" />
  <title>${escapeHtml(title)} — Capital Bridge Solutions</title>
</head>
<body style="margin:0;min-height:100vh;background:#f8fafc;color:#0f172a;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;display:flex;align-items:center;justify-content:center;padding:24px;">
  <div style="max-width:620px;width:100%;background:#ffffff;border:1px solid #e2e8f0;border-radius:20px;padding:32px;box-shadow:0 12px 36px rgba(15,23,42,0.08);">
    <div style="font-size:11px;letter-spacing:1.6px;text-transform:uppercase;color:#0284c7;font-weight:700;margin-bottom:8px;">
      Capital Bridge Solutions &bull; Direct YouTube Shorts API Setup
    </div>
    ${bodyHtml}
  </div>
</body>
</html>`;

  return new NextResponse(html, {
    status,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

export async function GET(req: NextRequest) {
  const error = req.nextUrl.searchParams.get('error');
  const code = req.nextUrl.searchParams.get('code') || '';
  const state = req.nextUrl.searchParams.get('state') || '';

  if (error) {
    return renderHtml(
      'YouTube Authorization Cancelled',
      `<h1 style="margin:0 0 12px 0;font-size:22px;color:#e11d48;">Authorization Cancelled</h1>
       <p style="margin:0;color:#475569;line-height:1.6;">Google returned: <code>${escapeHtml(error)}</code></p>`,
      400
    );
  }

  if (!code || !state || !verifyYouTubeOAuthState(state)) {
    return renderHtml(
      'Invalid OAuth State',
      `<h1 style="margin:0 0 12px 0;font-size:22px;color:#e11d48;">Invalid or Expired Setup Link</h1>
       <p style="margin:0;color:#475569;line-height:1.6;">Please restart the YouTube OAuth setup link from the admin start URL.</p>`,
      401
    );
  }

  const redirectUri = `${req.nextUrl.origin}/api/marketing/youtube/callback`;
  const tokenRes = await exchangeYouTubeAuthCode(code, redirectUri);

  if (!tokenRes.ok || !tokenRes.accessToken) {
    return renderHtml(
      'Token Exchange Failed',
      `<h1 style="margin:0 0 12px 0;font-size:22px;color:#e11d48;">Could Not Complete YouTube Sign-In</h1>
       <p style="margin:0;color:#475569;line-height:1.6;">${escapeHtml(tokenRes.error || 'Unknown error')}</p>`,
      502
    );
  }

  const channel = await getConnectedYouTubeChannel(tokenRes.accessToken);
  const refreshToken = tokenRes.refreshToken || '';

  if (!refreshToken) {
    return renderHtml(
      'No Refresh Token Returned',
      `<h1 style="margin:0 0 12px 0;font-size:22px;color:#d97706;">No Refresh Token Returned</h1>
       <p style="margin:0 0 12px 0;color:#475569;line-height:1.6;">
         Google authenticated <strong>${escapeHtml(channel?.title || 'your YouTube account')}</strong>,
         but did not issue a new refresh token. Revoke prior access in Google Account Security and re-run the setup link so Google issues a fresh offline token.
       </p>`,
      200
    );
  }

  return renderHtml(
    'YouTube Connected',
    `<h1 style="margin:0 0 10px 0;font-size:24px;color:#059669;">YouTube Channel Connected!</h1>
     <p style="margin:0 0 18px 0;color:#334155;font-size:15px;line-height:1.55;">
       Verified channel: <strong>${escapeHtml(channel?.title || 'Connected Channel')}</strong>
       ${channel?.customUrl ? ` (<code>${escapeHtml(channel.customUrl)}</code>)` : ''}
       ${channel?.id ? `<br/><span style="font-size:13px;color:#64748b;">Channel ID: <code>${escapeHtml(channel.id)}</code></span>` : ''}
     </p>
     <div style="background:#f1f5f9;border:1px solid #cbd5e1;border-radius:14px;padding:16px;margin-bottom:16px;">
       <div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.6px;color:#475569;margin-bottom:8px;">
         Save as Vercel Env Var: CBS_YOUTUBE_REFRESH_TOKEN
       </div>
       <textarea id="rt" readonly rows="3" style="width:100%;box-sizing:border-box;font-family:monospace;font-size:12.5px;background:#ffffff;color:#0f172a;border:1px solid #cbd5e1;border-radius:10px;padding:10px;">${escapeHtml(refreshToken)}</textarea>
       <button type="button" onclick="navigator.clipboard.writeText(document.getElementById('rt').value); this.textContent='Copied to Clipboard!';"
         style="margin-top:10px;background:#0284c7;color:#ffffff;border:none;padding:10px 18px;border-radius:999px;font-size:13px;font-weight:700;cursor:pointer;">
         Copy Refresh Token
       </button>
     </div>
     <p style="margin:0;font-size:13px;color:#64748b;line-height:1.5;">
       Close this tab once saved. Never share this token publicly.
     </p>`
  );
}
