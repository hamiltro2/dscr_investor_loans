/**
 * 1-Click Social Approval & Live Unified 4-Platform Publisher
 * (`@capbridgesol` on X + Zapier Webhook for IG Reels/Photos, FB Reels/Photos & YouTube Shorts)
 *
 * - GET  /api/marketing/approve?id=<draftId>&token=<hmac>  -> publishes directly from Telegram
 * - POST /api/marketing/approve (form or JSON)             -> publishes selected channels + edits from /api/marketing/preview
 *
 * Built-in duplicate protection:
 *   - Guards against double-clicks on both X (`tweetId`) and Zapier (`zapierDispatchedAt`).
 *   - On 1-click Telegram approval, automatically skips IG/FB/YT if a 9:16 video is already live
 *     (preventing duplicate Reels/Shorts) while still supporting fresh 4-platform video launches
 *     and fresh 3-platform branded visual card posts (X + IG Feed + FB Page Photo).
 */

import { NextRequest, NextResponse } from 'next/server';
import {
  CBS_X_HANDLE,
  SocialPlatformSelection,
  verifyMarketingToken,
  getSocialDraft,
  updateSocialDraft,
  postTweetToCBS,
  dispatchSocialToZapier,
  isZapierReelsWebhookConfigured,
  isVideoAlreadyPublishedOnReels,
} from '@/lib/socialDraftEngine';
import {
  isDirectYouTubeConfigured,
  publishShortToCBSYouTube,
} from '@/lib/youtubeShortsPublisher';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderStatusHtml(params: {
  title: string;
  accent: string;
  message: string;
  tweetText?: string;
  tweetId?: string | null;
  youtubeUrl?: string | null;
  targetUrl?: string;
  platformBadges?: string[];
  reelNotice?: string;
  errorDetail?: string;
}) {
  const tweetLink = params.tweetId
    ? `<a href="https://x.com/${CBS_X_HANDLE}/status/${encodeURIComponent(
        params.tweetId
      )}" target="_blank" style="display:inline-block;background:#0ea5e9;color:#03060e;padding:12px 24px;border-radius:999px;font-weight:700;text-decoration:none;margin:6px;">View Live Post on X &rarr;</a>`
    : '';
  const youtubeLink = params.youtubeUrl
    ? `<a href="${escapeHtml(
        params.youtubeUrl
      )}" target="_blank" style="display:inline-block;background:#ef4444;color:#ffffff;padding:12px 22px;border-radius:999px;font-weight:700;text-decoration:none;margin:6px;">Watch YouTube Short &rarr;</a>`
    : '';
  const targetLink = params.targetUrl
    ? `<a href="${escapeHtml(
        params.targetUrl
      )}" target="_blank" style="display:inline-block;background:rgba(255,255,255,0.1);color:#fff;border:1px solid rgba(255,255,255,0.18);padding:12px 22px;border-radius:999px;font-weight:600;text-decoration:none;margin:6px;">Open Landing Page</a>`
    : '';
  const badgesHtml =
    params.platformBadges && params.platformBadges.length > 0
      ? `<div style="display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin:0 0 16px 0;">${params.platformBadges
          .map(
            (b) =>
              `<span style="background:rgba(16,185,129,0.16);border:1px solid rgba(16,185,129,0.4);color:#6ee7b7;padding:5px 12px;border-radius:999px;font-size:12px;font-weight:700;">${escapeHtml(
                b
              )}</span>`
          )
          .join('')}</div>`
      : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(params.title)} — Capital Bridge Solutions</title>
