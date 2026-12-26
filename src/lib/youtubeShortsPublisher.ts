/**
 * Direct YouTube Data API v3 Shorts Publisher (`@capitalbridgesolutions`)
 *
 * Publishes 9:16 vertical MP4 Shorts directly from Vercel via resumable upload
 * using Capital Bridge Solutions' own Google Cloud OAuth 2.0 credentials—
 * completely bypassing Zapier's shared YouTube upload quota throttling.
 *
 * Required Vercel / .env.local environment variables:
 *   - CBS_YOUTUBE_CLIENT_ID
 *   - CBS_YOUTUBE_CLIENT_SECRET
 *   - CBS_YOUTUBE_REFRESH_TOKEN
 */

import crypto from 'crypto';

const YOUTUBE_EDUCATION_CATEGORY_ID = '27';
const YOUTUBE_SCOPES = [
  'https://www.googleapis.com/auth/youtube.upload',
  'https://www.googleapis.com/auth/youtube.readonly',
];

function getStateSecret(): string {
  return (
    process.env.MARKETING_APPROVAL_SECRET?.trim() ||
    process.env.ADMIN_API_KEY?.trim() ||
    process.env.CRON_SECRET?.trim() ||
    'cbs-youtube-state-fallback'
  );
}

export function isYouTubeOAuthClientConfigured(): boolean {
  return Boolean(
    process.env.CBS_YOUTUBE_CLIENT_ID?.trim() &&
      process.env.CBS_YOUTUBE_CLIENT_SECRET?.trim()
  );
}

export function isDirectYouTubeConfigured(): boolean {
  return Boolean(
    process.env.CBS_YOUTUBE_CLIENT_ID?.trim() &&
      process.env.CBS_YOUTUBE_CLIENT_SECRET?.trim() &&
      process.env.CBS_YOUTUBE_REFRESH_TOKEN?.trim()
  );
}

export function generateYouTubeOAuthState(): string {
  const ts = String(Date.now());
  const nonce = crypto.randomBytes(10).toString('hex');
  const payload = `${ts}.${nonce}`;
  const sig = crypto
    .createHmac('sha256', getStateSecret())
    .update(payload)
    .digest('hex');
  return `${payload}.${sig}`;
}

export function verifyYouTubeOAuthState(state: string, maxAgeMs = 15 * 60 * 1000): boolean {
  const parts = state.split('.');
  if (parts.length !== 3) return false;
  const [tsStr, nonce, sig] = parts;
  const ts = Number(tsStr);
  if (!Number.isFinite(ts) || Math.abs(Date.now() - ts) > maxAgeMs) {
    return false;
  }
  const expected = crypto
    .createHmac('sha256', getStateSecret())
    .update(`${tsStr}.${nonce}`)
    .digest('hex');
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(sig, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function buildYouTubeAuthUrl(redirectUri: string): string {
  const clientId = process.env.CBS_YOUTUBE_CLIENT_ID?.trim() || '';
  const state = generateYouTubeOAuthState();
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: YOUTUBE_SCOPES.join(' '),
    access_type: 'offline',
    include_granted_scopes: 'true',
    prompt: 'consent select_account',
    state,
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}

export async function exchangeYouTubeAuthCode(
  code: string,
  redirectUri: string
): Promise<{
  ok: boolean;
  accessToken?: string;
  refreshToken?: string;
  scope?: string;
  error?: string;
}> {
  const clientId = process.env.CBS_YOUTUBE_CLIENT_ID?.trim();
  const clientSecret = process.env.CBS_YOUTUBE_CLIENT_SECRET?.trim();
  if (!clientId || !clientSecret) {
    return { ok: false, error: 'Missing CBS_YOUTUBE_CLIENT_ID or CBS_YOUTUBE_CLIENT_SECRET.' };
  }

  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      grant_type: 'authorization_code',
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.access_token) {
    return {
      ok: false,
      error: data.error_description || data.error || `Google OAuth token exchange failed (${res.status})`,
    };
  }

  return {
    ok: true,
    accessToken: String(data.access_token),
    refreshToken: data.refresh_token ? String(data.refresh_token) : undefined,
    scope: data.scope ? String(data.scope) : undefined,
  };
}

export async function refreshYouTubeAccessToken(): Promise<{
  ok: boolean;
  accessToken?: string;
  error?: string;
}> {
  const clientId = process.env.CBS_YOUTUBE_CLIENT_ID?.trim();
  const clientSecret = process.env.CBS_YOUTUBE_CLIENT_SECRET?.trim();
  const refreshToken = process.env.CBS_YOUTUBE_REFRESH_TOKEN?.trim();

  if (!clientId || !clientSecret || !refreshToken) {
    return {
      ok: false,
      error: 'Missing CBS_YOUTUBE_CLIENT_ID, CBS_YOUTUBE_CLIENT_SECRET, or CBS_YOUTUBE_REFRESH_TOKEN.',
    };
  }

  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
      grant_type: 'refresh_token',
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.access_token) {
    return {
      ok: false,
      error: data.error_description || data.error || `YouTube OAuth refresh failed (${res.status})`,
    };
  }

  return { ok: true, accessToken: String(data.access_token) };
}

