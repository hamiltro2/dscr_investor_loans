'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';

export interface AppleBrandFilmSectionProps {
  /** 'home' shows balanced investor + homeowner CTAs; 'equity-rescue' focuses post-watch CTAs on Equity Rescue */
  variant?: 'home' | 'equity-rescue';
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
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);

  // 'preview' = silent ambient cinema loop behind Apple frosted-glass Play pill
  // 'playing' = full-sound cinema playback from 0:00 with sleek minimal controls
  // 'ended'   = graceful closing slate CTA overlay + Watch Again
  const [mode, setMode] = useState<'preview' | 'playing' | 'ended'>('preview');
  const [isPaused, setIsPaused] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(38);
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

  // Ensure silent ambient preview plays gently when scrolled into view
  useEffect(() => {
    const v = videoRef.current;
    if (!v || mode !== 'preview') return;
    v.muted = true;
    v.loop = true;
    const p = v.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        // Autoplay restricted by browser power saver — crisp poster stays cleanly visible
      });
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
        // Fallback if browser blocks unmuted play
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
        name: "What You've Built — Capital Bridge Solutions",
        description:
          "We're here to help the best possible way we can — with integrity. Capital Bridge Solutions shops 50+ lending partners to protect California home equity, keep low-rate first mortgages intact when possible, and fund DSCR investment properties. Erol Senel, Mortgage Broker, NMLS #252085.",
        thumbnailUrl: ['https://www.capitalbridgesolutions.com/videos/cbs-integrity-poster.jpg'],
        contentUrl: 'https://www.capitalbridgesolutions.com/videos/cbs-integrity-film.mp4',
        embedUrl: 'https://www.capitalbridgesolutions.com/#our-film',
        uploadDate: '2026-12-12T16:00:00-08:00',
        duration: 'PT38S',
        publisher: {
          '@type': 'Organization',
          name: 'Capital Bridge Solutions',
          logo: {
            '@type': 'ImageObject',
            url: 'https://www.capitalbridgesolutions.com/logo_transparent.png',
          },
        },
      }
    : null;

  return (
    <section
      id="our-film"
      className="relative overflow-hidden bg-[#03060E] text-white py-20 sm:py-28 lg:py-32 border-y border-white/[0.06]"
    >
      {videoSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(videoSchema) }}
        />
      )}

      {/* Subtle Apple TV+ ambient coastal cinema glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(62% 48% at 50% 46%, rgba(56, 189, 248, 0.10) 0%, rgba(251, 191, 36, 0.06) 38%, rgba(3, 6, 14, 0) 72%)',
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
          <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/[0.05] border border-white/[0.11] text-[11px] font-mono font-semibold uppercase tracking-[0.22em] text-slate-300">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            <span>The Film</span>
            <span className="text-slate-500">•</span>
            <span className="text-cyan-300">0:38</span>
          </div>

          <h2 className="font-display text-4xl sm:text-5xl lg:text-[3.75rem] font-semibold tracking-[-0.03em] leading-[1.05] text-white">
            What You&rsquo;ve Built.
          </h2>

          <p className="text-base sm:text-xl text-slate-300/90 font-normal leading-relaxed max-w-2xl mx-auto">
            We&rsquo;re here to help the best possible way we can &mdash;{' '}
            <span className="text-white font-medium italic font-serif">with integrity.</span>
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
            className="group relative aspect-video w-full overflow-hidden rounded-[22px] sm:rounded-[30px] bg-black ring-1 ring-white/[0.14] shadow-[0_40px_120px_-24px_rgba(0,0,0,0.92),0_0_80px_-20px_rgba(56,189,248,0.16)]"
          >
            <video
              ref={videoRef}
              src="/videos/cbs-integrity-film.mp4"
              poster="/videos/cbs-integrity-poster.jpg"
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
                aria-label="Watch the Capital Bridge Solutions film with sound (38 seconds)"
                className="absolute inset-0 flex flex-col items-center justify-center cursor-pointer bg-gradient-to-t from-black/75 via-black/20 to-black/15 transition-colors duration-500 hover:bg-black/25"
              >
                <div className="flex items-center gap-4 pl-2.5 pr-6 py-2.5 rounded-full bg-white/[0.14] hover:bg-white/[0.22] backdrop-blur-2xl border border-white/25 shadow-[0_20px_50px_rgba(0,0,0,0.55)] transition-all duration-300 group-hover:scale-[1.03]">
                  <span className="flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-full bg-white text-slate-950 shadow-lg">
                    <svg className="w-5 h-5 sm:w-6 sm:h-6 ml-0.5" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l11.02-6.86a1 1 0 0 0 0-1.7L9.52 4.29A1 1 0 0 0 8 5.14z" />
                    </svg>
                  </span>
                  <div className="text-left">
                    <div className="text-sm sm:text-base font-semibold tracking-tight text-white">
                      Watch the Film
                    </div>
                    <div className="text-[11px] sm:text-xs font-mono text-slate-200/85">
                      With Sound • 0:38
                    </div>
                  </div>
                </div>

                <div className="absolute bottom-5 left-6 right-6 hidden sm:flex items-center justify-between text-[11px] font-mono tracking-wider text-white/70">
                  <span>CAPITAL BRIDGE SOLUTIONS • CALIFORNIA</span>
                  <span>EROL SENEL, MORTGAGE BROKER • NMLS #252085</span>
                </div>
              </div>
            )}

            {/* ACTIVE PLAYBACK CONTROLS: Ultra-minimal frosted Apple cinema bar */}
            {mode === 'playing' && (
              <div
                className={`absolute inset-x-0 bottom-0 px-4 sm:px-6 pb-4 sm:pb-5 pt-12 bg-gradient-to-t from-black/80 via-black/35 to-transparent transition-opacity duration-300 ${
                  controlsVisible || isPaused ? 'opacity-100' : 'opacity-0 pointer-events-none'
                }`}
              >
                <div className="flex items-center gap-3 sm:gap-4 rounded-2xl bg-black/45 backdrop-blur-xl border border-white/15 px-3.5 sm:px-4 py-2.5">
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

                  {/* Interactive Scrub Timeline */}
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

                  <span className="text-[11px] sm:text-xs font-mono tabular-nums text-slate-200 shrink-0">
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
              <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-[#03060E]/82 backdrop-blur-md">
                <div className="max-w-lg space-y-5">
                  <p className="text-xs font-mono uppercase tracking-[0.22em] text-emerald-300">
                    Capital Bridge Solutions • NMLS #252085
                  </p>
                  <h3 className="font-display text-2xl sm:text-4xl font-semibold tracking-tight text-white">
                    Let&rsquo;s start by listening.
                  </h3>
                  <p className="text-sm sm:text-base text-slate-300">
                    Speak privately with Erol Senel or explore your exact numbers anonymously &mdash; zero credit pull.
                  </p>

                  <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                    <a
                      href="tel:+19493393555"
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white hover:bg-slate-100 text-slate-950 text-sm font-bold shadow-lg transition-all"
                    >
                      <span>Call (949) 339-3555</span>
                    </a>
                    <Link
                      href={variant === 'equity-rescue' ? '#simulator' : '/equity-rescue'}
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white text-sm font-semibold transition-all"
                    >
                      <span>{variant === 'equity-rescue' ? 'Run Your Numbers Below' : 'Explore Equity Rescue'}</span>
                    </Link>
                    <button
                      type="button"
                      onClick={startFilmWithSound}
                      className="inline-flex items-center gap-1.5 px-4 py-3 rounded-full text-slate-300 hover:text-white text-xs sm:text-sm font-medium transition-colors"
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
          <div className="mt-10 sm:mt-12 pt-8 border-t border-white/[0.09] grid sm:grid-cols-3 gap-6 sm:gap-8 text-center sm:text-left">
            <div className="space-y-1.5">
              <div className="text-sm font-semibold text-white tracking-tight">
                We Start by Listening
              </div>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                Private, direct California underwriting with zero pressure and zero third-party lead resale.
              </p>
            </div>
            <div className="space-y-1.5">
              <div className="text-sm font-semibold text-white tracking-tight">
                50+ Lending Partners
              </div>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                We shop institutional &amp; private lenders to protect your equity and keep your low-rate 1st mortgage when possible.
              </p>
            </div>
            <div className="space-y-1.5">
              <div className="text-sm font-semibold text-white tracking-tight">
                Erol Senel • NMLS #252085
              </div>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                Direct desk at <a href="tel:+19493393555" className="text-cyan-300 hover:underline font-mono">(949) 339-3555</a> &mdash; closing California &amp; nationwide deals in 7&ndash;10 business days.
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
