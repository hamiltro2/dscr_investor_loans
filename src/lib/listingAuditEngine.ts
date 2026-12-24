import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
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

export interface ListingAuditRecord {
  id: string;
  createdAt?: string;
  updatedAt?: string;
  status: 'pending' | 'emailed' | 'discarded';
  propertyType: string;
  units: number;
  address: string;
  city: string;
  state: string;
  market: string;
  isCa: boolean;
  purchasePrice: number;
  estimatedRent: number;
  hasAduPotential: boolean;
  estimatedAduRent?: number | null;
  isStrZone: boolean;
  estimatedStrRent?: number | null;
  daysOnMarket?: number | null;
  listingUrl: string;
  agentName: string;
  agentBrokerage?: string | null;
  agentEmail?: string | null;
  agentPhone?: string | null;
  agentHandle?: string | null;
  sourceUrls: string[];
  dscrRatio: number;
  monthlyPitia: number;
  monthlyCashFlow: number;
  opportunityScore: number;
  scoreBreakdown?: Record<string, number> | null;
  outreachAngle?: string | null;
  emailSubject: string;
  emailBody: string;
  modelUsed?: string | null;
  telegramSentAt?: string | null;
  emailedAt?: string | null;
  emailedTo?: string | null;
  emailMessageId?: string | null;
  discardedAt?: string | null;
}

/**
 * Public-safe flyer projection passed to `/audits/[id]` (never leaks agent private email/phone or internal notes).
 */
export interface PublicAuditFlyerLead {
  id: string;
  type: string;
  name: string;
  handle: string;
  brokerage?: string | null;
  propertyType?: string | null;
  units?: number | null;
  daysOnMarket?: number | null;
  listingUrl?: string | null;
  address: string;
  market: string;
  is_ca: boolean;
  purchase_price: number;
  estimated_rent: number;
  has_adu_potential?: boolean;
  estimated_adu_rent?: number;
  is_str_zone?: boolean;
  estimated_str_rent?: number;
}

// ============================================================================
// Deterministic CBS 5.99% DSCR Math & 0–100 Cherry-Picker Opportunity Scoring
// ============================================================================

export const CBS_DSCR_BASE_RATE = 0.0599;

export function computeDscrAuditMetrics(params: {
  purchasePrice: number;
  estimatedRent: number;
  isCa: boolean;
  downPercent?: number;
  interestRate?: number;
}) {
  const price = Math.max(1, Number(params.purchasePrice) || 0);
  const rent = Math.max(0, Number(params.estimatedRent) || 0);
  const downPct = params.downPercent ?? 20;
  const ltv = (100 - downPct) / 100;
  const loanAmount = price * ltv;
  const rate = params.interestRate ?? CBS_DSCR_BASE_RATE;
  const monthlyRate = rate / 12;
  const termMonths = 360;

  const pi =
    (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, termMonths)) /
    (Math.pow(1 + monthlyRate, termMonths) - 1);

  const taxRate = params.isCa ? 0.0125 : 0.011;
  const insRate = params.isCa ? 0.002 : 0.0015;
  const monthlyTaxes = (price * taxRate) / 12;
  const monthlyInsurance = (price * insRate) / 12;
  const monthlyPitia = pi + monthlyTaxes + monthlyInsurance;
  const dscrRatio = monthlyPitia > 0 ? rent / monthlyPitia : 0;
  const monthlyCashFlow = rent - monthlyPitia;
  const downPayment = price - loanAmount;
  const cocReturn = downPayment > 0 ? ((monthlyCashFlow * 12) / downPayment) * 100 : 0;

  return {
    loanAmount: Math.round(loanAmount),
    downPayment: Math.round(downPayment),
    pi: Math.round(pi),
    monthlyTaxes: Math.round(monthlyTaxes),
    monthlyInsurance: Math.round(monthlyInsurance),
    monthlyPitia: Math.round(monthlyPitia),
    dscrRatio: Number(dscrRatio.toFixed(2)),
    monthlyCashFlow: Math.round(monthlyCashFlow),
    cocReturn: Number(cocReturn.toFixed(2)),
    qualifiesLowPoints: loanAmount >= 450_000,
  };
}

