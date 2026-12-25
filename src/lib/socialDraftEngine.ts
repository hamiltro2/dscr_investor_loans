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

export interface SocialPlatformSelection {
  x: boolean;
  instagram: boolean;
  facebook: boolean;
  youtube: boolean;
  gbp: boolean;
}

export function getSocialCardUrl(draftId: string): string {
  return `${SITE_ORIGIN}/api/marketing/card?id=${encodeURIComponent(draftId)}`;
}

// Core commercial filenames already published across IG Reels, FB Reels & YouTube Shorts (Dec 2026)
const KNOWN_PUBLISHED_REEL_FILES = new Set([
  'cbs-bright-momentum-short.mp4',
  'cbs-bright-momentum-9x16.mp4',
  'cbs-equity-3pct-short.mp4',
  'cbs-equity-3pct-9x16.mp4',
  'cbs-dscr-599-short.mp4',
  'cbs-dscr-599-9x16.mp4',
]);

function extractMediaFilename(url?: string | null): string {
  if (!url) return '';
  try {
    const pathname = new URL(url).pathname;
    return pathname.split('/').pop()?.toLowerCase() || '';
  } catch {
    return url.split('/').pop()?.toLowerCase() || '';
  }
}

export function isKnownPublishedReelUrl(reelMediaUrl?: string | null): boolean {
  const filename = extractMediaFilename(reelMediaUrl);
  return Boolean(filename && KNOWN_PUBLISHED_REEL_FILES.has(filename));
}

