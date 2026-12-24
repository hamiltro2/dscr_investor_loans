import crypto from 'crypto';
import { createClient } from '@supabase/supabase-js';
import { generateMarketingToken } from '@/lib/socialDraftEngine';

const SITE_ORIGIN = 'https://www.capitalbridgesolutions.com';
const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://jubvoulgtndbgsipyfgt.supabase.co';

function getSupabase() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  if (!key || key === 'dummy-key-for-build-stage') return null;
  return createClient(supabaseUrl, key);
}

export type PartnerTrack = 'cpa' | 'attorney' | 'contractor';

export interface PartnerOutreachRecord {
  id: string;
  createdAt?: string;
  updatedAt?: string;
  status: 'pending' | 'emailed' | 'discarded';
  track: PartnerTrack;
  firmName: string;
  contactName: string;
  contactTitle?: string | null;
  contactEmail: string;
  contactPhone?: string | null;
  website?: string | null;
  city: string;
  county: string;
  state: string;
  specialty?: string | null;
  observedGap?: string | null;
  outreachAngle?: string | null;
  briefUrl: string;
  sourceUrls: string[];
  opportunityScore: number;
  scoreBreakdown?: Record<string, number> | null;
  emailSubject: string;
  emailBody: string;
  modelUsed?: string | null;
  telegramSentAt?: string | null;
  emailedAt?: string | null;
  emailedTo?: string | null;
  emailMessageId?: string | null;
  discardedAt?: string | null;
}

export const PARTNER_TRACK_META: Record<
  PartnerTrack,
  {
    emoji: string;
    banner: string;
    shortLabel: string;
    productTag: string;
    defaultBriefPath: string;
    accentColor: string;
    badgeBg: string;
    badgeBorder: string;
  }
> = {
  cpa: {
    emoji: '🧮',
    banner: '🧮 ━━━ CA CPA PARTNER • 5.99% DSCR ━━━',
    shortLabel: 'CA CPA Partner',
    productTag: 'Write-Off Safe 5.99% Zero-Tax-Return DSCR Desk',
    defaultBriefPath: '/partners/cpa',
    accentColor: '#047857',
    badgeBg: '#ecfdf5',
    badgeBorder: '#a7f3d0',
  },
  attorney: {
    emoji: '⚖️',
    banner: '⚖️ ━━━ CA PROBATE / TRUST ATTORNEY • EQUITY RESCUE ━━━',
    shortLabel: 'CA Probate / Trust Attorney',
    productTag: '7–10 Day Equity Protection • Keep Low-Rate 1st Mortgage',
    defaultBriefPath: '/equity-rescue',
    accentColor: '#1d4ed8',
    badgeBg: '#eff6ff',
    badgeBorder: '#bfdbfe',
  },
  contractor: {
    emoji: '🏗️',
    banner: '🏗️ ━━━ CA ADU / REHAB CONTRACTOR • 2ND LIEN / BRIDGE ━━━',
    shortLabel: 'CA ADU / Rehab Contractor',
    productTag: 'Up-Front ADU & Rehab Funding Without Touching 3% 1st',
    defaultBriefPath: '/partners/contractors',
    accentColor: '#b45309',
    badgeBg: '#fffbeb',
    badgeBorder: '#fde68a',
  },
};

export const CA_PARTNER_MARKETS = [
  {
    county: 'Orange County',
    cities: 'Irvine, Newport Beach, Costa Mesa, Anaheim, Santa Ana, Huntington Beach, Mission Viejo, Laguna Niguel',
    attorneyBriefPath: '/equity-rescue/orange-county-equity-rescue',
  },
  {
    county: 'Los Angeles County',
    cities: 'Pasadena, Sherman Oaks, Encino, Long Beach, Burbank, Torrance, Glendale, Woodland Hills, Santa Monica',
    attorneyBriefPath: '/equity-rescue/los-angeles-foreclosure-bailout',
  },
  {
    county: 'San Diego County',
    cities: 'San Diego, La Jolla, Carlsbad, Encinitas, Chula Vista, La Mesa, Escondido, Oceanside',
    attorneyBriefPath: '/equity-rescue/san-diego-foreclosure-bailout',
  },
  {
    county: 'Riverside & Inland Empire',
    cities: 'Riverside, Corona, Temecula, Murrieta, Ontario, Rancho Cucamonga, Palm Desert',
    attorneyBriefPath: '/equity-rescue/riverside-inland-empire-equity-rescue',
  },
  {
    county: 'Greater Sacramento',
    cities: 'Sacramento, Roseville, Folsom, Elk Grove, Rocklin, Citrus Heights',
    attorneyBriefPath: '/equity-rescue',
  },
  {
    county: 'Bay Area',
    cities: 'San Jose, Walnut Creek, Pleasanton, San Mateo, Oakland, Campbell, Fremont',
    attorneyBriefPath: '/equity-rescue/bay-area-equity-rescue',
  },
];

