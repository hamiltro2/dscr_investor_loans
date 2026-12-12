#!/usr/bin/env node
/**
 * Capital Bridge Solutions — Automated SEO & AEO CLI Indexer + Live Health Auditor
 *
 * Usage:
 *   npm run seo:index               # Submit sitemap to Google Search Console + push priority URLs
 *                                   # to Google Indexing API + push full sitemap to IndexNow + run audit
 *   npm run seo:index -- --all-google # Also publish every sitemap URL to Google Indexing API
 *   npm run seo:index -- --priority # Fast ping for priority Equity Rescue + AEO URLs only
 *   npm run seo:audit               # Live SEO & AEO health audit only (zero external pings)
 *
 * Credentials:
 *   Uses local gitignored `google-indexing-key.json` (or env `GOOGLE_INDEXING_KEY_JSON`)
 *   for Google Search Console Sitemap API + Google Web Search Indexing API.
 */

import fs from 'fs';
import path from 'path';
import { google } from 'googleapis';

const SITE_HOST = 'www.capitalbridgesolutions.com';
const SITE_ORIGIN = `https://${SITE_HOST}`;
const SITEMAP_URL = `${SITE_ORIGIN}/sitemap.xml`;
const INDEXNOW_KEY = process.env.INDEXNOW_KEY || 'cbs2026a9f4e7c18b3d605218e4a7c92';
const INDEXNOW_KEY_LOCATION = `${SITE_ORIGIN}/${INDEXNOW_KEY}.txt`;

const PRIORITY_GOOGLE_URLS = [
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
  `${SITE_ORIGIN}/services`,
  `${SITE_ORIGIN}/calculators`,
  `${SITE_ORIGIN}/dscr-loans-california`,
];

const PRIORITY_INDEXNOW_URLS = [
  ...PRIORITY_GOOGLE_URLS,
  `${SITE_ORIGIN}/llms.txt`,
  `${SITE_ORIGIN}/llms-full.txt`,
];

const args = new Set(process.argv.slice(2));
const auditOnly = args.has('--audit');
const priorityOnly = args.has('--priority');
const allGoogle = args.has('--all-google');

function loadGoogleServiceAccount() {
  if (process.env.GOOGLE_INDEXING_KEY_JSON?.trim()) {
    return JSON.parse(process.env.GOOGLE_INDEXING_KEY_JSON.trim().replace(/^\uFEFF/, ''));
  }
  const keyPath = path.join(process.cwd(), 'google-indexing-key.json');
  if (fs.existsSync(keyPath)) {
    const raw = fs.readFileSync(keyPath, 'utf8').replace(/^\uFEFF/, '');
    return JSON.parse(raw);
  }
  return null;
}

async function fetchSitemapUrls() {
  const res = await fetch(SITEMAP_URL, { headers: { 'User-Agent': 'CBS-SEO-CLI/2.0' } });
  if (!res.ok) throw new Error(`Failed to fetch sitemap.xml (HTTP ${res.status})`);
  const xml = await res.text();
  return Array.from(xml.matchAll(/<loc>(.*?)<\/loc>/g), (m) => m[1].trim()).filter(Boolean);
}

async function submitGoogleSearchConsoleSitemap(credentials) {
  const auth = new google.auth.GoogleAuth({
    credentials,
    scopes: ['https://www.googleapis.com/auth/webmasters'],
  });
  const searchconsole = google.searchconsole({ version: 'v1', auth });

  // Discover exact verified property URL format automatically (sc-domain vs https://www.)
  let siteUrlsToTry = [`sc-domain:capitalbridgesolutions.com`, `${SITE_ORIGIN}/`];
  try {
    const listRes = await searchconsole.sites.list();
    const matched = (listRes.data.siteEntry || [])
      .map((e) => e.siteUrl)
      .filter((u) => u && u.includes('capitalbridgesolutions.com'));
    if (matched.length > 0) {
      siteUrlsToTry = matched;
    }
  } catch {
    // Fall back to direct candidate property URLs
  }

  let lastErr = '';
  for (const siteUrl of siteUrlsToTry) {
    try {
      await searchconsole.sitemaps.submit({
        siteUrl,
        feedpath: SITEMAP_URL,
      });
      return { ok: true, siteUrl };
    } catch (err) {
      lastErr = err?.message || String(err);
    }
  }

  return { ok: false, error: lastErr };
}

