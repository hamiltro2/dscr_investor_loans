import fs from 'fs';
import path from 'path';
import { NextRequest } from 'next/server';
import { ImageResponse } from 'next/og';
import { getSocialDraft, SocialPillar } from '@/lib/socialDraftEngine';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

interface PillarTheme {
  badge: string;
  accent: string;
  accentSoft: string;
  bgStart: string;
  bgEnd: string;
  stats: Array<{ value: string; label: string }>;
  cta: string;
}

const PILLAR_THEMES: Record<SocialPillar, PillarTheme> = {
  equity_rescue_county: {
    badge: 'CALIFORNIA EQUITY STRATEGY',
    accent: '#38bdf8',
    accentSoft: 'rgba(56, 189, 248, 0.16)',
    bgStart: '#071021',
    bgEnd: '#0c1c36',
    stats: [
      { value: 'Keep 1st', label: 'Preserve Low-Rate Mortgage' },
      { value: '7–10 Days', label: 'Fast California Closing' },
      { value: '50+ Lenders', label: 'Shopped for Clean Terms' },
    ],
    cta: 'Run your private California numbers (zero credit pull)',
  },
  dscr_investor: {
    badge: 'DSCR INVESTOR FINANCING',
    accent: '#34d399',
    accentSoft: 'rgba(52, 211, 153, 0.16)',
    bgStart: '#06151a',
    bgEnd: '#0b2430',
    stats: [
      { value: '5.99%', label: 'DSCR Starting Baseline' },
      { value: '0 Tax Returns', label: 'Qualify on Rental Income' },
      { value: '0.75% Pts', label: 'On Loans Over $450K' },
    ],
    cta: 'Test any rental property free at capitalbridgesolutions.com/calculators/dscr',
  },
  hea_buyout: {
    badge: 'HOME EQUITY AGREEMENT BUYOUT',
    accent: '#fbbf24',
    accentSoft: 'rgba(251, 191, 36, 0.16)',
    bgStart: '#11111d',
    bgEnd: '#1a2038',
    stats: [
      { value: '100% Upside', label: 'Stop Sharing Appreciation' },
      { value: '2nd-Lien Option', label: 'Keep Your Low-Rate 1st' },
      { value: '0 Credit Pull', label: 'Private Payoff Review' },
    ],
    cta: 'Review your Unlock, Hometap, or Point buyout options privately',
  },
  integrity_film: {
    badge: 'CAPITAL BRIDGE SOLUTIONS',
    accent: '#60a5fa',
    accentSoft: 'rgba(96, 165, 250, 0.16)',
    bgStart: '#070f1e',
    bgEnd: '#0f2140',
    stats: [
      { value: '50+ Partners', label: 'Institutional & Private Capital' },
      { value: '5.99% DSCR', label: 'Investor Loans Nationwide' },
      { value: '7–10 Days', label: 'Responsive Desk Execution' },
    ],
    cta: 'Clear options, straightforward math — helping with integrity',
  },
};

let cachedLogoDataUrl: string | null = null;

function getLogoDataUrl(): string | null {
  if (cachedLogoDataUrl !== null) return cachedLogoDataUrl || null;
  const candidates = [
    path.join(process.cwd(), 'public', 'Small_logo_CBS-128.png'),
    path.join(process.cwd(), 'public', 'logo_transparent.png'),
    path.join(process.cwd(), 'public', 'logo.png'),
  ];
  for (const filePath of candidates) {
    try {
      if (fs.existsSync(filePath)) {
        const buf = fs.readFileSync(filePath);
        cachedLogoDataUrl = `data:image/png;base64,${buf.toString('base64')}`;
        return cachedLogoDataUrl;
      }
    } catch {
      // try next candidate
    }
  }
  cachedLogoDataUrl = '';
  return null;
}

