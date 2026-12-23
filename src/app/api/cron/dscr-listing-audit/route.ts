/**
 * Automated Weekday Live DSCR Listing Audit Cron (GPT-6.3 Astra + Web Search)
 * Schedule: Mon–Fri at 8:30 AM PST / 9:30 AM PDT (`30 16 * * 1-5` UTC)
 *
 * Replaces the legacy disabled GitHub Action & hardcoded fake listings.
 * Uses GPT-6.3 Astra with live web search to find real active 2–4 unit / ADU
 * investment properties, scores each listing deterministically on 5.99% DSCR math,
 * persists it in Supabase `ListingAudit` (backing live `/audits/[id]` buyer flyers),
 * and delivers 1-click approval cards to Telegram (NEVER auto-emails agents).
 *
 * Query helpers:
 *   - `?limit=3`          -> 1..5 listings (default 3)
 *   - `?market=<name>`    -> override market rotation (e.g. `California`, `Inland Empire`, `Texas`)
 *   - `?preview=1`        -> return scouted JSON without saving to Supabase or sending Telegram
 *   - `?pilot=1`          -> tag Telegram cards with `[LIVE ASTRA PILOT]`
 *   - `?skipTelegram=1`   -> save to Supabase without sending Telegram alerts
 */

import { NextRequest, NextResponse } from 'next/server';
import {
  saveListingAudit,
  scoutRealInvestorListings,
  sendListingAuditToTelegram,
  updateListingAudit,
} from '@/lib/listingAuditEngine';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const SITE_ORIGIN = 'https://www.capitalbridgesolutions.com';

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

  const params = req.nextUrl.searchParams;
  const rawLimit = Number(params.get('limit') || '3');
  const limit = Number.isFinite(rawLimit) ? Math.min(Math.max(Math.round(rawLimit), 1), 5) : 3;
  const market = params.get('market') || undefined;
  const previewOnly = params.get('preview') === '1';
  const isPilot = params.get('pilot') === '1';
  const skipTelegram = params.get('skipTelegram') === '1';
  const requireVerifiedEmail = params.get('allowUnverified') !== '1';

  try {
    const scout = await scoutRealInvestorListings({ limit, market, requireVerifiedEmail });

    if (scout.error) {
      return NextResponse.json(
        {
          ok: false,
          market: scout.market,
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
        market: scout.market,
        modelUsed: scout.modelUsed,
        count: scout.audits.length,
        skippedWithoutEmail: scout.skippedWithoutEmail,
        audits: scout.audits,
      });
    }

    const results = [];
    for (const audit of scout.audits) {
      const saved = await saveListingAudit(audit);
      let telegramSent = false;
      let telegramError: string | null = null;

      if (saved && !skipTelegram) {
        const tg = await sendListingAuditToTelegram(audit, isPilot);
        telegramSent = tg.ok;
        telegramError = tg.error || null;
        if (tg.ok) {
          await updateListingAudit(audit.id, {
            telegramSentAt: new Date().toISOString(),
          });
        }
      }

      results.push({
        id: audit.id,
        address: audit.address,
        market: audit.market,
        propertyType: audit.propertyType,
        units: audit.units,
        purchasePrice: audit.purchasePrice,
        estimatedRent: audit.estimatedRent,
        dscrRatio: audit.dscrRatio,
        monthlyPitia: audit.monthlyPitia,
        monthlyCashFlow: audit.monthlyCashFlow,
        daysOnMarket: audit.daysOnMarket ?? null,
        opportunityScore: audit.opportunityScore,
        agentName: audit.agentName,
        agentBrokerage: audit.agentBrokerage ?? null,
        agentEmail: audit.agentEmail ?? 'unverified',
        agentPhone: audit.agentPhone ?? 'unverified',
        listingUrl: audit.listingUrl,
        flyerUrl: `${SITE_ORIGIN}/deals/${encodeURIComponent(audit.id)}`,
        saved,
        telegramSent,
        telegramError,
      });
    }

    return NextResponse.json({
      ok: results.length === 0 ? true : results.some((r) => r.saved),
      market: scout.market,
      modelUsed: scout.modelUsed,
      count: results.length,
      skippedWithoutEmail: scout.skippedWithoutEmail,
      isPilot,
      results,
    });
  } catch (err: unknown) {
    console.error('[DSCR Listing Audit Cron] Error:', err);
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : 'DSCR listing audit pipeline failed',
      },
      { status: 500 }
    );
  }
}
