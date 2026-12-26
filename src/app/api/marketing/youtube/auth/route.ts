/**
 * One-Time Admin OAuth Starter for Direct YouTube Shorts Publishing
 *
 * Visit:
 *   GET /api/marketing/youtube/auth?secret=<MARKETING_APPROVAL_SECRET>
 *
 * Redirects to Google OAuth consent screen so the Capital Bridge Solutions
 * YouTube channel owner can grant `youtube.upload` and receive a permanent
 * `CBS_YOUTUBE_REFRESH_TOKEN`.
 */

import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import {
  buildYouTubeAuthUrl,
  isYouTubeOAuthClientConfigured,
} from '@/lib/youtubeShortsPublisher';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function timingSafeEquals(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function isAdminAuthorized(req: NextRequest): boolean {
  const secretParam = req.nextUrl.searchParams.get('secret')?.trim() || '';
  const authHeader = req.headers.get('authorization')?.trim() || '';
  const bearer = authHeader.toLowerCase().startsWith('bearer ')
    ? authHeader.slice(7).trim()
    : '';
  const adminKey = req.headers.get('x-admin-key')?.trim() || '';

  const candidates = [secretParam, bearer, adminKey].filter(Boolean);
  const validSecrets = [
    process.env.MARKETING_APPROVAL_SECRET?.trim(),
    process.env.ADMIN_API_KEY?.trim(),
    process.env.CRON_SECRET?.trim(),
  ].filter(Boolean) as string[];

  return candidates.some((c) => validSecrets.some((s) => timingSafeEquals(c, s)));
}

export async function GET(req: NextRequest) {
  if (!isAdminAuthorized(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  if (!isYouTubeOAuthClientConfigured()) {
    return NextResponse.json(
      {
        error:
          'Missing CBS_YOUTUBE_CLIENT_ID or CBS_YOUTUBE_CLIENT_SECRET in environment variables.',
      },
      { status: 500 }
    );
  }

  const redirectUri = `${req.nextUrl.origin}/api/marketing/youtube/callback`;
  const authUrl = buildYouTubeAuthUrl(redirectUri);
  return NextResponse.redirect(authUrl);
}