async function submitGoogleIndexingUrls(credentials, urls) {
  const auth = new google.auth.GoogleAuth({
    credentials,
    scopes: ['https://www.googleapis.com/auth/indexing'],
  });
  const indexing = google.indexing({ version: 'v3', auth });

  let okCount = 0;
  let failCount = 0;
  const failures = [];

  for (const url of urls) {
    try {
      await indexing.urlNotifications.publish({
        requestBody: { url, type: 'URL_UPDATED' },
      });
      okCount++;
      console.log(`      [OK] ${url}`);
      await new Promise((r) => setTimeout(r, 120));
    } catch (err) {
      failCount++;
      const msg = err?.message || String(err);
      failures.push({ url, msg });
      console.log(`      [ERR] ${url} — ${msg}`);
    }
  }

  return { okCount, failCount, failures };
}

async function submitIndexNow(urlList) {
  const keyCheck = await fetch(INDEXNOW_KEY_LOCATION);
  const keyBody = (await keyCheck.text()).trim();
  if (!keyCheck.ok || keyBody !== INDEXNOW_KEY) {
    throw new Error(`IndexNow key file mismatch at ${INDEXNOW_KEY_LOCATION}`);
  }

  const deduped = Array.from(new Set(urlList));
  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({
      host: SITE_HOST,
      key: INDEXNOW_KEY,
      keyLocation: INDEXNOW_KEY_LOCATION,
      urlList: deduped,
    }),
  });

  const text = await res.text();
  return {
    ok: res.status === 200 || res.status === 202,
    status: res.status,
    submittedCount: deduped.length,
    detail: text.slice(0, 200),
  };
}

async function runLiveAudit() {
  const checks = [];
  const checkEndpoint = async (label, url, assertFn) => {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': 'CBS-AEO-Auditor/2.0' } });
      const text = await res.text();
      const verdict = res.ok ? assertFn(text, res) : `HTTP ${res.status}`;
      checks.push({ label, url, ok: verdict === true, detail: verdict === true ? 'PASS' : verdict });
    } catch (err) {
      checks.push({ label, url, ok: false, detail: err.message });
    }
  };

  await Promise.all([
    checkEndpoint('robots.txt privacy + AI bots', `${SITE_ORIGIN}/robots.txt`, (t) => {
      if (!t.includes('Disallow: /rescue/')) return 'Missing Disallow: /rescue/';
      if (t.includes('sitemap-0.xml')) return 'Contains stale sitemap-0.xml';
      if (!t.includes('OAI-SearchBot')) return 'Missing OAI-SearchBot';
      return true;
    }),
    checkEndpoint('sitemap.xml Equity Rescue URLs (9+)', SITEMAP_URL, (t) => {
      const count = (t.match(/\/equity-rescue/g) || []).length;
      return count >= 9 ? true : `Only ${count} /equity-rescue URLs found`;
    }),
    checkEndpoint('llms.txt AEO briefing', `${SITE_ORIGIN}/llms.txt`, (t) => {
      if (!t.includes('NMLS #252085')) return 'Missing NMLS #252085';
      if (!t.includes('/equity-rescue')) return 'Missing /equity-rescue';
      if (t.includes('starting at 5.5%')) return 'Stale 5.5% rate found';
      return true;
    }),
    checkEndpoint('llms-full.txt dynamic AEO', `${SITE_ORIGIN}/llms-full.txt`, (t) => {
      if (!t.includes('5.99%')) return 'Missing 5.99% baseline';
      if (!t.includes('/equity-rescue/home-equity-agreement-buyout')) return 'Missing HEA buyout guide';
      return true;
    }),
    checkEndpoint('ai.json permissions', `${SITE_ORIGIN}/ai.json`, (t) =>
      t.includes('OAI-SearchBot') && t.includes('252085') ? true : 'Missing OAI-SearchBot or NMLS'
    ),
    checkEndpoint('identity.json entity', `${SITE_ORIGIN}/identity.json`, (t) =>
      t.includes('Erol Senel') && t.includes('5.99%') ? true : 'Missing Erol Senel or 5.99%'
    ),
    checkEndpoint('/api/ai-context live feed', `${SITE_ORIGIN}/api/ai-context`, (t) =>
      t.includes('5.99%') && t.includes('/equity-rescue') ? true : 'Missing 5.99% or /equity-rescue'
    ),
    checkEndpoint('/equity-rescue hub + FAQ JSON-LD', `${SITE_ORIGIN}/equity-rescue`, (t) =>
      t.includes('application/ld+json') && t.includes('NMLS #252085') ? true : 'Missing schema or NMLS'
    ),
    checkEndpoint('/equity-rescue/home-equity-agreement-buyout', `${SITE_ORIGIN}/equity-rescue/home-equity-agreement-buyout`, (t) =>
      t.includes('application/ld+json') && t.includes('Unlock') ? true : 'Missing schema or Unlock copy'
    ),
    checkEndpoint('/equity-rescue/orange-county-equity-rescue', `${SITE_ORIGIN}/equity-rescue/orange-county-equity-rescue`, (t) =>
      t.includes('FinancialService') && t.includes('Orange County') && t.includes('NMLS #252085')
        ? true
        : 'Missing schema or Orange County copy'
    ),
    checkEndpoint('/equity-rescue/san-diego-foreclosure-bailout', `${SITE_ORIGIN}/equity-rescue/san-diego-foreclosure-bailout`, (t) =>
      t.includes('FinancialService') && t.includes('San Diego') ? true : 'Missing schema or San Diego copy'
    ),
    checkEndpoint('/equity-rescue/san-bernardino-equity-rescue', `${SITE_ORIGIN}/equity-rescue/san-bernardino-equity-rescue`, (t) =>
      t.includes('FinancialService') && t.includes('San Bernardino') ? true : 'Missing schema or San Bernardino copy'
    ),
    checkEndpoint('/equity-rescue/bay-area-equity-rescue', `${SITE_ORIGIN}/equity-rescue/bay-area-equity-rescue`, (t) =>
      t.includes('FinancialService') && t.includes('Santa Clara') && t.includes('Alameda')
        ? true
        : 'Missing schema or Bay Area copy'
    ),
    checkEndpoint('IndexNow verification key', INDEXNOW_KEY_LOCATION, (t) =>
      t.trim() === INDEXNOW_KEY ? true : 'Key mismatch'
    ),
  ]);

  return checks;
}

