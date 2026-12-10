import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

let cachedLeads: any[] | null = null;

function getLeads(): any[] {
  if (cachedLeads && process.env.NODE_ENV === 'production') {
    return cachedLeads;
  }
  const rescuePath = path.join(process.cwd(), 'config', 'rescue-leads.json');
  if (!fs.existsSync(rescuePath)) return [];
  try {
    cachedLeads = JSON.parse(fs.readFileSync(rescuePath, 'utf8'));
    return cachedLeads || [];
  } catch {
    return [];
  }
}

function parseDeviceLabel(ua: string): string {
  if (/iPhone/i.test(ua)) return 'iPhone (iOS)';
  if (/iPad/i.test(ua)) return 'iPad (iPadOS)';
  if (/Android/i.test(ua)) return 'Android Smartphone';
  if (/Macintosh|Mac OS X/i.test(ua)) return 'Mac Desktop / Laptop';
  if (/Windows/i.test(ua)) return 'Windows PC';
  return 'Web Browser';
}

const BOT_UA_REGEX =
  /bot|crawl|spider|slurp|googlebot|google-inspectiontool|google-read-aloud|adsbot|mediapartners|bingpreview|facebookexternalhit|facebot|twitterbot|slackbot|whatsapp|telegrambot|discordbot|applebot|lighthouse|headlesschrome|phantomjs|puppeteer|playwright|python-requests|curl|wget|bytespider|ahrefs|semrush|petalbot|yandex|duckduckbot|urlscan|safebrowsing|proofpoint|mimecast|barracuda/i;

const CLOUD_CRAWLER_IP_PREFIXES = [
  '66.249.',  // Googlebot
  '108.177.', // Google LLC (Council Bluffs / Cloud previewer)
  '74.125.',  // Google LLC
  '64.233.',  // Google LLC
  '66.102.',  // Google LLC
  '209.85.',  // Google LLC / Gmail link scanner
  '40.77.',   // Bingbot / Microsoft
  '157.55.',  // Bingbot / Microsoft
  '207.46.',  // Bingbot / Microsoft
  '52.167.',  // Bingbot / Microsoft
];

