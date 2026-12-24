/**
 * 1-Click Light Mode Partner Prospect Discard Endpoint (Supabase-backed)
 */

import { NextRequest, NextResponse } from 'next/server';
import { verifyMarketingToken } from '@/lib/socialDraftEngine';
import {
  getPartnerOutreach,
  PARTNER_TRACK_META,
  updatePartnerOutreach,
} from '@/lib/partnerOutreachEngine';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function escapeHtml(text: string): string {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id') || '';
  const token = searchParams.get('token') || '';

  if (!id || !token) {
    return new NextResponse('Missing ID or token.', { status: 400 });
  }
  if (!verifyMarketingToken(id, token)) {
    return new NextResponse('Unauthorized: Invalid approval token.', { status: 401 });
  }

  const partner = await getPartnerOutreach(id);
  if (!partner) {
    return new NextResponse('Partner prospect not found.', { status: 404 });
  }

  await updatePartnerOutreach(id, {
    status: 'discarded',
    discardedAt: new Date().toISOString(),
  });

  const meta = PARTNER_TRACK_META[partner.track];

  return new NextResponse(
    `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="color-scheme" content="light" />
  <meta name="robots" content="noindex,nofollow" />
  <title>Partner Discarded — Capital Bridge Solutions</title>
</head>
<body style="margin:0;min-height:100vh;background:#f1f5f9;color:#0f172a;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;display:flex;align-items:center;justify-content:center;padding:24px;">
  <div style="max-width:480px;width:100%;background:#ffffff;border:1px solid #e2e8f0;border-radius:24px;padding:32px;text-align:center;box-shadow:0 1px 4px rgba(15,23,42,0.06);">
    <div style="font-size:12px;font-weight:800;color:${meta.accentColor};text-transform:uppercase;letter-spacing:0.1em;margin-bottom:8px;">
      ${meta.emoji} ${escapeHtml(meta.shortLabel)}
    </div>
    <h1 style="margin:0 0 10px 0;font-size:22px;color:#334155;">Partner Discarded</h1>
    <p style="margin:0 0 12px 0;color:#0f172a;font-size:15px;font-weight:700;">
      ${escapeHtml(partner.firmName)} (${escapeHtml(partner.city)}, CA)
    </p>
    <p style="margin:0 0 22px 0;color:#64748b;font-size:14px;line-height:1.5;">
      Removed cleanly from your outreach queue. No email was sent.
    </p>
    <a href="https://www.capitalbridgesolutions.com/admin/leads" style="display:inline-block;background:#0f172a;color:#fff;padding:11px 22px;border-radius:999px;font-weight:600;text-decoration:none;font-size:14px;">
      Open Admin Leads CRM
    </a>
  </div>
</body>
</html>`,
    { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
  );
}