function isVerifiedField(v?: string | null): boolean {
  if (!v) return false;
  const clean = v.trim().toLowerCase();
  if (!clean) return false;
  return !['unverified', 'unknown', 'n/a', 'none', 'null', 'not listed'].includes(clean);
}

const BLOCKED_DIRECTORY_DOMAINS = [
  'example.com',
  'yelp.com',
  'avvo.com',
  'justia.com',
  'findlaw.com',
  'martindale.com',
  'superlawyers.com',
  'lawyers.com',
  'houzz.com',
  'buildzoom.com',
  'angi.com',
  'homeadvisor.com',
  'thumbtack.com',
  'bbb.org',
  'linkedin.com',
  'facebook.com',
  'instagram.com',
  'google.com',
  'yellowpages.com',
  'mapquest.com',
  'calbar.ca.gov',
  'cslb.ca.gov',
  'cpaverify.org',
];

export function isValidPartnerEmail(email?: string | null): boolean {
  if (!isVerifiedField(email)) return false;
  const clean = email!.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(clean)) return false;
  if (/^(no-?reply|donotreply|privacy|abuse|legal|dmca|webmaster|postmaster|support|careers|jobs|hr)@/.test(clean)) {
    return false;
  }
  const domain = clean.split('@')[1] || '';
  if (BLOCKED_DIRECTORY_DOMAINS.some((d) => domain === d || domain.endsWith(`.${d}`))) {
    return false;
  }
  return true;
}

function slugifyPartner(track: PartnerTrack, firmName: string): string {
  const base = firmName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  const suffix = crypto.randomBytes(2).toString('hex');
  return `${track}-${base || 'ca-partner'}-${suffix}`;
}

export function resolvePartnerBriefUrl(track: PartnerTrack, county: string): string {
  if (track === 'cpa') return `${SITE_ORIGIN}/partners/cpa`;
  if (track === 'contractor') return `${SITE_ORIGIN}/partners/contractors`;

  const lower = (county || '').toLowerCase();
  if (lower.includes('orange')) return `${SITE_ORIGIN}/equity-rescue/orange-county-equity-rescue`;
  if (lower.includes('los angeles') || lower.includes('la '))
    return `${SITE_ORIGIN}/equity-rescue/los-angeles-foreclosure-bailout`;
  if (lower.includes('san diego')) return `${SITE_ORIGIN}/equity-rescue/san-diego-foreclosure-bailout`;
  if (lower.includes('riverside') || lower.includes('inland'))
    return `${SITE_ORIGIN}/equity-rescue/riverside-inland-empire-equity-rescue`;
  if (lower.includes('san bernardino'))
    return `${SITE_ORIGIN}/equity-rescue/san-bernardino-equity-rescue`;
  if (
    lower.includes('bay') ||
    lower.includes('santa clara') ||
    lower.includes('alameda') ||
    lower.includes('contra costa') ||
    lower.includes('san mateo') ||
    lower.includes('san jose')
  ) {
    return `${SITE_ORIGIN}/equity-rescue/bay-area-equity-rescue`;
  }
  return `${SITE_ORIGIN}/equity-rescue`;
}

