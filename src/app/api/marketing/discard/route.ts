/**
 * 1-Click Social Draft Discard Endpoint (Supabase-backed — zero filesystem writes)
 */

import { NextRequest, NextResponse } from 'next/server';
import {
  verifyMarketingToken,
  getSocialDraft,
  updateSocialDraft,
} from '@/lib/socialDraftEngine';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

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

  const draft = await getSocialDraft(id);
  if (!draft) {
    return new NextResponse('Draft not found.', { status: 404 });
  }

  await updateSocialDraft(id, {
    status: 'discarded',
    discardedAt: new Date().toISOString(),
  });

  return new NextResponse(
    `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Draft Discarded — Capital Bridge Solutions</title>
</head>
<body style="margin:0;min-height:100vh;background:#060B16;color:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;display:flex;align-items:center;justify-content:center;padding:24px;">
  <div style="max-width:480px;width:100%;background:#0d1527;border:1px solid rgba(255,255,255,0.12);border-radius:24px;padding:32px;text-align:center;">
    <h1 style="margin:0 0 10px 0;font-size:22px;color:#94a3b8;">Draft Discarded</h1>
    <p style="margin:0 0 22px 0;color:#cbd5e1;font-size:14px;line-height:1.5;">
      Removed cleanly from your publishing queue. Nothing was posted to X.com.
    </p>
    <a href="https://www.capitalbridgesolutions.com/admin/leads" style="display:inline-block;background:rgba(255,255,255,0.1);color:#fff;padding:11px 22px;border-radius:999px;font-weight:600;text-decoration:none;font-size:14px;">
      Open Admin Leads CRM
    </a>
  </div>
</body>
</html>`,
    { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
  );
}