async function main() {
  console.log('==============================================================');
  console.log(' Capital Bridge Solutions — SEO & AEO Automation CLI');
  console.log('==============================================================\n');

  if (!auditOnly) {
    const sitemapUrls = await fetchSitemapUrls();
    const creds = loadGoogleServiceAccount();

    if (creds) {
      console.log('[1/4] Submitting sitemap.xml to Google Search Console API...');
      const gsc = await submitGoogleSearchConsoleSitemap(creds);
      if (gsc.ok) {
        console.log(`      -> SUCCESS: Submitted ${SITEMAP_URL} to ${gsc.siteUrl}`);
      } else {
        console.log(`      -> WARN: ${gsc.error}`);
      }

      const googleUrls = allGoogle ? sitemapUrls : PRIORITY_GOOGLE_URLS;
      console.log(`\n[2/4] Pushing ${googleUrls.length} URLs to Google Web Search Indexing API...`);
      const gIdx = await submitGoogleIndexingUrls(creds, googleUrls);
      console.log(`      -> Google Indexing API: ${gIdx.okCount} succeeded, ${gIdx.failCount} errors`);
    } else {
      console.log('[1/4 & 2/4] Google service account key not found — skipping Google APIs.');
    }

    const indexNowTargets = priorityOnly
      ? PRIORITY_INDEXNOW_URLS
      : [...PRIORITY_INDEXNOW_URLS, ...sitemapUrls];

    console.log(
      `\n[3/4] Submitting ${Array.from(new Set(indexNowTargets)).length} URLs via IndexNow (Bing, ChatGPT Search, DuckDuckGo, Yahoo, Yandex)...`
    );
    const idxResult = await submitIndexNow(indexNowTargets);
    console.log(
      `      -> ${idxResult.ok ? 'SUCCESS' : 'FAILED'} (HTTP ${idxResult.status}, ${idxResult.submittedCount} URLs)${
        idxResult.detail ? ` | ${idxResult.detail}` : ''
      }`
    );
  }

  console.log(`\n[${auditOnly ? '1/1' : '4/4'}] Running live SEO & AEO health audit on ${SITE_ORIGIN}...`);
  const checks = await runLiveAudit();
  let failures = 0;
  for (const c of checks) {
    if (!c.ok) failures++;
    console.log(`      ${c.ok ? '[PASS]' : '[FAIL]'} ${c.label} — ${c.detail}`);
  }

  console.log(`\nSummary: ${checks.length - failures}/${checks.length} live SEO & AEO checks passed.`);
  if (failures > 0) process.exit(1);
}

main().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});
