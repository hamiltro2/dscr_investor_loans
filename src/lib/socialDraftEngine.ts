import crypto from 'crypto';
import { createClient } from '@supabase/supabase-js';

export type SocialPillar =
  | 'equity_rescue_county'
  | 'dscr_investor'
  | 'hea_buyout'
  | 'integrity_film';

export interface SocialPostDraft {
  id: string;
  createdAt?: string;
  updatedAt?: string;
  pillar: SocialPillar;
  title: string;
  targetUrl: string;
  xText: string;
  socialCaption: string;
  mediaUrl?: string | null;
  reelMediaUrl?: string | null;
  youtubeTitle?: string | null;
  modelUsed?: string | null;
  status: 'pending' | 'posted' | 'discarded';
  tweetId?: string | null;
  postedAt?: string | null;
  discardedAt?: string | null;
  zapierDispatchedAt?: string | null;
  zapierDispatchStatus?: string | null;
  zapierResponse?: Record<string, any> | null;
}

const SITE_ORIGIN = 'https://www.capitalbridgesolutions.com';
const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://jubvoulgtndbgsipyfgt.supabase.co';

function getSupabase() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  if (!key || key === 'dummy-key-for-build-stage') return null;
  return createClient(supabaseUrl, key);
}

// ============================================================================
// Security: HMAC Approval Tokens
// ============================================================================

export function generateMarketingToken(id: string): string {
  const secret =
    process.env.MARKETING_APPROVAL_SECRET ||
    process.env.ADMIN_API_KEY ||
    'fallback-secret';
  return crypto.createHmac('sha256', secret).update(id).digest('hex');
}

