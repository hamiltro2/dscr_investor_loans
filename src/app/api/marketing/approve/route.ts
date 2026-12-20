/**
 * 1-Click Social Approval & Live Multi-Platform Publisher
 * (`@capbridgesol` on X + Zapier Webhook for IG Reels, FB Reels & YouTube Shorts)
 *
 * - GET  /api/marketing/approve?id=<draftId>&token=<hmac>  -> publishes draft directly from Telegram
 * - POST /api/marketing/approve (form or JSON)             -> publishes edited text/caption/title from /api/marketing/preview
 *
 * Persists status cleanly in Supabase `SocialPostDraft` (zero read-only filesystem errors),
 * auto-attaches native HD MP4 video + clean link-in-reply on X, dispatches the 9:16 Reel MP4
 * payload to Zapier when configured, and guards against accidental duplicate publishing.
 */

import { NextRequest, NextResponse } from 'next/server';
import {
  CBS_X_HANDLE,
  verifyMarketingToken,
  getSocialDraft,
  updateSocialDraft,
  postTweetToCBS,
  dispatchReelsToZapier,
} from '@/lib/socialDraftEngine';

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
  targetUrl?: string;
  reelNotice?: string;
  errorDetail?: string;
}) {
  const tweetLink = params.tweetId
    ? `<a href="https://x.com/${CBS_X_HANDLE}/status/${encodeURIComponent(
        params.tweetId
      )}" target="_blank" style="display:inline-block;background:#0ea5e9;color:#03060e;padding:12px 24px;border-radius:999px;font-weight:700;text-decoration:none;margin:6px;">View Live Post on X &rarr;</a>`
    : '';
  const targetLink = params.targetUrl
    ? `<a href="${escapeHtml(
        params.targetUrl
      )}" target="_blank" style="display:inline-block;background:rgba(255,255,255,0.1);color:#fff;border:1px solid rgba(255,255,255,0.18);padding:12px 22px;border-radius:999px;font-weight:600;text-decoration:none;margin:6px;">Open Landing Page</a>`
    : '';

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(params.title)} — Capital Bridge Solutions</title>
</head>
<body style="margin:0;min-height:100vh;background:#060B16;color:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;display:flex;align-items:center;justify-content:center;padding:24px;">
  <div style="max-width:560px;width:100%;background:#0d1527;border:1px solid rgba(255,255,255,0.12);border-radius:24px;padding:32px;text-align:center;box-shadow:0 24px 60px rgba(0,0,0,0.5);">
    <div style="font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#94a3b8;margin-bottom:8px;">Capital Bridge Solutions &bull; @${CBS_X_HANDLE}</div>
    <h1 style="margin:0 0 12px 0;font-size:24px;color:${params.accent};">${escapeHtml(params.title)}</h1>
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
    <div style="margin-top:20px;">${tweetLink}${targetLink}</div>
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
}) {
  const { id, token, overrideText, overrideCaption, overrideYoutubeTitle, mode } = params;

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

  const finalCaption = (overrideCaption?.trim() || draft.socialCaption || '').trim();
  const finalYoutubeTitle = (overrideYoutubeTitle?.trim() || draft.youtubeTitle || draft.title || '')
    .trim()
    .slice(0, 100);

  // Optional Reels-only dispatch for drafts already posted to X
  if (mode === 'reels_only') {
    if (draft.zapierDispatchedAt) {
      return new NextResponse(
        renderStatusHtml({
          title: 'Reels Already Dispatched',
          accent: '#10b981',
          message: 'This 9:16 Reel was already sent to Zapier (duplicate prevented).',
          tweetId: draft.tweetId,
          targetUrl: draft.targetUrl,
        }),
        { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
      );
    }

    const zap = await dispatchReelsToZapier(draft, {
      socialCaption: finalCaption,
      youtubeTitle: finalYoutubeTitle,
      tweetId: draft.tweetId,
    });

    await updateSocialDraft(id, {
      socialCaption: finalCaption,
      youtubeTitle: finalYoutubeTitle,
      zapierDispatchedAt: zap.dispatched ? new Date().toISOString() : draft.zapierDispatchedAt || null,
      zapierDispatchStatus: zap.status,
      zapierResponse: zap.responseBody || (zap.error ? { error: zap.error } : null),
    });

    return new NextResponse(
      renderStatusHtml({
        title: zap.dispatched ? 'Reels / Shorts Dispatched!' : 'Zapier Dispatch Not Completed',
        accent: zap.dispatched ? '#10b981' : '#f59e0b',
        message: zap.dispatched
          ? 'Sent 9:16 Reel MP4 + approved caption to Zapier for Instagram Reels, Facebook Pages, and YouTube Shorts.'
          : zap.error || 'Could not dispatch to Zapier.',
        tweetId: draft.tweetId,
        targetUrl: draft.targetUrl,
      }),
      { status: zap.dispatched ? 200 : 502, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
    );
  }

  if (draft.status === 'posted') {
    return new NextResponse(
      renderStatusHtml({
        title: 'Already Published',
        accent: '#10b981',
        message: `This draft was already posted to @${CBS_X_HANDLE} (duplicate prevented).`,
        tweetText: draft.xText,
        tweetId: draft.tweetId,
        targetUrl: draft.targetUrl,
        reelNotice: draft.zapierDispatchedAt
          ? '9:16 Reels / YouTube Shorts were also dispatched to Zapier.'
          : undefined,
      }),
      { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
    );
  }

  const finalTweetText = (overrideText?.trim() || draft.xText || '').trim();
  if (!finalTweetText) {
    return new NextResponse(
      renderStatusHtml({
        title: 'Empty Post',
        accent: '#f43f5e',
        message: 'Cannot publish an empty post to X.com.',
      }),
      { status: 400, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
    );
  }

  const xResult = await postTweetToCBS(finalTweetText, {
    mediaUrl: draft.mediaUrl,
    targetUrl: draft.targetUrl,
  });
  if (!xResult.success) {
    return new NextResponse(
      renderStatusHtml({
        title: 'X.com Publish Failed',
        accent: '#f43f5e',
        message: `Could not publish this post to @${CBS_X_HANDLE}.`,
        tweetText: finalTweetText,
        errorDetail: xResult.error || 'Unknown X API error',
        targetUrl: draft.targetUrl,
      }),
      { status: 502, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
    );
  }

  // Dispatch 9:16 Reels / YouTube Shorts to Zapier if configured & attached (non-fatal to X)
  const zapResult = draft.reelMediaUrl
    ? await dispatchReelsToZapier(draft, {
        socialCaption: finalCaption,
        youtubeTitle: finalYoutubeTitle,
        tweetId: xResult.tweetId || null,
      })
    : { dispatched: false, status: 'skipped_no_reel' as const };

  const nowIso = new Date().toISOString();
  await updateSocialDraft(id, {
    status: 'posted',
    xText: finalTweetText,
    socialCaption: finalCaption,
    youtubeTitle: finalYoutubeTitle,
    tweetId: xResult.tweetId || null,
    postedAt: nowIso,
    zapierDispatchedAt: zapResult.dispatched ? nowIso : null,
    zapierDispatchStatus: zapResult.status,
    zapierResponse:
      'responseBody' in zapResult && zapResult.responseBody
        ? zapResult.responseBody
        : 'error' in zapResult && zapResult.error
        ? { error: zapResult.error }
        : null,
  });

  const reelNotice = zapResult.dispatched
    ? '📲 9:16 Reel dispatched to Zapier for Instagram Reels, Facebook Pages & YouTube Shorts.'
    : zapResult.status === 'failed'
    ? `⚠️ Zapier Reels dispatch failed (X post succeeded): ${'error' in zapResult ? zapResult.error : 'Unknown error'}`
    : undefined;

  // Brief Telegram confirmation
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (botToken && chatId) {
    const liveUrl = xResult.tweetId
      ? `https://x.com/${CBS_X_HANDLE}/status/${xResult.tweetId}`
      : `https://x.com/${CBS_X_HANDLE}`;
    const videoTag = xResult.attachedVideo
      ? '\n🎬 *Native HD Video Attached* (clickable link posted cleanly in reply)'
      : '';
    const reelsTag = zapResult.dispatched
      ? '\n📲 *9:16 Reels / Shorts Dispatched* via Zapier (IG Reels · FB Pages · YouTube Shorts)'
      : '';
    await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: `✅ *Published to @${CBS_X_HANDLE}!*\n\n*Topic:* ${draft.title}${videoTag}${reelsTag}\n🔗 [View Live Post on X](${liveUrl})`,
        parse_mode: 'Markdown',
        disable_web_page_preview: true,
      }),
    }).catch(() => {});
  }

  return new NextResponse(
    renderStatusHtml({
      title: zapResult.dispatched
        ? `Published to @${CBS_X_HANDLE} + Reels/Shorts!`
        : `Published to @${CBS_X_HANDLE}!`,
      accent: '#10b981',
      message: xResult.attachedVideo
        ? `Your Capital Bridge Solutions post + native auto-playing HD video is now live on @${CBS_X_HANDLE} (with your clickable link cleanly posted in the reply).`
        : `Your Capital Bridge Solutions post is now live on @${CBS_X_HANDLE}.`,
      tweetText: finalTweetText,
      tweetId: xResult.tweetId,
      targetUrl: draft.targetUrl,
      reelNotice,
    }),
    { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
  );
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  return publishDraft({
    id: searchParams.get('id') || '',
    token: searchParams.get('token') || '',
    mode: searchParams.get('mode') || undefined,
  });
}

export async function POST(request: NextRequest) {
  const contentType = request.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    const body = await request.json().catch(() => ({}));
    return publishDraft({
      id: String(body.id || ''),
      token: String(body.token || ''),
      overrideText: body.xText ? String(body.xText) : undefined,
      overrideCaption: body.socialCaption ? String(body.socialCaption) : undefined,
      overrideYoutubeTitle: body.youtubeTitle ? String(body.youtubeTitle) : undefined,
      mode: body.mode ? String(body.mode) : undefined,
    });
  }

  const form = await request.formData();
  return publishDraft({
    id: String(form.get('id') || ''),
    token: String(form.get('token') || ''),
    overrideText: form.get('xText') ? String(form.get('xText')) : undefined,
    overrideCaption: form.get('socialCaption') ? String(form.get('socialCaption')) : undefined,
    overrideYoutubeTitle: form.get('youtubeTitle') ? String(form.get('youtubeTitle')) : undefined,
    mode: form.get('mode') ? String(form.get('mode')) : undefined,
  });
}
