import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';
import {
  findDossierBySlug,
  dispatchErolDossier,
  analyzeDossierAlerts,
} from '@/lib/rescueDossier';

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://jubvoulgtndbgsipyfgt.supabase.co';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

function getSupabase() {
  if (!supabaseKey || supabaseKey === 'dummy-key-for-build-stage') return null;
  return createClient(supabaseUrl, supabaseKey);
}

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
  '66.249.',
  '108.177.',
  '74.125.',
  '64.233.',
  '66.102.',
  '209.85.',
  '40.77.',
  '157.55.',
  '207.46.',
  '52.167.',
];

const INTERNAL_TEAM_IPS = new Set<string>([
  '24.130.181.96',
  ...(process.env.INTERNAL_IGNORE_IPS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
]);

function isInternalTeamPreview(ipRaw: string, eventType?: string): boolean {
  if (!ipRaw || eventType === 'term_sheet_request') return false;
  return INTERNAL_TEAM_IPS.has(ipRaw);
}

function isAutomatedBot(ua: string, ipRaw: string, screenSize?: string, eventType?: string): boolean {
  if (eventType === 'interaction' || eventType === 'term_sheet_request') return false;
  if (!ua || BOT_UA_REGEX.test(ua)) return true;

  const isCloudIp = CLOUD_CRAWLER_IP_PREFIXES.some((prefix) => ipRaw.startsWith(prefix));
  if (isCloudIp) return true;

  const device = parseDeviceLabel(ua);
  if (device === 'Web Browser' && (screenSize === '360x600' || screenSize === '800x600' || screenSize === '0x0')) {
    return true;
  }

  return false;
}

function parseCityStateZip(address: string): { city: string | null; state: string | null; zip: string | null } {
  const match = address.match(/,\s*([^,]+),\s*([A-Z]{2})\s*(\d{5}(?:-\d{4})?)?/i);
  if (!match) return { city: null, state: 'CA', zip: null };
  return {
    city: match[1]?.trim() || null,
    state: match[2]?.toUpperCase() || 'CA',
    zip: match[3]?.trim() || null,
  };
}

async function persistTrueLeadToSupabase(params: {
  lead: any;
  eventType: string;
  actionDetail?: string;
  selectedOption?: string;
  reserveActive?: boolean;
  visitCount: number;
  locationStr: string;
  ipRaw: string;
  device: string;
  screenSize?: string;
  submittedName?: string;
  submittedPhone?: string;
  submittedEmail?: string;
  submittedNotes?: string;
}) {
  const supabase = getSupabase();
  if (!supabase) return;

  const {
    lead,
    eventType,
    actionDetail,
    selectedOption,
    reserveActive,
    visitCount,
    locationStr,
    ipRaw,
    device,
    screenSize,
    submittedName,
    submittedPhone,
    submittedEmail,
    submittedNotes,
  } = params;

  const deterministicId = `rescue_${lead.id}`;
  const nowIso = new Date().toISOString();
  const parsedAddr = parseCityStateZip(lead.propertyAddress || '');

  const eventLabel =
    eventType === 'term_sheet_request'
      ? `SUBMITTED FORM (${selectedOption || 'Private Deal'}${reserveActive ? ' + 12-Mo Reserve' : ''})`
      : eventType === 'interaction'
      ? `HIGH-INTENT ACTION: ${actionDetail || 'Interaction'} (${selectedOption || 'Option A'})`
      : eventType === 'qr_scan'
      ? `QR CODE SCANNED (Visit #${visitCount})`
      : `DIRECT LINK OPENED (Visit #${visitCount})`;

  const logEntry = `[${nowIso}] ${eventLabel} | ${locationStr} | ${device}${
    submittedNotes ? ` | Notes: ${submittedNotes}` : ''
  }`;

  const incomingScore =
    eventType === 'term_sheet_request'
      ? 98
      : eventType === 'interaction'
      ? 88
      : eventType === 'qr_scan'
      ? visitCount > 1
        ? 85
        : 75
      : 70;

  try {
    const { data: existing } = await supabase
      .from('Lead')
      .select('*')
      .eq('id', deterministicId)
      .maybeSingle();

    const prevMeta = (existing?.currentMortgageInfo as Record<string, any>) || {};
    const mergedMeta = {
      ...prevMeta,
      rescueSlug: lead.id,
      apn: lead.apn,
      county: lead.county,
      ownerOccupied: Boolean(lead.ownerOccupied),
      mailingAddress: `${lead.mailingAddress || ''}${lead.mailingCityStateZip ? `, ${lead.mailingCityStateZip}` : ''}`.trim(),
      estimatedValue: lead.estimatedValue,
      protectedEquity: lead.protectedEquity,
      equityPercent: lead.equityPercent,
      ltvPercent: lead.ltvPercent,
      firstLien: lead.firstLien
        ? {
            amount: lead.firstLien.amount,
            rate: lead.firstLien.rate,
            lender: lead.firstLien.currentLender || lead.firstLien.originatedLender,
          }
        : null,
      secondLien:
        lead.secondLien?.rate > 0
          ? {
              amount: lead.secondLien.amount,
              rate: lead.secondLien.rate,
              lender: lead.secondLien.currentLender || lead.secondLien.originatedLender,
            }
          : null,
      lastEventType: eventType,
      lastAction: eventLabel,
      selectedOption: selectedOption || prevMeta.selectedOption || null,
      reserveActive: typeof reserveActive === 'boolean' ? reserveActive : prevMeta.reserveActive ?? null,
      scanLocation: locationStr,
      lastIp: ipRaw || prevMeta.lastIp || null,
      device,
      screenSize: screenSize || prevMeta.screenSize || null,
      visitCount: Math.max(Number(prevMeta.visitCount || 0), Number(visitCount || 1)),
      formSubmitted: eventType === 'term_sheet_request' || Boolean(prevMeta.formSubmitted),
      lastActivityAt: nowIso,
    };

    const resolvedPhone =
      (submittedPhone && submittedPhone.trim()) ||
      (existing?.phone && existing.phone.trim()) ||
      (lead.uncoveredPhone && !/not listed/i.test(lead.uncoveredPhone) ? lead.uncoveredPhone : '');

    const resolvedEmail =
      (submittedEmail && submittedEmail.trim()) ||
      (existing?.email && existing.email !== 'pending-contact@capitalbridgesolutions.com'
        ? existing.email
        : lead.uncoveredEmail && lead.uncoveredEmail.includes('@')
        ? lead.uncoveredEmail
        : 'pending-contact@capitalbridgesolutions.com');

    const resolvedName = (submittedName && submittedName.trim()) || existing?.name || lead.ownerPerson;

    // Never downgrade status if already qualified or closed_won
    let nextStatus = existing?.status || 'follow_up';
    if (eventType === 'term_sheet_request' && !['closed_won', 'closed_lost'].includes(nextStatus)) {
      nextStatus = 'qualified';
    } else if (!existing) {
      nextStatus = eventType === 'term_sheet_request' ? 'qualified' : 'follow_up';
    }

    const nextScore = Math.max(Number(existing?.score || 0), incomingScore);
    const mergedNotes = existing?.notes ? `${existing.notes}\n${logEntry}` : logEntry;

    if (existing) {
      await supabase
        .from('Lead')
        .update({
          name: resolvedName,
          email: resolvedEmail,
          phone: resolvedPhone,
          status: nextStatus,
          score: nextScore,
          currentMortgageInfo: mergedMeta,
          notes: mergedNotes,
          consentGiven: eventType === 'term_sheet_request' ? true : existing.consentGiven,
          consentAt: eventType === 'term_sheet_request' ? nowIso : existing.consentAt,
          updatedAt: nowIso,
        })
        .eq('id', deterministicId);
    } else {
      await supabase.from('Lead').insert([
        {
          id: deterministicId,
          name: resolvedName,
          email: resolvedEmail,
          phone: resolvedPhone,
          channel: 'direct_mail_qr',
          productType: 'balloon_refi',
          address: lead.propertyAddress,
          city: parsedAddr.city,
          state: parsedAddr.state || 'CA',
          zip: parsedAddr.zip,
          propertyType: lead.propertyType || null,
          loanAmountRequested: lead.totalDebt || lead.firstLien?.amount || null,
          timeline: 'urgent',
          currentMortgageInfo: mergedMeta,
          notes: mergedNotes,
          score: nextScore,
          status: nextStatus,
          consentGiven: eventType === 'term_sheet_request',
          consentAt: eventType === 'term_sheet_request' ? nowIso : null,
          createdAt: nowIso,
          updatedAt: nowIso,
        },
      ]);
    }
  } catch (err) {
    console.error('Supabase true-lead persist error:', err);
  }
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

    if (isInternalTeamPreview(ipRaw, eventType)) {
      return NextResponse.json({ ok: true, filtered: 'internal_team' });
    }

    const leads = getLeads();
    const lead = leads.find((l: any) => l.id === id);
    if (!lead) {
      return NextResponse.json({ ok: false });
    }

    const city = decodeURIComponent(request.headers.get('x-vercel-ip-city') || '').trim();
    const region = (request.headers.get('x-vercel-ip-country-region') || '').trim();
    const device = parseDeviceLabel(ua);
    const locationStr = city ? `${city}${region ? `, ${region}` : ''}` : 'California / US';

    // Persist every verified true lead (QR scan, high-intent action, or form submit) to Supabase Lead CRM
    await persistTrueLeadToSupabase({
      lead,
      eventType,
      actionDetail,
      selectedOption,
      reserveActive,
      visitCount,
      locationStr,
      ipRaw,
      device,
      screenSize,
      submittedName,
      submittedPhone,
      submittedEmail,
      submittedNotes,
    });

    // Automatically dispatch Erol's Full Private Underwriting Dossier on Form Submit, Tap-to-Call, 1-Tap Text, or Visit #1 QR Scan
    const privateDossier = findDossierBySlug(lead.id);
    const isPhoneOrTextTap =
      eventType === 'interaction' &&
      /call|text|sms/i.test(String(actionDetail || ''));
    const shouldDispatchFullDossier =
      privateDossier &&
      (eventType === 'term_sheet_request' ||
        isPhoneOrTextTap ||
        (eventType === 'qr_scan' && visitCount === 1));

    if (shouldDispatchFullDossier && privateDossier) {
      const channelLabel =
        eventType === 'term_sheet_request'
          ? 'PRIVATE DEAL WEBFORM SUBMITTED'
          : isPhoneOrTextTap
          ? /text|sms/i.test(String(actionDetail || ''))
            ? '1-TAP CONFIDENTIAL TEXT INITIATED'
            : '1-TAP CALL INITIATED'
          : 'LIVE QR CODE SCAN (VISIT #1)';

      await dispatchErolDossier(privateDossier, {
        channel: channelLabel,
        callerName: submittedName || lead.ownerPerson,
        callerPhone: submittedPhone || (lead.uncoveredPhone && !/not listed/i.test(lead.uncoveredPhone) ? lead.uncoveredPhone : undefined),
        callerEmail: submittedEmail || undefined,
        selectedOption: selectedOption || undefined,
        reserveActive: typeof reserveActive === 'boolean' ? reserveActive : undefined,
        inboundNotes: submittedNotes || actionDetail || `${locationStr} • ${device}`,
        sendTelegram: eventType === 'term_sheet_request' || isPhoneOrTextTap,
      }).catch(() => {});
    }

    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;

    if (botToken && chatId) {
      const occBadge = lead.ownerOccupied ? 'Owner-Occupied' : 'Non-Owner / Investor';
      const visitBadge = visitCount > 1 ? `🔥 Visit #${visitCount}` : 'Visit #1';
      const secondLienSummary =
        lead.secondLien?.rate > 0
          ? `$${lead.secondLien.amount.toLocaleString()} @ ${lead.secondLien.rate}%`
          : `None (${lead.ltvPercent}% LTV)`;
      const criticalAlerts = privateDossier
        ? analyzeDossierAlerts(privateDossier).filter((a) => a.severity === 'critical')
        : [];
      const alertPreview =
        criticalAlerts.length > 0
          ? `\n⚠️ *Underwriting Alert:* ${criticalAlerts[0].title}\n`
          : '';

      let text = '';
      if (eventType === 'qr_scan' || eventType === 'direct_visit') {
        const headerTitle =
          eventType === 'qr_scan'
            ? `🔔 *━━━ EQUITY RESCUE • LIVE QR SCAN (${visitBadge}) ━━━*`
            : `💻 *━━━ EQUITY RESCUE • LINK OPENED (${visitBadge}) ━━━*`;

        text =
          `${headerTitle}\n\n` +
          `*Owner:* ${lead.ownerPerson}\n` +
          `*Property:* ${lead.propertyAddress}\n` +
          `*Profile:* ${occBadge} • APN \`${lead.apn}\`\n` +
          `*Protected Equity:* ${lead.equityPercent}% (~$${(lead.protectedEquity / 1000000).toFixed(2)}M)\n` +
          `*1st Lien:* $${lead.firstLien.amount.toLocaleString()} @ ${lead.firstLien.rate}%${privateDossier?.firstLien?.lender ? ` (${privateDossier.firstLien.lender})` : ''}\n` +
          `*2nd Lien:* ${secondLienSummary}${privateDossier?.secondLien?.lender ? ` (${privateDossier.secondLien.lender})` : ''}` +
          alertPreview +
          `\n📍 *Scan Location:* ${locationStr}${ipRaw ? ` (\`${ipRaw}\`)` : ''}\n` +
          `📱 *Device:* ${device}${screenSize ? ` (${screenSize})` : ''}\n` +
          `📞 *Filing Phone:* \`${lead.uncoveredPhone || 'Not Listed'}\`\n` +
          (lead.uncoveredEmail ? `✉️ *Email:* \`${lead.uncoveredEmail}\`\n` : '') +
          `💾 _Saved to Lead CRM${shouldDispatchFullDossier ? ' • Full Dossier Emailed to Erol' : ''}_\n` +
          `🔗 [Open Private Deal](https://www.capitalbridgesolutions.com/rescue/${lead.id}?partner=1)`;
      } else if (eventType === 'term_sheet_request') {
        text =
          `🚨 *━━━ EQUITY RESCUE • NEW FORM LEAD ━━━*\n\n` +
          `*Owner / Contact:* ${submittedName || lead.ownerPerson}\n` +
          `*Property:* ${lead.propertyAddress}\n` +
          `*Mobile / Phone:* \`${submittedPhone || lead.uncoveredPhone || 'Not Provided'}\`\n` +
          (submittedEmail ? `*Email:* \`${submittedEmail}\`\n` : '') +
          `*Selected Option:* ${selectedOption || 'Option A'}\n` +
          `*12-Month $0 Reserve:* ${reserveActive ? 'ENABLED' : 'Standard'}\n` +
          (submittedNotes ? `*Notes:* ${submittedNotes}\n` : '') +
          `📍 *Location / Device:* ${locationStr} • ${device}\n` +
          `💾 _Saved as QUALIFIED True Lead in CRM_\n` +
          `🔗 [Open Private Deal](https://www.capitalbridgesolutions.com/rescue/${lead.id}?partner=1)`;
      } else {
        text =
          `🔥 *━━━ EQUITY RESCUE • HIGH-INTENT ACTION ━━━*\n\n` +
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
