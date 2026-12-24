/**
 * Automated Mon–Thu California Zero-Cut Partner Outreach Cron (GPT-6.3 Astra + Perplexity Email Gate)
 * Schedule: Mon–Thu at 8:30 AM PST / 9:30 AM PDT (`30 16 * * 1-4` UTC)
 *
 * Weekday Track Rotation (100% California, Verified Email Required):
 *   - Monday    -> `cpa`        (🧮 CA CPA Partner • 5.99% DSCR)
 *   - Tuesday   -> `attorney`   (⚖️ CA Probate / Trust Attorney • Equity Rescue)
 *   - Wednesday -> `contractor` (🏗️ CA ADU / Rehab Contractor • 2nd Lien / Bridge)
 *   - Thursday  -> alternates weekly between `cpa` and `attorney`
 *   - (Friday runs `/api/cron/dscr-listing-audit` for CA Investor Realtors)
 *
 * Query helpers:
 *   - `?track=cpa|attorney|contractor` -> force a specific track
 *   - `?county=<name>`                 -> override county rotation (e.g. `Orange County`, `Los Angeles`)
 *   - `?limit=3`                       -> 1..5 verified partners (default 3)
 *   - `?pilot=1`                       -> label Telegram cards `[LIVE PILOT]`
 *   - `?preview=1`                     -> return JSON without saving or pinging Telegram
 *   - `?skipTelegram=1`                -> save to Supabase without pinging Telegram
 */

import { NextRequest, NextResponse } from 'next/server';
import {
  PartnerTrack,
  savePartnerOutreach,
  scoutCaliforniaPartners,
  sendPartnerOutreachToTelegram,
  updatePartnerOutreach,
} from '@/lib/partnerOutreachEngine';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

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

function selectTodayPartnerTrack(): PartnerTrack {
  // Determine Pacific day of week (0=Sun, 1=Mon, 2=Tue, 3=Wed, 4=Thu, 5=Fri, 6=Sat)
  const ptNow = new Date(
    new Date().toLocaleString('en-US', { timeZone: 'America/Los_Angeles' })
  );
  const dow = ptNow.getDay();
  if (dow === 1) return 'cpa';
  if (dow === 2) return 'attorney';
  if (dow === 3) return 'contractor';
  if (dow === 4) {
    const weekNum = Math.floor(Date.now() / (7 * 24 * 60 * 60 * 1000));
    return weekNum % 2 === 0 ? 'cpa' : 'attorney';
  }
  return 'cpa';
}

export async function GET(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const params = req.nextUrl.searchParams;
  const trackParam = (params.get('track') || '').trim().toLowerCase();
  const track: PartnerTrack =
    trackParam === 'cpa' || trackParam === 'attorney' || trackParam === 'contractor'
      ? trackParam
      : selectTodayPartnerTrack();

  const rawLimit = Number(params.get('limit') || '3');
  const limit = Number.isFinite(rawLimit) ? Math.min(Math.max(Math.round(rawLimit), 1), 5) : 3;
  const county = params.get('county') || undefined;
  const previewOnly = params.get('preview') === '1';
  const isPilot = params.get('pilot') === '1';
  const skipTelegram = params.get('skipTelegram') === '1';
  const requireVerifiedEmail = params.get('allowUnverified') !== '1';

  try {
    const scout = await scoutCaliforniaPartners({
      track,
      limit,
      county,
      requireVerifiedEmail,
    });

    if (scout.error) {
      return NextResponse.json(
        {
          ok: false,
          track: scout.track,
          county: scout.county,
          modelUsed: scout.modelUsed,
          count: 0,
          error: scout.error,
        },
        { status: 502 }
      );
    }

    if (previewOnly) {
      return NextResponse.json({
        ok: true,
        previewOnly: true,
        track: scout.track,
        county: scout.county,
        modelUsed: scout.modelUsed,
        count: scout.partners.length,
        skippedWithoutEmail: scout.skippedWithoutEmail,
        partners: scout.partners,
      });
    }

    const results = [];
    for (const partner of scout.partners) {
      const saved = await savePartnerOutreach(partner);
      let telegramSent = false;
      let telegramError: string | null = null;

      if (saved && !skipTelegram) {
        const tg = await sendPartnerOutreachToTelegram(partner, isPilot);
        telegramSent = tg.ok;
        telegramError = tg.error || null;
        if (tg.ok) {
          await updatePartnerOutreach(partner.id, {
            telegramSentAt: new Date().toISOString(),
          });
        }
      }

      results.push({
        id: partner.id,
        track: partner.track,
        firmName: partner.firmName,
        contactName: partner.contactName,
        contactTitle: partner.contactTitle ?? null,
        contactEmail: partner.contactEmail,
        contactPhone: partner.contactPhone ?? 'unverified',
        city: partner.city,
        county: partner.county,
        website: partner.website ?? null,
        briefUrl: partner.briefUrl,
        opportunityScore: partner.opportunityScore,
        saved,
        telegramSent,
        telegramError,
      });
    }

    return NextResponse.json({
      ok: results.length === 0 ? true : results.some((r) => r.saved),
      track: scout.track,
      county: scout.county,
      modelUsed: scout.modelUsed,
      count: results.length,
      skippedWithoutEmail: scout.skippedWithoutEmail,
      isPilot,
      results,
    });
  } catch (err: unknown) {
    console.error('[Partner Outreach Cron] Error:', err);
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : 'Partner outreach pipeline failed',
      },
      { status: 500 }
    );
  }
}
