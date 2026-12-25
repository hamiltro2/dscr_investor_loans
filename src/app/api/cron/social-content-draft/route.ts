/**
 * Automated 3x/Week CBS Social Content & Video Approval Cron
 * Schedule: Mon / Wed / Fri at 9:00–10:00 AM PT (`0 17 * * 1,3,5` UTC)
 *
 * Replaces the legacy hourly fake-listing GitHub Action.
 * Generates 1 authentic, compliant, lead-magnet-focused draft via GPT-6.3 Astra,
 * stores it in Supabase `SocialPostDraft`, and sends a clean 1-click Telegram
 * approval card (`Approve & Post to X`, `Edit Before Posting`, `Discard`).
 *
 * Query helpers:
 *   - `?preview=1`      -> generates & returns draft JSON without saving or pinging Telegram
 *   - `?testDraft=1`    -> saves a real draft & sends a labeled approval card to Telegram right now
 *   - `?pillar=<name>`  -> force pillar (`equity_rescue_county`, `dscr_investor`, `hea_buyout`, `integrity_film`)
 *   - `?film=<key>`     -> queue verified final 9:16 Reel (`film2_bright`, `film3_equity`, `film4_dscr`, `film5_adu`, `film6_hardmoney`)
 *   - `?videoUrl=https://...&title=...` -> queue a brand-new 9:16 vertical video for 4-platform launch (X + IG + FB + YT)
 */

import { NextRequest, NextResponse } from 'next/server';
import {
  SocialPillar,
  buildCustomVideoDraft,
  buildFinalFilmDraft,
  generateSocialDraft,
  saveSocialDraft,
  sendSocialDraftToTelegram,
} from '@/lib/socialDraftEngine';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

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

  if (!process.env.CRON_SECRET && ua.startsWith('vercel-cron/')) {
    return true;
  }

  return false;
}

export async function GET(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const previewOnly = req.nextUrl.searchParams.get('preview') === '1';
  const isTestDraft = req.nextUrl.searchParams.get('testDraft') === '1';
  const pillar = req.nextUrl.searchParams.get('pillar') || undefined;
  const filmParam = req.nextUrl.searchParams.get('film');
  const customVideoUrl = req.nextUrl.searchParams.get('videoUrl')?.trim();
  const customTitle = req.nextUrl.searchParams.get('title')?.trim();
  const customTargetUrl = req.nextUrl.searchParams.get('targetUrl')?.trim();
  const customYoutubeTitle = req.nextUrl.searchParams.get('youtubeTitle')?.trim();
  const customXVideoUrl = req.nextUrl.searchParams.get('xVideoUrl')?.trim();

  try {
    const validPillar: SocialPillar | undefined =
      pillar === 'equity_rescue_county' ||
      pillar === 'dscr_investor' ||
      pillar === 'hea_buyout' ||
      pillar === 'integrity_film'
        ? pillar
        : undefined;

    const draft =
      customVideoUrl && customVideoUrl.startsWith('https://')
        ? buildCustomVideoDraft({
            title: customTitle || 'New Capital Bridge Solutions Film',
            pillar: validPillar,
            targetUrl: customTargetUrl,
            reelMediaUrl: customVideoUrl,
            mediaUrl: customXVideoUrl || customVideoUrl,
            youtubeTitle: customYoutubeTitle,
          })
        : filmParam === 'film2_bright' ||
          filmParam === 'film3_equity' ||
          filmParam === 'film4_dscr' ||
          filmParam === 'film5_adu' ||
          filmParam === 'film6_hardmoney'
        ? buildFinalFilmDraft(filmParam)
        : await generateSocialDraft(pillar);

    if (previewOnly) {
      return NextResponse.json({
        ok: true,
        previewOnly: true,
        draft,
      });
    }

    const saved = await saveSocialDraft(draft);
    if (!saved) {
      return NextResponse.json(
        { ok: false, error: 'Failed to save draft to Supabase SocialPostDraft table' },
        { status: 500 }
      );
    }

    const tg = await sendSocialDraftToTelegram(draft, isTestDraft);
    return NextResponse.json({
      ok: tg.ok,
      saved,
      telegramSent: tg.ok,
      telegramError: tg.error || null,
      draft: {
        id: draft.id,
        pillar: draft.pillar,
        title: draft.title,
        targetUrl: draft.targetUrl,
        modelUsed: draft.modelUsed,
        xTextLength: draft.xText.length,
      },
    });
  } catch (err: unknown) {
    console.error('[Social Content Cron] Error:', err);
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Social draft generation failed' },
      { status: 500 }
    );
  }
}