</head>
<body style="margin:0;min-height:100vh;background:#060B16;color:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;display:flex;align-items:center;justify-content:center;padding:24px;">
  <div style="max-width:580px;width:100%;background:#0d1527;border:1px solid rgba(255,255,255,0.12);border-radius:24px;padding:32px;text-align:center;box-shadow:0 24px 60px rgba(0,0,0,0.5);">
    <div style="font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#94a3b8;margin-bottom:8px;">Capital Bridge Solutions &bull; Unified Social Desk</div>
    <h1 style="margin:0 0 12px 0;font-size:24px;color:${params.accent};">${escapeHtml(params.title)}</h1>
    ${badgesHtml}
    <p style="margin:0 0 18px 0;color:#cbd5e1;font-size:15px;line-height:1.55;">${escapeHtml(params.message)}</p>
    ${
      params.tweetText
        ? `<div style="text-align:left;background:#060B16;border:1px solid rgba(255,255,255,0.1);border-radius:14px;padding:16px;margin:16px 0;font-size:14px;line-height:1.55;white-space:pre-wrap;color:#e2e8f0;">${escapeHtml(
            params.tweetText
          )}</div>`
        : ''
    }
    ${
      params.reelNotice
        ? `<div style="text-align:left;background:rgba(139,92,246,0.12);border:1px solid rgba(167,139,250,0.35);border-radius:12px;padding:12px 14px;margin:14px 0;font-size:13px;line-height:1.5;color:#ddd6fe;">${escapeHtml(
            params.reelNotice
          )}</div>`
        : ''
    }
    ${
      params.errorDetail
        ? `<div style="text-align:left;background:rgba(244,63,94,0.12);border:1px solid rgba(244,63,94,0.35);border-radius:12px;padding:14px;margin:16px 0;font-size:12px;font-family:monospace;color:#fda4af;word-break:break-word;">${escapeHtml(
            params.errorDetail
          )}</div>`
        : ''
    }
    <div style="margin-top:20px;">${tweetLink}${youtubeLink}${targetLink}</div>
  </div>