export function verifyMarketingToken(id: string, token: string): boolean {
  if (!id || !token) return false;
  const expected = generateMarketingToken(id);
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(token, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

// ============================================================================
// Supabase Storage (`SocialPostDraft`)
// ============================================================================

export async function saveSocialDraft(draft: SocialPostDraft): Promise<boolean> {
  const supabase = getSupabase();
  if (!supabase) return false;
  const nowIso = new Date().toISOString();
  const { error } = await supabase.from('SocialPostDraft').upsert(
    [
      {
        id: draft.id,
        createdAt: draft.createdAt || nowIso,
        updatedAt: nowIso,
        pillar: draft.pillar,
        title: draft.title,
        targetUrl: draft.targetUrl,
        xText: draft.xText,
        socialCaption: draft.socialCaption,
        mediaUrl: draft.mediaUrl || null,
        reelMediaUrl: draft.reelMediaUrl || null,
        youtubeTitle: draft.youtubeTitle || null,
        modelUsed: draft.modelUsed || null,
        status: draft.status,
        tweetId: draft.tweetId || null,
        postedAt: draft.postedAt || null,
        discardedAt: draft.discardedAt || null,
        zapierDispatchedAt: draft.zapierDispatchedAt || null,
        zapierDispatchStatus: draft.zapierDispatchStatus || null,
        zapierResponse: draft.zapierResponse || null,
      },
    ],
    { onConflict: 'id' }
  );
  if (error) {
    console.error('[SocialDraft] Supabase upsert failed:', error.message);
    return false;
  }
  return true;
}

export async function getSocialDraft(id: string): Promise<SocialPostDraft | null> {
  const supabase = getSupabase();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('SocialPostDraft')
    .select('*')
    .eq('id', id)
    .maybeSingle();
  if (error || !data) return null;
  return data as SocialPostDraft;
}

export async function updateSocialDraft(
  id: string,
  patch: Partial<SocialPostDraft>
): Promise<boolean> {
  const supabase = getSupabase();
  if (!supabase) return false;
  const { error } = await supabase
    .from('SocialPostDraft')
    .update({
      ...patch,
      updatedAt: new Date().toISOString(),
    })
    .eq('id', id);
  if (error) {
    console.error('[SocialDraft] Supabase update failed:', error.message);
    return false;
  }
  return true;
}

export async function getRecentSocialDrafts(limit = 10): Promise<SocialPostDraft[]> {
  const supabase = getSupabase();
  if (!supabase) return [];
  const { data } = await supabase
    .from('SocialPostDraft')
    .select('*')
    .order('createdAt', { ascending: false })
    .limit(limit);
  return (data || []) as SocialPostDraft[];
}

// ============================================================================
// X.com API v2 OAuth 1.0a Publisher (`@capbridgesol`) + Native Video Upload
// ============================================================================

export const CBS_X_HANDLE = 'capbridgesol';

interface XOAuthCreds {
  consumerKey: string;
  consumerSecret: string;
  accessToken: string;
  tokenSecret: string;
}

function rfc3986Encode(str: string): string {
  return encodeURIComponent(str).replace(
    /[!'()*]/g,
    (c) => '%' + c.charCodeAt(0).toString(16).toUpperCase()
  );
}

function generateOAuthHeader(
  method: string,
  url: string,
  params: XOAuthCreds,
  extraParams: Record<string, string> = {}
): string {
  const oauthParams: Record<string, string> = {
    oauth_consumer_key: params.consumerKey,
    oauth_nonce: crypto.randomBytes(16).toString('hex'),
    oauth_signature_method: 'HMAC-SHA1',
    oauth_timestamp: Math.floor(Date.now() / 1000).toString(),
    oauth_token: params.accessToken,
    oauth_version: '1.0',
  };

  const allParams: Record<string, string> = { ...oauthParams, ...extraParams };
  const sortedKeys = Object.keys(allParams).sort();
  const parameterString = sortedKeys
    .map((k) => `${rfc3986Encode(k)}=${rfc3986Encode(allParams[k])}`)
    .join('&');

  const signatureBaseString = [
    method.toUpperCase(),
    rfc3986Encode(url),
    rfc3986Encode(parameterString),
  ].join('&');

  const signingKey = [
    rfc3986Encode(params.consumerSecret),
    rfc3986Encode(params.tokenSecret),
  ].join('&');

  oauthParams.oauth_signature = crypto
    .createHmac('sha1', signingKey)
    .update(signatureBaseString)
    .digest('base64');

  const headerString = Object.keys(oauthParams)
    .sort()
    .map((k) => `${rfc3986Encode(k)}="${rfc3986Encode(oauthParams[k])}"`)
    .join(', ');

  return `OAuth ${headerString}`;
}

async function uploadVideoToCBSX(
  mediaUrl: string,
  creds: XOAuthCreds
): Promise<string | null> {
  try {
    const vidRes = await fetch(mediaUrl, { signal: AbortSignal.timeout(20000) });
    if (!vidRes.ok) {
      console.error(`[CBS X Media] Could not download ${mediaUrl}: HTTP ${vidRes.status}`);
      return null;
    }
    const buf = Buffer.from(await vidRes.arrayBuffer());
    if (buf.length === 0 || buf.length > 48 * 1024 * 1024) {
      console.error(`[CBS X Media] Invalid video byte size: ${buf.length}`);
      return null;
    }

    const uploadUrl = 'https://upload.twitter.com/1.1/media/upload.json';

    // 1. INIT
    const initParams = {
      command: 'INIT',
      total_bytes: String(buf.length),
      media_type: 'video/mp4',
      media_category: 'tweet_video',
    };
    const initRes = await fetch(uploadUrl, {
      method: 'POST',
      headers: {
        Authorization: generateOAuthHeader('POST', uploadUrl, creds, initParams),
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams(initParams).toString(),
    });
    const initJson = await initRes.json().catch(() => ({}));
    const mediaId = initJson?.media_id_string;
    if (!initRes.ok || !mediaId) {
      console.error('[CBS X Media] INIT failed:', initRes.status, initJson);
      return null;
    }

    // 2. APPEND (4MB chunks — multipart excludes body params from OAuth signature)
    const CHUNK_SIZE = 4 * 1024 * 1024;
    let segmentIndex = 0;
    for (let offset = 0; offset < buf.length; offset += CHUNK_SIZE) {
      const slice = buf.subarray(offset, Math.min(offset + CHUNK_SIZE, buf.length));
      const form = new FormData();
      form.append('command', 'APPEND');
      form.append('media_id', mediaId);
      form.append('segment_index', String(segmentIndex));
      form.append('media', new Blob([slice], { type: 'application/octet-stream' }), 'chunk.mp4');

      const appRes = await fetch(uploadUrl, {
        method: 'POST',
        headers: {
          Authorization: generateOAuthHeader('POST', uploadUrl, creds),
        },
        body: form,
      });
      if (!appRes.ok) {
        console.error(`[CBS X Media] APPEND seg ${segmentIndex} failed:`, appRes.status);
        return null;
      }
      segmentIndex++;
    }

    // 3. FINALIZE
    const finParams = { command: 'FINALIZE', media_id: mediaId };
    const finRes = await fetch(uploadUrl, {
      method: 'POST',
      headers: {
        Authorization: generateOAuthHeader('POST', uploadUrl, creds, finParams),
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams(finParams).toString(),
    });
    let info = await finRes.json().catch(() => ({}));
    if (!finRes.ok) {
      console.error('[CBS X Media] FINALIZE failed:', finRes.status, info);
      return null;
    }

    // 4. Poll STATUS until succeeded (typically 3–8 seconds for 8MB HD MP4)
    const deadline = Date.now() + 30000;
    while (
      info?.processing_info &&
      (info.processing_info.state === 'pending' ||
        info.processing_info.state === 'in_progress') &&
      Date.now() < deadline
    ) {
      const waitMs = Math.min((Number(info.processing_info.check_after_secs) || 2) * 1000, 4000);
      await new Promise((r) => setTimeout(r, waitMs));
      const stParams = { command: 'STATUS', media_id: mediaId };
      const stRes = await fetch(
        `${uploadUrl}?command=STATUS&media_id=${encodeURIComponent(mediaId)}`,
        {
          method: 'GET',
          headers: {
            Authorization: generateOAuthHeader('GET', uploadUrl, creds, stParams),
          },
        }
      );
      info = await stRes.json().catch(() => ({}));
    }

    if (info?.processing_info?.state === 'failed') {
      console.error('[CBS X Media] Processing failed:', info.processing_info);
      return null;
    }

    return mediaId;
  } catch (err) {
    console.error('[CBS X Media] Upload exception:', err);
    return null;
  }
}

function stripUrlForNativeVideoTweet(
  text: string,
  targetUrl?: string | null
): { cleanText: string; extractedUrl: string | null } {
  const urlMatch = text.match(/https?:\/\/\S+/);
  const extractedUrl = targetUrl || urlMatch?.[0] || null;
  if (!urlMatch) return { cleanText: text.trim(), extractedUrl };

  const withoutUrl = text
    .replace(/Watch (?:our|the)[^:\n]*:\s*https?:\/\/\S+/gi, '')
    .replace(/https?:\/\/\S+/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  if (withoutUrl.length >= 25) {
    return { cleanText: withoutUrl, extractedUrl };
  }
  return { cleanText: text.trim(), extractedUrl: null };
}

export async function postTweetToCBS(
  text: string,
  options?: { mediaUrl?: string | null; targetUrl?: string | null }
): Promise<{
  success: boolean;
  tweetId?: string;
  replyTweetId?: string;
  attachedVideo?: boolean;
  data?: any;
  error?: string;
}> {
  const consumerKey = process.env.CBS_X_API_KEY?.trim();
  const consumerSecret = process.env.CBS_X_API_SECRET?.trim();
  const accessToken = process.env.CBS_X_ACCESS_TOKEN?.trim();
  const tokenSecret = process.env.CBS_X_ACCESS_SECRET?.trim();

  if (!consumerKey || !consumerSecret || !accessToken || !tokenSecret) {
    return {
      success: false,
      error: 'Missing CBS_X_* environment variables in Vercel Production.',
    };
  }

  const creds: XOAuthCreds = {
    consumerKey,
    consumerSecret,
    accessToken,
    tokenSecret,
  };

  const url = 'https://api.twitter.com/2/tweets';
  const trimmed = text.trim();

  try {
    let mediaId: string | null = null;
    if (options?.mediaUrl) {
      mediaId = await uploadVideoToCBSX(options.mediaUrl, creds);
    }

    let mainText = trimmed;
    let replyUrl: string | null = null;
    if (mediaId) {
      const stripped = stripUrlForNativeVideoTweet(trimmed, options?.targetUrl);
      mainText = stripped.cleanText;
      replyUrl = stripped.extractedUrl;
    }

    const payload: Record<string, any> = { text: mainText };
    if (mediaId) {
      payload.media = { media_ids: [mediaId] };
    }

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: generateOAuthHeader('POST', url, creds),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      return {
        success: false,
        error: `X.com API Error (${response.status}): ${data?.detail || JSON.stringify(data)}`,
      };
    }

    const tweetId: string | undefined = data?.data?.id;
    let replyTweetId: string | undefined;

    // When native video is attached, post clickable landing URL cleanly in a self-reply
    // so X's algorithm does not throttle the main video post.
    if (mediaId && tweetId && replyUrl) {
      try {
        const replyPayload = {
          text: `Watch full screen or run your private California numbers (zero credit pull): ${replyUrl}`,
          reply: { in_reply_to_tweet_id: tweetId },
        };
        const replyRes = await fetch(url, {
          method: 'POST',
          headers: {
            Authorization: generateOAuthHeader('POST', url, creds),
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(replyPayload),
        });
        if (replyRes.ok) {
          const replyData = await replyRes.json().catch(() => ({}));
          replyTweetId = replyData?.data?.id;
        }
      } catch {
        // Non-fatal — main video post is already live
      }
    }

    return {
      success: true,
      tweetId,
      replyTweetId,
      attachedVideo: Boolean(mediaId),
      data,
    };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Network error posting to X.com',
    };
  }
}

// ============================================================================
// 4 High-Trust CBS Content Pillars (Real Tools, Zero Fake Listings)
// ============================================================================

interface TopicSeed {
  filmKey?: 'film2_bright' | 'film3_equity' | 'film4_dscr';
  pillar: SocialPillar;
  title: string;
  targetUrl: string;
  mediaUrl?: string;
  reelMediaUrl?: string;
  youtubeTitle?: string;
  angle: string;
  fallbackX: string;
  fallbackSocial: string;
}

const TOPIC_LIBRARY: TopicSeed[] = [
  {
    filmKey: 'film2_bright',
    pillar: 'integrity_film',
    title: '31-Sec Bright Daylight Film — "Capital. Clarity. Confidence."',
    targetUrl: `${SITE_ORIGIN}/#our-film`,
    mediaUrl: `${SITE_ORIGIN}/videos/cbs-bright-momentum-film.mp4`,
    reelMediaUrl: `${SITE_ORIGIN}/videos/cbs-bright-momentum-9x16.mp4`,
    youtubeTitle: 'Capital. Clarity. Confidence. | Capital Bridge Solutions #Shorts',
    angle:
      'Share our bright, sunlit California live-action film "Capital. Clarity. Confidence." Highlight 50+ lending partners, protecting equity & low-rate 1st mortgages when possible, DSCR investor loans from 5.99% closing in 7–10 business days, and helping with integrity.',
    fallbackX:
      `Your next move starts with the right capital.\n\n50+ lending partners. DSCR loans from 5.99%. 7–10 business day closings. Equity protection—with integrity.\n\nWatch our 31-sec film: ${SITE_ORIGIN}/#our-film`,
    fallbackSocial:
      `Your next move starts with the right capital.\n\nAt Capital Bridge Solutions (Erol Senel, Mortgage Broker, NMLS #252085), we shop 50+ lending partners across California and nationwide so homeowners can protect their equity and preserve low-rate mortgages when possible—and real estate investors can explore DSCR loans from 5.99% closing in as few as 7–10 business days.\n\nWatch the film and run your numbers privately (zero credit pull):\ncapitalbridgesolutions.com\nDirect desk: (949) 339-3555\n\n#CaliforniaRealEstate #DSCRLoans #RealEstateInvesting #HomeEquity #CapitalBridgeSolutions`,
  },
  {
    filmKey: 'film3_equity',
    pillar: 'equity_rescue_county',
    title: 'Orange County — Keep Your Low-Rate 1st Mortgage While Tapping Equity',
    targetUrl: `${SITE_ORIGIN}/equity-rescue/orange-county-equity-rescue`,
    mediaUrl: `${SITE_ORIGIN}/videos/cbs-equity-3pct-film.mp4`,
    reelMediaUrl: `${SITE_ORIGIN}/videos/cbs-equity-3pct-9x16.mp4`,
    youtubeTitle: 'Keep Your Low-Rate 1st Mortgage While Tapping Equity #Shorts',
    angle:
      'Highlight Orange County homeowners holding $500K–$1.5M+ equity alongside a 2.75%–4% 1st mortgage. Replacing a $500K 3.1% loan at today\'s rates costs ~$1,000/mo extra vs. a standalone 2nd-position option with optional 12-month $0 reserve. Invite them to test their numbers anonymously (no login or credit pull).',
    fallbackX:
      `Orange County homeowners: refinancing a 3.1% first mortgage just to access $100K can cost $1,000+/mo more in interest.\n\nA standalone 2nd-position option keeps your low 1st intact.\n\nRun OC numbers free (no credit pull): ${SITE_ORIGIN}/equity-rescue/orange-county-equity-rescue`,
    fallbackSocial:
      `Orange County homeowners built $500K–$1.5M+ in equity alongside historic 2.75%–4% first mortgages. Giving up that first mortgage just to unlock capital or catch up can cost over $1,000/month in extra interest.\n\nOur local 949 desk arranges standalone 2nd-position equity solutions (with an optional 12-month $0 out-of-pocket reserve) that close in 7–10 business days—leaving your low-rate 1st untouched.\n\nRun your Orange County numbers anonymously in 60 seconds (zero credit pull):\ncapitalbridgesolutions.com/equity-rescue/orange-county-equity-rescue\nErol Senel, Mortgage Broker • NMLS #252085 • (949) 339-3555\n\n#OrangeCountyRealEstate #IrvineHomes #HomeEquity #MortgageStrategy #CaliforniaHomeowners`,
  },
  {
    filmKey: 'film4_dscr',
    pillar: 'dscr_investor',
    title: 'Self-Employed Investors — 5.99% DSCR Loans (0 Tax Returns)',
    targetUrl: `${SITE_ORIGIN}/calculators/dscr`,
    mediaUrl: `${SITE_ORIGIN}/videos/cbs-dscr-599-film.mp4`,
    reelMediaUrl: `${SITE_ORIGIN}/videos/cbs-dscr-599-9x16.mp4`,
    youtubeTitle: 'Zero Tax Returns. DSCR Loans From 5.99% #Shorts',
    angle:
      'Speak directly to self-employed real estate investors & LLC buyers who write off income on tax returns. Explain DSCR qualification strictly on property rent, rates starting at 5.99%, 0.75% points on loans over $450K, 50+ lenders shopped, and our free DSCR calculator that emails a clean breakdown.',
    fallbackX:
      `Self-employed real estate investors: your tax write-offs shouldn't block your next rental.\n\nDSCR loans qualify on property rent—0 tax returns, rates from 5.99%, 0.75% pts over $450K, 50+ lenders shopped.\n\nTest your deal free: ${SITE_ORIGIN}/calculators/dscr`,
    fallbackSocial:
      `Smart business owners write off expenses legally—then traditional banks punish them when they try to buy or refinance a rental property.\n\nWith a DSCR investor loan from Capital Bridge Solutions, you qualify on the property's rental income—not your personal W-2s or tax returns:\n• Rates starting at 5.99%\n• 0.75% origination points on loans over $450K\n• 50+ lenders shopped for the cleanest terms\n• Close in 7–10 business days\n\nTest any rental property in 10 seconds and email yourself the breakdown:\ncapitalbridgesolutions.com/calculators/dscr\nErol Senel, Mortgage Broker • NMLS #252085 • (949) 339-3555\n\n#DSCRLoans #RealEstateInvestor #RentalProperty #SelfEmployedInvestor #CaliforniaInvesting`,
  },
  {
    pillar: 'hea_buyout',
    title: 'California HEA Buyouts — Exit Unlock, Hometap & Point Cleanly',
    targetUrl: `${SITE_ORIGIN}/equity-rescue/home-equity-agreement-buyout`,
    angle:
      'Educate California homeowners who took a shared-appreciation Home Equity Agreement (Unlock, Hometap, Point, Unison). As CA home prices climb, HEAs quietly claim 20%–35%+ of future appreciation. Explain how to buy out an HEA cleanly into a fixed structure without losing a low-rate 1st mortgage.',
    fallbackX:
      `California homeowners with an Unlock, Hometap, or Point Home Equity Agreement: every year your home appreciates, your buyout climbs.\n\nSee how a clean fixed buyout protects 100% of your future upside (no credit pull): ${SITE_ORIGIN}/equity-rescue/home-equity-agreement-buyout`,
    fallbackSocial:
      `Many California homeowners signed a shared-appreciation Home Equity Agreement (Unlock, Hometap, Point, or Unison) for quick cash—only to realize it claims 20%–35%+ of their future home appreciation.\n\nYou don't have to sell your house just to exit an HEA. Capital Bridge Solutions orders your exact payoff statement and structures either a standalone 2nd-lien buyout (keeping your low-rate 1st mortgage intact) or a clean 30-year fixed consolidation.\n\nRun your buyout numbers privately: capitalbridgesolutions.com/equity-rescue/home-equity-agreement-buyout\nErol Senel, Mortgage Broker • NMLS #252085 • (949) 339-3555\n\n#HomeEquityAgreement #CaliforniaHomeowners #UnlockBuyout #Hometap #ProtectYourEquity`,
  },
  {
    pillar: 'equity_rescue_county',
    title: 'Bay Area Jumbo Equity — Bridge Cashflow Without Selling Your Home',
    targetUrl: `${SITE_ORIGIN}/equity-rescue/bay-area-equity-rescue`,
    mediaUrl: `${SITE_ORIGIN}/videos/cbs-equity-3pct-film.mp4`,
    reelMediaUrl: `${SITE_ORIGIN}/videos/cbs-equity-3pct-9x16.mp4`,
    youtubeTitle: 'Bay Area Homeowners: Keep Your 3% Jumbo Mortgage #Shorts',
    angle:
      'Speak to Silicon Valley & East Bay homeowners (Santa Clara, Alameda, Contra Costa) sitting on $600K–$2.5M+ equity facing a tech layoff, RSU liquidity gap, or self-employed crunch while holding a 3% jumbo 1st mortgage. Highlight 7–10 business day 2nd-position bridging + 12-month $0 reserve.',
    fallbackX:
      `Bay Area homeowners sitting on $600K–$2M+ equity shouldn't lose a 3% jumbo mortgage over a temporary income or RSU gap.\n\nStandalone 2nd-position options + optional 12-mo $0 reserve close in 7–10 days.\n\nRun Bay Area numbers: ${SITE_ORIGIN}/equity-rescue/bay-area-equity-rescue`,
    fallbackSocial:
      `Across Santa Clara, Alameda, and Contra Costa Counties, homeowners built $600K to $2.5M+ in home equity alongside irreplaceable 2.75%–4% jumbo first mortgages.\n\nWhen a tech layoff, delayed RSU liquidity, or business slowdown hits, traditional banks say no immediately. Capital Bridge Solutions underwrites on equity and exit strategy—with 7–10 business day closings and an optional 12-month $0 out-of-pocket reserve.\n\nTest your Bay Area numbers privately (zero credit pull): capitalbridgesolutions.com/equity-rescue/bay-area-equity-rescue\nErol Senel, Mortgage Broker • NMLS #252085 • (949) 339-3555\n\n#BayAreaRealEstate #SiliconValleyHomes #EastBayRealEstate #HomeEquity #CapitalBridgeSolutions`,
  },
  {
    pillar: 'equity_rescue_county',
    title: 'Los Angeles & San Diego — Protect Your Equity From Lowball Offers',
    targetUrl: `${SITE_ORIGIN}/equity-rescue/los-angeles-foreclosure-bailout`,
    mediaUrl: `${SITE_ORIGIN}/videos/cbs-equity-3pct-film.mp4`,
    reelMediaUrl: `${SITE_ORIGIN}/videos/cbs-equity-3pct-9x16.mp4`,
    youtubeTitle: 'Protect Your California Home Equity From Lowball Offers #Shorts',
    angle:
      'Contrast predatory cash-buyer postcards offering 65 cents on the dollar against a licensed California mortgage brokerage (NMLS #252085) that shops 50+ lenders so owners keep their equity and either keep their home or sell later at full MLS retail value.',
    fallbackX:
      `California homeowners: before considering a cash buyer offering 65¢ on the dollar, check your real equity math.\n\nA licensed brokerage shopping 50+ lenders can help you keep your home—or sell later on the MLS at full value.\n\nCheck free: ${SITE_ORIGIN}/equity-rescue`,
    fallbackSocial:
      `The moment life throws a financial curveball, aggressive cash buyers flood California mailboxes offering 65 cents on the dollar—hoping you won't realize how much equity you actually control.\n\nBefore giving away $200K–$500K+ of what you worked years to build, review your real financing options privately with a licensed California mortgage broker (Erol Senel, NMLS #252085).\n\nRun our anonymous 60-second California Equity Simulator (no login, no credit pull): capitalbridgesolutions.com/equity-rescue\nDirect line: (949) 339-3555\n\n#LosAngelesRealEstate #SanDiegoRealEstate #CaliforniaHomeowners #ProtectYourEquity #MortgageBroker`,
  },
];

function selectNextTopic(recent: SocialPostDraft[], preferredPillar?: string): TopicSeed {
  if (preferredPillar) {
    const matches = TOPIC_LIBRARY.filter((t) => t.pillar === preferredPillar);
    if (matches.length > 0) {
      const recentUrls = new Set(recent.slice(0, 4).map((r) => r.targetUrl));
      return matches.find((m) => !recentUrls.has(m.targetUrl)) || matches[0];
    }
  }

  const recentUrls = new Set(recent.slice(0, TOPIC_LIBRARY.length - 1).map((r) => r.targetUrl));
  const unseen = TOPIC_LIBRARY.find((t) => !recentUrls.has(t.targetUrl));
  if (unseen) return unseen;

  const idx = recent.length % TOPIC_LIBRARY.length;
  return TOPIC_LIBRARY[idx];
}

function clampTweetLength(rawTweet: string, targetUrl: string, fallback: string): string {
  const clean = rawTweet.replace(/^["']|["']$/g, '').trim();
  if (!clean) return fallback;
  const withUrl = clean.includes(targetUrl) ? clean : `${clean}\n\n${targetUrl}`;
  // X counts URLs as 23 chars regardless of raw length, but staying <= 275 raw chars guarantees universal safety
  if (withUrl.length <= 278) return withUrl;
  return fallback;
}

/**
 * Generates a fresh, high-trust social draft using GPT-6.3 Astra (with fast fallback).
 */
export async function generateSocialDraft(preferredPillar?: string): Promise<SocialPostDraft> {
  const recent = await getRecentSocialDrafts(8);
  const topic = selectNextTopic(recent, preferredPillar);
  const draftId = `soc_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;

  const apiKey = (process.env.OPENAI_API_KEY || '').trim();
  let xText = topic.fallbackX;
  let socialCaption = topic.fallbackSocial;
  let modelUsed = 'deterministic_fallback';

  if (apiKey) {
    const prompt = `Write one X.com post and one Instagram Reels / TikTok caption for Capital Bridge Solutions (California mortgage brokerage, Erol Senel, Mortgage Broker, NMLS #252085, (949) 339-3555).

TOPIC: ${topic.title}
ANGLE: ${topic.angle}
EXACT LINK TO INCLUDE IN X POST: ${topic.targetUrl}

STRICT COMPLIANCE & TONE RULES:
- Calm, dignified, helpful, transparent, Apple-level clarity — zero hype, zero ALL-CAPS spam, zero emojis overload (at most 1 subtle emoji or none).
- Ground-truth numbers only: DSCR baseline from 5.99%, 0.75% points on loans over $450K, 7–10 business day closings, 50+ lending partners, NMLS #252085.
- NEVER guarantee loan approvals, NEVER mention CA DRE or CFL numbers, NEVER name non-public personnel (only credit Erol Senel, Mortgage Broker, NMLS #252085), NEVER mention foreclosure shame or QR tracking, NEVER tag celebrities, NEVER invent fake street addresses.
- X.com post ("xText") MUST be <= 265 characters TOTAL including the exact URL ${topic.targetUrl}.
- Instagram/TikTok caption ("socialCaption") should be 70–110 words with a clear human hook, practical value, CTA to capitalbridgesolutions.com or (949) 339-3555, NMLS #252085, and 4–5 clean hashtags.

Return STRICT JSON ONLY:
{"xText": "...", "socialCaption": "..."}`;

    const tryOpenAI = async (model: string, timeoutMs: number) => {
      const isAstra = model.includes('astra');
      const url = isAstra
        ? 'https://api.openai.com/v1/responses'
        : 'https://api.openai.com/v1/chat/completions';

      const body = isAstra
        ? {
            model,
            reasoning: { effort: 'low' },
            max_output_tokens: 700,
            input: `Return strict valid JSON only with keys xText and socialCaption.\n\n${prompt}`,
          }
        : {
            model,
            response_format: { type: 'json_object' },
            messages: [
              {
                role: 'system',
                content: 'You are a senior mortgage brand copywriter. Return strict JSON only.',
              },
              { role: 'user', content: prompt },
            ],
          };

      const res = await fetch(url, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        signal: AbortSignal.timeout(timeoutMs),
        body: JSON.stringify(body),
      });

      if (!res.ok) return null;
      const data = await res.json();

      let rawText = '';
      if (isAstra) {
        const msg = (data.output || []).find((o: any) => o.type === 'message') || data.output?.[0];
        rawText = msg?.content?.[0]?.text || '';
      } else {
        rawText = data?.choices?.[0]?.message?.content || '';
      }

      const jsonMatch = rawText.match(/\{[\s\S]*\}/);
      if (!jsonMatch) return null;
      const parsed = JSON.parse(jsonMatch[0]);
      if (parsed.xText && parsed.socialCaption) {
        return {
          model: data.model || model,
          xText: String(parsed.xText),
          socialCaption: String(parsed.socialCaption),
        };
      }
      return null;
    };

    try {
      const astra = await tryOpenAI('gpt-6.3-astra', 24000).catch(() => null);
      const result = astra || (await tryOpenAI('gpt-4o-mini', 12000).catch(() => null));
      if (result) {
        xText = clampTweetLength(result.xText, topic.targetUrl, topic.fallbackX);
        socialCaption = result.socialCaption.trim() || topic.fallbackSocial;
        modelUsed = result.model;
      }
    } catch {
      // Deterministic fallback stays active cleanly
    }
  }

  return {
    id: draftId,
    pillar: topic.pillar,
    title: topic.title,
    targetUrl: topic.targetUrl,
    xText,
    socialCaption,
    mediaUrl: topic.mediaUrl || null,
    reelMediaUrl: topic.reelMediaUrl || null,
    youtubeTitle: topic.youtubeTitle || null,
    modelUsed,
    status: 'pending',
  };
}

/**
 * Creates a deterministic, compliance-verified draft for one of the 3 final 9:16 Reels.
 */
export function buildFinalFilmDraft(
  filmKey: 'film2_bright' | 'film3_equity' | 'film4_dscr'
): SocialPostDraft {
  const topic = TOPIC_LIBRARY.find((t) => t.filmKey === filmKey) || TOPIC_LIBRARY[0];
  return {
    id: `soc_${filmKey}_${Date.now()}_${crypto.randomBytes(2).toString('hex')}`,
    pillar: topic.pillar,
    title: topic.title,
    targetUrl: topic.targetUrl,
    xText: topic.fallbackX,
    socialCaption: topic.fallbackSocial,
    mediaUrl: topic.mediaUrl || null,
    reelMediaUrl: topic.reelMediaUrl || null,
    youtubeTitle: topic.youtubeTitle || null,
    modelUsed: 'verified_cbs_film_copy',
    status: 'pending',
  };
}

// ============================================================================
// Zapier Multi-Platform Reels / Shorts Webhook Dispatcher
// (Instagram Reels + Facebook Pages Video/Reel + YouTube Shorts)
// ============================================================================

export function isZapierReelsWebhookConfigured(): boolean {
  return Boolean(process.env.ZAPIER_SOCIAL_WEBHOOK_URL?.trim());
}

export interface ZapierReelDispatchResult {
  dispatched: boolean;
  status: 'dispatched' | 'skipped_no_webhook' | 'skipped_no_reel' | 'already_dispatched' | 'failed';
  httpStatus?: number;
  responseBody?: Record<string, any> | null;
  error?: string;
}

export async function dispatchReelsToZapier(
  draft: SocialPostDraft,
  overrides?: {
    socialCaption?: string;
    youtubeTitle?: string;
    tweetId?: string | null;
  }
): Promise<ZapierReelDispatchResult> {
  if (draft.zapierDispatchedAt) {
    return { dispatched: false, status: 'already_dispatched' };
  }

  const webhookUrl = process.env.ZAPIER_SOCIAL_WEBHOOK_URL?.trim();
  if (!webhookUrl) {
    return {
      dispatched: false,
      status: 'skipped_no_webhook',
      error: 'ZAPIER_SOCIAL_WEBHOOK_URL is not configured yet.',
    };
  }

  const reelMediaUrl = draft.reelMediaUrl?.trim();
  if (!reelMediaUrl) {
    return {
      dispatched: false,
      status: 'skipped_no_reel',
      error: 'Draft does not have a 9:16 Reel video URL.',
    };
  }

  const caption = (overrides?.socialCaption?.trim() || draft.socialCaption || '').trim();
  const rawYtTitle = (overrides?.youtubeTitle?.trim() || draft.youtubeTitle || draft.title || '').trim();
  const youtubeTitle = rawYtTitle.slice(0, 100);
  const facebookTitle = youtubeTitle.replace(/\s*#Shorts\b/gi, '').trim();

  const tagsByPillar: Record<SocialPillar, string[]> = {
    integrity_film: ['CapitalBridgeSolutions', 'CaliforniaRealEstate', 'DSCRLoans', 'HomeEquity', 'Shorts'],
    equity_rescue_county: ['HomeEquity', 'CaliforniaHomeowners', 'MortgageStrategy', 'OrangeCountyRealEstate', 'Shorts'],
    dscr_investor: ['DSCRLoans', 'RealEstateInvestor', 'RentalProperty', 'SelfEmployedInvestor', 'Shorts'],
    hea_buyout: ['HomeEquityAgreement', 'CaliforniaHomeowners', 'ProtectYourEquity', 'Shorts'],
  };

  const payload = {
    event: 'cbs.social_reel.approved',
    draftId: draft.id,
    pillar: draft.pillar,
    filmTitle: draft.title,
    videoUrl: reelMediaUrl,
    caption,
    youtubeTitle,
    youtubeDescription: caption,
    youtubePrivacyStatus: 'public',
    youtubeMadeForKids: false,
    youtubeTags: tagsByPillar[draft.pillar] || ['CapitalBridgeSolutions', 'Shorts'],
    facebookTitle,
    facebookDescription: caption,
    targetUrl: draft.targetUrl,
    xTweetId: overrides?.tweetId || draft.tweetId || null,
    brokerCredit: 'Erol Senel, Mortgage Broker, NMLS #252085',
    phone: '(949) 339-3555',
    website: SITE_ORIGIN,
    approvedAt: new Date().toISOString(),
  };

  const bodyStr = JSON.stringify(payload);
  const signingSecret =
    process.env.ZAPIER_SOCIAL_WEBHOOK_SECRET?.trim() ||
    process.env.MARKETING_APPROVAL_SECRET?.trim() ||
    '';

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (signingSecret) {
    headers['X-CBS-Signature'] = crypto
      .createHmac('sha256', signingSecret)
      .update(bodyStr)
      .digest('hex');
  }

  try {
    const res = await fetch(webhookUrl, {
      method: 'POST',
      headers,
      body: bodyStr,
      signal: AbortSignal.timeout(15000),
    });

    const text = await res.text().catch(() => '');
    let parsed: Record<string, any> | null = null;
    try {
      parsed = text ? JSON.parse(text) : null;
    } catch {
      parsed = text ? { raw: text.slice(0, 500) } : null;
    }

    if (!res.ok) {
      return {
        dispatched: false,
        status: 'failed',
        httpStatus: res.status,
        responseBody: parsed,
        error: `Zapier webhook HTTP ${res.status}: ${text.slice(0, 200)}`,
      };
    }

    return {
      dispatched: true,
      status: 'dispatched',
      httpStatus: res.status,
      responseBody: parsed,
    };
  } catch (err: unknown) {
    return {
      dispatched: false,
      status: 'failed',
      error: err instanceof Error ? err.message : 'Network error calling Zapier webhook',
    };
  }
}

// ============================================================================
// Clean Telegram 1-Click Approval Card
// ============================================================================

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export async function sendSocialDraftToTelegram(
  draft: SocialPostDraft,
  isTest = false
): Promise<{ ok: boolean; error?: string }> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();
  if (!token || !chatId) {
    return { ok: false, error: 'Missing TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID' };
  }

  const approvalToken = generateMarketingToken(draft.id);
  const approveUrl = `${SITE_ORIGIN}/api/marketing/approve?id=${encodeURIComponent(
    draft.id
  )}&token=${approvalToken}`;
  const editUrl = `${SITE_ORIGIN}/api/marketing/preview?id=${encodeURIComponent(
    draft.id
  )}&token=${approvalToken}`;
  const discardUrl = `${SITE_ORIGIN}/api/marketing/discard?id=${encodeURIComponent(
    draft.id
  )}&token=${approvalToken}`;

  const pillarBadge: Record<SocialPillar, string> = {
    integrity_film: '🎬 Brand Film Spotlight',
    equity_rescue_county: '🏠 California Equity Rescue',
    dscr_investor: '📈 5.99% DSCR Investor',
    hea_buyout: '🛡️ HEA / Shared-Equity Buyout',
  };

  const zapierReady = isZapierReelsWebhookConfigured() && Boolean(draft.reelMediaUrl);
  const approveLabel = zapierReady
    ? '🚀 Approve & Post All (X + Reels/Shorts)'
    : '🚀 Approve & Post to X';

  const htmlMessage = [
    `<b>📱 ━━━ SOCIAL POST &amp; REEL DRAFT • X / IG / FB ━━━</b>`,
    `${isTest ? '🧪 <b>[LIVE TEST]</b> ' : ''}<b>Pillar:</b> ${pillarBadge[draft.pillar] || draft.pillar}`,
    `<b>Topic:</b> ${escapeHtml(draft.title)}`,
    `<b>Model:</b> <code>${escapeHtml(draft.modelUsed || 'gpt-6.3-astra')}</code>`,
    ``,
    `<b>🐦 X.com Draft (<code>@${CBS_X_HANDLE}</code>):</b>`,
    `<pre>${escapeHtml(draft.xText)}</pre>`,
    draft.youtubeTitle
      ? `\n<b>▶️ YouTube Shorts Title:</b>\n<code>${escapeHtml(draft.youtubeTitle)}</code>`
      : '',
    ``,
    `<b>📱 IG Reels / FB Reels / YouTube Shorts Caption:</b>`,
    `<pre>${escapeHtml(draft.socialCaption.slice(0, 900))}</pre>`,
    draft.mediaUrl
      ? `\n🎥 <b>16:9 HD Video (Auto-Attaches on X):</b> <a href="${draft.mediaUrl}">${
          draft.mediaUrl.includes('equity-3pct')
            ? 'Open 31-Sec "Keep Your Low-Rate 1st Mortgage" Film'
            : draft.mediaUrl.includes('dscr-599')
            ? 'Open 32-Sec "5.99% DSCR • Zero Tax Returns" Film'
            : draft.mediaUrl.includes('bright-momentum')
            ? 'Open 31-Sec Bright Daylight Film'
            : 'Open 38-Sec Integrity Film'
        }</a>`
      : '',
    draft.reelMediaUrl
      ? `📲 <b>9:16 Vertical Reel MP4 (${
          zapierReady ? 'Auto-Dispatches to IG / FB / YT via Zapier' : 'Ready for Zapier IG / FB / YT'
        }):</b> <a href="${draft.reelMediaUrl}">Open 9:16 Reel MP4</a>`
      : '',
  ]
    .filter(Boolean)
    .join('\n');

  const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text: htmlMessage,
      parse_mode: 'HTML',
      disable_web_page_preview: true,
      reply_markup: {
        inline_keyboard: [
          [
            { text: approveLabel, url: approveUrl },
            { text: '✏️ Edit Before Posting', url: editUrl },
          ],
          [
            { text: '🔗 Open Target Page', url: draft.targetUrl },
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