export function computePartnerOpportunityScore(params: {
  contactEmail?: string | null;
  contactPhone?: string | null;
  website?: string | null;
  contactName?: string | null;
  specialty?: string | null;
  observedGap?: string | null;
}): { score: number; breakdown: Record<string, number> } {
  const emailPts = isValidPartnerEmail(params.contactEmail) ? 25 : 0;
  const phonePts = isVerifiedField(params.contactPhone) ? 10 : 0;
  const sitePts = params.website && /^https?:\/\//i.test(params.website) ? 15 : 0;
  const namedDecisionMaker =
    isVerifiedField(params.contactName) &&
    !/^(team|office|info|contact|partner|managing partner|owner)$/i.test(
      (params.contactName || '').trim()
    );
  const contactPts = namedDecisionMaker ? 15 : 8;
  const specialtyPts = params.specialty && params.specialty.trim().length > 6 ? 20 : 10;
  const gapPts = params.observedGap && params.observedGap.trim().length > 12 ? 15 : 8;

  const score = Math.min(100, emailPts + phonePts + sitePts + contactPts + specialtyPts + gapPts);
  return {
    score,
    breakdown: {
      verifiedEmail: emailPts,
      verifiedPhone: phonePts,
      verifiedWebsite: sitePts,
      namedDecisionMaker: contactPts,
      specialtyFit: specialtyPts,
      observedGapSignal: gapPts,
    },
  };
}

export function stripLegalSuffixes(name: string): string {
  return String(name || '')
    .replace(
      /,?\s+\b(APLC|APC|PLLC|LLP|LLC|LP|PC|PA|INC\.?|CORP\.?|LTD\.?|CO\.?|CPA|CPAS)\b\.?$/gi,
      ''
    )
    .replace(
      /,?\s+\b(APLC|APC|PLLC|LLP|LLC|LP|PC|PA|INC\.?|CORP\.?|LTD\.?|CO\.?)\b\.?$/gi,
      ''
    )
    .trim();
}

export function buildPartnerOutreachDraft(params: {
  track: PartnerTrack;
  firmName: string;
  contactName: string;
  city: string;
  county: string;
  specialty?: string | null;
  observedGap?: string | null;
  briefUrl: string;
}): { subject: string; body: string } {
  const cleanName = isVerifiedField(params.contactName) ? params.contactName.trim() : '';
  const firstName =
    cleanName && !/^(team|office|info|contact|managing partner|owner)$/i.test(cleanName)
      ? cleanName.split(/\s+/)[0].replace(/,$/, '')
      : 'there';
  const cleanCity = (params.city || params.county || 'California').trim();
  const cleanCounty = (params.county || cleanCity).trim();

  const sig = `Best regards,

Erol Senel
Mortgage Broker | NMLS #252085
Capital Bridge Solutions
Direct: (949) 339-3555
${SITE_ORIGIN}`;

  if (params.track === 'cpa') {
    const subject = `Write-off safe 5.99% DSCR option for your ${cleanCity} clients`;
    const body = `Hi ${firstName},

I saw your firm in ${cleanCity} works with self-employed business owners and real estate clients. One thing we hear a lot from California CPAs is clients taking completely legal tax write-offs, only to get turned down by traditional banks on their next rental purchase or refi.

I run a California mortgage brokerage with a zero-tax-return DSCR desk (rates from 5.99%, 0.75% origination points over $450K, 50+ lenders shopped, 7-10 business day closings). Qualification is strictly on property rental income, never Schedule C or K-1s, and clients can close in an LLC.

Here's a quick 1-page overview you can bookmark or share if a client ever hits a bank DTI wall:
${params.briefUrl}

Zero referral fees or obligations, just an independent broker resource so your clients keep 100% of their tax strategy and still close. Happy to run a same-day anonymous scenario anytime.

${sig}`;
    return { subject, body };
  }

  if (params.track === 'attorney') {
    const subject = `7-10 day ${cleanCounty} equity option (keep low-rate 1st mortgages)`;
    const body = `Hi ${firstName},

I came across your practice in ${cleanCity} while looking at ${cleanCounty} estate and trust firms. When equity-rich clients need fast liquidity for a buyout, settlement, or reinstatement, most refuse to give up a 3% first mortgage or sell to a 65-cent cash buyer, and traditional banks rarely move fast enough.

My California mortgage brokerage handles 7-10 business day standalone 2nd-position equity loans (leaving low-rate 1st mortgages untouched, with optional 12-month $0 payment reserves) as well as shared-equity buyouts across 50+ lenders.

Here's our ${cleanCounty} brief with a free anonymous calculator you're welcome to share with clients:
${params.briefUrl}

Purely an independent broker resource, no referral fees and no pressure. If an estate or client ever needs same-day written numbers before a deadline, my direct desk is open.

${sig}`;
    return { subject, body };
  }

  // track === 'contractor'
  const subject = `Helping your ${cleanCity} clients fund $150K-$400K builds without refinancing`;
  const body = `Hi ${firstName},

I saw your ADU and remodeling work in ${cleanCity}. A common hold-up we're seeing with California builders right now is solid $150K-$400K quotes stalling out because homeowners don't want to touch their 3% first mortgage to pull cash up front.

My California mortgage brokerage helps owners and rental investors unlock up-front build capital without refinancing their low-rate 1st mortgage, using standalone 2nd-position equity loans or bridge/rehab draws (plus optional 5.99% zero-tax-return DSCR takeout once an investment ADU is rented), closing in 7-10 business days across 50+ lenders.

Here's a clean 1-page financing sheet you can attach to any stalled proposal:
${params.briefUrl}

Zero contractor fees or red tape, just a fast broker desk that turns stalled estimates into funded projects. Happy to run a same-day scenario for any client on your desk.

${sig}`;
  return { subject, body };
}

