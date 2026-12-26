/**
 * Mobile-Friendly Edit, Preview & Channel Picker for Unified CBS Social Desk
 *
 * Opened via "🎛️ Pick Channels / Edit" in Telegram so Erol / Ricardo can:
 *   - Preview the 1080x1350 branded visual card (or 9:16 vertical Reel)
 *   - Toggle exactly which platforms fire (X, Instagram, Facebook, YouTube Shorts)
 *   - Edit X copy, YouTube Shorts title, and IG/FB/YT caption
 *   - Publish safely with built-in duplicate-video protection
 */

import { NextRequest, NextResponse } from 'next/server';
import {
  CBS_X_HANDLE,
  verifyMarketingToken,
  getSocialDraft,
  getSocialCardUrl,
  isZapierReelsWebhookConfigured,
  isVideoAlreadyPublishedOnReels,
} from '@/lib/socialDraftEngine';
import { isDirectYouTubeConfigured } from '@/lib/youtubeShortsPublisher';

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
  const xAlreadyPosted = Boolean(draft.tweetId);
  const zapierConfigured = isZapierReelsWebhookConfigured();
  const directYtConfigured = isDirectYouTubeConfigured();
  const ytAlreadyPosted = Boolean(draft.zapierResponse?.youtubeDirect?.videoId);
  const zapierSent = Boolean(draft.zapierDispatchedAt);
  const hasReelVideo = Boolean(draft.reelMediaUrl?.trim().startsWith('https://'));
  const duplicateReel = hasReelVideo
    ? await isVideoAlreadyPublishedOnReels(draft.reelMediaUrl, draft.id)
    : false;
  const isFreshVideoLaunch = hasReelVideo && !duplicateReel;
  const cardUrl = getSocialCardUrl(draft.id);
  const defaultYtTitle = (draft.youtubeTitle || draft.title || '').slice(0, 100);

  // Safe default selections (never accidentally duplicate an already-live Reel)
  const defaultX = !xAlreadyPosted;
  const defaultIG = zapierConfigured && !zapierSent && !duplicateReel;
  const defaultFB = zapierConfigured && !zapierSent && !duplicateReel;
  const ytAvailable = directYtConfigured ? !ytAlreadyPosted : zapierConfigured && !zapierSent;
  const defaultYT = ytAvailable && isFreshVideoLaunch;
  const defaultGBP = zapierConfigured && !zapierSent && !duplicateReel;

  const igFormatLabel = hasReelVideo ? 'Instagram Reel (9:16)' : 'Instagram Feed Card (4:5)';
  const fbFormatLabel = hasReelVideo ? 'Facebook Reel (9:16)' : 'Facebook Page Photo (4:5)';
  const ytFormatLabel = hasReelVideo
    ? ytAlreadyPosted
      ? 'Already live on YouTube Shorts (Direct API)'
      : duplicateReel
      ? 'Already Live on YouTube Shorts'
      : directYtConfigured
      ? 'YouTube Short (Direct API · Zero Throttle)'
      : 'YouTube Short (Public · Education)'
    : 'Video-only (skipped on graphic posts)';

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Unified Social Desk — Capital Bridge Solutions</title>
  <style>
    :root {
      color-scheme: dark;
      --cbs-accent: #38bdf8;
    }
    body {
      margin: 0;
      min-height: 100vh;
      background: #060B16;
      color: #f8fafc;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      padding: 24px 16px;
      accent-color: var(--cbs-accent);
    }
    .channel-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
      gap: 10px;
      margin: 0;
      padding: 0;
      border: 0;
    }
    .channel-card {
      position: relative;
      display: flex;
      align-items: flex-start;
      gap: 11px;
      background: #060B16;
      border: 1px solid rgba(255, 255, 255, 0.14);
      border-radius: 14px;
      padding: 12px 14px;
      cursor: pointer;
      transition: border-color 0.15s ease, background 0.15s ease;
    }
    .channel-card:has(input:checked) {
      border-color: rgba(56, 189, 248, 0.65);
      background: rgba(56, 189, 248, 0.08);
    }
    .channel-card.is-disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
    .channel-card input[type="checkbox"] {
      margin-top: 2px;
      width: 18px;
      height: 18px;
      flex-shrink: 0;
      accent-color: var(--cbs-accent);
    }
    @supports not (accent-color: #38bdf8) {
      .channel-card input[type="checkbox"] {
        position: absolute !important;
        clip-path: inset(50%) !important;
        overflow: hidden !important;
        width: 1px !important;
        height: 1px !important;
        margin: -1px !important;
        padding: 0 !important;
        border: 0 !important;
        white-space: nowrap !important;
      }
      .channel-card .ch-text {
        position: relative;
        padding-left: 28px;
      }
      .channel-card input[type="checkbox"] + .ch-text::before {
        content: "";
        position: absolute;
        left: 0;
        top: 2px;
        width: 18px;
        height: 18px;
        border: 2px solid #64748b;
        background: #060B16;
        border-radius: 5px;
        box-sizing: border-box;
      }
      .channel-card input[type="checkbox"]:focus-visible + .ch-text::before {
        outline: 2px solid #38bdf8;
        outline-offset: 2px;
      }
      .channel-card input[type="checkbox"]:checked + .ch-text::before {
        background: #38bdf8;
        border-color: #38bdf8;
      }
      .channel-card input[type="checkbox"]:checked + .ch-text::after {
        content: "✓";
        position: absolute;
        left: 3px;
        top: 0;
        color: #030712;
        font-weight: 900;
        font-size: 13px;
      }
    }
  </style>
