'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';

export interface AppleBrandFilmSectionProps {
  /**
   * 'home' = Bright Apple-white daylight showcase featuring Film #2 ("Capital. Clarity. Confidence." • 0:31)
   * 'equity-rescue' = Warm obsidian cinema showcase featuring Film #1 ("What You've Built." • 0:38)
   * 'equity-3pct' = Bright grounded everyday-family showcase featuring Film #3 ("Keep Your 3% Mortgage." • 0:31)
   * 'dscr-599' = Bright grounded self-employed investor showcase featuring Film #4 ("Zero Tax Returns. 5.99% DSCR." • 0:32)
   */
  variant?: 'home' | 'equity-rescue' | 'equity-3pct' | 'dscr-599';
  /** Include VideoObject JSON-LD schema for Google Search rich video indexing */
  includeSchema?: boolean;
}

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function AppleBrandFilmSection({
  variant = 'home',
  includeSchema = false,
}: AppleBrandFilmSectionProps) {
  const isBrightHome = variant !== 'equity-rescue';

  const FILM_MAP = {
    home: {
      src: '/videos/cbs-bright-momentum-film.mp4',
      poster: '/videos/cbs-bright-momentum-poster.jpg',
      defaultDuration: 31.5,
      durationLabel: '0:31',
      isoDuration: 'PT32S',
      title: 'Capital. Clarity. Confidence.',
      endHeadline: 'Ready for your next move?',
      ctaHref: '/calculators/dscr',
      ctaLabel: 'Run DSCR / Equity Numbers',
      embedUrl: 'https://www.capitalbridgesolutions.com/#our-film',
      schemaName: 'Capital. Clarity. Confidence. — Capital Bridge Solutions',
      schemaDesc:
        'Your next move starts with the right capital. Capital Bridge Solutions shops 50+ lending partners to protect California home equity, preserve low-rate mortgages when possible, and fund DSCR investor loans from 5.99% in 7–10 business days — with integrity. Erol Senel, Mortgage Broker, NMLS #252085.',
    },
    'equity-3pct': {
      src: '/videos/cbs-equity-3pct-film.mp4',
      poster: '/videos/cbs-equity-3pct-poster.jpg',
      defaultDuration: 31.5,
      durationLabel: '0:31',
      isoDuration: 'PT32S',
      title: 'Keep Your Low-Rate 1st Mortgage.',
      endHeadline: 'Protect the home you built.',
      ctaHref: '#simulator',
      ctaLabel: 'Run Your Equity Numbers',
      embedUrl: 'https://www.capitalbridgesolutions.com/equity-rescue#our-film',
      schemaName: 'Keep Your Low-Rate 1st Mortgage — Capital Bridge Solutions',
      schemaDesc:
        'Hit a rough patch? You do not have to sell at a discount — keep your low-interest-rate first mortgage. Capital Bridge Solutions shops 50+ lending partners for standalone 2nd-position equity options with an optional 12-month payment reserve, closing in 7–10 business days with zero credit pull to review. Erol Senel, NMLS #252085.',
    },
    'dscr-599': {
      src: '/videos/cbs-dscr-599-film.mp4',
      poster: '/videos/cbs-dscr-599-poster.jpg',
      defaultDuration: 32.0,
      durationLabel: '0:32',
      isoDuration: 'PT32S',
      title: 'Zero Tax Returns. 5.99% DSCR.',
      endHeadline: 'Built for people who build.',
      ctaHref: '/get-started',
      ctaLabel: 'Check Your 5.99% DSCR Rate',
      embedUrl: 'https://www.capitalbridgesolutions.com/calculators/dscr#our-film',
      schemaName: 'Zero Tax Returns. 5.99% DSCR — Capital Bridge Solutions',
      schemaDesc:
        'Self-employed? Capital Bridge Solutions DSCR rental loans qualify on property rent with zero tax returns required. Rates start at 5.99%, 0.75% points on loans over $450K, 50+ lenders shopped, closing in 7–10 business days — built for people who build, with integrity. Erol Senel, NMLS #252085.',
    },
    'equity-rescue': {
      src: '/videos/cbs-integrity-film.mp4',
      poster: '/videos/cbs-integrity-poster.jpg',
      defaultDuration: 38,
      durationLabel: '0:38',
      isoDuration: 'PT38S',
      title: 'What You’ve Built.',
      endHeadline: 'Let’s start by listening.',
      ctaHref: '#simulator',
      ctaLabel: 'Run Your Numbers Below',
      embedUrl: 'https://www.capitalbridgesolutions.com/equity-rescue#our-film',
      schemaName: "What You've Built — Capital Bridge Solutions",
      schemaDesc:
        "We're here to help the best possible way we can — with integrity. Capital Bridge Solutions shops 50+ lending partners to protect California home equity, keep low-rate first mortgages intact when possible, and fund DSCR investment properties. Erol Senel, Mortgage Broker, NMLS #252085.",
    },
  } as const;

  const filmConfig = FILM_MAP[variant] || FILM_MAP.home;

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);

  const [mode, setMode] = useState<'preview' | 'playing' | 'ended'>('preview');
  const [isPaused, setIsPaused] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState<number>(filmConfig.defaultDuration);
  const [controlsVisible, setControlsVisible] = useState(true);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const scheduleHideControls = () => {
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    setControlsVisible(true);
    hideTimerRef.current = setTimeout(() => {
      setControlsVisible(false);
    }, 2800);
  };

  useEffect(() => {
    return () => {
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const v = videoRef.current;
    if (!v || mode !== 'preview') return;
    v.muted = true;
    v.loop = true;
    const p = v.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {});
    }
  }, [mode]);

  const startFilmWithSound = () => {
    const v = videoRef.current;
    if (!v) return;
    setMode('playing');
    setIsPaused(false);
    setIsMuted(false);
    v.loop = false;
    v.muted = false;
    v.currentTime = 0;
    const p = v.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        v.muted = true;
        setIsMuted(true);
        v.play().catch(() => {});
      });
    }
    scheduleHideControls();
  };

  const togglePlayPause = () => {
    const v = videoRef.current;
    if (!v) return;
    if (mode !== 'playing') {
      startFilmWithSound();
      return;
    }
    if (v.paused) {
      v.play().catch(() => {});
      setIsPaused(false);
      scheduleHideControls();
    } else {
      v.pause();
      setIsPaused(true);
      setControlsVisible(true);
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    }
  };

  const toggleMute = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setIsMuted(v.muted);
    scheduleHideControls();
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const v = videoRef.current;
    if (!v || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    v.currentTime = ratio * duration;
    setCurrentTime(v.currentTime);
    scheduleHideControls();
  };

  const toggleFullscreen = () => {
    const target = frameRef.current || videoRef.current;
    if (!target) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else if (target.requestFullscreen) {
      target.requestFullscreen().catch(() => {});
    }
  };

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  const videoSchema = includeSchema
    ? {
        '@context': 'https://schema.org',
        '@type': 'VideoObject',
        name: filmConfig.schemaName,
        description: filmConfig.schemaDesc,
        thumbnailUrl: [`https://www.capitalbridgesolutions.com${filmConfig.poster}`],
        contentUrl: `https://www.capitalbridgesolutions.com${filmConfig.src}`,
        embedUrl: filmConfig.embedUrl,
        uploadDate: '2026-12-18T16:45:00-08:00',
        duration: filmConfig.isoDuration,
        publisher: {
          '@type': 'Organization',
          name: 'Capital Bridge Solutions',
          logo: {
            '@type': 'ImageObject',
            url: 'https://www.capitalbridgesolutions.com/Capital_Bridge_solutions_Logo_Cropped.png',
          },
        },
      }
    : null;

  return (
    <section
      id="our-film"
      className={
        isBrightHome
          ? 'relative overflow-hidden bg-gradient-to-b from-white via-[#F8FAFC] to-[#EFF6FF]/60 text-slate-950 py-20 sm:py-28 border-b border-slate-200/80'
          : 'relative overflow-hidden bg-[#03060E] text-white py-20 sm:py-28 lg:py-32 border-y border-white/[0.06]'
      }
    >
      {videoSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(videoSchema) }}
        />
      )}

      {/* Ambient Backdrop Light */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: isBrightHome
            ? 'radial-gradient(64% 52% at 50% 48%, rgba(14, 165, 233, 0.08) 0%, rgba(16, 185, 129, 0.05) 40%, rgba(255, 255, 255, 0) 75%)'
            : 'radial-gradient(62% 48% at 50% 46%, rgba(56, 189, 248, 0.10) 0%, rgba(251, 191, 36, 0.06) 38%, rgba(3, 6, 14, 0) 72%)',
        }}
      />

      <div className="container relative z-10 px-4">
        {/* Minimal Apple Editorial Header */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-3xl mx-auto text-center space-y-4 mb-10 sm:mb-14"
        >
          <div
            className={
              isBrightHome
                ? 'inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white border border-slate-200 shadow-xs text-[11px] font-mono font-bold uppercase tracking-[0.22em] text-slate-600'
                : 'inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/[0.05] border border-white/[0.11] text-[11px] font-mono font-semibold uppercase tracking-[0.22em] text-slate-300'
            }
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span>The Film</span>
            <span className={isBrightHome ? 'text-slate-300' : 'text-slate-500'}>•</span>
            <span className={isBrightHome ? 'text-blue-600' : 'text-cyan-300'}>
              {filmConfig.durationLabel}
            </span>
          </div>

          <h2
            className={`font-display text-4xl sm:text-5xl lg:text-[3.75rem] font-bold tracking-[-0.03em] leading-[1.05] ${
              isBrightHome ? 'text-slate-950' : 'text-white'
            }`}
          >
            {filmConfig.title}
          </h2>

          <p
            className={`text-base sm:text-xl font-normal leading-relaxed max-w-2xl mx-auto ${
              isBrightHome ? 'text-slate-600' : 'text-slate-300/90'
            }`}
          >
            We&rsquo;re here to help the best possible way we can &mdash;{' '}
            <span
              className={`font-semibold italic font-serif ${
                isBrightHome ? 'text-slate-950' : 'text-white'
              }`}
            >
              with integrity.
            </span>
          </p>
        </motion.div>

        {/* Widescreen Apple Cinema Stage */}
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.985 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-5xl mx-auto"
        >
          <div
            ref={frameRef}
            onMouseMove={() => {
              if (mode === 'playing' && !isPaused) scheduleHideControls();
            }}
            onMouseLeave={() => {
              if (mode === 'playing' && !isPaused) setControlsVisible(false);
            }}
            className={`group relative aspect-video w-full overflow-hidden rounded-[22px] sm:rounded-[30px] bg-slate-950 ${
              isBrightHome
                ? 'ring-1 ring-slate-900/10 shadow-[0_32px_90px_-24px_rgba(15,23,42,0.28),0_12px_30px_-12px_rgba(14,165,233,0.14)]'
                : 'ring-1 ring-white/[0.14] shadow-[0_40px_120px_-24px_rgba(0,0,0,0.92),0_0_80px_-20px_rgba(56,189,248,0.16)]'
            }`}
          >
            <video
              ref={videoRef}
              src={filmConfig.src}
              poster={filmConfig.poster}
              playsInline
              preload="metadata"
              muted={isMuted}
              onClick={togglePlayPause}
              onLoadedMetadata={(e) => {
                const d = e.currentTarget.duration;
                if (Number.isFinite(d) && d > 0) setDuration(d);
              }}
              onTimeUpdate={(e) => {
                setCurrentTime(e.currentTarget.currentTime);
              }}
              onEnded={() => {
                if (mode === 'playing') {
                  setMode('ended');
                  setIsPaused(true);
                  setControlsVisible(true);
                }
              }}
              className="h-full w-full object-cover cursor-pointer"
            />

            {/* PREVIEW STATE: Subtle cinema scrim + Apple Frosted-Glass Watch Pill */}
            {mode === 'preview' && (
              <div
                onClick={startFilmWithSound}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    startFilmWithSound();
                  }
                }}
                aria-label={`Watch the Capital Bridge Solutions film with sound (${filmConfig.durationLabel})`}
                className="absolute inset-0 flex flex-col items-center justify-center cursor-pointer bg-gradient-to-t from-slate-950/60 via-slate-950/10 to-transparent transition-colors duration-500 hover:bg-slate-950/20"
              >
                <div className="flex items-center gap-4 pl-2.5 pr-6 py-2.5 rounded-full bg-slate-950/55 hover:bg-slate-950/70 backdrop-blur-2xl border border-white/30 shadow-[0_20px_50px_rgba(0,0,0,0.42)] transition-all duration-300 group-hover:scale-[1.03]">
                  <span className="flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-full bg-white text-slate-950 shadow-lg">
                    <svg className="w-5 h-5 sm:w-6 sm:h-6 ml-0.5" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l11.02-6.86a1 1 0 0 0 0-1.7L9.52 4.29A1 1 0 0 0 8 5.14z" />
                    </svg>
                  </span>
                  <div className="text-left">
                    <div className="text-sm sm:text-base font-semibold tracking-tight text-white">
                      Watch the Film
                    </div>
                    <div className="text-[11px] sm:text-xs font-mono text-slate-200/90">
                      With Sound • {filmConfig.durationLabel}
                    </div>
                  </div>
                </div>

                <div className="absolute bottom-5 left-6 right-6 hidden sm:flex items-center justify-between text-[11px] font-mono tracking-wider text-white/90 drop-shadow">
                  <span>CAPITAL BRIDGE SOLUTIONS • CALIFORNIA &amp; 50 STATES</span>
                  <span>EROL SENEL, MORTGAGE BROKER • NMLS #252085</span>
                </div>
              </div>
            )}

            {/* ACTIVE PLAYBACK CONTROLS: Ultra-minimal frosted Apple cinema bar */}
            {mode === 'playing' && (
              <div
                className={`absolute inset-x-0 bottom-0 px-4 sm:px-6 pb-4 sm:pb-5 pt-12 bg-gradient-to-t from-black/75 via-black/30 to-transparent transition-opacity duration-300 ${
                  controlsVisible || isPaused ? 'opacity-100' : 'opacity-0 pointer-events-none'
                }`}
              >
                <div className="flex items-center gap-3 sm:gap-4 rounded-2xl bg-slate-950/60 backdrop-blur-xl border border-white/20 px-3.5 sm:px-4 py-2.5">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      togglePlayPause();
                    }}
                    aria-label={isPaused ? 'Play film' : 'Pause film'}
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors shrink-0"
                  >
                    {isPaused ? (
                      <svg className="w-4 h-4 ml-0.5" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l11.02-6.86a1 1 0 0 0 0-1.7L9.52 4.29A1 1 0 0 0 8 5.14z" />
                      </svg>
                    ) : (
                      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                        <rect x="6" y="5" width="4" height="14" rx="1" />
                        <rect x="14" y="5" width="4" height="14" rx="1" />
                      </svg>
                    )}
                  </button>

                  <div
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSeek(e);
                    }}
                    className="relative flex-1 h-6 flex items-center cursor-pointer group/scrub"
                  >
                    <div className="w-full h-1 group-hover/scrub:h-1.5 rounded-full bg-white/25 overflow-hidden transition-all">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-cyan-300 to-white"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                  </div>

                  <span className="text-[11px] sm:text-xs font-mono tabular-nums text-slate-100 shrink-0">
                    {formatTime(currentTime)} / {formatTime(duration)}
                  </span>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleMute();
                    }}
                    aria-label={isMuted ? 'Unmute film' : 'Mute film'}
                    className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-white/15 text-slate-200 hover:text-white transition-colors shrink-0"
                  >
                    {isMuted ? (
                      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                        <line x1="23" y1="9" x2="17" y2="15" />
                        <line x1="17" y1="9" x2="23" y2="15" />
                      </svg>
                    ) : (
                      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                        <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                        <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                      </svg>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFullscreen();
                    }}
                    aria-label="Fullscreen"
                    className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-white/15 text-slate-200 hover:text-white transition-colors shrink-0"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="15 3 21 3 21 9" />
                      <polyline points="9 21 3 21 3 15" />
                      <line x1="21" y1="3" x2="14" y2="10" />
                      <line x1="3" y1="21" x2="10" y2="14" />
                    </svg>
                  </button>
                </div>
              </div>
            )}

            {/* ENDED STATE: Graceful Post-Film Private Consultation Overlay */}
            {mode === 'ended' && (
              <div
                className={`absolute inset-0 flex flex-col items-center justify-center p-6 text-center backdrop-blur-md ${
                  isBrightHome ? 'bg-white/92 text-slate-950' : 'bg-[#03060E]/82 text-white'
                }`}
              >
                <div className="max-w-lg space-y-5">
                  <p
                    className={`text-xs font-mono font-bold uppercase tracking-[0.22em] ${
                      isBrightHome ? 'text-blue-600' : 'text-emerald-300'
                    }`}
                  >
                    Capital Bridge Solutions • NMLS #252085
                  </p>
                  <h3 className="font-display text-2xl sm:text-4xl font-bold tracking-tight">
                    {filmConfig.endHeadline}
                  </h3>
                  <p className={`text-sm sm:text-base ${isBrightHome ? 'text-slate-600' : 'text-slate-300'}`}>
                    Speak privately with Erol Senel or explore your exact numbers anonymously &mdash; zero credit pull.
                  </p>

                  <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                    <a
                      href="tel:+19493393555"
                      className={`inline-flex items-center gap-2 px-5 py-3 rounded-full text-sm font-bold shadow-lg transition-all ${
                        isBrightHome
                          ? 'bg-slate-950 hover:bg-slate-800 text-white'
                          : 'bg-white hover:bg-slate-100 text-slate-950'
                      }`}
                    >
                      <span>Call (949) 339-3555</span>
                    </a>
                    <Link
                      href={filmConfig.ctaHref}
                      className={`inline-flex items-center gap-2 px-5 py-3 rounded-full text-sm font-semibold transition-all ${
                        isBrightHome
                          ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-sm'
                          : 'bg-white/10 hover:bg-white/20 border border-white/20 text-white'
                      }`}
                    >
                      <span>{filmConfig.ctaLabel}</span>
                    </Link>
                    <button
                      type="button"
                      onClick={startFilmWithSound}
                      className={`inline-flex items-center gap-1.5 px-4 py-3 rounded-full text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                        isBrightHome
                          ? 'text-slate-600 hover:text-slate-950'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="1 4 1 10 7 10" />
                        <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
                      </svg>
                      <span>Watch Again</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Quiet Apple 3-Pillar Credibility Strip beneath the Cinema Frame */}
          <div
            className={`mt-10 sm:mt-12 pt-8 border-t grid sm:grid-cols-3 gap-6 sm:gap-8 text-center sm:text-left ${
              isBrightHome ? 'border-slate-200' : 'border-white/[0.09]'
            }`}
          >
            <div className="space-y-1.5">
              <div
                className={`text-sm font-bold tracking-tight ${
                  isBrightHome ? 'text-slate-950' : 'text-white'
                }`}
              >
                50+ Lending Partners
              </div>
              <p className={`text-xs sm:text-sm leading-relaxed ${isBrightHome ? 'text-slate-600' : 'text-slate-400'}`}>
                We shop institutional &amp; private lenders to protect your equity and preserve your low-rate 1st mortgage when possible.
              </p>
            </div>
            <div className="space-y-1.5">
              <div
                className={`text-sm font-bold tracking-tight ${
                  isBrightHome ? 'text-slate-950' : 'text-white'
                }`}
              >
                DSCR From 5.99% &bull; 7&ndash;10 Days
              </div>
              <p className={`text-xs sm:text-sm leading-relaxed ${isBrightHome ? 'text-slate-600' : 'text-slate-400'}`}>
                No W-2s or tax returns for investors, 0.75% points on loans over $450K, and fast California closings.
              </p>
            </div>
            <div className="space-y-1.5">
              <div
                className={`text-sm font-bold tracking-tight ${
                  isBrightHome ? 'text-slate-950' : 'text-white'
                }`}
              >
                Erol Senel &bull; NMLS #252085
              </div>
              <p className={`text-xs sm:text-sm leading-relaxed ${isBrightHome ? 'text-slate-600' : 'text-slate-400'}`}>
                Direct desk at{' '}
                <a
                  href="tel:+19493393555"
                  className={`hover:underline font-mono font-semibold ${
                    isBrightHome ? 'text-blue-700' : 'text-cyan-300'
                  }`}
                >
                  (949) 339-3555
                </a>{' '}
                &mdash; private, zero-pressure underwriting with integrity.
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
