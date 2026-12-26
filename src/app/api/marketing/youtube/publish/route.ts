/**
 * Admin Direct YouTube-Only Shorts Publisher
 *
 * Publishes a specific SocialPostDraft (`draftId`) or verified final 9:16 Reel
 * (`filmKey`: film2_bright | film3_equity | film4_dscr | film5_adu | film6_hardmoney)
 * directly to YouTube Shorts via YouTube Data API v3—with zero re-posts to
 * X, Instagram, Facebook, or Google Business Profile.
 */

import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import {
  buildFinalFilmDraft,
  getSocialDraft,
  updateSocialDraft,
} from '@/lib/socialDraftEngine';
import {
  isDirectYouTubeConfigured,
  publishShortToCBSYouTube,
} from '@/lib/youtubeShortsPublisher';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

type ValidFilmKey =
  | 'film2_bright'
  | 'film3_equity'
  | 'film4_dscr'
  | 'film5_adu'
  | 'film6_hardmoney';

const VALID_FILM_KEYS = new Set<ValidFilmKey>([
  'film2_bright',
  'film3_equity',
  'film4_dscr',
  'film5_adu',
  'film6_hardmoney',
]);

function timingSafeEquals(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function isAuthorized(req: NextRequest): boolean {
  const authHeader = req.headers.get('authorization')?.trim() || '';
  const bearer = authHeader.toLowerCase().startsWith('bearer ')
    ? authHeader.slice(7).trim()
    : '';
  const adminKey = req.headers.get('x-admin-key')?.trim() || '';
  const candidates = [bearer, adminKey].filter(Boolean);
  const validSecrets = [
    process.env.MARKETING_APPROVAL_SECRET?.trim(),
    process.env.ADMIN_API_KEY?.trim(),
    process.env.CRON_SECRET?.trim(),
  ].filter(Boolean) as string[];

  return candidates.some((c) => validSecrets.some((s) => timingSafeEquals(c, s)));
}

export async function POST(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  if (!isDirectYouTubeConfigured()) {
    return NextResponse.json(
      {
        ok: false,
        error:
          'Direct YouTube API is not configured yet (missing CBS_YOUTUBE_CLIENT_ID / CBS_YOUTUBE_CLIENT_SECRET / CBS_YOUTUBE_REFRESH_TOKEN).',
      },
      { status: 500 }
    );
  }

  const body = await req.json().catch(() => ({}));
  const draftId = body.draftId ? String(body.draftId).trim() : '';
  const filmKey = body.filmKey ? String(body.filmKey).trim() : '';
  const force = Boolean(body.force);
  const privacyStatus =
    body.privacyStatus === 'unlisted' || body.privacyStatus === 'private'
      ? body.privacyStatus
      : 'public';

  let draft = draftId ? await getSocialDraft(draftId) : null;
  if (!draft && filmKey && VALID_FILM_KEYS.has(filmKey as ValidFilmKey)) {
    draft = buildFinalFilmDraft(filmKey as ValidFilmKey);
  }

  if (!draft || !draft.reelMediaUrl) {
    return NextResponse.json(
      { ok: false, error: 'Provide a valid draftId (with a 9:16 reelMediaUrl) or filmKey.' },
      { status: 400 }
    );
  }

  const existingDirect = draft.zapierResponse?.youtubeDirect;
  if (existingDirect?.videoId && !force) {
    return NextResponse.json({
      ok: true,
      duplicatePrevented: true,
      videoId: existingDirect.videoId,
      url: existingDirect.url || `https://www.youtube.com/shorts/${existingDirect.videoId}`,
      message: 'This draft was already published directly to YouTube Shorts.',
    });
  }

  const tagsByPillar: Record<string, string[]> = {
    equity_rescue_county: ['CaliforniaHomeowners', 'HomeEquity', 'MortgageRates', 'SecondMortgage', 'Shorts'],
    dscr_investor: ['DSCRLoans', 'RealEstateInvestor', 'RentalProperty', 'HardMoneyExit', 'Shorts'],
    hea_buyout: ['HomeEquityAgreement', 'HEABuyout', 'CaliforniaRealEstate', 'HomeEquity', 'Shorts'],
    integrity_film: ['CapitalBridgeSolutions', 'CaliforniaMortgage', 'RealEstateFinancing', 'DSCRLoans', 'Shorts'],
  };

  const result = await publishShortToCBSYouTube({
    videoUrl: draft.reelMediaUrl,
    title: draft.youtubeTitle || draft.title,
    description: draft.socialCaption,
    tags: tagsByPillar[draft.pillar] || ['CapitalBridgeSolutions', 'CaliforniaRealEstate', 'Shorts'],
    privacyStatus,
  });

  if (!result.success || !result.videoId) {
    return NextResponse.json(
      { ok: false, error: result.error || 'YouTube upload failed.' },
      { status: 502 }
    );
  }

  // Persist live YouTube video ID on the Supabase draft if draftId was passed
  if (draftId) {
    const mergedResponse = {
      ...(draft.zapierResponse || {}),
      youtubeDirect: {
        videoId: result.videoId,
        url: result.url,
        title: result.title,
        privacyStatus: result.privacyStatus,
        channelId: result.channelId || null,
        publishedAt: new Date().toISOString(),
      },
    };
    await updateSocialDraft(draftId, { zapierResponse: mergedResponse });
  }

  // Notify Telegram cleanly
  const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();
  if (botToken && chatId) {
    await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: `✅ *━━━ YOUTUBE SHORT PUBLISHED (DIRECT API) ━━━*\n\n*Title:* ${result.title}\n*Privacy:* ${result.privacyStatus}\n🔗 [Watch Live YouTube Short](${result.url})`,
        parse_mode: 'Markdown',
        disable_web_page_preview: false,
      }),
    }).catch(() => {});
  }

  return NextResponse.json({
    ok: true,
    draftId: draftId || null,
    filmKey: filmKey || null,
    videoId: result.videoId,
    url: result.url,
    title: result.title,
    privacyStatus: result.privacyStatus,
    channelId: result.channelId || null,
  });
}