function cleanHeadline(rawTitle: string): string {
  return rawTitle
    .replace(/\s*\(0:\d+\)\s*/g, '')
    .replace(/\s*#Shorts\b/gi, '')
    .trim()
    .slice(0, 96);
}

function extractHighlightLine(xText: string, fallback: string): string {
  const withoutUrls = xText
    .replace(/https?:\/\/\S+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!withoutUrls) return fallback;
  const firstSentence = withoutUrls.split(/(?<=[.!?])\s+/)[0] || withoutUrls;
  return firstSentence.length <= 165 ? firstSentence : `${firstSentence.slice(0, 162)}...`;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = (searchParams.get('id') || '').trim();

  let pillar: SocialPillar = 'equity_rescue_county';
  let headline = 'Protect Your California Equity — Keep Your Low-Rate 1st Mortgage';
  let subline =
    'Standalone 2nd-position financing and DSCR investor loans shopped across 50+ lending partners.';

  const draft = id ? await getSocialDraft(id) : null;
  if (draft) {
    pillar = draft.pillar in PILLAR_THEMES ? draft.pillar : 'integrity_film';
    headline = cleanHeadline(draft.title || headline);
    subline = extractHighlightLine(draft.xText || '', subline);
  } else {
    const qPillar = (searchParams.get('pillar') || '').trim() as SocialPillar;
    if (qPillar in PILLAR_THEMES) pillar = qPillar;
    const qTitle = (searchParams.get('title') || '').trim();
    if (qTitle) headline = cleanHeadline(qTitle);
    const qSub = (searchParams.get('sub') || '').trim();
    if (qSub) subline = qSub.slice(0, 165);
  }

  const theme = PILLAR_THEMES[pillar];
  const logoSrc = getLogoDataUrl();
  const headlineFontSize = headline.length > 68 ? 54 : headline.length > 48 ? 62 : 70;

  return new ImageResponse(
    (
      <div
        style={{
          width: '1080px',
          height: '1350px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: `linear-gradient(155deg, ${theme.bgStart} 0%, ${theme.bgEnd} 100%)`,
          color: '#f8fafc',
          padding: '74px 76px',
          fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
          position: 'relative',
        }}
      >
        {/* Subtle top accent bar */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '12px',
            background: `linear-gradient(90deg, ${theme.accent}, #2563eb)`,
          }}
        />

        {/* Header Row: CBS Brand + Pillar Pill */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '18px' }}>
            {logoSrc ? (
              <img
                src={logoSrc}
                width={64}
                height={64}
                style={{
                  borderRadius: '14px',
                  background: '#ffffff',
                  padding: '6px',
                }}
              />
            ) : (
              <div
                style={{
                  width: '60px',
                  height: '60px',
                  borderRadius: '14px',
                  background: theme.accent,
                  color: '#030712',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '26px',
                  fontWeight: 900,
                }}
              >
                CBS
              </div>
            )}
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span
                style={{
                  fontSize: '24px',
                  fontWeight: 800,
                  letterSpacing: '0.5px',
                  color: '#ffffff',
                }}
              >
                CAPITAL BRIDGE SOLUTIONS
              </span>
              <span style={{ fontSize: '18px', color: '#94a3b8', marginTop: '2px' }}>
                Licensed California Mortgage Brokerage • NMLS #252085
              </span>
            </div>
          </div>
        </div>

        {/* Center Editorial Story Block */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '32px',
            marginTop: '24px',
            marginBottom: '24px',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignSelf: 'flex-start',
              padding: '12px 24px',
              borderRadius: '999px',
              background: theme.accentSoft,
              border: `2px solid ${theme.accent}`,
              color: theme.accent,
              fontSize: '20px',
              fontWeight: 800,
              letterSpacing: '2px',
            }}
          >
            {theme.badge}
          </div>

          <div
            style={{
              fontSize: `${headlineFontSize}px`,
              fontWeight: 800,
              lineHeight: 1.14,
              letterSpacing: '-1.5px',
              color: '#ffffff',
            }}
          >
            {headline}
          </div>

          <div
            style={{
              fontSize: '30px',
              lineHeight: 1.45,
              color: '#cbd5e1',
              fontWeight: 400,
            }}
          >
            {subline}
          </div>

          {/* 3-Metric High-Trust Strip */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'row',
              gap: '20px',
              marginTop: '14px',
              width: '100%',
            }}
          >
            {theme.stats.map((st, idx) => (
              <div
                key={idx}
                style={{
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  background: 'rgba(255, 255, 255, 0.06)',
                  border: '1.5px solid rgba(255, 255, 255, 0.14)',
                  borderRadius: '24px',
                  padding: '28px 24px',
                  gap: '8px',
                }}
              >
                <span
                  style={{
                    fontSize: '34px',
                    fontWeight: 800,
                    color: theme.accent,
                    letterSpacing: '-0.5px',
                  }}
                >
                  {st.value}
                </span>
                <span
                  style={{
                    fontSize: '19px',
                    color: '#e2e8f0',
                    lineHeight: 1.3,
                  }}
                >
                  {st.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom CTA + Compliance Footer */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '22px',
            borderTop: '1.5px solid rgba(255, 255, 255, 0.14)',
            paddingTop: '32px',
          }}
        >
          <div
            style={{
              fontSize: '24px',
              fontWeight: 700,
              color: '#f1f5f9',
            }}
          >
            {theme.cta}
          </div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontSize: '22px',
              color: '#94a3b8',
            }}
          >
            <span>Erol Senel, Mortgage Broker • NMLS #252085</span>
            <span style={{ color: theme.accent, fontWeight: 800 }}>
              (949) 339-3555 • capitalbridgesolutions.com
            </span>
          </div>
        </div>
      </div>
    ),
    {
      width: 1080,
      height: 1350,
      headers: {
        'Cache-Control': 'public, max-age=3600, s-maxage=86400',
      },
    }
  );
}