// ============================================================================
// Supabase Storage (`PartnerOutreach`)
// ============================================================================

export async function savePartnerOutreach(record: PartnerOutreachRecord): Promise<boolean> {
  const supabase = getSupabase();
  if (!supabase) return false;
  const nowIso = new Date().toISOString();
  const { error } = await supabase.from('PartnerOutreach').upsert(
    [
      {
        ...record,
        createdAt: record.createdAt || nowIso,
        updatedAt: nowIso,
      },
    ],
    { onConflict: 'id' }
  );
  if (error) {
    console.error('[PartnerOutreach] Supabase upsert failed:', error.message);
    return false;
  }
  return true;
}

export async function getPartnerOutreach(id: string): Promise<PartnerOutreachRecord | null> {
  const supabase = getSupabase();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('PartnerOutreach')
    .select('*')
    .eq('id', id)
    .maybeSingle();
  if (error || !data) return null;
  return data as PartnerOutreachRecord;
}

export async function updatePartnerOutreach(
  id: string,
  patch: Partial<PartnerOutreachRecord>
): Promise<boolean> {
  const supabase = getSupabase();
  if (!supabase) return false;
  const { error } = await supabase
    .from('PartnerOutreach')
    .update({
      ...patch,
      updatedAt: new Date().toISOString(),
    })
    .eq('id', id);
  if (error) {
    console.error('[PartnerOutreach] Supabase update failed:', error.message);
    return false;
  }
  return true;
}

export async function getRecentPartnerOutreach(
  track?: PartnerTrack,
  limit = 60
): Promise<PartnerOutreachRecord[]> {
  const supabase = getSupabase();
  if (!supabase) return [];
  let q = supabase
    .from('PartnerOutreach')
    .select('*')
    .order('createdAt', { ascending: false })
    .limit(limit);
  if (track) q = q.eq('track', track);
  const { data } = await q;
  return (data || []) as PartnerOutreachRecord[];
}

// ============================================================================
// Stage 2: Parallel Perplexity Contact Email Verification (Zero Guessing)
// ============================================================================