</body>
</html>`;
}

async function publishDraft(params: {
  id: string;
  token: string;
  overrideText?: string;
  overrideCaption?: string;
  overrideYoutubeTitle?: string;
  mode?: string;
  selection?: Partial<SocialPlatformSelection>;
  hasCustomSelection?: boolean;
}) {
  const {
    id,
    token,
    overrideText,
    overrideCaption,
    overrideYoutubeTitle,
    mode,
    selection,
    hasCustomSelection,
  } = params;

  if (!id || !token) {
    return new NextResponse(
      renderStatusHtml({
        title: 'Missing Parameters',
        accent: '#f43f5e',
        message: 'Approval link is missing draft ID or verification token.',
      }),
      { status: 400, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
    );
  }

  if (!verifyMarketingToken(id, token)) {
    return new NextResponse(
      renderStatusHtml({
        title: 'Unauthorized Link',
        accent: '#f43f5e',
        message: 'This approval token is invalid or expired.',
      }),
      { status: 401, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
    );
  }

  const draft = await getSocialDraft(id);
  if (!draft) {
    return new NextResponse(
      renderStatusHtml({
        title: 'Draft Not Found',
        accent: '#f59e0b',
        message: 'This social draft could not be found in Supabase.',
      }),
      { status: 404, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
    );
  }

  const finalTweetText = (overrideText?.trim() || draft.xText || '').trim();
  const finalCaption = (overrideCaption?.trim() || draft.socialCaption || '').trim();
  const finalYoutubeTitle = (overrideYoutubeTitle?.trim() || draft.youtubeTitle || draft.title || '')
    .trim()
    .slice(0, 100);

  const hasReelVideo = Boolean(draft.reelMediaUrl?.trim().startsWith('https://'));
  const zapierConfigured = isZapierReelsWebhookConfigured();
  const directYtConfigured = isDirectYouTubeConfigured();
  const ytAlreadyPosted = Boolean(draft.zapierResponse?.youtubeDirect?.videoId);
  const duplicateReel = hasReelVideo
    ? await isVideoAlreadyPublishedOnReels(draft.reelMediaUrl, draft.id)
    : false;

  // Determine exact target platforms
  let wantX = !draft.tweetId;
  let wantIG = zapierConfigured && !draft.zapierDispatchedAt && !duplicateReel;
  let wantFB = zapierConfigured && !draft.zapierDispatchedAt && !duplicateReel;
  let wantYT =
    hasReelVideo &&
    !duplicateReel &&
    (directYtConfigured ? !ytAlreadyPosted : zapierConfigured && !draft.zapierDispatchedAt);
  let wantGBP = zapierConfigured && !draft.zapierDispatchedAt && !duplicateReel;

  if (mode === 'reels_only') {
    wantX = false;
    wantIG = zapierConfigured && !draft.zapierDispatchedAt;
    wantFB = zapierConfigured && !draft.zapierDispatchedAt;
    wantYT =
      hasReelVideo &&
      (directYtConfigured ? !ytAlreadyPosted : zapierConfigured && !draft.zapierDispatchedAt);
    wantGBP = zapierConfigured && !draft.zapierDispatchedAt;
  } else if (hasCustomSelection && selection) {
    wantX = Boolean(selection.x) && !draft.tweetId;
    wantIG = Boolean(selection.instagram) && zapierConfigured && !draft.zapierDispatchedAt;
    wantFB = Boolean(selection.facebook) && zapierConfigured && !draft.zapierDispatchedAt;
    wantYT =
      Boolean(selection.youtube) &&
      hasReelVideo &&
      (directYtConfigured ? !ytAlreadyPosted : zapierConfigured && !draft.zapierDispatchedAt);
    wantGBP = Boolean(selection.gbp) && zapierConfigured && !draft.zapierDispatchedAt;
  }

  const wantDirectYT = wantYT && directYtConfigured;
  const wantZapierYT = wantYT && !directYtConfigured;
  const wantAnyZapier = wantIG || wantFB || wantZapierYT || wantGBP;

  // Guard if already completely published
  if (!wantX && !wantDirectYT && !wantAnyZapier) {
    return new NextResponse(
      renderStatusHtml({
        title: draft.status === 'posted' ? 'Already Published' : 'No Channels Selected',
        accent: draft.status === 'posted' ? '#10b981' : '#f59e0b',
        message:
          draft.status === 'posted'
            ? 'This draft was already published across its selected channels (duplicate prevented).'
            : 'Please select at least one social platform in the preview desk before publishing.',
        tweetText: draft.xText,
        tweetId: draft.tweetId,
        youtubeUrl: draft.zapierResponse?.youtubeDirect?.url || null,
        targetUrl: draft.targetUrl,
        reelNotice: draft.zapierDispatchedAt
          ? 'Instagram / Facebook / YouTube dispatch was already completed.'
          : undefined,
      }),
      { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
    );
  }

  // 1. Publish to X (`@capbridgesol`) if requested
  let tweetId: string | null = draft.tweetId || null;
  let attachedVideo = false;
  let xError: string | null = null;

  if (wantX) {
    if (!finalTweetText) {
      xError = 'Cannot publish an empty post to X.com.';
    } else {
      const xResult = await postTweetToCBS(finalTweetText, {
        mediaUrl: draft.mediaUrl,
        targetUrl: draft.targetUrl,
      });
      if (xResult.success) {
        tweetId = xResult.tweetId || null;
        attachedVideo = Boolean(xResult.attachedVideo);
      } else {
        xError = xResult.error || 'Unknown X API error';
      }
    }
  }

  // 2. Publish YouTube Short directly via YouTube Data API v3 (bypasses Zapier throttle)
  let ytDirectResult: {
    videoId: string;
    url: string;
    title: string;
    privacyStatus: string;
    channelId?: string;
    publishedAt: string;
  } | null = draft.zapierResponse?.youtubeDirect || null;
  let ytDirectSucceeded = false;
  let ytDirectError: string | null = null;

  if (wantDirectYT && draft.reelMediaUrl) {
    const tagsByPillar: Record<string, string[]> = {
      equity_rescue_county: ['CaliforniaHomeowners', 'HomeEquity', 'MortgageRates', 'SecondMortgage', 'Shorts'],
      dscr_investor: ['DSCRLoans', 'RealEstateInvestor', 'RentalProperty', 'HardMoneyExit', 'Shorts'],
      hea_buyout: ['HomeEquityAgreement', 'HEABuyout', 'CaliforniaRealEstate', 'HomeEquity', 'Shorts'],
      integrity_film: ['CapitalBridgeSolutions', 'CaliforniaMortgage', 'RealEstateFinancing', 'DSCRLoans', 'Shorts'],
    };
    const ytRes = await publishShortToCBSYouTube({
      videoUrl: draft.reelMediaUrl,
      title: finalYoutubeTitle,
      description: finalCaption,
      tags: tagsByPillar[draft.pillar] || ['CapitalBridgeSolutions', 'CaliforniaRealEstate', 'Shorts'],
      privacyStatus: 'public',
    });
    if (ytRes.success && ytRes.videoId && ytRes.url) {
      ytDirectSucceeded = true;
      ytDirectResult = {
        videoId: ytRes.videoId,
        url: ytRes.url,
        title: ytRes.title || finalYoutubeTitle,
        privacyStatus: ytRes.privacyStatus || 'public',
        channelId: ytRes.channelId,
        publishedAt: new Date().toISOString(),
      };
    } else {
      ytDirectError = ytRes.error || 'Direct YouTube Shorts upload failed';
    }
  }

  // 3. Dispatch remaining platforms to Zapier (Instagram + Facebook + GBP, and YT fallback only if direct YT isn't configured)
  let zapResult = null;
  if (wantAnyZapier) {
    zapResult = await dispatchSocialToZapier(draft, {
      socialCaption: finalCaption,
      youtubeTitle: finalYoutubeTitle,
      tweetId,
      platforms: {
        facebook: wantFB,
        instagram: wantIG,
        youtube: wantZapierYT,
        gbp: wantGBP,
      },
      forcePostType: hasReelVideo ? 'video' : 'image',
    });
  }

  const xSucceeded = wantX && !xError;
  const zapSucceeded = Boolean(zapResult?.dispatched);

  if (!xSucceeded && !ytDirectSucceeded && !zapSucceeded) {
    return new NextResponse(
      renderStatusHtml({
        title: 'Publish Failed',
        accent: '#f43f5e',
        message: 'Could not publish to the requested social channels.',
        tweetText: finalTweetText,
        errorDetail:
          [xError, ytDirectError, zapResult?.error].filter(Boolean).join(' | ') ||
          'Unknown error',
        targetUrl: draft.targetUrl,
      }),
      { status: 502, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
    );
  }

  const nowIso = new Date().toISOString();
  const postMode = hasReelVideo ? 'video' : 'image';
  const publishedBadges: string[] = [];
  if (xSucceeded) {
    publishedBadges.push(attachedVideo ? `✓ X (@${CBS_X_HANDLE} + HD Video)` : `✓ X (@${CBS_X_HANDLE})`);
  }
  if (ytDirectSucceeded) {
    publishedBadges.push('✓ YouTube Short (Direct API)');
  }
  if (zapSucceeded && wantIG) {
    publishedBadges.push(postMode === 'video' ? '✓ Instagram Reel' : '✓ Instagram Feed Card');
  }
  if (zapSucceeded && wantFB) {
    publishedBadges.push(postMode === 'video' ? '✓ Facebook Reel' : '✓ Facebook Page Photo');
  }
  if (zapSucceeded && wantZapierYT) {
    publishedBadges.push('✓ YouTube Short');
  }
  if (zapSucceeded && wantGBP) {
    publishedBadges.push('✓ Google Business Profile');
  }

  const nextZapierResponse = {
    ...(draft.zapierResponse || {}),
    ...(zapResult
      ? {
          mode: zapResult.mode || postMode,
          platforms: zapResult.platforms || {
            facebook: wantFB,
            instagram: wantIG,
            youtube: wantZapierYT,
            gbp: wantGBP,
          },
          imageUrl: zapResult.imageUrl || null,
          httpStatus: zapResult.httpStatus || null,
          body: zapResult.responseBody || null,
          error: zapResult.error || null,
        }
      : {}),
    ...(ytDirectResult ? { youtubeDirect: ytDirectResult } : {}),
    ...(ytDirectError ? { youtubeDirectError: ytDirectError } : {}),
  };

  await updateSocialDraft(id, {
    status: 'posted',
    xText: finalTweetText,
    socialCaption: finalCaption,
    youtubeTitle: finalYoutubeTitle,
    tweetId,
    postedAt: draft.postedAt || nowIso,
    zapierDispatchedAt: zapSucceeded ? nowIso : draft.zapierDispatchedAt || null,
    zapierDispatchStatus: zapResult ? zapResult.status : draft.zapierDispatchStatus || null,
    zapierResponse: Object.keys(nextZapierResponse).length > 0 ? nextZapierResponse : null,
  });

  const notices: string[] = [];
  if (ytDirectSucceeded && ytDirectResult?.url) {
    notices.push(`▶️ YouTube Short live via Direct API: ${ytDirectResult.url}`);
  } else if (ytDirectError) {
    notices.push(`⚠️ YouTube Direct API failed: ${ytDirectError}`);
  }
  if (zapSucceeded) {
    const zNames: string[] = [];
    if (wantIG) zNames.push(postMode === 'video' ? 'Instagram Reels' : 'Instagram Feed');
    if (wantFB) zNames.push(postMode === 'video' ? 'Facebook Reels' : 'Facebook Page Photo');
    if (wantZapierYT) zNames.push('YouTube Shorts');
    if (wantGBP) zNames.push('Google Business Profile');
    if (zNames.length > 0) {
      notices.push(`📲 Dispatched via Zapier to: ${zNames.join(' · ')}.`);
    }
  } else if (duplicateReel && !hasCustomSelection) {
    notices.push(
      '🛡️ Duplicate Guard: Instagram, Facebook & YouTube were skipped because this 9:16 video is already live there.'
    );
  } else if (zapResult?.status === 'failed') {
    notices.push(
      `⚠️ Zapier multi-platform dispatch failed${xSucceeded || ytDirectSucceeded ? ' (other platforms succeeded)' : ''}: ${
        zapResult.error || 'Unknown error'
      }`
    );
  }
  const reelNotice = notices.length > 0 ? notices.join(' ') : undefined;

  // Send crisp Telegram confirmation listing every published channel
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (botToken && chatId) {
    const liveUrl = tweetId
      ? `https://x.com/${CBS_X_HANDLE}/status/${tweetId}`
      : ytDirectResult?.url || draft.targetUrl;
    const channelsLine = publishedBadges.join(' · ');
    const ytLine = ytDirectResult?.url
      ? `\n▶️ [Watch Live YouTube Short](${ytDirectResult.url})`
      : '';
    const warnings = [
      xError ? `X: ${xError}` : null,
      ytDirectError ? `YouTube: ${ytDirectError}` : null,
      zapResult?.status === 'failed' ? `Zapier: ${zapResult.error || 'Dispatch failed'}` : null,
    ].filter(Boolean);
    const warningLine = warnings.length > 0 ? `\n⚠️ *Warning:* ${warnings.join(' | ')}` : '';
    await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: `✅ *━━━ SOCIAL POST PUBLISHED • CBS DESK ━━━*\n\n*Topic:* ${draft.title}\n*Channels:* ${channelsLine}${warningLine}\n🔗 [Open Live Link](${liveUrl})${ytLine}`,
        parse_mode: 'Markdown',
        disable_web_page_preview: true,
      }),
    }).catch(() => {});
  }

  return new NextResponse(
    renderStatusHtml({
      title: `Published (${publishedBadges.length} ${publishedBadges.length === 1 ? 'Channel' : 'Channels'})!`,
      accent: '#10b981',
      platformBadges: publishedBadges,
      message: xSucceeded && attachedVideo
        ? `Your post + native HD video is live on @${CBS_X_HANDLE} (with clickable link in reply), and your selected social channels have been published.`
        : `Your Capital Bridge Solutions post has been published cleanly with zero duplicates.`,
      tweetText: xSucceeded ? finalTweetText : undefined,
      tweetId,
      youtubeUrl: ytDirectResult?.url || null,
      targetUrl: draft.targetUrl,
      reelNotice,
      errorDetail: [xError, ytDirectError].filter(Boolean).join(' | ') || undefined,
    }),
    { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
  );
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const platformsParam = searchParams.get('platforms');
  let selection: Partial<SocialPlatformSelection> | undefined;
  let hasCustomSelection = false;

  if (platformsParam) {
    const parts = new Set(
      platformsParam
        .toLowerCase()
        .split(',')
        .map((s) => s.trim())
    );
    hasCustomSelection = true;
    selection = {
      x: parts.has('x'),
      instagram: parts.has('ig') || parts.has('instagram'),
      facebook: parts.has('fb') || parts.has('facebook'),
      youtube: parts.has('yt') || parts.has('youtube'),
      gbp: parts.has('gbp') || parts.has('google'),
    };
  }

  return publishDraft({
    id: searchParams.get('id') || '',
    token: searchParams.get('token') || '',
    mode: searchParams.get('mode') || undefined,
    selection,
    hasCustomSelection,
  });
}