function isAutomatedBot(ua: string, ipRaw: string, screenSize?: string, eventType?: string): boolean {
  if (eventType === 'interaction' || eventType === 'term_sheet_request') return false;
  if (!ua || BOT_UA_REGEX.test(ua)) return true;

  const isCloudIp = CLOUD_CRAWLER_IP_PREFIXES.some((prefix) => ipRaw.startsWith(prefix));
  if (isCloudIp) return true;

  // Catch generic headless scanners reporting non-consumer Web Browser + synthetic 360x600 / 800x600 / 0x0 screens
  const device = parseDeviceLabel(ua);
  if (device === 'Web Browser' && (screenSize === '360x600' || screenSize === '800x600' || screenSize === '0x0')) {
    return true;
  }

  return false;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      id,
      eventType = 'qr_scan',
      selectedOption,
      reserveActive,
      visitCount = 1,
      screenSize,
      actionDetail,
      submittedName,
      submittedPhone,
      submittedEmail,
      submittedNotes,
    } = body;

    if (!id) {
      return NextResponse.json({ ok: false, error: 'Missing id' }, { status: 400 });
    }

    const ua = request.headers.get('user-agent') || '';
    const ipRaw = (request.headers.get('x-forwarded-for') || '').split(',')[0].trim();

    if (isAutomatedBot(ua, ipRaw, screenSize, eventType)) {
      return NextResponse.json({ ok: true, filtered: 'bot' });
    }

    const leads = getLeads();
    const lead = leads.find((l: any) => l.id === id);
    if (!lead) {
      return NextResponse.json({ ok: false });
    }

    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;

    if (botToken && chatId) {
      const city = decodeURIComponent(request.headers.get('x-vercel-ip-city') || '').trim();
      const region = (request.headers.get('x-vercel-ip-country-region') || '').trim();
      const device = parseDeviceLabel(ua);
      const locationStr = city ? `${city}${region ? `, ${region}` : ''}` : 'California / US';

      const occBadge = lead.ownerOccupied ? 'Owner-Occupied' : 'Non-Owner / Investor';
      const visitBadge = visitCount > 1 ? `🔥 Visit #${visitCount}` : 'Visit #1';
      const secondLienSummary =
        lead.secondLien?.rate > 0
          ? `$${lead.secondLien.amount.toLocaleString()} @ ${lead.secondLien.rate}%`
          : `None (${lead.ltvPercent}% LTV)`;

      let text = '';
      if (eventType === 'qr_scan' || eventType === 'direct_visit') {
        const headerTitle =
          eventType === 'qr_scan'
            ? `🔔 *LIVE QR CODE SCAN (${visitBadge})*`
            : `💻 *DIRECT PRIVATE DEAL LINK OPENED (${visitBadge})*`;

        text =
          `${headerTitle}\n\n` +
          `*Owner:* ${lead.ownerPerson}\n` +
          `*Property:* ${lead.propertyAddress}\n` +
          `*Profile:* ${occBadge} • APN \`${lead.apn}\`\n` +
          `*Protected Equity:* ${lead.equityPercent}% (~$${(lead.protectedEquity / 1000000).toFixed(2)}M)\n` +
          `*1st Lien:* $${lead.firstLien.amount.toLocaleString()} @ ${lead.firstLien.rate}%\n` +
          `*2nd Lien:* ${secondLienSummary}\n\n` +
          `📍 *Scan Location:* ${locationStr}${ipRaw ? ` (\`${ipRaw}\`)` : ''}\n` +
          `📱 *Device:* ${device}${screenSize ? ` (${screenSize})` : ''}\n` +
          `📞 *Filing Phone:* \`${lead.uncoveredPhone || 'Not Listed'}\`\n` +
          (lead.uncoveredEmail ? `✉️ *Email:* \`${lead.uncoveredEmail}\`\n` : '') +
          `🔗 [Open Private Deal](https://www.capitalbridgesolutions.com/rescue/${lead.id}?partner=1)`;
      } else if (eventType === 'term_sheet_request') {
        text =
          `🚨 *NEW FORM SUBMISSION — PRIVATE DEAL*\n\n` +
          `*Owner / Contact:* ${submittedName || lead.ownerPerson}\n` +
          `*Property:* ${lead.propertyAddress}\n` +
          `*Mobile / Phone:* \`${submittedPhone || lead.uncoveredPhone || 'Not Provided'}\`\n` +
          (submittedEmail ? `*Email:* \`${submittedEmail}\`\n` : '') +
          `*Selected Option:* ${selectedOption || 'Option A'}\n` +
          `*12-Month $0 Reserve:* ${reserveActive ? 'ENABLED' : 'Standard'}\n` +
          (submittedNotes ? `*Notes:* ${submittedNotes}\n` : '') +
          `📍 *Location / Device:* ${locationStr} • ${device}\n` +
          `🔗 [Open Private Deal](https://www.capitalbridgesolutions.com/rescue/${lead.id}?partner=1)`;
      } else {
        text =
          `🔥 *HIGH-INTENT ACTION ON PRIVATE DEAL*\n\n` +
          `*Owner:* ${lead.ownerPerson}\n` +
          `*Property:* ${lead.propertyAddress}\n` +
          `*Action:* ${actionDetail || eventType}\n` +
          `*Selected Option:* ${selectedOption || 'Option A'}\n` +
          `*12-Month $0 Reserve:* ${reserveActive ? 'ENABLED' : 'Standard'}\n` +
          `📍 *Location / Device:* ${locationStr} • ${device}\n` +
          `📞 *Filing Phone:* \`${lead.uncoveredPhone || 'Not Listed'}\``;
      }

      await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text,
          parse_mode: 'Markdown',
          disable_web_page_preview: true,
        }),
      }).catch(() => {});
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}