async function enrichPartnerContactViaPerplexity(params: {
  firmName: string;
  contactName: string;
  website?: string | null;
  city: string;
  track: PartnerTrack;
}): Promise<{ email: string | null; phone: string | null; sourceUrl: string | null }> {
  const apiKey = (process.env.PERPLEXITY_API_KEY || '').trim();
  if (!apiKey || !isVerifiedField(params.firmName)) {
    return { email: null, phone: null, sourceUrl: null };
  }

  const roleDesc =
    params.track === 'cpa'
      ? 'CPA / accounting firm'
      : params.track === 'attorney'
        ? 'probate / trust / family law firm'
        : 'ADU builder / general contractor';

  try {
    const res = await fetch('https://api.perplexity.ai/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      signal: AbortSignal.timeout(9500),
      body: JSON.stringify({
        model: 'sonar',
        temperature: 0,
        messages: [
          {
            role: 'system',
            content:
              'Find ONLY a verbatim publicly published direct business email address and office phone number from live web search results (firm website contact page, bio page, or official business listing). NEVER guess, construct, or extrapolate an email pattern. If no email is explicitly published on a real web page, return "unverified". Return STRICT JSON ONLY: {"email":"...","phone":"...","sourceUrl":"..."}',
          },
          {
            role: 'user',
            content: `Find the publicly published direct or office email address and phone number for ${roleDesc} "${params.firmName}"${
              isVerifiedField(params.contactName) ? ` (contact: ${params.contactName})` : ''
            } in ${params.city}, California${params.website ? ` (website: ${params.website})` : ''}.`,
          },
        ],
      }),
    });

    if (!res.ok) return { email: null, phone: null, sourceUrl: null };
    const data = await res.json();
    const text: string = data?.choices?.[0]?.message?.content || '';
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) return { email: null, phone: null, sourceUrl: null };

    const parsed = JSON.parse(match[0]);
    const email = isValidPartnerEmail(parsed.email) ? String(parsed.email).trim() : null;
    const phone = isVerifiedField(parsed.phone) ? String(parsed.phone).trim() : null;
    const rawUrl = typeof parsed.sourceUrl === 'string' ? parsed.sourceUrl.trim() : '';
    const citationFallback = Array.isArray(data?.citations)
      ? String(data.citations.find((u: unknown) => typeof u === 'string' && /^https?:\/\//i.test(u)) || '')
      : '';
    const sourceUrl = /^https?:\/\//i.test(rawUrl)
      ? rawUrl
      : /^https?:\/\//i.test(citationFallback)
        ? citationFallback
        : null;

    return { email, phone, sourceUrl };
  } catch {
    return { email: null, phone: null, sourceUrl: null };
  }
}

// ============================================================================
// Stage 1: GPT-6.3 Astra Live California Partner Scout + Stage 2 Email Gate
// ============================================================================

interface RawPartnerCandidate {
  firmName: string;
  contactName?: string;
  contactTitle?: string | null;
  contactEmail?: string | null;
  contactPhone?: string | null;
  website?: string | null;
  city?: string;
  county?: string;
  specialty?: string | null;
  observedGap?: string | null;
  outreachAngle?: string | null;
  sourceUrls?: string[];
}

function selectCaliforniaMarket(recentCount: number, countyOverride?: string) {
  if (countyOverride && countyOverride.trim()) {
    const lower = countyOverride.trim().toLowerCase();
    const match = CA_PARTNER_MARKETS.find(
      (m) => m.county.toLowerCase().includes(lower) || m.cities.toLowerCase().includes(lower)
    );
    if (match) return match;
    return {
      county: countyOverride.trim(),
      cities: countyOverride.trim(),
      attorneyBriefPath: '/equity-rescue',
    };
  }
  const dayIdx = Math.floor(Date.now() / (24 * 60 * 60 * 1000));
  return CA_PARTNER_MARKETS[(dayIdx + recentCount) % CA_PARTNER_MARKETS.length];
}