function isVerifiedField(v?: string | null): boolean {
  if (!v) return false;
  const clean = v.trim().toLowerCase();
  if (!clean) return false;
  return !['unverified', 'unknown', 'n/a', 'none', 'null', 'not listed'].includes(clean);
}

const BLOCKED_EMAIL_DOMAINS = [
  'example.com',
  'redfin.com',
  'zillow.com',
  'realtor.com',
  'trulia.com',
  'homes.com',
  'loopnet.com',
  'crexi.com',
];

export function isValidAgentEmail(email?: string | null): boolean {
  if (!isVerifiedField(email)) return false;
  const clean = email!.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(clean)) return false;
  if (/^(no-?reply|donotreply|privacy|support|abuse|legal|dmca|webmaster)@/.test(clean)) {
    return false;
  }
  const domain = clean.split('@')[1] || '';
  if (BLOCKED_EMAIL_DOMAINS.some((d) => domain === d || domain.endsWith(`.${d}`))) {
    return false;
  }
  return true;
}

async function enrichAgentContactViaPerplexity(params: {
  agentName: string;
  agentBrokerage?: string | null;
  city: string;
  state: string;
}): Promise<{ email: string | null; phone: string | null; sourceUrl: string | null }> {
  const apiKey = (process.env.PERPLEXITY_API_KEY || '').trim();
  if (
    !apiKey ||
    !isVerifiedField(params.agentName) ||
    /^listing agent$/i.test(params.agentName.trim())
  ) {
    return { email: null, phone: null, sourceUrl: null };
  }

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
              'Find ONLY a verbatim publicly published direct business email and phone number for a real estate agent from live web search results. NEVER guess, construct, or extrapolate an email pattern. If not explicitly published on a real public page, return "unverified". Return STRICT JSON ONLY: {"email":"...","phone":"...","sourceUrl":"..."}',
          },
          {
            role: 'user',
            content: `Find the publicly published direct business email address and phone number for real estate agent "${params.agentName}"${
              params.agentBrokerage ? ` at "${params.agentBrokerage}"` : ''
            } in ${params.city}, ${params.state}. Check their brokerage bio, personal website, Zillow, Realtor.com, REMAX, Compass, Coldwell Banker, LoopNet, or Crexi profile.`,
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
    const email = isValidAgentEmail(parsed.email) ? String(parsed.email).trim() : null;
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

export function computeOpportunityScore(params: {
  dscrRatio: number;
  aduOrStrDscr?: number;
  loanAmount: number;
  purchasePrice: number;
  daysOnMarket?: number | null;
  agentEmail?: string | null;
  agentPhone?: string | null;
  units: number;
  listingUrl?: string | null;
}): { score: number; breakdown: Record<string, number> } {
  const effectiveDscr = Math.max(params.dscrRatio, params.aduOrStrDscr || 0);

  // 1. DSCR cash-flow strength (0–35)
  let dscrPts = 8;
  if (effectiveDscr >= 1.25) dscrPts = 35;
  else if (effectiveDscr >= 1.15) dscrPts = 30;
  else if (effectiveDscr >= 1.05) dscrPts = 24;
  else if (effectiveDscr >= 0.95) dscrPts = 16;

  // 2. Loan size sweet spot (> $450K unlocks 0.75% origination points) (0–20)
  let loanPts = 8;
  if (params.loanAmount >= 450_000 && params.purchasePrice <= 1_650_000) loanPts = 20;
  else if (params.loanAmount >= 350_000 && params.purchasePrice <= 2_000_000) loanPts = 14;

  // 3. Days on Market / listing agent motivation (0–15)
  const dom = params.daysOnMarket ?? 0;
  let domPts = 5;
  if (dom >= 45) domPts = 15;
  else if (dom >= 25) domPts = 12;
  else if (dom >= 14) domPts = 8;

  // 4. Verified contactability (0–20)
  let contactPts = 0;
  if (isVerifiedField(params.agentEmail) && params.agentEmail?.includes('@')) contactPts += 12;
  if (isVerifiedField(params.agentPhone)) contactPts += 8;

  // 5. Verified active listing & multi-unit/ADU investor fit (0–10)
  let assetPts = 0;
  if (params.listingUrl && /^https?:\/\//i.test(params.listingUrl)) assetPts += 5;
  if (params.units >= 2) assetPts += 5;
  else assetPts += 3;

  const score = Math.min(100, dscrPts + loanPts + domPts + contactPts + assetPts);
  return {
    score,
    breakdown: {
      dscrStrength: dscrPts,
      loanSweetSpot: loanPts,
      agentMotivationDom: domPts,
      contactability: contactPts,
      verifiedInvestorAsset: assetPts,
    },
  };
}

function slugifyAddress(address: string): string {
  const base = address
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 44);
  const suffix = crypto.randomBytes(2).toString('hex');
  return `${base || 'dscr-listing'}-${suffix}`;
}

export function buildAgentOutreachDraft(params: {
  id: string;
  address: string;
  city: string;
  state: string;
  units: number;
  propertyType: string;
  purchasePrice: number;
  estimatedRent: number;
  dscrRatio: number;
  monthlyCashFlow: number;
  loanAmount: number;
  agentName: string;
  daysOnMarket?: number | null;
}): { subject: string; body: string } {
  const street = params.address.split(',')[0].trim();
  const shortLocation = `${street}, ${params.city}`;
  const firstName =
    params.agentName && !/^unverified$/i.test(params.agentName.trim())
      ? params.agentName.trim().split(/\s+/)[0]
      : 'there';
  const flyerUrl = `${SITE_ORIGIN}/deals/${params.id}`;
  const pointsLine =
    params.loanAmount >= 450_000
      ? '0.75% origination points on loans over $450K, '
      : '';
  const cashFlowPhrase =
    params.monthlyCashFlow >= 0
      ? `+$${params.monthlyCashFlow.toLocaleString()}/mo estimated net cash flow`
      : `est. $${params.estimatedRent.toLocaleString()}/mo gross rent`;

  const subject = `5.99% No-Tax-Return DSCR Investor Sheet — ${shortLocation}`;
  const body = `Hi ${firstName},

I ran the no-tax-return DSCR numbers on your active listing at ${shortLocation} ($${params.purchasePrice.toLocaleString()}, ${cashFlowPhrase}, ${params.dscrRatio.toFixed(2)}x DSCR at 5.99% with 20% down).

Happy to share the exact 5.99% buyer financing sheet you can pass directly to self-employed or LLC investors (zero tax returns required, ${pointsLine}50+ lenders shopped, 7–10 business day closings):
${flyerUrl}

Feel free to share that link with your buyers or print the 1-page financing flyer for showings—and if you have any self-employed buyers whose bank stalled on tax write-offs, my desk is happy to run a same-day scenario.

Best regards,

Erol Senel
Mortgage Broker • NMLS #252085
Capital Bridge Solutions
Direct: (949) 339-3555
${SITE_ORIGIN}`;

  return { subject, body };
}

// ============================================================================
// Supabase Storage (`ListingAudit`) + Legacy Static Fallback
// ============================================================================

export async function saveListingAudit(record: ListingAuditRecord): Promise<boolean> {
  const supabase = getSupabase();
  if (!supabase) return false;
  const nowIso = new Date().toISOString();
  const { error } = await supabase.from('ListingAudit').upsert(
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
    console.error('[ListingAudit] Supabase upsert failed:', error.message);
    return false;
  }
  return true;
}

export async function getListingAudit(id: string): Promise<ListingAuditRecord | null> {
  const supabase = getSupabase();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('ListingAudit')
    .select('*')
    .eq('id', id)
    .maybeSingle();
  if (error || !data) return null;
  return data as ListingAuditRecord;
}

export async function updateListingAudit(
  id: string,
  patch: Partial<ListingAuditRecord>
): Promise<boolean> {
  const supabase = getSupabase();
  if (!supabase) return false;
  const { error } = await supabase
    .from('ListingAudit')
    .update({
      ...patch,
      updatedAt: new Date().toISOString(),
    })
    .eq('id', id);
  if (error) {
    console.error('[ListingAudit] Supabase update failed:', error.message);
    return false;
  }
  return true;
}

export async function getRecentListingAudits(limit = 50): Promise<ListingAuditRecord[]> {
  const supabase = getSupabase();
  if (!supabase) return [];
  const { data } = await supabase
    .from('ListingAudit')
    .select('*')
    .order('createdAt', { ascending: false })
    .limit(limit);
  return (data || []) as ListingAuditRecord[];
}

/**
 * Resolves a public-safe flyer payload for `/audits/[id]` (Supabase first, legacy `config/leads.json` fallback).
 */
export async function getPublicAuditLeadById(id: string): Promise<PublicAuditFlyerLead | null> {
  const row = await getListingAudit(id);
  if (row) {
    return {
      id: row.id,
      type: 'agent',
      name: row.agentName,
      handle: row.agentHandle || row.agentBrokerage || 'Listing Agent',
      brokerage: row.agentBrokerage || null,
      propertyType: row.propertyType,
      units: row.units,
      daysOnMarket: row.daysOnMarket ?? null,
      listingUrl: row.listingUrl,
      address: row.address,
      market: row.market,
      is_ca: row.isCa,
      purchase_price: row.purchasePrice,
      estimated_rent: row.estimatedRent,
      has_adu_potential: row.hasAduPotential,
      estimated_adu_rent: row.estimatedAduRent ?? undefined,
      is_str_zone: row.isStrZone,
      estimated_str_rent: row.estimatedStrRent ?? undefined,
    };
  }

  // Fallback to legacy static config/leads.json if present
  try {
    const leadsPath = path.join(process.cwd(), 'config', 'leads.json');
    if (!fs.existsSync(leadsPath)) return null;
    const leads = JSON.parse(fs.readFileSync(leadsPath, 'utf8'));
    const match = Array.isArray(leads) ? leads.find((l: any) => l.id === id) : null;
    return match || null;
  } catch {
    return null;
  }
}

// ============================================================================
// GPT-6.3 Astra Live Multi-Source Active Investor Listing Scout
// ============================================================================

export const TARGET_MARKET_ROTATION = [
  {
    name: 'Inland Empire & Riverside County, CA',
    state: 'CA',
    isCa: true,
    queryHint: 'Riverside, Corona, Moreno Valley, San Bernardino, Ontario, Fontana duplex triplex 4-plex multi-family for sale',
    minPrice: 565_000,
    maxPrice: 1_450_000,
  },
  {
    name: 'Greater Sacramento, CA',
    state: 'CA',
    isCa: true,
    queryHint: 'Sacramento, Elk Grove, Citrus Heights, Roseville, Rancho Cordova duplex triplex fourplex multi-family for sale',
    minPrice: 565_000,
    maxPrice: 1_350_000,
  },
  {
    name: 'Orange County & Long Beach, CA',
    state: 'CA',
    isCa: true,
    queryHint: 'Anaheim, Santa Ana, Garden Grove, Fullerton, Costa Mesa, Long Beach duplex triplex fourplex or SFR with ADU for sale',
    minPrice: 750_000,
    maxPrice: 1_750_000,
  },
  {
    name: 'San Diego County, CA',
    state: 'CA',
    isCa: true,
    queryHint: 'San Diego, El Cajon, Chula Vista, La Mesa, Oceanside, Escondido duplex triplex 4-plex or SFR with ADU for sale',
    minPrice: 650_000,
    maxPrice: 1_600_000,
  },
  {
    name: 'Central Valley & Bakersfield, CA',
    state: 'CA',
    isCa: true,
    queryHint: 'Fresno, Clovis, Bakersfield, Visalia, Modesto, Stockton duplex triplex fourplex multi-family investment property for sale',
    minPrice: 565_000,
    maxPrice: 1_250_000,
  },
  {
    name: 'Los Angeles & San Fernando Valley, CA',
    state: 'CA',
    isCa: true,
    queryHint: 'Van Nuys, North Hollywood, Reseda, Inglewood, Pasadena, Whittier duplex triplex fourplex or SFR with ADU for sale',
    minPrice: 700_000,
    maxPrice: 1_650_000,
  },
];

interface RawScoutListing {
  address: string;
  city: string;
  state: string;
  propertyType?: string;
  units?: number;
  purchasePrice: number;
  estimatedRent: number;
  hasAduPotential?: boolean;
  estimatedAduRent?: number | null;
  isStrZone?: boolean;
  estimatedStrRent?: number | null;
  daysOnMarket?: number | null;
  listingUrl: string;
  agentName: string;
  agentBrokerage?: string | null;
  agentEmail?: string | null;
  agentPhone?: string | null;
  sourceUrls?: string[];
  outreachAngle?: string | null;
}

function selectMarketConfig(recentAudits: ListingAuditRecord[], marketOverride?: string) {
  if (marketOverride && marketOverride.trim()) {
    const lower = marketOverride.trim().toLowerCase();
    const matched = TARGET_MARKET_ROTATION.find(
      (m) => m.name.toLowerCase().includes(lower) || m.state.toLowerCase() === lower
    );
    if (matched) return matched;
    const isCa = /\b(ca|california|sacramento|riverside|los angeles|san diego|orange county|fresno|inland empire)\b/i.test(
      marketOverride
    );
    return {
      name: marketOverride.trim(),
      state: isCa ? 'CA' : 'US',
      isCa,
      queryHint: `${marketOverride.trim()} duplex triplex fourplex multi-family investment property for sale`,
      minPrice: 565_000,
      maxPrice: 1_500_000,
    };
  }

  const dayIndex = Math.floor(Date.now() / (24 * 60 * 60 * 1000));
  const idx = (dayIndex + recentAudits.length) % TARGET_MARKET_ROTATION.length;
  return TARGET_MARKET_ROTATION[idx];
}

export async function scoutRealInvestorListings(options?: {
  limit?: number;
  market?: string;
  requireVerifiedEmail?: boolean;
}): Promise<{
  market: string;
  modelUsed: string;
  audits: ListingAuditRecord[];
  skippedWithoutEmail: number;
  error?: string;
}> {
  const limit = Math.min(Math.max(options?.limit || 3, 1), 5);
  const requireVerifiedEmail = options?.requireVerifiedEmail !== false;
  const candidateTarget = requireVerifiedEmail ? Math.min(limit + 1, 4) : limit;
  const recent = await getRecentListingAudits(60);
  const seenAddresses = new Set(recent.map((r) => r.address.trim().toLowerCase()));
  const marketCfg = selectMarketConfig(recent, options?.market);

  const openaiKey = (process.env.OPENAI_API_KEY || '').trim();
  if (!openaiKey) {
    return {
      market: marketCfg.name,
      modelUsed: 'none',
      audits: [],
      skippedWithoutEmail: 0,
      error: 'OPENAI_API_KEY is not configured.',
    };
  }

  const excludeList = Array.from(seenAddresses).slice(0, 25).join('; ');

  const prompt = `Act as a senior real estate investment research analyst for Capital Bridge Solutions (Erol Senel, Mortgage Broker, NMLS #252085).

USE WEB SEARCH (1–3 fast searches max) to find ${candidateTarget} REAL, CURRENTLY ACTIVE FOR-SALE 2–4 unit multifamily properties (duplex, triplex, or fourplex) or rental SFRs with an ADU in: ${marketCfg.name}
Search focus: ${marketCfg.queryHint}

STRICT SELECTION & SPEED CRITERIA:
- Asking price between $${marketCfg.minPrice.toLocaleString()} and $${marketCfg.maxPrice.toLocaleString()} (so an 80% LTV DSCR loan is over $450,000).
- Prioritize listings on market 20+ days where combined monthly gross market rent supports strong DSCR cash flow (>= 1.00x at 5.99% interest, 20% down).
- Exclude already-audited addresses: ${excludeList || 'none'}.
- EVERY listing MUST be a real property found in live web search with a clickable public listing URL (Redfin, Realtor.com, Zillow, LoopNet, Crexi, or brokerage site) AND a real named listing agent + brokerage.
- SPEED RULE: DO NOT run separate searches hunting for agent emails — only include agentEmail if printed right on the listing page, otherwise set "unverified" (our Stage-2 enrichment step looks up emails immediately after).
- ZERO FABRICATION RULE: Never invent an address, price, URL, agent name, email, or phone. Never include CA DRE/CFL numbers.

Return STRICT JSON ONLY (no markdown fences) matching:
{
  "listings": [
    {
      "address": "1234 Oak Ave, Riverside, CA 92506",
      "city": "Riverside",
      "state": "${marketCfg.state}",
      "propertyType": "Duplex",
      "units": 2,
      "purchasePrice": 785000,
      "estimatedRent": 5400,
      "hasAduPotential": false,
      "estimatedAduRent": null,
      "isStrZone": false,
      "estimatedStrRent": null,
      "daysOnMarket": 38,
      "listingUrl": "https://www.redfin.com/...",
      "agentName": "Full Name",
      "agentBrokerage": "Brokerage Name",
      "agentEmail": "unverified",
      "agentPhone": "(951) 555-0199 or unverified",
      "sourceUrls": ["https://www.redfin.com/..."],
      "outreachAngle": "1 crisp sentence explaining why this specific listing & agent are a strong 5.99% DSCR match."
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
      signal: AbortSignal.timeout(47000),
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
        market: marketCfg.name,
        modelUsed: 'gpt-6.3-astra',
        audits: [],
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
        market: marketCfg.name,
        modelUsed,
        audits: [],
        skippedWithoutEmail: 0,
        error: `Could not parse JSON from GPT-6.3 Astra response: ${rawText.slice(0, 240)}`,
      };
    }

    const parsed = JSON.parse(jsonMatch[0]);
    const rawListings: RawScoutListing[] = Array.isArray(parsed.listings) ? parsed.listings : [];

    // Build initial candidate list and run Stage-2 parallel email enrichment for any unverified agent emails
    const candidates: Array<{
      audit: ListingAuditRecord;
      aduOrStrDscr?: number;
      loanAmount: number;
    }> = [];

    for (const item of rawListings) {
      const address = String(item.address || '').trim();
      const listingUrl = String(item.listingUrl || '').trim();
      const purchasePrice = Math.round(Number(item.purchasePrice) || 0);
      const estimatedRent = Math.round(Number(item.estimatedRent) || 0);

      if (!address || !/^https?:\/\//i.test(listingUrl) || purchasePrice < 200_000 || estimatedRent < 1200) {
        continue;
      }
      if (seenAddresses.has(address.toLowerCase())) continue;
      seenAddresses.add(address.toLowerCase());

      const parsedAddrState = address.match(/,\s*([A-Z]{2})\b/)?.[1];
      const rawState = String(item.state || '').trim().toUpperCase().slice(0, 2);
      const state =
        (rawState && rawState !== 'US' ? rawState : null) ||
        parsedAddrState ||
        (marketCfg.state !== 'US' ? marketCfg.state : 'CA');
      if (marketCfg.isCa && state !== 'CA') continue;
      const isCa = state === 'CA';
      const city =
        String(item.city || '').trim() ||
        address.split(',')[1]?.trim() ||
        marketCfg.name.split(',')[0].trim();
      const units = Math.max(1, Math.min(12, Math.round(Number(item.units) || 2)));
      const propertyType = String(item.propertyType || (units >= 2 ? `${units}-Unit Multifamily` : 'Investment SFR')).trim();

      const metrics = computeDscrAuditMetrics({
        purchasePrice,
        estimatedRent,
        isCa,
      });

      const estimatedAduRent =
        item.hasAduPotential && Number(item.estimatedAduRent) > 0
          ? Math.round(Number(item.estimatedAduRent))
          : null;
      const estimatedStrRent =
        item.isStrZone && Number(item.estimatedStrRent) > 0
          ? Math.round(Number(item.estimatedStrRent))
          : null;

      const altRent = Math.max(
        estimatedRent + (estimatedAduRent || 0),
        estimatedStrRent || 0
      );
      const aduOrStrDscr =
        altRent > estimatedRent
          ? computeDscrAuditMetrics({ purchasePrice, estimatedRent: altRent, isCa }).dscrRatio
          : undefined;

      const agentName = String(item.agentName || 'Listing Agent').trim();
      const agentBrokerage = item.agentBrokerage ? String(item.agentBrokerage).trim() : null;
      const agentEmail = isValidAgentEmail(item.agentEmail) ? String(item.agentEmail).trim() : 'unverified';
      const agentPhone = isVerifiedField(item.agentPhone) ? String(item.agentPhone).trim() : 'unverified';
      const daysOnMarket =
        item.daysOnMarket !== null && item.daysOnMarket !== undefined && Number(item.daysOnMarket) >= 0
          ? Math.round(Number(item.daysOnMarket))
          : null;

      const id = slugifyAddress(address);
      const draft = buildAgentOutreachDraft({
        id,
        address,
        city,
        state,
        units,
        propertyType,
        purchasePrice,
        estimatedRent,
        dscrRatio: metrics.dscrRatio,
        monthlyCashFlow: metrics.monthlyCashFlow,
        loanAmount: metrics.loanAmount,
        agentName,
        daysOnMarket,
      });

      const sourceUrls = Array.from(
        new Set(
          [listingUrl, ...(Array.isArray(item.sourceUrls) ? item.sourceUrls : [])]
            .map((u) => String(u || '').trim())
            .filter((u) => /^https?:\/\//i.test(u))
        )
      );

      candidates.push({
        aduOrStrDscr,
        loanAmount: metrics.loanAmount,
        audit: {
          id,
          status: 'pending',
          propertyType,
          units,
          address,
          city,
          state,
          market: `${city}, ${state}`,
          isCa,
          purchasePrice,
          estimatedRent,
          hasAduPotential: Boolean(item.hasAduPotential && estimatedAduRent),
          estimatedAduRent,
          isStrZone: Boolean(item.isStrZone && estimatedStrRent),
          estimatedStrRent,
          daysOnMarket,
          listingUrl,
          agentName,
          agentBrokerage,
          agentEmail,
          agentPhone,
          agentHandle: agentBrokerage || agentName,
          sourceUrls,
          dscrRatio: metrics.dscrRatio,
          monthlyPitia: metrics.monthlyPitia,
          monthlyCashFlow: metrics.monthlyCashFlow,
          opportunityScore: 0,
          scoreBreakdown: null,
          outreachAngle: item.outreachAngle ? String(item.outreachAngle).trim() : null,
          emailSubject: draft.subject,
          emailBody: draft.body,
          modelUsed,
        },
      });
    }

    // Stage 2: Fast parallel Perplexity contact enrichment for any candidate lacking a verified email
    const enrichedAudits: ListingAuditRecord[] = await Promise.all(
      candidates.map(async ({ audit, aduOrStrDscr, loanAmount }) => {
        if (!isValidAgentEmail(audit.agentEmail)) {
          const enriched = await enrichAgentContactViaPerplexity({
            agentName: audit.agentName,
            agentBrokerage: audit.agentBrokerage,
            city: audit.city,
            state: audit.state,
          });
          if (enriched.email) {
            audit.agentEmail = enriched.email;
          }
          if (!isVerifiedField(audit.agentPhone) && enriched.phone) {
            audit.agentPhone = enriched.phone;
          }
          if (enriched.sourceUrl && !audit.sourceUrls.includes(enriched.sourceUrl)) {
            audit.sourceUrls = [...audit.sourceUrls, enriched.sourceUrl];
          }
        }

        const { score, breakdown } = computeOpportunityScore({
          dscrRatio: audit.dscrRatio,
          aduOrStrDscr,
          loanAmount,
          purchasePrice: audit.purchasePrice,
          daysOnMarket: audit.daysOnMarket,
          agentEmail: audit.agentEmail,
          agentPhone: audit.agentPhone,
          units: audit.units,
          listingUrl: audit.listingUrl,
        });
        audit.opportunityScore = score;
        audit.scoreBreakdown = breakdown;
        return audit;
      })
    );

    const verifiedAudits = enrichedAudits.filter((a) => isValidAgentEmail(a.agentEmail));
    const skippedWithoutEmail = enrichedAudits.length - verifiedAudits.length;
    const finalList = requireVerifiedEmail ? verifiedAudits : enrichedAudits;

    finalList.sort((a, b) => b.opportunityScore - a.opportunityScore);
    return {
      market: marketCfg.name,
      modelUsed,
      audits: finalList.slice(0, limit),
      skippedWithoutEmail,
    };
  } catch (err: unknown) {
    return {
      market: marketCfg.name,
      modelUsed: 'gpt-6.3-astra',
      audits: [],
      skippedWithoutEmail: 0,
      error: err instanceof Error ? err.message : 'Astra listing scout failed',
    };
  }
}

// ============================================================================
// Telegram 1-Click Agent Outreach Approval Card
// ============================================================================

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export async function sendListingAuditToTelegram(
  audit: ListingAuditRecord,
  isPilot = false
): Promise<{ ok: boolean; error?: string }> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();
  if (!token || !chatId) {
    return { ok: false, error: 'Missing TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID' };
  }

  const approvalToken = generateMarketingToken(audit.id);
  const flyerUrl = `${SITE_ORIGIN}/deals/${encodeURIComponent(audit.id)}`;
  const outreachUrl = `${SITE_ORIGIN}/api/audits/outreach?id=${encodeURIComponent(
    audit.id
  )}&token=${approvalToken}`;
  const discardUrl = `${SITE_ORIGIN}/api/audits/discard?id=${encodeURIComponent(
    audit.id
  )}&token=${approvalToken}`;

  const cashFlowSign = audit.monthlyCashFlow >= 0 ? '+' : '-';
  const cashFlowFormatted = `${cashFlowSign}$${Math.abs(audit.monthlyCashFlow).toLocaleString()}/mo`;
  const loanAmt = Math.round(audit.purchasePrice * 0.8);
  const pointsBadge = loanAmt >= 450_000 ? ' • <b>0.75% pts eligible</b>' : '';
  const domText = audit.daysOnMarket != null ? ` • ${audit.daysOnMarket} DOM` : '';
  const emailVerified = isValidAgentEmail(audit.agentEmail);
  const phoneVerified = isVerifiedField(audit.agentPhone);

  const lines = [
    `<b>🏢 ━━━ CA INVESTOR REALTOR • 5.99% DSCR DEAL SHEET ━━━</b>`,
    `${isPilot ? '🧪 <b>[LIVE PILOT]</b> ' : ''}<b>Score:</b> ${audit.opportunityScore}/100 • <b>${escapeHtml(audit.market)}</b>`,
    ``,
    `<b>Property:</b> ${escapeHtml(audit.address)}`,
    `<b>Asset:</b> ${escapeHtml(audit.propertyType)} (${audit.units}u)${domText}`,
    `<b>Price:</b> $${audit.purchasePrice.toLocaleString()} (80% Loan: $${loanAmt.toLocaleString()}${pointsBadge})`,
    `<b>5.99% DSCR Math:</b> Rent $${audit.estimatedRent.toLocaleString()}/mo vs PITIA $${audit.monthlyPitia.toLocaleString()}/mo → <b>${audit.dscrRatio.toFixed(2)}x DSCR</b> (${cashFlowFormatted})`,
    ``,
    `<b>👤 Listing Agent:</b> ${escapeHtml(audit.agentName)}${
      audit.agentBrokerage ? ` (${escapeHtml(audit.agentBrokerage)})` : ''
    }`,
    `<b>✅ Verified Email:</b> <code>${escapeHtml(emailVerified ? audit.agentEmail! : 'unverified')}</code>`,
    `<b>📞 Phone:</b> <code>${escapeHtml(phoneVerified ? audit.agentPhone! : 'unverified')}</code>`,
    `<b>🔗 Source Listing:</b> <a href="${escapeHtml(audit.listingUrl)}">Verify Active Listing</a>`,
    audit.outreachAngle ? `<b>🎯 Angle:</b> ${escapeHtml(audit.outreachAngle)}` : '',
    ``,
    `<b>📧 Draft 1-to-1 Email:</b>`,
    `<pre>${escapeHtml(audit.emailBody.slice(0, 780))}</pre>`,
  ]
    .filter(Boolean)
    .join('\n');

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
            { text: '🔍 Open Live Flyer', url: flyerUrl },
            { text: '✉️ Review & Send Email', url: outreachUrl },
          ],
          [
            { text: '🏠 View MLS / Source Listing', url: audit.listingUrl },
            { text: '🗑️ Discard', url: discardUrl },
          ],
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