export async function isVideoAlreadyPublishedOnReels(
  reelMediaUrl?: string | null,
  excludeDraftId?: string
): Promise<boolean> {
  const cleanUrl = reelMediaUrl?.trim();
  if (!cleanUrl) return false;
  if (isKnownPublishedReelUrl(cleanUrl)) return true;

  const supabase = getSupabase();
  if (!supabase) return false;
  try {
    let query = supabase
      .from('SocialPostDraft')
      .select('id, reelMediaUrl, zapierDispatchedAt')
      .eq('reelMediaUrl', cleanUrl)
      .not('zapierDispatchedAt', 'is', null)
      .limit(2);
    if (excludeDraftId) {
      query = query.neq('id', excludeDraftId);
    }
    const { data } = await query;
    return Array.isArray(data) && data.length > 0;
  } catch {
    return false;
  }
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
  filmKey?: 'film2_bright' | 'film3_equity' | 'film4_dscr' | 'film5_adu' | 'film6_hardmoney';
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
    filmKey: 'film6_hardmoney',
    pillar: 'dscr_investor',
    title: '28-Sec Contractor-Investor Commercial — "The Property Pays." (Exit Hard Money at 5.99% DSCR)',
    targetUrl: `${SITE_ORIGIN}/calculators/dscr`,
    mediaUrl: `${SITE_ORIGIN}/videos/cbs-hardmoney-exit-599-9x16.mp4`,
    reelMediaUrl: `${SITE_ORIGIN}/videos/cbs-hardmoney-exit-599-9x16.mp4`,
    youtubeTitle: 'Exit 12% Hard Money Into 5.99% Zero-Tax-Return DSCR | Buy the Next One #Shorts',
    angle:
      'Witty 28-second California commercial for contractors and multi-property investors exiting short-term 12% hard money into a 30-year fixed 5.99% zero-tax-return DSCR loan (0.75% points over $450K, LLC friendly, 7-10 business days) so they keep their write-offs, pull capital out, and buy the next property.',
    fallbackX:
      `Finished the rehab—still bleeding 12% hard money?\n\nTraditional banks hate write-offs. Good thing the property pays the loan, not your tax return.\n\nExit into 5.99% DSCR (0 tax returns, 0.75% pts > $450K, LLC friendly, 7-10 days):\n${SITE_ORIGIN}/calculators/dscr`,
    fallbackSocial:
      `Finished the rehab—and still paying 12% hard money because a traditional bank rejected your tax write-offs?\n\nGood thing the property pays the loan, not your tax return.\n\nAt Capital Bridge Solutions (Erol Senel, Mortgage Broker, NMLS #252085), we help California contractors and multi-property investors recycle capital fast across 50+ wholesale lenders:\n• Exit short-term hard money & bridge loans into 30-year fixed DSCR from 5.99%\n• Zero personal tax returns or W-2s—qualify strictly on rental cash flow\n• 0.75% origination points on DSCR loans over $450K\n• Close in your LLC in 7–10 business days, pull cash out, and buy the next deal\n\nRun your numbers privately (zero credit pull):\ncapitalbridgesolutions.com/calculators/dscr\nDirect desk: (949) 339-3555\n\nEqual Housing Opportunity. Subject to underwriting approval.\n\n#HardMoneyExit #DSCRLoans #CaliforniaContractors #BRRRR #RealEstateInvesting #CashOutRefinance #CapitalBridgeSolutions`,
  },
  {
    filmKey: 'film5_adu',
    pillar: 'equity_rescue_county',
    title: '27-Sec California ADU Commercial — "Hard Pass." (Keep Your 3% 1st Mortgage)',
    targetUrl: `${SITE_ORIGIN}/partners/contractors`,
    mediaUrl: `${SITE_ORIGIN}/videos/cbs-adu-keep-3pct-9x16.mp4`,
    reelMediaUrl: `${SITE_ORIGIN}/videos/cbs-adu-keep-3pct-9x16.mp4`,
    youtubeTitle: 'Give Up Your 3% Mortgage to Build a California ADU? Hard Pass. #Shorts',
    angle:
      'Witty 27-second Southern California commercial showing why homeowners refuse to trade a 3% first mortgage for today\'s rates to build a $250K ADU — using a standalone 2nd-position equity loan (50+ lenders, 7-10 business days) plus optional 5.99% zero-tax-return DSCR takeout for rental ADUs.',
    fallbackX:
      `Want to build a $250K California ADU?\n\nYour bank's idea: trade your 3% first mortgage for today's rates. Yeah... hard pass.\n\nKeep your 3% 1st untouched with a standalone 2nd lien (50+ lenders, 7-10 days).\n\nRun numbers free: ${SITE_ORIGIN}/partners/contractors`,
    fallbackSocial:
      `Give up a 3% first mortgage just to build a California ADU? Hard pass.\n\nCalifornia homeowners and rental owners don't have to refinance away a historic 2.5%–4% first mortgage to unlock up-front build capital.\n\nAt Capital Bridge Solutions (Erol Senel, Mortgage Broker, NMLS #252085), we shop 50+ wholesale lenders for:\n• Standalone 2nd-position equity loans (leave your 3% 1st mortgage untouched)\n• Bridge & rehab draw options for investors\n• Optional 5.99% zero-tax-return DSCR takeout once an investment ADU is rented (0.75% pts over $450K)\n• Closings in as little as 7–10 business days\n\nRun your numbers privately with zero credit pull:\ncapitalbridgesolutions.com/partners/contractors\nDirect desk: (949) 339-3555\n\nEqual Housing Opportunity. Subject to underwriting approval.\n\n#CaliforniaADU #ADUFinancing #KeepYour3Percent #CaliforniaHomeowners #RealEstateInvesting #DSCRLoans #CapitalBridgeSolutions`,
  },
  {
    filmKey: 'film2_bright',
    pillar: 'integrity_film',
    title: '31-Sec Bright Daylight Film — "Capital. Clarity. Confidence."',
    targetUrl: `${SITE_ORIGIN}/#our-film`,
    mediaUrl: `${SITE_ORIGIN}/videos/cbs-bright-momentum-film.mp4`,
    reelMediaUrl: `${SITE_ORIGIN}/videos/shorts/cbs-bright-momentum-short.mp4`,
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
    reelMediaUrl: `${SITE_ORIGIN}/videos/shorts/cbs-equity-3pct-short.mp4`,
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
    reelMediaUrl: `${SITE_ORIGIN}/videos/shorts/cbs-dscr-599-short.mp4`,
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

  // Routine Mon/Wed/Fri drafts use fresh branded visual cards (/api/marketing/card)
  // across IG & FB instead of re-uploading already-published videos as duplicates.
  const attachFreshReel =
    topic.reelMediaUrl && !isKnownPublishedReelUrl(topic.reelMediaUrl)
      ? topic.reelMediaUrl
      : null;
  const attachXVideo = attachFreshReel ? topic.mediaUrl || null : null;

  return {
    id: draftId,
    pillar: topic.pillar,
    title: topic.title,
    targetUrl: topic.targetUrl,
    xText,
    socialCaption,
    mediaUrl: attachXVideo,
    reelMediaUrl: attachFreshReel,
    youtubeTitle: attachFreshReel ? topic.youtubeTitle || null : null,
    modelUsed,
    status: 'pending',
  };
}