export async function getConnectedYouTubeChannel(accessToken: string): Promise<{
  id: string;
  title: string;
  customUrl?: string;
} | null> {
  try {
    const res = await fetch(
      'https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true',
      {
        headers: { Authorization: `Bearer ${accessToken}` },
      }
    );
    if (!res.ok) return null;
    const data = await res.json().catch(() => ({}));
    const item = Array.isArray(data.items) ? data.items[0] : null;
    if (!item?.id) return null;
    return {
      id: String(item.id),
      title: String(item.snippet?.title || 'YouTube Channel'),
      customUrl: item.snippet?.customUrl ? String(item.snippet.customUrl) : undefined,
    };
  } catch {
    return null;
  }
}

export interface DirectYouTubePublishResult {
  success: boolean;
  videoId?: string;
  url?: string;
  title?: string;
  privacyStatus?: string;
  channelId?: string;
  error?: string;
}

export async function publishShortToCBSYouTube(params: {
  videoUrl: string;
  title: string;
  description: string;
  tags?: string[];
  privacyStatus?: 'public' | 'unlisted' | 'private';
}): Promise<DirectYouTubePublishResult> {
  const cleanUrl = params.videoUrl.trim();
  if (!cleanUrl.startsWith('https://')) {
    return { success: false, error: 'YouTube upload requires a valid HTTPS MP4 videoUrl.' };
  }

  const auth = await refreshYouTubeAccessToken();
  if (!auth.ok || !auth.accessToken) {
    return { success: false, error: auth.error || 'Failed to obtain YouTube access token.' };
  }

  // 1. Download verified 9:16 MP4 from Capital Bridge Solutions production CDN
  let videoBytes: Uint8Array;
  try {
    const mediaRes = await fetch(cleanUrl);
    if (!mediaRes.ok) {
      return {
        success: false,
        error: `Could not fetch MP4 video from ${cleanUrl} (HTTP ${mediaRes.status}).`,
      };
    }
    const arrayBuf = await mediaRes.arrayBuffer();
    videoBytes = new Uint8Array(arrayBuf);
    if (videoBytes.byteLength < 50_000) {
      return {
        success: false,
        error: `Downloaded MP4 is unexpectedly small (${videoBytes.byteLength} bytes).`,
      };
    }
  } catch (err: any) {
    return {
      success: false,
      error: `Failed to download MP4 video: ${err?.message || String(err)}`,
    };
  }

  const rawTitle = params.title.trim() || 'Capital Bridge Solutions #Shorts';
  const ytTitle = (
    rawTitle.toLowerCase().includes('#shorts')
      ? rawTitle
      : `${rawTitle.slice(0, 91)} #Shorts`
  ).slice(0, 100);
  const ytDescription = params.description.trim().slice(0, 4950);
  const ytTags = (
    params.tags && params.tags.length > 0
      ? params.tags
      : ['CapitalBridgeSolutions', 'CaliforniaRealEstate', 'DSCRLoans', 'HomeEquity', 'Shorts']
  ).slice(0, 15);
  const privacyStatus = params.privacyStatus || 'public';

  const metadata = {
    snippet: {
      title: ytTitle,
      description: ytDescription,
      tags: ytTags,
      categoryId: YOUTUBE_EDUCATION_CATEGORY_ID,
      defaultLanguage: 'en',
      defaultAudioLanguage: 'en',
    },
    status: {
      privacyStatus,
      selfDeclaredMadeForKids: false,
      embeddable: true,
      publicStatsViewable: true,
    },
  };

  // 2. Initiate YouTube Data API v3 Resumable Upload session
  const initRes = await fetch(
    'https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${auth.accessToken}`,
        'Content-Type': 'application/json; charset=UTF-8',
        'X-Upload-Content-Length': String(videoBytes.byteLength),
        'X-Upload-Content-Type': 'video/mp4',
      },
      body: JSON.stringify(metadata),
    }
  );

  if (!initRes.ok) {
    const errText = await initRes.text().catch(() => '');
    return {
      success: false,
      error: `YouTube upload init failed (${initRes.status}): ${errText.slice(0, 350)}`,
    };
  }

  const uploadLocation = initRes.headers.get('location');
  if (!uploadLocation) {
    return {
      success: false,
      error: 'YouTube upload init succeeded but returned no resumable Location header.',
    };
  }

  // 3. Upload raw MP4 bytes in a single resumable PUT
  const uploadRes = await fetch(uploadLocation, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${auth.accessToken}`,
      'Content-Type': 'video/mp4',
      'Content-Length': String(videoBytes.byteLength),
    },
    body: Buffer.from(videoBytes),
  });

  const uploadData = await uploadRes.json().catch(() => ({}));
  if (!uploadRes.ok || !uploadData?.id) {
    return {
      success: false,
      error: `YouTube video upload failed (${uploadRes.status}): ${
        uploadData?.error?.message || JSON.stringify(uploadData).slice(0, 300)
      }`,
    };
  }

  const videoId = String(uploadData.id);
  return {
    success: true,
    videoId,
    url: `https://www.youtube.com/shorts/${encodeURIComponent(videoId)}`,
    title: String(uploadData?.snippet?.title || ytTitle),
    privacyStatus: String(uploadData?.status?.privacyStatus || privacyStatus),
    channelId: uploadData?.snippet?.channelId ? String(uploadData.snippet.channelId) : undefined,
  };
}
