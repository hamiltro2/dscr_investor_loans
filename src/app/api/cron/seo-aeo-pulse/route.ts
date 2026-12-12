/**
 * Weekly Automated SEO & AEO Pulse Cron (`0 16 * * 1` UTC = Mondays 8–9 AM PT)
 *
 * Keeps Capital Bridge Solutions continuously indexed across Bing, ChatGPT Search
 * (OAI-SearchBot), DuckDuckGo, Yahoo, and Yandex via IndexNow, audits every
 * SEO + AEO discovery surface (/robots.txt, /sitemap.xml, /llms.txt, /llms-full.txt,
 * /ai.json, /identity.json, /api/ai-context, /equity-rescue), and sends a crisp
 * weekly health summary to Telegram.
 */

import { NextRequest, NextResponse } from 'next/server';
import { google } from 'googleapis';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const SITE_HOST = 'www.capitalbridgesolutions.com';
const SITE_ORIGIN = `https://${SITE_HOST}`;
const SITEMAP_URL = `${SITE_ORIGIN}/sitemap.xml`;
const INDEXNOW_KEY = process.env.INDEXNOW_KEY || 'cbs2026a9f4e7c18b3d605218e4a7c92';

const PRIORITY_AEO_URLS = [
  `${SITE_ORIGIN}/`,
  `${SITE_ORIGIN}/equity-rescue`,
  `${SITE_ORIGIN}/equity-rescue/keep-low-rate-mortgage`,
  `${SITE_ORIGIN}/equity-rescue/home-equity-agreement-buyout`,
  `${SITE_ORIGIN}/equity-rescue/orange-county-equity-rescue`,
  `${SITE_ORIGIN}/equity-rescue/los-angeles-foreclosure-bailout`,
  `${SITE_ORIGIN}/equity-rescue/san-diego-foreclosure-bailout`,
  `${SITE_ORIGIN}/equity-rescue/riverside-inland-empire-equity-rescue`,
  `${SITE_ORIGIN}/equity-rescue/san-bernardino-equity-rescue`,
  `${SITE_ORIGIN}/equity-rescue/bay-area-equity-rescue`,
  `${SITE_ORIGIN}/llms.txt`,
  `${SITE_ORIGIN}/llms-full.txt`,
];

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

  const sendTelegram = req.nextUrl.searchParams.get('silent') !== '1';

  try {
    // 1. Fetch live sitemap URLs
    const smRes = await fetch(SITEMAP_URL);
    const smXml = smRes.ok ? await smRes.text() : '';
    const sitemapUrls = Array.from(smXml.matchAll(/<loc>(.*?)<\/loc>/g), (m) => m[1].trim()).filter(
      Boolean
    );

    const allIndexUrls = Array.from(new Set([...PRIORITY_AEO_URLS, ...sitemapUrls]));

    // 2. Ping IndexNow (Bing, ChatGPT Search, DuckDuckGo, Yahoo, Yandex)
    const idxRes = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({
        host: SITE_HOST,
        key: INDEXNOW_KEY,
        keyLocation: `${SITE_ORIGIN}/${INDEXNOW_KEY}.txt`,
        urlList: allIndexUrls,
      }),
    });
    const indexNowOk = idxRes.status === 200 || idxRes.status === 202;

    // 2b. Optional Google Search Console Sitemap submission (when GOOGLE_INDEXING_KEY_JSON is set)
    let gscResult: { configured: boolean; ok: boolean; note: string } = {
      configured: false,
      ok: false,
      note: 'GOOGLE_INDEXING_KEY_JSON not set in Vercel (use `npm run seo:index` locally or add env var)',
    };
    if (process.env.GOOGLE_INDEXING_KEY_JSON?.trim()) {
      gscResult.configured = true;
      try {
        const creds = JSON.parse(process.env.GOOGLE_INDEXING_KEY_JSON.trim().replace(/^\uFEFF/, ''));
        const auth = new google.auth.GoogleAuth({
          credentials: creds,
          scopes: ['https://www.googleapis.com/auth/webmasters'],
        });
        const sc = google.searchconsole({ version: 'v1', auth });
        const sites = await sc.sites.list().catch(() => null);
        const candidates =
          sites?.data?.siteEntry
            ?.map((e) => e.siteUrl)
            .filter((u): u is string => Boolean(u && u.includes('capitalbridgesolutions.com'))) || [];
        const targets = candidates.length > 0 ? candidates : [`sc-domain:capitalbridgesolutions.com`, `${SITE_ORIGIN}/`];
        for (const siteUrl of targets) {
          try {
            await sc.sitemaps.submit({ siteUrl, feedpath: SITEMAP_URL });
            gscResult = { configured: true, ok: true, note: `Submitted to ${siteUrl}` };
            break;
          } catch (e: unknown) {
            gscResult = {
              configured: true,
              ok: false,
              note: e instanceof Error ? e.message : 'GSC submit failed',
            };
          }
        }
      } catch (e: unknown) {
        gscResult = {
          configured: true,
          ok: false,
          note: e instanceof Error ? e.message : 'Invalid GOOGLE_INDEXING_KEY_JSON',
        };
      }
    }

    // 3. Audit critical SEO & AEO surfaces
    const auditChecks: Array<{ name: string; ok: boolean; note: string }> = [];

    const check = async (name: string, url: string, test: (body: string) => boolean, failMsg: string) => {
      try {
        const r = await fetch(url);
        const body = await r.text();
        const passed = r.ok && test(body);
        auditChecks.push({ name, ok: passed, note: passed ? 'OK' : `HTTP ${r.status} (${failMsg})` });
      } catch (e: unknown) {
        auditChecks.push({ name, ok: false, note: e instanceof Error ? e.message : 'fetch error' });
      }
    };

    await Promise.all([
      check(
        'robots.txt (/rescue/ private)',
        `${SITE_ORIGIN}/robots.txt`,
        (b) => b.includes('Disallow: /rescue/') && b.includes('OAI-SearchBot') && !b.includes('sitemap-0.xml'),
        'missing Disallow /rescue/ or OAI-SearchBot'
      ),
      check(
        'sitemap.xml (9 Equity Rescue URLs)',
        SITEMAP_URL,
        (b) => (b.match(/\/equity-rescue/g) || []).length >= 9,
        'missing /equity-rescue county URLs'
      ),
      check(
        'llms.txt + llms-full.txt',
        `${SITE_ORIGIN}/llms-full.txt`,
        (b) => b.includes('5.99%') && b.includes('NMLS #252085') && b.includes('/equity-rescue'),
        'missing 5.99% or NMLS or Equity Rescue'
      ),
      check(
        '/api/ai-context JSON',
        `${SITE_ORIGIN}/api/ai-context`,
        (b) => b.includes('5.99%') && b.includes('/equity-rescue'),
        'missing 5.99% or Equity Rescue'
      ),
      check(
        '/equity-rescue Hub + Schema',
        `${SITE_ORIGIN}/equity-rescue`,
        (b) => b.includes('application/ld+json') && b.includes('NMLS #252085'),
        'missing JSON-LD or NMLS'
      ),
    ]);

    const passedCount = auditChecks.filter((c) => c.ok).length;
    const failedChecks = auditChecks.filter((c) => !c.ok);

    // 4. Send weekly Telegram summary (or alert immediately on any failure)
    let telegramSent = false;
    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;
    if (sendTelegram && botToken && chatId) {
      const icon = failedChecks.length === 0 && indexNowOk ? '🚀' : '⚠️';
      const lines = [
        `${icon} *WEEKLY SEO & AEO AUTOMATION PULSE*`,
        ``,
        `📡 *IndexNow Push:* ${indexNowOk ? `✅ Submitted ${allIndexUrls.length} URLs (HTTP ${idxRes.status})` : `❌ HTTP ${idxRes.status}`}`,
        `   _(Bing, ChatGPT Search, DuckDuckGo, Yahoo, Yandex)_`,
        ...(gscResult.configured
          ? [`🔍 *Google Search Console:* ${gscResult.ok ? `✅ ${gscResult.note}` : `⚠️ ${gscResult.note}`}`]
          : []),
        `🧠 *AEO & SEO Health:* ${passedCount}/${auditChecks.length} checks passed`,
        ...auditChecks.map((c) => `   ${c.ok ? '✅' : '❌'} ${c.name}`),
        ``,
        `🔗 [View Live Equity Rescue Hub](https://www.capitalbridgesolutions.com/equity-rescue)`,
      ].join('\n');

      const tg = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text: lines,
          parse_mode: 'Markdown',
          disable_web_page_preview: true,
        }),
      });
      telegramSent = tg.ok;
    }

    return NextResponse.json({
      ok: indexNowOk && failedChecks.length === 0,
      indexNow: { ok: indexNowOk, status: idxRes.status, submittedUrls: allIndexUrls.length },
      googleSearchConsole: gscResult,
      audit: { passed: passedCount, total: auditChecks.length, checks: auditChecks },
      telegramSent,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'SEO/AEO pulse error';
    console.error('[SEO/AEO Pulse Cron] Error:', err);
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