/**
 * Creates a deterministic, compliance-verified draft for one of the 3 final 9:16 Reels.
 */
export function buildFinalFilmDraft(
  filmKey: 'film2_bright' | 'film3_equity' | 'film4_dscr' | 'film5_adu' | 'film6_hardmoney'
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

/**
 * Queues a brand-new vertical 9:16 video (e.g., Film #5 HEA Buyout or future Shorts)
 * for 1-click 4-platform approval across X, Instagram Reels, Facebook Reels & YouTube Shorts.
 */
export function buildCustomVideoDraft(params: {
  title: string;
  pillar?: SocialPillar;
  targetUrl?: string;
  reelMediaUrl: string;
  mediaUrl?: string | null;
  xText?: string;
  socialCaption?: string;
  youtubeTitle?: string;
}): SocialPostDraft {
  const pillar: SocialPillar = params.pillar || 'integrity_film';
  const targetUrl = params.targetUrl?.trim() || `${SITE_ORIGIN}/#our-film`;
  const title = params.title.trim().slice(0, 120);
  const defaultYt = title.toLowerCase().includes('#shorts')
    ? title.slice(0, 100)
    : `${title.slice(0, 91)} #Shorts`;
  const xText = clampTweetLength(
    params.xText ||
      `${title}\n\nShop 50+ California lending partners with zero credit pull to review options: ${targetUrl}`,
    targetUrl,
    `${title.slice(0, 180)}\n\n${targetUrl}`
  );
  const socialCaption = (
    params.socialCaption ||
    `${title}\n\nAt Capital Bridge Solutions (Erol Senel, Mortgage Broker, NMLS #252085), we shop 50+ lending partners so California homeowners and investors can review clear, straightforward financing options without pressure.\n\nExplore options privately: ${targetUrl.replace(/^https?:\/\/www\./, '')}\nDirect desk: (949) 339-3555\n\n#CaliforniaRealEstate #DSCRLoans #HomeEquity #CapitalBridgeSolutions`
  ).trim();

  return {
    id: `soc_vid_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
    pillar,
    title,
    targetUrl,
    xText,
    socialCaption,
    mediaUrl: params.mediaUrl?.trim() || params.reelMediaUrl.trim(),
    reelMediaUrl: params.reelMediaUrl.trim(),
    youtubeTitle: (params.youtubeTitle?.trim() || defaultYt).slice(0, 100),
    modelUsed: 'custom_video_launch',
    status: 'pending',
  };
}

// ============================================================================
// Zapier Unified Multi-Platform Social Dispatcher
// (Instagram Reels/Photos + Facebook Reels/Photos + YouTube Shorts)
// ============================================================================

export function isZapierReelsWebhookConfigured(): boolean {
  return Boolean(process.env.ZAPIER_SOCIAL_WEBHOOK_URL?.trim());
}

export interface ZapierSocialDispatchResult {
  dispatched: boolean;
  mode?: 'video' | 'image';
  platforms?: { facebook: boolean; instagram: boolean; youtube: boolean; gbp: boolean };
  imageUrl?: string | null;
  status:
    | 'dispatched'
    | 'skipped_no_webhook'
    | 'skipped_no_media'
    | 'skipped_no_platforms'
    | 'already_dispatched'
    | 'failed';
  httpStatus?: number;
  responseBody?: Record<string, any> | null;
  error?: string;
}

export type ZapierReelDispatchResult = ZapierSocialDispatchResult;

export async function dispatchSocialToZapier(
  draft: SocialPostDraft,
  overrides?: {
    socialCaption?: string;
    youtubeTitle?: string;
    tweetId?: string | null;
    platforms?: Partial<Pick<SocialPlatformSelection, 'facebook' | 'instagram' | 'youtube' | 'gbp'>>;
    forcePostType?: 'video' | 'image';
    dryRun?: boolean;
  }
): Promise<ZapierSocialDispatchResult> {
  if (draft.zapierDispatchedAt && !overrides?.dryRun) {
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

  const reelMediaUrl = draft.reelMediaUrl?.trim() || '';
  const hasHttpsVideo = reelMediaUrl.startsWith('https://');
  const postType: 'video' | 'image' =
    overrides?.forcePostType === 'image'
      ? 'image'
      : overrides?.forcePostType === 'video' && hasHttpsVideo
      ? 'video'
      : hasHttpsVideo
      ? 'video'
      : 'image';

  const cardUrl = getSocialCardUrl(draft.id);
  const imageUrl = postType === 'image' ? cardUrl : null;

  const wantFacebook = overrides?.platforms?.facebook !== false;
  const wantInstagram = overrides?.platforms?.instagram !== false;
  const wantYoutube = postType === 'video' && overrides?.platforms?.youtube !== false;
  const wantGbp = overrides?.platforms?.gbp !== false;

  if (!wantFacebook && !wantInstagram && !wantYoutube && !wantGbp) {
    return {
      dispatched: false,
      mode: postType,
      platforms: { facebook: false, instagram: false, youtube: false, gbp: false },
      status: 'skipped_no_platforms',
      error: 'No Instagram, Facebook, YouTube, or Google Business Profile channels were selected.',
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
    event: postType === 'video' ? 'cbs.social_reel.approved' : 'cbs.social_post.approved',
    postType,
    draftId: draft.id,
    pillar: draft.pillar,
    filmTitle: draft.title,
    videoUrl: postType === 'video' ? reelMediaUrl : null,
    imageUrl,
    gbpPhotoUrl: cardUrl,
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
    platforms: {
      facebook: wantFacebook,
      instagram: wantInstagram,
      youtube: wantYoutube,
      gbp: wantGbp,
    },
    dryRun: Boolean(overrides?.dryRun),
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
        mode: postType,
        platforms: { facebook: wantFacebook, instagram: wantInstagram, youtube: wantYoutube, gbp: wantGbp },
        imageUrl,
        status: 'failed',
        httpStatus: res.status,
        responseBody: parsed,
        error: `Zapier webhook HTTP ${res.status}: ${text.slice(0, 200)}`,
      };
    }

    return {
      dispatched: true,
      mode: postType,
      platforms: { facebook: wantFacebook, instagram: wantInstagram, youtube: wantYoutube, gbp: wantGbp },
      imageUrl,
      status: 'dispatched',
      httpStatus: res.status,
      responseBody: parsed,
    };
  } catch (err: unknown) {
    return {
      dispatched: false,
      mode: postType,
      platforms: { facebook: wantFacebook, instagram: wantInstagram, youtube: wantYoutube, gbp: wantGbp },
      imageUrl,
      status: 'failed',
      error: err instanceof Error ? err.message : 'Network error calling Zapier webhook',
    };
  }
}

export const dispatchReelsToZapier = dispatchSocialToZapier;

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

  const zapierConfigured = isZapierReelsWebhookConfigured();
  const hasReelVideo = Boolean(draft.reelMediaUrl?.trim().startsWith('https://'));
  const duplicateReel = hasReelVideo
    ? await isVideoAlreadyPublishedOnReels(draft.reelMediaUrl, draft.id)
    : false;
  const isFreshVideoLaunch = hasReelVideo && !duplicateReel;
  const cardPreviewUrl = getSocialCardUrl(draft.id);

  const approveLabel = !zapierConfigured
    ? '🚀 Approve & Post to X'
    : isFreshVideoLaunch
    ? '🚀 Approve All 5 (X · IG · FB · YT · GBP)'
    : duplicateReel
    ? '🚀 Post X Only (Video Already Live)'
    : '🚀 Approve All 4 (X · IG · FB · GBP)';

  const duplicateWarningLine = duplicateReel
    ? `⚠️ <b>Duplicate Guard Active:</b> This 9:16 video is already live on IG/FB Reels &amp; YouTube Shorts — 1-click posts X only (open <i>Pick Channels</i> to override).`
    : '';

  const channelSummaryLine = !zapierConfigured
    ? `📡 <b>Destination:</b> X (<code>@${CBS_X_HANDLE}</code>)`
    : isFreshVideoLaunch
    ? `📡 <b>5-Platform Video Launch:</b> X (<code>@${CBS_X_HANDLE}</code>) · IG Reel · FB Reel · YouTube Short · Google Business Profile`
    : duplicateReel
    ? `📡 <b>Default Destination:</b> X (<code>@${CBS_X_HANDLE}</code>) — IG/FB/YT/GBP paused to prevent duplicate video`
    : `📡 <b>4-Platform Branded Card Post:</b> X (<code>@${CBS_X_HANDLE}</code>) · IG Feed · FB Page Photo · Google Business Profile <i>(YouTube skipped — image post)</i>`;

  const htmlMessage = [
    `<b>📱 ━━━ UNIFIED SOCIAL DESK • X · IG · FB · YT · GBP ━━━</b>`,
    `${isTest ? '🧪 <b>[LIVE TEST]</b> ' : ''}<b>Pillar:</b> ${pillarBadge[draft.pillar] || draft.pillar}`,
    `<b>Topic:</b> ${escapeHtml(draft.title)}`,
    channelSummaryLine,
    duplicateWarningLine,
    `<b>Model:</b> <code>${escapeHtml(draft.modelUsed || 'gpt-6.3-astra')}</code>`,
    ``,
    `<b>🐦 X.com Draft (<code>@${CBS_X_HANDLE}</code>):</b>`,
    `<pre>${escapeHtml(draft.xText)}</pre>`,
    isFreshVideoLaunch && draft.youtubeTitle
      ? `\n<b>▶️ YouTube Shorts Title:</b>\n<code>${escapeHtml(draft.youtubeTitle)}</code>`
      : '',
    ``,
    `<b>📱 Instagram · Facebook${isFreshVideoLaunch ? ' · YouTube Shorts' : ''} Caption:</b>`,
    `<pre>${escapeHtml(draft.socialCaption.slice(0, 900))}</pre>`,
    draft.mediaUrl
      ? `\n🎥 <b>Video (Auto-Attaches on X):</b> <a href="${draft.mediaUrl}">Open HD Video</a>`
      : '',
    hasReelVideo
      ? `📲 <b>9:16 Vertical Reel MP4 (${
          isFreshVideoLaunch
            ? 'Auto-Publishes to IG Reels · FB Reels · YT Shorts'
            : 'Already Live on IG / FB / YT'
        }):</b> <a href="${draft.reelMediaUrl}">Open 9:16 Video</a>`
      : `🖼️ <b>Branded 1080×1350 Visual Card (Auto-Publishes to IG &amp; FB):</b> <a href="${cardPreviewUrl}">Preview Branded Card PNG</a>`,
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
            { text: '🎛️ Pick Channels / Edit', url: editUrl },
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
