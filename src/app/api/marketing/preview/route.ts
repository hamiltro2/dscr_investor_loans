/**
 * Mobile-Friendly Edit & Preview Screen for Telegram Social Drafts
 *
 * Opened via the "✏️ Edit Before Posting" button in Telegram so Erol / Ricardo
 * can tweak a word, check character count, 1-tap copy the IG/TikTok caption,
 * and publish directly to @capbridgesol.
 */

import { NextRequest, NextResponse } from 'next/server';
import { CBS_X_HANDLE, verifyMarketingToken, getSocialDraft } from '@/lib/socialDraftEngine';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id') || '';
  const token = searchParams.get('token') || '';

  if (!id || !token || !verifyMarketingToken(id, token)) {
    return new NextResponse('Unauthorized or invalid preview link.', { status: 401 });
  }

  const draft = await getSocialDraft(id);
  if (!draft) {
    return new NextResponse('Social draft not found.', { status: 404 });
  }

  const discardUrl = `/api/marketing/discard?id=${encodeURIComponent(id)}&token=${encodeURIComponent(token)}`;
  const isPosted = draft.status === 'posted';

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Edit Social Draft — Capital Bridge Solutions</title>
</head>
<body style="margin:0;min-height:100vh;background:#060B16;color:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;padding:24px 16px;">
  <div style="max-width:640px;margin:0 auto;background:#0d1527;border:1px solid rgba(255,255,255,0.12);border-radius:24px;padding:28px;box-shadow:0 24px 60px rgba(0,0,0,0.45);">
    <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:16px;">
      <div>
        <div style="font-size:11px;letter-spacing:1.8px;text-transform:uppercase;color:#38bdf8;font-weight:700;">
          Capital Bridge Solutions &bull; Social Approval Desk
        </div>
        <h1 style="margin:4px 0 0 0;font-size:21px;font-weight:800;">${escapeHtml(draft.title)}</h1>
      </div>
      <span style="padding:5px 12px;border-radius:999px;font-size:11px;font-weight:700;text-transform:uppercase;background:${
        isPosted ? 'rgba(16,185,129,0.18)' : 'rgba(245,158,11,0.18)'
      };color:${isPosted ? '#6ee7b7' : '#fcd34d'};border:1px solid ${
        isPosted ? 'rgba(16,185,129,0.35)' : 'rgba(245,158,11,0.35)'
      };">
        ${escapeHtml(draft.status)}
      </span>
    </div>

    <form method="POST" action="/api/marketing/approve" style="margin-bottom:24px;">
      <input type="hidden" name="id" value="${escapeHtml(id)}" />
      <input type="hidden" name="token" value="${escapeHtml(token)}" />

      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
        <label for="xText" style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;color:#94a3b8;">
          X.com Post (@${CBS_X_HANDLE})
        </label>
        <span id="charCount" style="font-size:12px;font-family:monospace;color:#38bdf8;">${draft.xText.length} / 280</span>
      </div>

      <textarea id="xText" name="xText" rows="6" maxlength="280" oninput="document.getElementById('charCount').textContent = this.value.length + ' / 280';"
        style="width:100%;box-sizing:border-box;background:#060B16;color:#f8fafc;border:1px solid rgba(56,189,248,0.35);border-radius:14px;padding:14px;font-size:15px;line-height:1.5;font-family:inherit;resize:vertical;">${escapeHtml(
          draft.xText
        )}</textarea>

      <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:14px;">
        ${
          isPosted
            ? `<a href="https://x.com/${CBS_X_HANDLE}/status/${encodeURIComponent(
                draft.tweetId || ''
              )}" target="_blank" style="flex:1;text-align:center;background:#10b981;color:#03060e;padding:13px 20px;border-radius:14px;font-weight:800;text-decoration:none;font-size:14px;">Already Live on @${CBS_X_HANDLE} &rarr;</a>`
            : `<button type="submit" style="flex:1;background:linear-gradient(90deg,#2563eb,#06b6d4);color:#ffffff;border:none;padding:13px 20px;border-radius:14px;font-weight:800;font-size:14px;cursor:pointer;">🚀 Publish Now to @${CBS_X_HANDLE}${
                draft.mediaUrl ? ' (+ Native HD Video)' : ''
              }</button>`
        }
        <a href="${discardUrl}" style="background:rgba(244,63,94,0.12);color:#fda4af;border:1px solid rgba(244,63,94,0.3);padding:13px 18px;border-radius:14px;font-weight:700;text-decoration:none;font-size:14px;">Discard</a>
      </div>
    </form>

    <div style="border-top:1px solid rgba(255,255,255,0.1);padding-top:20px;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
        <span style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;color:#94a3b8;">
          Instagram Reels / TikTok Caption
        </span>
        <button type="button" onclick="navigator.clipboard.writeText(document.getElementById('igCap').value); this.textContent='Copied!';"
          style="background:rgba(255,255,255,0.1);color:#fff;border:1px solid rgba(255,255,255,0.2);padding:5px 12px;border-radius:999px;font-size:12px;font-weight:700;cursor:pointer;">
          Copy Caption
        </button>
      </div>
      <textarea id="igCap" rows="7" readonly
        style="width:100%;box-sizing:border-box;background:#060B16;color:#cbd5e1;border:1px solid rgba(255,255,255,0.1);border-radius:14px;padding:14px;font-size:13.5px;line-height:1.5;font-family:inherit;">${escapeHtml(
          draft.socialCaption
        )}</textarea>
    </div>

    ${
      draft.mediaUrl
        ? `<div style="margin-top:16px;padding:14px;background:rgba(16,185,129,0.08);border:1px solid rgba(16,185,129,0.25);border-radius:14px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
            <span style="font-size:13px;color:#a7f3d0;font-weight:600;">🎬 ${
              draft.mediaUrl.includes('equity-3pct')
                ? '31-Sec "Keep Your Low-Rate 1st Mortgage" Film — Auto-attaches natively on X (link moves cleanly to reply)'
                : draft.mediaUrl.includes('dscr-599')
                ? '32-Sec "5.99% DSCR • Zero Tax Returns" Film — Auto-attaches natively on X (link moves cleanly to reply)'
                : draft.mediaUrl.includes('bright-momentum')
                ? '31-Sec Bright Daylight Film — Auto-attaches natively on X (link moves cleanly to reply)'
                : '38-Sec Brand Film — Auto-attaches natively on X (link moves cleanly to reply)'
            }</span>
            <a href="${escapeHtml(
              draft.mediaUrl
            )}" target="_blank" style="background:#10b981;color:#03060e;padding:8px 14px;border-radius:999px;font-size:12px;font-weight:800;text-decoration:none;">Open / Save Video</a>
          </div>`
        : ''
    }
  </div>
</body>
</html>`;

  return new NextResponse(html, {
    status: 200,
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  });
}