</head>
<body>
  <div style="max-width:680px;margin:0 auto;background:#0d1527;border:1px solid rgba(255,255,255,0.12);border-radius:24px;padding:28px;box-shadow:0 24px 60px rgba(0,0,0,0.45);">
    <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:16px;">
      <div>
        <div style="font-size:11px;letter-spacing:1.8px;text-transform:uppercase;color:#38bdf8;font-weight:700;">
          Capital Bridge Solutions &bull; Unified 5-Platform Social Desk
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

    ${
      duplicateReel
        ? `<div style="background:rgba(245,158,11,0.12);border:1px solid rgba(245,158,11,0.4);border-radius:14px;padding:12px 14px;margin-bottom:16px;font-size:13px;line-height:1.5;color:#fde68a;">
            <strong>Duplicate Guard Active:</strong> This 9:16 video is already live on Instagram Reels, Facebook Reels, and YouTube Shorts. Those channels are unchecked by default — check them only if you intentionally want to re-post.
          </div>`
        : ''
    }

    <form id="publishForm" method="POST" action="/api/marketing/approve" style="margin-bottom:20px;">
      <input type="hidden" name="id" value="${escapeHtml(id)}" />
      <input type="hidden" name="token" value="${escapeHtml(token)}" />
      <input type="hidden" name="customSelection" value="1" />

      <fieldset style="border:0;padding:0;margin:0 0 20px 0;">
        <legend style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;color:#94a3b8;margin-bottom:10px;">
          Select Publishing Channels
        </legend>
        <div class="channel-grid">
          <label class="channel-card ${xAlreadyPosted ? 'is-disabled' : ''}" for="ch-x">
            <input type="checkbox" id="ch-x" name="publishX" value="1" ${defaultX ? 'checked' : ''} ${xAlreadyPosted ? 'disabled' : ''} />
            <span class="ch-text">
              <strong style="display:block;font-size:14px;color:#f8fafc;">X (@${CBS_X_HANDLE})</strong>
              <span style="display:block;font-size:12px;color:#94a3b8;margin-top:2px;">${
                xAlreadyPosted
                  ? 'Already live on X'
                  : draft.mediaUrl
                  ? 'Native HD Video + Link in Reply'
                  : 'Text Post + Landing Page Card'
              }</span>
            </span>
          </label>

          <label class="channel-card ${!zapierConfigured || zapierSent ? 'is-disabled' : ''}" for="ch-ig">
            <input type="checkbox" id="ch-ig" name="publishInstagram" value="1" ${defaultIG ? 'checked' : ''} ${!zapierConfigured || zapierSent ? 'disabled' : ''} />
            <span class="ch-text">
              <strong style="display:block;font-size:14px;color:#f8fafc;">Instagram (@capitalbridgesol)</strong>
              <span style="display:block;font-size:12px;color:#94a3b8;margin-top:2px;">${
                zapierSent ? 'Already dispatched via Zapier' : igFormatLabel
              }</span>
            </span>
          </label>

          <label class="channel-card ${!zapierConfigured || zapierSent ? 'is-disabled' : ''}" for="ch-fb">
            <input type="checkbox" id="ch-fb" name="publishFacebook" value="1" ${defaultFB ? 'checked' : ''} ${!zapierConfigured || zapierSent ? 'disabled' : ''} />
            <span class="ch-text">
              <strong style="display:block;font-size:14px;color:#f8fafc;">Facebook Page</strong>
              <span style="display:block;font-size:12px;color:#94a3b8;margin-top:2px;">${
                zapierSent ? 'Already dispatched via Zapier' : fbFormatLabel
              }</span>
            </span>
          </label>

          <label class="channel-card ${!ytAvailable || !hasReelVideo ? 'is-disabled' : ''}" for="ch-yt">
            <input type="checkbox" id="ch-yt" name="publishYoutube" value="1" ${defaultYT ? 'checked' : ''} ${!ytAvailable || !hasReelVideo ? 'disabled' : ''} />
            <span class="ch-text">
              <strong style="display:block;font-size:14px;color:#f8fafc;">YouTube Shorts</strong>
              <span style="display:block;font-size:12px;color:#94a3b8;margin-top:2px;">${
                !directYtConfigured && zapierSent ? 'Already dispatched via Zapier' : ytFormatLabel
              }</span>
            </span>
          </label>

          <label class="channel-card ${!zapierConfigured || zapierSent ? 'is-disabled' : ''}" for="ch-gbp">
            <input type="checkbox" id="ch-gbp" name="publishGbp" value="1" ${defaultGBP ? 'checked' : ''} ${!zapierConfigured || zapierSent ? 'disabled' : ''} />
            <span class="ch-text">
              <strong style="display:block;font-size:14px;color:#f8fafc;">Google Business Profile</strong>
              <span style="display:block;font-size:12px;color:#94a3b8;margin-top:2px;">${
                zapierSent ? 'Already dispatched via Zapier' : 'Google Search & Maps Update + Learn More'
              }</span>
            </span>
          </label>
        </div>
      </fieldset>

      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
        <label for="xText" style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;color:#94a3b8;">
          X.com Post (@${CBS_X_HANDLE})
        </label>
        <span id="charCount" style="font-size:12px;font-family:monospace;color:#38bdf8;">${draft.xText.length} / 280</span>
      </div>

      <textarea id="xText" name="xText" rows="5" maxlength="280" oninput="document.getElementById('charCount').textContent = this.value.length + ' / 280';"
        style="width:100%;box-sizing:border-box;background:#060B16;color:#f8fafc;border:1px solid rgba(56,189,248,0.35);border-radius:14px;padding:14px;font-size:15px;line-height:1.5;font-family:inherit;resize:vertical;">${escapeHtml(
          draft.xText
        )}</textarea>

      <div style="margin-top:18px;padding-top:18px;border-top:1px solid rgba(255,255,255,0.1);">
        ${
          hasReelVideo
            ? `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                <label for="youtubeTitle" style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;color:#94a3b8;">
                  YouTube Shorts Title (FB Video Title auto-strips #Shorts)
                </label>
                <span id="ytCount" style="font-size:12px;font-family:monospace;color:#38bdf8;">${defaultYtTitle.length} / 100</span>
              </div>
              <input id="youtubeTitle" name="youtubeTitle" type="text" maxlength="100" value="${escapeHtml(
                defaultYtTitle
              )}" oninput="document.getElementById('ytCount').textContent = this.value.length + ' / 100';"
                style="width:100%;box-sizing:border-box;background:#060B16;color:#f8fafc;border:1px solid rgba(255,255,255,0.16);border-radius:12px;padding:11px 14px;font-size:14px;font-family:inherit;margin-bottom:14px;" />`
            : `<input type="hidden" name="youtubeTitle" value="${escapeHtml(defaultYtTitle)}" />`
        }

        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <label for="igCap" style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;color:#94a3b8;">
            Instagram / Facebook${hasReelVideo ? ' / YouTube Shorts' : ''} Caption
          </label>
          <button type="button" onclick="navigator.clipboard.writeText(document.getElementById('igCap').value); this.textContent='Copied!';"
            style="background:rgba(255,255,255,0.1);color:#fff;border:1px solid rgba(255,255,255,0.2);padding:5px 12px;border-radius:999px;font-size:12px;font-weight:700;cursor:pointer;">
            Copy Caption
          </button>
        </div>
        <textarea id="igCap" name="socialCaption" rows="7"
          style="width:100%;box-sizing:border-box;background:#060B16;color:#cbd5e1;border:1px solid rgba(255,255,255,0.14);border-radius:14px;padding:14px;font-size:13.5px;line-height:1.5;font-family:inherit;resize:vertical;">${escapeHtml(
            draft.socialCaption
          )}</textarea>
      </div>

      <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:18px;">
        ${
          xAlreadyPosted && zapierSent && (!hasReelVideo || !directYtConfigured || ytAlreadyPosted)
            ? `<a href="https://x.com/${CBS_X_HANDLE}/status/${encodeURIComponent(
                draft.tweetId || ''
              )}" target="_blank" style="flex:1;text-align:center;background:#10b981;color:#03060e;padding:13px 20px;border-radius:14px;font-weight:800;text-decoration:none;font-size:14px;">Already Published Across Channels &rarr;</a>`
            : `<button id="publishBtn" type="submit" style="flex:1;background:linear-gradient(90deg,#2563eb,#06b6d4);color:#ffffff;border:none;padding:13px 20px;border-radius:14px;font-weight:800;font-size:14px;cursor:pointer;">🚀 Publish to Selected Channels</button>`
        }
        <a href="${discardUrl}" style="background:rgba(244,63,94,0.12);color:#fda4af;border:1px solid rgba(244,63,94,0.3);padding:13px 18px;border-radius:14px;font-weight:700;text-decoration:none;font-size:14px;">Discard</a>
      </div>
    </form>

    ${
      hasReelVideo
        ? `<div style="margin-top:14px;padding:14px;background:rgba(139,92,246,0.1);border:1px solid rgba(167,139,250,0.3);border-radius:14px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
            <span style="font-size:13px;color:#ddd6fe;font-weight:600;">📲 9:16 Vertical Video MP4 — ${
              zapierSent
                ? 'Dispatched via Zapier'
                : duplicateReel
                ? 'Already live on IG/FB/YT (duplicate guard active)'
                : 'Ready for IG Reels, FB Reels & YouTube Shorts'
            }</span>
            <a href="${escapeHtml(
              draft.reelMediaUrl || ''
            )}" target="_blank" style="background:#8b5cf6;color:#ffffff;padding:8px 14px;border-radius:999px;font-size:12px;font-weight:800;text-decoration:none;">Open 9:16 Video</a>
          </div>`
        : `<div style="margin-top:16px;padding:16px;background:rgba(56,189,248,0.08);border:1px solid rgba(56,189,248,0.28);border-radius:16px;">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:12px;">
              <span style="font-size:13px;color:#bae6fd;font-weight:700;">🖼️ Auto-Generated 1080×1350 Branded Visual Card (IG Feed + FB Photo)</span>
              <a href="${escapeHtml(cardUrl)}" target="_blank" style="background:#0ea5e9;color:#03060e;padding:6px 12px;border-radius:999px;font-size:12px;font-weight:800;text-decoration:none;">Open Full PNG</a>
            </div>
            <img src="${escapeHtml(cardUrl)}" alt="Capital Bridge Solutions branded social card preview" width="320" height="400" loading="lazy" style="display:block;margin:0 auto;max-width:100%;height:auto;border-radius:14px;border:1px solid rgba(255,255,255,0.14);" />
          </div>`
    }

    ${
      draft.mediaUrl
        ? `<div style="margin-top:12px;padding:14px;background:rgba(16,185,129,0.08);border:1px solid rgba(16,185,129,0.25);border-radius:14px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
            <span style="font-size:13px;color:#a7f3d0;font-weight:600;">🎬 HD Video Attached for X (@${CBS_X_HANDLE})</span>
            <a href="${escapeHtml(
              draft.mediaUrl
            )}" target="_blank" style="background:#10b981;color:#03060e;padding:8px 14px;border-radius:999px;font-size:12px;font-weight:800;text-decoration:none;">Open X Video</a>
          </div>`
        : ''
    }
  </div>

  <script>
    (function() {
      var btn = document.getElementById('publishBtn');
      if (!btn) return;
      function syncLabel() {
        var names = [];
        var cx = document.getElementById('ch-x');
        var cig = document.getElementById('ch-ig');
        var cfb = document.getElementById('ch-fb');
        var cyt = document.getElementById('ch-yt');
        var cgbp = document.getElementById('ch-gbp');
        if (cx && cx.checked && !cx.disabled) names.push('X');
        if (cig && cig.checked && !cig.disabled) names.push('IG');
        if (cfb && cfb.checked && !cfb.disabled) names.push('FB');
        if (cyt && cyt.checked && !cyt.disabled) names.push('YT');
        if (cgbp && cgbp.checked && !cgbp.disabled) names.push('GBP');
        if (names.length === 0) {
          btn.disabled = true;
          btn.style.opacity = '0.5';
          btn.textContent = 'Select at least 1 channel above';
        } else {
          btn.disabled = false;
          btn.style.opacity = '1';
          btn.textContent = '🚀 Publish to ' + names.join(' + ');
        }
      }
      ['ch-x','ch-ig','ch-fb','ch-yt','ch-gbp'].forEach(function(id) {
        var el = document.getElementById(id);
        if (el) el.addEventListener('change', syncLabel);
      });
      syncLabel();
    })();
  </script>
</body>
</html>`;

  return new NextResponse(html, {
    status: 200,
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  });
}