export async function scoutCaliforniaPartners(options: {
  track: PartnerTrack;
  limit?: number;
  county?: string;
  requireVerifiedEmail?: boolean;
}): Promise<{
  track: PartnerTrack;
  county: string;
  modelUsed: string;
  partners: PartnerOutreachRecord[];
  skippedWithoutEmail: number;
  error?: string;
}> {
  const track = options.track;
  const limit = Math.min(Math.max(options.limit || 3, 1), 5);
  const requireVerifiedEmail = options.requireVerifiedEmail !== false;
  const candidateTarget = requireVerifiedEmail ? Math.min(limit + 2, 5) : limit;

  const recent = await getRecentPartnerOutreach(track, 80);
  const seenFirms = new Set(recent.map((r) => r.firmName.trim().toLowerCase()));
  const seenEmails = new Set(recent.map((r) => r.contactEmail.trim().toLowerCase()));
  const market = selectCaliforniaMarket(recent.length, options.county);

  const openaiKey = (process.env.OPENAI_API_KEY || '').trim();
  if (!openaiKey) {
    return {
      track,
      county: market.county,
      modelUsed: 'none',
      partners: [],
      skippedWithoutEmail: 0,
      error: 'OPENAI_API_KEY is not configured.',
    };
  }

  const excludeFirms = Array.from(seenFirms).slice(0, 25).join('; ') || 'none';

  const trackInstructions: Record<PartnerTrack, string> = {
    cpa: `Find ${candidateTarget} REAL, INDEPENDENT, boutique or mid-sized California CPA / tax advisory firms in ${market.county} (${market.cities}) that specialize in self-employed business owners, S-Corps, or real estate investors.
EXCLUDE: Big 4 / national chains (Deloitte, PwC, EY, KPMG, RSM, BDO, H&R Block, Jackson Hewitt).
WHAT TO LOOK FOR: Independent CPA practices whose website highlights tax planning / write-off minimization for small business owners or real estate investors, with a named Managing Partner / Founder CPA and official firm website.`,
    attorney: `Find ${candidateTarget} REAL, INDEPENDENT boutique California law firms in ${market.county} (${market.cities}) specializing in Probate Administration, Trust & Estate Litigation/Settlement, High-Asset Divorce (real estate buyouts), or Foreclosure Defense.
EXCLUDE: Massive national mega-firms or pure legal directories.
WHAT TO LOOK FOR: Independent California attorneys with a real firm website and named Managing Partner / Principal Attorney who handle California real estate estates, buyouts, or distressed homeowner equity cases.`,
    contractor: `Find ${candidateTarget} REAL, INDEPENDENT California ADU builders, design-build firms, or investor-focused residential general contractors in ${market.county} (${market.cities}) that build $150K–$400K ADUs, garage conversions, or major multi-unit remodels.
EXCLUDE: Franchise lead aggregators, Angi/Houzz directories, or handyman services.
WHAT TO LOOK FOR: Independent California ADU/remodel contractors with a real company website (ideally with NO prominent 2nd-lien/mortgage financing partner page, so helping clients keep their 3% 1st mortgage solves stalled bids), a named Owner/Principal, and real California office.`,
  };

  const prompt = `Act as a senior B2B partnership researcher for Capital Bridge Solutions (Erol Senel, Mortgage Broker, NMLS #252085).

USE WEB SEARCH (1–3 fast searches max) to execute this California research assignment:
${trackInstructions[track]}

STRICT RULES:
- Exclude these already-contacted firms: ${excludeFirms}.
- EVERY firm MUST be a real active California business found in your live web search with a clickable official firm website URL.
- SPEED RULE: Include contactEmail if it appears directly on the search snippet or firm contact page; otherwise set "unverified" (our parallel Stage-2 enrichment pass verifies emails right after you).
- ZERO FABRICATION RULE: Never invent firm names, URLs, personal names, emails, or phone numbers. Never include CA DRE/CFL numbers.

Return STRICT JSON ONLY (no markdown fences):
{
  "partners": [
    {
      "firmName": "Firm Name",
      "contactName": "Full Name of Founder/Partner (or Firm Team)",
      "contactTitle": "Managing Partner / Owner / Principal CPA",
      "contactEmail": "verified@firm.com or unverified",
      "contactPhone": "(949) 555-0199 or unverified",
      "website": "https://official-firm-site.com",
      "city": "Irvine",
      "county": "${market.county}",
      "specialty": "Short 4–8 word specialty",
      "observedGap": "1 concise observation from their real website/services explaining why Capital Bridge Solutions adds immediate value to their clients.",
      "outreachAngle": "1 crisp sentence summarizing the non-commission value offer for Erol.",
      "sourceUrls": ["https://official-firm-site.com"]
    }
  ]
}`;

  try {
    const res = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${openaiKey}`,
        'Content-Type': 'application/json',
      },
      signal: AbortSignal.timeout(44000),
      body: JSON.stringify({
        model: 'gpt-6.3-astra',
        reasoning: { effort: 'low' },
        tools: [{ type: 'web_search' }],
        max_output_tokens: 2000,
        input: prompt,
      }),
    });

    if (!res.ok) {
      const errTxt = await res.text().catch(() => '');
      return {
        track,
        county: market.county,
        modelUsed: 'gpt-6.3-astra',
        partners: [],
        skippedWithoutEmail: 0,
        error: `OpenAI Responses HTTP ${res.status}: ${errTxt.slice(0, 260)}`,
      };
    }

    const data = await res.json();
    const modelUsed = data.model || 'gpt-6.3-astra';
    const msg =
      (data.output || []).find((o: any) => o.type === 'message') ||
      (data.output || []).slice().reverse().find((o: any) => o.content);
    const rawText: string =
      msg?.content?.find((c: any) => c.type === 'output_text' || typeof c.text === 'string')
        ?.text || '';

    const jsonMatch = rawText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return {
        track,
        county: market.county,
        modelUsed,
        partners: [],
        skippedWithoutEmail: 0,
        error: `Could not parse JSON from GPT-6.3 Astra response: ${rawText.slice(0, 240)}`,
      };
    }

    const parsed = JSON.parse(jsonMatch[0]);
    const rawList: RawPartnerCandidate[] = Array.isArray(parsed.partners) ? parsed.partners : [];

    const candidates: PartnerOutreachRecord[] = [];
    for (const item of rawList) {
      const firmName = String(item.firmName || '').trim();
      const website =
        item.website && /^https?:\/\//i.test(String(item.website).trim())
          ? String(item.website).trim()
          : null;
      if (!firmName || !website) continue;
      if (seenFirms.has(firmName.toLowerCase())) continue;
      seenFirms.add(firmName.toLowerCase());

      const city = String(item.city || market.cities.split(',')[0] || market.county).trim();
      const county = String(item.county || market.county).trim();
      const contactName = isVerifiedField(item.contactName)
        ? String(item.contactName).trim()
        : `${firmName} Team`;
      const contactTitle = isVerifiedField(item.contactTitle)
        ? String(item.contactTitle).trim()
        : null;
      const contactEmail = isValidPartnerEmail(item.contactEmail)
        ? String(item.contactEmail).trim()
        : 'unverified';
      const contactPhone = isVerifiedField(item.contactPhone)
        ? String(item.contactPhone).trim()
        : 'unverified';
      const specialty = isVerifiedField(item.specialty) ? String(item.specialty).trim() : null;
      const observedGap = isVerifiedField(item.observedGap)
        ? String(item.observedGap).trim()
        : null;
      const outreachAngle = isVerifiedField(item.outreachAngle)
        ? String(item.outreachAngle).trim()
        : null;

      const briefUrl = resolvePartnerBriefUrl(track, county);
      const draft = buildPartnerOutreachDraft({
        track,
        firmName,
        contactName,
        city,
        county,
        specialty,
        observedGap,
        briefUrl,
      });

      const sourceUrls = Array.from(
        new Set(
          [website, ...(Array.isArray(item.sourceUrls) ? item.sourceUrls : [])]
            .map((u) => String(u || '').trim())
            .filter((u) => /^https?:\/\//i.test(u))
        )
      );

      candidates.push({
        id: slugifyPartner(track, firmName),
        status: 'pending',
        track,
        firmName,
        contactName,
        contactTitle,
        contactEmail,
        contactPhone,
        website,
        city,
        county,
        state: 'CA',
        specialty,
        observedGap,
        outreachAngle,
        briefUrl,
        sourceUrls,
        opportunityScore: 0,
        scoreBreakdown: null,
        emailSubject: draft.subject,
        emailBody: draft.body,
        modelUsed,
      });
    }

    // Stage 2: Parallel Perplexity email enrichment for any candidate lacking a verified email
    const enriched = await Promise.all(
      candidates.map(async (partner) => {
        if (!isValidPartnerEmail(partner.contactEmail)) {
          const found = await enrichPartnerContactViaPerplexity({
            firmName: partner.firmName,
            contactName: partner.contactName,
            website: partner.website,
            city: partner.city,
            track: partner.track,
          });
          if (found.email) partner.contactEmail = found.email;
          if (!isVerifiedField(partner.contactPhone) && found.phone) {
            partner.contactPhone = found.phone;
          }
          if (found.sourceUrl && !partner.sourceUrls.includes(found.sourceUrl)) {
            partner.sourceUrls = [...partner.sourceUrls, found.sourceUrl];
          }
        }

        const { score, breakdown } = computePartnerOpportunityScore({
          contactEmail: partner.contactEmail,
          contactPhone: partner.contactPhone,
          website: partner.website,
          contactName: partner.contactName,
          specialty: partner.specialty,
          observedGap: partner.observedGap,
        });
        partner.opportunityScore = score;
        partner.scoreBreakdown = breakdown;
        return partner;
      })
    );

    const dedupedVerified = enriched.filter((p) => {
      if (!isValidPartnerEmail(p.contactEmail)) return false;
      const em = p.contactEmail.toLowerCase();
      if (seenEmails.has(em)) return false;
      seenEmails.add(em);
      return true;
    });

    const skippedWithoutEmail = enriched.length - dedupedVerified.length;
    const finalList = requireVerifiedEmail ? dedupedVerified : enriched;
    finalList.sort((a, b) => b.opportunityScore - a.opportunityScore);

    return {
      track,
      county: market.county,
      modelUsed,
      partners: finalList.slice(0, limit),
      skippedWithoutEmail,
    };
  } catch (err: unknown) {
    return {
      track,
      county: market.county,
      modelUsed: 'gpt-6.3-astra',
      partners: [],
      skippedWithoutEmail: 0,
      error: err instanceof Error ? err.message : 'Partner scout failed',
    };
  }
}

// ============================================================================
// Unified Clear-Header Telegram Approval Card
// ============================================================================

function escapeHtml(text: string): string {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export async function sendPartnerOutreachToTelegram(
  partner: PartnerOutreachRecord,
  isPilot = false
): Promise<{ ok: boolean; error?: string }> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();
  if (!token || !chatId) {
    return { ok: false, error: 'Missing TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID' };
  }

  const meta = PARTNER_TRACK_META[partner.track];
  const approvalToken = generateMarketingToken(partner.id);
  const outreachUrl = `${SITE_ORIGIN}/api/partners/outreach?id=${encodeURIComponent(
    partner.id
  )}&token=${approvalToken}`;
  const discardUrl = `${SITE_ORIGIN}/api/partners/discard?id=${encodeURIComponent(
    partner.id
  )}&token=${approvalToken}`;

  const phoneVerified = isVerifiedField(partner.contactPhone);

  const lines = [
    `<b>${meta.banner}</b>`,
    `${isPilot ? '🧪 <b>[LIVE PILOT]</b> ' : ''}<b>Score:</b> ${partner.opportunityScore}/100 • <b>${escapeHtml(
      partner.city
    )}, CA</b> (${escapeHtml(partner.county)})`,
    ``,
    `<b>🏛️ Firm:</b> ${escapeHtml(partner.firmName)}`,
    `<b>👤 Contact:</b> ${escapeHtml(partner.contactName)}${
      partner.contactTitle ? ` — ${escapeHtml(partner.contactTitle)}` : ''
    }`,
    `<b>✅ Verified Email:</b> <code>${escapeHtml(partner.contactEmail)}</code>`,
    phoneVerified ? `<b>📞 Phone:</b> <code>${escapeHtml(partner.contactPhone!)}</code>` : '',
    partner.specialty ? `<b>🎯 Focus:</b> ${escapeHtml(partner.specialty)}` : '',
    partner.observedGap ? `<b>💡 Why They Fit:</b> ${escapeHtml(partner.observedGap)}` : '',
    ``,
    `<b>📧 Draft Light-Mode 1-to-1 Email:</b>`,
    `<pre>${escapeHtml(partner.emailBody.slice(0, 760))}</pre>`,
  ]
    .filter(Boolean)
    .join('\n');

  const secondRow = [];
  if (partner.website) {
    secondRow.push({ text: '🌐 Firm Website', url: partner.website });
  }
  secondRow.push({ text: '🗑️ Discard', url: discardUrl });

  const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text: lines,
      parse_mode: 'HTML',
      disable_web_page_preview: true,
      reply_markup: {
        inline_keyboard: [
          [
            { text: '✉️ Review & Send Email', url: outreachUrl },
            { text: '📄 Open Partner Brief', url: partner.briefUrl },
          ],
          secondRow,
        ],
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    return { ok: false, error: `Telegram HTTP ${res.status}: ${errText.slice(0, 200)}` };
  }

  return { ok: true };
}