export async function POST(request: NextRequest) {
  const contentType = request.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    const body = await request.json().catch(() => ({}));
    const hasCustomSelection = Boolean(body.customSelection || body.platforms);
    return publishDraft({
      id: String(body.id || ''),
      token: String(body.token || ''),
      overrideText: body.xText ? String(body.xText) : undefined,
      overrideCaption: body.socialCaption ? String(body.socialCaption) : undefined,
      overrideYoutubeTitle: body.youtubeTitle ? String(body.youtubeTitle) : undefined,
      mode: body.mode ? String(body.mode) : undefined,
      hasCustomSelection,
      selection: hasCustomSelection
        ? {
            x: Boolean(body.platforms?.x ?? body.publishX),
            instagram: Boolean(body.platforms?.instagram ?? body.publishInstagram),
            facebook: Boolean(body.platforms?.facebook ?? body.publishFacebook),
            youtube: Boolean(body.platforms?.youtube ?? body.publishYoutube),
            gbp: Boolean(body.platforms?.gbp ?? body.publishGbp),
          }
        : undefined,
    });
  }

  const form = await request.formData();
  const hasCustomSelection = form.get('customSelection') === '1';
  return publishDraft({
    id: String(form.get('id') || ''),
    token: String(form.get('token') || ''),
    overrideText: form.get('xText') ? String(form.get('xText')) : undefined,
    overrideCaption: form.get('socialCaption') ? String(form.get('socialCaption')) : undefined,
    overrideYoutubeTitle: form.get('youtubeTitle') ? String(form.get('youtubeTitle')) : undefined,
    mode: form.get('mode') ? String(form.get('mode')) : undefined,
    hasCustomSelection,
    selection: hasCustomSelection
      ? {
          x: form.get('publishX') === '1',
          instagram: form.get('publishInstagram') === '1',
          facebook: form.get('publishFacebook') === '1',
          youtube: form.get('publishYoutube') === '1',
          gbp: form.get('publishGbp') === '1',
        }
      : undefined,
  });
}
