'use client';

import { useEffect, useId, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';

export interface AppleBrandFilmSectionProps {
  /**
   * 'home' = Bright Apple-white 3-story showcase defaulting to Film #2 ("Capital. Clarity. Confidence.")
   * 'equity-3pct' = Bright Apple-white 3-story showcase defaulting to Film #3 ("Keep Your Low-Rate 1st Mortgage.")
   * 'dscr-599' = Bright Apple-white 3-story showcase defaulting to Film #4 ("Zero Tax Returns. 5.99% DSCR.")
   * 'equity-rescue' = Warm obsidian 3-story showcase defaulting to Film #1 ("What You’ve Built.")
   */
  variant?: 'home' | 'equity-rescue' | 'equity-3pct' | 'dscr-599';
  /** Include VideoObject JSON-LD schema for Google Search rich video indexing */
  includeSchema?: boolean;
}

type FilmId = 'brand' | 'equity-3pct' | 'dscr-599' | 'integrity';

interface FilmItem {
  id: FilmId;
  category: string;
  src: string;
  poster: string;
  posterAlt: string;
  defaultDuration: number;
  durationLabel: string;
  isoDuration: string;
  title: string;
  shortTitle: string;
  dockSummary: string;
  endHeadline: string;
  ctaHref: string;
  ctaLabel: string;
  embedUrl: string;
  schemaName: string;
  schemaDesc: string;
  transcript: string;
}

const FILMS: Record<FilmId, FilmItem> = {
  brand: {
    id: 'brand',
    category: 'Brand Film',
    src: '/videos/cbs-bright-momentum-film.mp4',
    poster: '/videos/cbs-bright-momentum-poster.jpg',
    posterAlt: 'Mortgage advisor and homeowner reviewing financing options in a sunlit California office',
    defaultDuration: 31.5,
    durationLabel: '0:31',
    isoDuration: 'PT32S',
    title: 'Capital. Clarity. Confidence.',
    shortTitle: 'Capital. Clarity. Confidence.',
    dockSummary: '50+ lenders • Equity & DSCR • 7–10 days',
    endHeadline: 'Ready for your next move?',
    ctaHref: '/calculators/dscr',
    ctaLabel: 'Run DSCR / Equity Numbers',
    embedUrl: 'https://www.capitalbridgesolutions.com/#our-film',
    schemaName: 'Capital. Clarity. Confidence. — Capital Bridge Solutions',
    schemaDesc:
      'Your next move starts with the right capital. Capital Bridge Solutions shops 50+ lending partners to protect California home equity, preserve low-rate mortgages when possible, and fund DSCR investor loans from 5.99% in 7–10 business days — with integrity. Erol Senel, Mortgage Broker, NMLS #252085.',
    transcript:
      'Your next move starts with the right capital. At Capital Bridge Solutions, we shop 50+ lending partners so you can move forward with clarity and confidence. Protect the home equity you worked years to build and keep a low-rate first mortgage when possible — or scale investment properties with DSCR loans from 5.99%, closing in 7–10 business days. Capital Bridge Solutions — here to help the best possible way we can, with integrity.',
  },
  'equity-3pct': {
    id: 'equity-3pct',
    category: 'Homeowners',
    src: '/videos/cbs-equity-3pct-film.mp4',
    poster: '/videos/cbs-equity-3pct-poster.jpg',
    posterAlt: 'California couple smiling together outside their neighborhood stucco home',
    defaultDuration: 31.5,
    durationLabel: '0:31',
    isoDuration: 'PT32S',
    title: 'Keep Your Low-Rate 1st Mortgage.',
    shortTitle: 'Keep Your Low-Rate 1st Mortgage.',
    dockSummary: 'Optional 12-mo reserve • Zero credit pull',
    endHeadline: 'Protect the home you built.',
    ctaHref: '/equity-rescue',
    ctaLabel: 'Explore Equity Protection',
    embedUrl: 'https://www.capitalbridgesolutions.com/equity-rescue#our-film',
    schemaName: 'Keep Your Low-Rate 1st Mortgage — Capital Bridge Solutions',
    schemaDesc:
      'Hit a rough patch? You do not have to sell at a discount — keep your low-interest-rate first mortgage. Capital Bridge Solutions shops 50+ lending partners for standalone 2nd-position equity options with an optional 12-month payment reserve, closing in 7–10 business days with zero credit pull to review. Erol Senel, NMLS #252085.',
    transcript:
      'Hit a rough patch? Lowball cash buyers want your home at a discount. You do not have to sell — keep your low-interest-rate first mortgage. Capital Bridge Solutions shops 50+ lending partners for standalone second-position equity options, with an optional 12-month payment reserve. Close in 7–10 business days, with zero credit pull to see your numbers. Capital Bridge Solutions — here to help, with integrity.',
  },
  'dscr-599': {
    id: 'dscr-599',
    category: 'Self-Employed & Investors',
    src: '/videos/cbs-dscr-599-film.mp4',
    poster: '/videos/cbs-dscr-599-poster.jpg',
    posterAlt: 'Self-employed business owner reviewing rental cashflow figures with a mortgage broker',
    defaultDuration: 32.0,
    durationLabel: '0:32',
    isoDuration: 'PT32S',
    title: 'Zero Tax Returns. 5.99% DSCR.',
    shortTitle: 'Zero Tax Returns. 5.99% DSCR.',
    dockSummary: 'Qualify on rent • 0.75% pts over $450K',
    endHeadline: 'Built for people who build.',
    ctaHref: '/calculators/dscr',
    ctaLabel: 'Calculate Your 5.99% DSCR',
    embedUrl: 'https://www.capitalbridgesolutions.com/calculators/dscr#our-film',
    schemaName: 'Zero Tax Returns. 5.99% DSCR — Capital Bridge Solutions',
    schemaDesc:
      'Self-employed? Capital Bridge Solutions DSCR rental loans qualify on property rent with zero tax returns required. Rates start at 5.99%, 0.75% points on loans over $450K, 50+ lenders shopped, closing in 7–10 business days — built for people who build, with integrity. Erol Senel, NMLS #252085.',
    transcript:
      'Self-employed? You work hard and write off expenses legally — then traditional banks penalize you. Capital Bridge Solutions DSCR rental loans qualify on property rent, with zero tax returns required. Rates start at 5.99%, 0.75% points on loans over $450K, across 50+ lenders, closing in 7–10 business days. Capital Bridge Solutions — built for people who build, with integrity.',
  },
  integrity: {
    id: 'integrity',
    category: 'Our Promise',
    src: '/videos/cbs-integrity-film.mp4',
    poster: '/videos/cbs-integrity-poster.jpg',
    posterAlt: 'California homeowner in a quiet moment of clarity reviewing equity options',
    defaultDuration: 38.0,
    durationLabel: '0:38',
    isoDuration: 'PT38S',
    title: 'What You’ve Built.',
    shortTitle: 'What You’ve Built.',
    dockSummary: 'Private underwriting • Listening first',
    endHeadline: 'Let’s start by listening.',
    ctaHref: '#simulator',
    ctaLabel: 'Run Your Numbers Below',
    embedUrl: 'https://www.capitalbridgesolutions.com/equity-rescue#our-film',
    schemaName: "What You've Built — Capital Bridge Solutions",
    schemaDesc:
      "We're here to help the best possible way we can — with integrity. Capital Bridge Solutions shops 50+ lending partners to protect California home equity, keep low-rate first mortgages intact when possible, and fund DSCR investment properties. Erol Senel, Mortgage Broker, NMLS #252085.",
    transcript:
      'You worked years to build your equity. When life gets complicated, you deserve straight answers — not pressure or lowball offers. At Capital Bridge Solutions, we start by listening, shopping 50+ lending partners to protect what you built and keep a low-rate first mortgage intact when possible. We are here to help the best possible way we can — with integrity.',
  },
};

const PLAYLISTS: Record<NonNullable<AppleBrandFilmSectionProps['variant']>, FilmId[]> = {
  home: ['brand', 'equity-3pct', 'dscr-599'],
  'equity-3pct': ['equity-3pct', 'integrity', 'brand'],
  'dscr-599': ['dscr-599', 'brand', 'equity-3pct'],
  'equity-rescue': ['integrity', 'equity-3pct', 'brand'],
};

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
  const isBright = variant !== 'equity-rescue';
  const playlistIds = PLAYLISTS[variant] || PLAYLISTS.home;
  const playlist = playlistIds.map((id) => FILMS[id]);

  const baseId = useId();
  const [activeId, setActiveId] = useState<FilmId>(playlistIds[0]);
  const activeIndex = Math.max(0, playlist.findIndex((f) => f.id === activeId));
  const activeFilm = playlist[activeIndex] || playlist[0];
  const nextFilm = playlist[(activeIndex + 1) % playlist.length];

  // Contextual CTA override so county / calculator pages jump right to their local action
  const resolvedCtaHref =
    variant === 'equity-3pct' && activeFilm.id === 'equity-3pct'
      ? '#simulator'
      : variant === 'dscr-599' && activeFilm.id === 'dscr-599'
      ? '/get-started'
      : activeFilm.ctaHref;
  const resolvedCtaLabel =
    variant === 'equity-3pct' && activeFilm.id === 'equity-3pct'
      ? 'Run Your Equity Numbers'
      : variant === 'dscr-599' && activeFilm.id === 'dscr-599'
      ? 'Check Your 5.99% DSCR Rate'
      : activeFilm.ctaLabel;

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const autoPlayNextRef = useRef(false);

  const [mode, setMode] = useState<'preview' | 'playing' | 'ended'>('preview');
  const [isPaused, setIsPaused] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState<number>(activeFilm.defaultDuration);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const scheduleHideControls = () => {
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    setControlsVisible(true);
    hideTimerRef.current = setTimeout(() => {
      setControlsVisible(false);
    }, 2800);
  };

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setPrefersReducedMotion(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    return () => {
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    };
  }, []);

  // Sync video playback when switching active film or entering preview mode
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    setCurrentTime(0);
    setDuration(activeFilm.defaultDuration);

    if (autoPlayNextRef.current) {
      autoPlayNextRef.current = false;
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
      return;
    }

    if (mode === 'preview') {
      if (prefersReducedMotion) {
        v.pause();
        v.muted = true;
        return;
      }
      v.muted = true;
      v.loop = true;
      const p = v.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {});
      }
    }
  }, [activeFilm.id, activeFilm.defaultDuration, mode, prefersReducedMotion]);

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

  const selectFilm = (targetId: FilmId, playImmediately = true) => {
    if (targetId === activeId) {
      if (playImmediately) startFilmWithSound();
      return;
    }
    autoPlayNextRef.current = playImmediately;
    setActiveId(targetId);
    if (!playImmediately) {
      setMode('preview');
      setIsPaused(false);
      setIsMuted(true);
    }
    // Keep the cinema stage visible if the visitor clicked a dock card after scrolling down
    const frame = frameRef.current;
    if (frame && typeof window !== 'undefined') {
      const rect = frame.getBoundingClientRect();
      if (rect.top < 64 || rect.bottom > window.innerHeight + 120) {
        frame.scrollIntoView({
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
          block: 'center',
        });
      }
    }
  };

  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % playlist.length;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + playlist.length) % playlist.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = playlist.length - 1;

    if (nextIdx !== null) {
      e.preventDefault();
      tabRefs.current[nextIdx]?.focus();
    }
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
        '@graph': playlist.map((film) => ({
          '@type': 'VideoObject',
          name: film.schemaName,
          description: film.schemaDesc,
          thumbnailUrl: [`https://www.capitalbridgesolutions.com${film.poster}`],
          contentUrl: `https://www.capitalbridgesolutions.com${film.src}`,
          embedUrl: film.embedUrl,
          uploadDate: '2026-12-18T18:30:00-08:00',
          duration: film.isoDuration,
          publisher: {
            '@type': 'Organization',
            name: 'Capital Bridge Solutions',
            logo: {
              '@type': 'ImageObject',
              url: 'https://www.capitalbridgesolutions.com/Capital_Bridge_solutions_Logo_Cropped.png',
            },
          },
        })),
      }
    : null;

  return (
    <section
      id="our-film"
      className={
        isBright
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
          background: isBright
            ? 'radial-gradient(64% 52% at 50% 42%, rgba(14, 165, 233, 0.08) 0%, rgba(16, 185, 129, 0.05) 40%, rgba(255, 255, 255, 0) 75%)'
            : 'radial-gradient(62% 48% at 50% 44%, rgba(56, 189, 248, 0.10) 0%, rgba(251, 191, 36, 0.06) 38%, rgba(3, 6, 14, 0) 72%)',
        }}
      />

      <div className="container relative z-10 px-4">
        {/* Minimal Apple Editorial Header */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-3xl mx-auto text-center space-y-4 mb-10 sm:mb-12"
        >
          <div
            className={
              isBright
                ? 'inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white border border-slate-200 shadow-xs text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-slate-600'
                : 'inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/[0.05] border border-white/[0.11] text-[11px] font-mono font-semibold uppercase tracking-[0.2em] text-slate-300'
            }
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span>The Films</span>
            <span className={isBright ? 'text-slate-300' : 'text-slate-500'}>•</span>
            <span className={isBright ? 'text-blue-600' : 'text-cyan-300'}>
              {activeFilm.category} • {activeFilm.durationLabel}
            </span>
          </div>

          <AnimatePresence mode="wait">
            <motion.h2
              key={activeFilm.id}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className={`font-display text-4xl sm:text-5xl lg:text-[3.55rem] font-bold tracking-[-0.03em] leading-[1.06] ${
                isBright ? 'text-slate-950' : 'text-white'
              }`}
            >
              {activeFilm.title}
            </motion.h2>
          </AnimatePresence>

          <p
            className={`text-base sm:text-xl font-normal leading-relaxed max-w-2xl mx-auto ${
              isBright ? 'text-slate-600' : 'text-slate-300/90'
            }`}
          >
            We&rsquo;re here to help the best possible way we can &mdash;{' '}
            <span
              className={`font-semibold italic font-serif ${
                isBright ? 'text-slate-950' : 'text-white'
              }`}
            >
              with integrity.
            </span>
          </p>
        </motion.div>

        {/* Widescreen Apple Feature Cinema Stage */}
        <motion.div
          initial={{ opacity: 0, y: 22, scale: 0.99 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-5xl mx-auto"
        >
          <div
            ref={frameRef}
            role="tabpanel"
            id={`${baseId}-panel`}
            aria-labelledby={`${baseId}-tab-${activeFilm.id}`}
            onMouseMove={() => {
              if (mode === 'playing' && !isPaused) scheduleHideControls();
            }}
            onMouseLeave={() => {
              if (mode === 'playing' && !isPaused) setControlsVisible(false);
            }}
            className={`group relative aspect-video w-full overflow-hidden rounded-[22px] sm:rounded-[30px] bg-slate-950 ${
              isBright
                ? 'ring-1 ring-slate-900/10 shadow-[0_32px_90px_-24px_rgba(15,23,42,0.28),0_12px_30px_-12px_rgba(14,165,233,0.14)]'
                : 'ring-1 ring-white/[0.14] shadow-[0_40px_120px_-24px_rgba(0,0,0,0.92),0_0_80px_-20px_rgba(56,189,248,0.16)]'
            }`}
          >
            <video
              key={activeFilm.src}
              ref={videoRef}
              src={activeFilm.src}
              poster={activeFilm.poster}
              width={1280}
              height={720}
              playsInline
              preload="metadata"
              muted={isMuted}
              {...({ loading: 'lazy' } as Record<string, string>)}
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
              <button
                type="button"
                onClick={startFilmWithSound}
                aria-label={`Watch ${activeFilm.title} with sound (${activeFilm.durationLabel})`}
                className="absolute inset-0 w-full h-full flex flex-col items-center justify-center cursor-pointer bg-gradient-to-t from-slate-950/60 via-slate-950/10 to-transparent transition-colors duration-500 hover:bg-slate-950/20 focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-cyan-400"
              >
                <div className="flex items-center gap-4 pl-2.5 pr-6 py-2.5 rounded-full bg-slate-950/55 hover:bg-slate-950/70 backdrop-blur-2xl border border-white/30 shadow-[0_20px_50px_rgba(0,0,0,0.42)] transition-all duration-300 group-hover:scale-[1.03]">
                  <span className="flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-full bg-white text-slate-950 shadow-lg">
                    <svg aria-hidden="true" className="w-5 h-5 sm:w-6 sm:h-6 ml-0.5" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l11.02-6.86a1 1 0 0 0 0-1.7L9.52 4.29A1 1 0 0 0 8 5.14z" />
                    </svg>
                  </span>
                  <div className="text-left">
                    <div className="text-sm sm:text-base font-semibold tracking-tight text-white">
                      Watch the Film
                    </div>
                    <div className="text-[11px] sm:text-xs font-mono text-slate-200/90">
                      With Sound • {activeFilm.durationLabel}
                    </div>
                  </div>
                </div>

                <div className="absolute bottom-5 left-6 right-6 hidden sm:flex items-center justify-between text-[11px] font-mono tracking-wider text-white/90 drop-shadow">
                  <span>CAPITAL BRIDGE SOLUTIONS • CALIFORNIA &amp; 50 STATES</span>
                  <span>EROL SENEL, MORTGAGE BROKER • NMLS #252085</span>
                </div>
              </button>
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
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
                  >
                    {isPaused ? (
                      <svg aria-hidden="true" className="w-4 h-4 ml-0.5" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l11.02-6.86a1 1 0 0 0 0-1.7L9.52 4.29A1 1 0 0 0 8 5.14z" />
                      </svg>
                    ) : (
                      <svg aria-hidden="true" className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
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
                    className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-white/15 text-slate-200 hover:text-white transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
                  >
                    {isMuted ? (
                      <svg aria-hidden="true" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                        <line x1="23" y1="9" x2="17" y2="15" />
                        <line x1="17" y1="9" x2="23" y2="15" />
                      </svg>
                    ) : (
                      <svg aria-hidden="true" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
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
                    className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-white/15 text-slate-200 hover:text-white transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
                  >
                    <svg aria-hidden="true" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="15 3 21 3 21 9" />
                      <polyline points="9 21 3 21 3 15" />
                      <line x1="21" y1="3" x2="14" y2="10" />
                      <line x1="3" y1="21" x2="10" y2="14" />
                    </svg>
                  </button>
                </div>
              </div>
            )}

            {/* ENDED STATE: Consultation CTA + Sleek "Watch Next Film" Binge Pill */}
            {mode === 'ended' && (
              <div
                className={`absolute inset-0 flex flex-col items-center justify-center p-6 text-center backdrop-blur-md ${
                  isBright ? 'bg-white/92 text-slate-950' : 'bg-[#03060E]/86 text-white'
                }`}
              >
                <div className="max-w-xl space-y-5">
                  <p
                    className={`text-xs font-mono font-bold uppercase tracking-[0.22em] ${
                      isBright ? 'text-blue-600' : 'text-emerald-300'
                    }`}
                  >
                    Capital Bridge Solutions • NMLS #252085
                  </p>
                  <h3 className="font-display text-2xl sm:text-4xl font-bold tracking-tight">
                    {activeFilm.endHeadline}
                  </h3>
                  <p className={`text-sm sm:text-base ${isBright ? 'text-slate-600' : 'text-slate-300'}`}>
                    Speak privately with Erol Senel or explore your exact numbers anonymously &mdash; zero credit pull.
                  </p>

                  <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                    <a
                      href="tel:+19493393555"
                      className={`inline-flex items-center gap-2 px-5 py-3 rounded-full text-sm font-bold shadow-lg transition-all ${
                        isBright
                          ? 'bg-slate-950 hover:bg-slate-800 text-white'
                          : 'bg-white hover:bg-slate-100 text-slate-950'
                      }`}
                    >
                      <span>Call (949) 339-3555</span>
                    </a>
                    <Link
                      href={resolvedCtaHref}
                      className={`inline-flex items-center gap-2 px-5 py-3 rounded-full text-sm font-semibold transition-all ${
                        isBright
                          ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-sm'
                          : 'bg-white/10 hover:bg-white/20 border border-white/20 text-white'
                      }`}
                    >
                      <span>{resolvedCtaLabel}</span>
                    </Link>
                    {nextFilm && nextFilm.id !== activeFilm.id && (
                      <button
                        type="button"
                        onClick={() => selectFilm(nextFilm.id, true)}
                        className={`inline-flex items-center gap-1.5 px-4 py-3 rounded-full text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                          isBright
                            ? 'bg-slate-100 hover:bg-slate-200 text-slate-900'
                            : 'bg-white/[0.08] hover:bg-white/[0.16] text-cyan-200'
                        }`}
                      >
                        <span>Up Next: {nextFilm.shortTitle}</span>
                        <span aria-hidden="true">&rarr;</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={startFilmWithSound}
                      className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                        isBright
                          ? 'text-slate-600 hover:text-slate-950'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      <svg aria-hidden="true" className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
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

          {/* APPLE 3-STORY DOCK: Single-row swipe rail on mobile, symmetric 3-up strip on desktop */}
          <div className="mt-6 sm:mt-8">
            <div className="flex items-center justify-between mb-3 px-0.5">
              <span
                className={`text-[11px] font-mono font-bold uppercase tracking-[0.2em] ${
                  isBright ? 'text-slate-500' : 'text-slate-400'
                }`}
              >
                Choose a Film ({playlist.length} Stories)
              </span>
              <span
                className={`text-[11px] font-mono hidden sm:inline ${
                  isBright ? 'text-slate-400' : 'text-slate-500'
                }`}
              >
                Click any story to play with sound
              </span>
            </div>

            <div
              role="tablist"
              aria-label="Capital Bridge Solutions brand films"
              className="flex md:grid md:grid-cols-3 gap-3.5 sm:gap-4 overflow-x-auto md:overflow-visible snap-x snap-proximity pb-2 md:pb-0 -mx-4 px-4 md:mx-0 md:px-0"
            >
              {playlist.map((film, idx) => {
                const isSelected = film.id === activeFilm.id;
                return (
                  <button
                    key={film.id}
                    ref={(el) => {
                      tabRefs.current[idx] = el;
                    }}
                    id={`${baseId}-tab-${film.id}`}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    tabIndex={isSelected ? 0 : -1}
                    onClick={() => selectFilm(film.id, true)}
                    onKeyDown={(e) => handleTabKeyDown(e, idx)}
                    className={`group/card relative shrink-0 w-[78vw] sm:w-[320px] md:w-auto snap-start text-left rounded-2xl overflow-hidden transition-all duration-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 ${
                      isBright
                        ? isSelected
                          ? 'bg-white border border-blue-600/35 border-t-[3px] border-t-blue-600 shadow-[0_14px_34px_-12px_rgba(37,99,235,0.25)] focus-visible:outline-blue-600'
                          : 'bg-white/75 hover:bg-white border border-slate-200/90 border-t-[3px] border-t-transparent hover:border-slate-300 shadow-xs focus-visible:outline-blue-600'
                        : isSelected
                        ? 'bg-white/[0.08] border border-cyan-400/40 border-t-[3px] border-t-cyan-400 shadow-[0_16px_36px_-14px_rgba(34,211,238,0.28)] focus-visible:outline-cyan-300'
                        : 'bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.09] border-t-[3px] border-t-transparent hover:border-white/[0.18] focus-visible:outline-cyan-300'
                    }`}
                  >
                    {/* Crisp 16:9 Poster Thumbnail */}
                    <div className="relative aspect-video w-full overflow-hidden bg-slate-900">
                      <img
                        src={film.poster}
                        alt={film.posterAlt}
                        width={640}
                        height={360}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover/card:scale-[1.04]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-slate-950/10 to-transparent" />

                      {/* Duration Badge */}
                      <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full bg-slate-950/75 backdrop-blur-md text-[10px] font-mono font-semibold text-white">
                        {film.durationLabel}
                      </span>

                      {/* Active / Play Indicator Pill */}
                      <div className="absolute bottom-2.5 left-2.5 flex items-center gap-1.5">
                        {isSelected ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/95 text-slate-950 text-[10px] font-mono font-bold uppercase tracking-wider shadow-sm">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            <span>{mode === 'playing' && !isPaused ? 'Now Playing' : 'Selected'}</span>
                          </span>
                        ) : (
                          <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-slate-950 shadow-sm transition-transform duration-300 group-hover/card:scale-110">
                            <svg aria-hidden="true" className="w-3.5 h-3.5 ml-0.5" viewBox="0 0 24 24" fill="currentColor">
                              <path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l11.02-6.86a1 1 0 0 0 0-1.7L9.52 4.29A1 1 0 0 0 8 5.14z" />
                            </svg>
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Minimal Apple Story Metadata */}
                    <div className="p-3.5 sm:p-4 space-y-1">
                      <div
                        className={`text-[10px] font-mono font-bold uppercase tracking-[0.16em] ${
                          isSelected
                            ? isBright
                              ? 'text-blue-600'
                              : 'text-cyan-300'
                            : isBright
                            ? 'text-slate-500'
                            : 'text-slate-400'
                        }`}
                      >
                        {film.category}
                      </div>
                      <div
                        className={`font-display text-sm sm:text-[15px] font-bold tracking-tight leading-snug ${
                          isBright ? 'text-slate-950' : 'text-white'
                        }`}
                      >
                        {film.shortTitle}
                      </div>
                      <p
                        className={`text-xs leading-relaxed ${
                          isBright ? 'text-slate-600' : 'text-slate-400'
                        }`}
                      >
                        {film.dockSummary}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Quiet Accessible Film Transcript Disclosure (WCAG 1.2.1 + SEO/AEO crawlable) */}
            <details className="mt-4 text-center">
              <summary
                className={`inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer select-none transition-colors ${
                  isBright
                    ? 'text-slate-500 hover:text-slate-800'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <span>Read transcript for &ldquo;{activeFilm.shortTitle}&rdquo;</span>
              </summary>
              <p
                className={`mt-2.5 max-w-2xl mx-auto text-xs sm:text-sm leading-relaxed rounded-xl px-4 py-3 text-left ${
                  isBright
                    ? 'bg-white/90 border border-slate-200 text-slate-600'
                    : 'bg-white/[0.04] border border-white/10 text-slate-300'
                }`}
              >
                {activeFilm.transcript}
              </p>
            </details>
          </div>

          {/* Quiet Apple 3-Pillar Credibility Strip beneath the Showcase */}
          <div
            className={`mt-10 sm:mt-12 pt-8 border-t grid sm:grid-cols-3 gap-6 sm:gap-8 text-center sm:text-left ${
              isBright ? 'border-slate-200' : 'border-white/[0.09]'
            }`}
          >
            <div className="space-y-1.5">
              <div
                className={`text-sm font-bold tracking-tight ${
                  isBright ? 'text-slate-950' : 'text-white'
                }`}
              >
                50+ Lending Partners
              </div>
              <p className={`text-xs sm:text-sm leading-relaxed ${isBright ? 'text-slate-600' : 'text-slate-400'}`}>
                We shop institutional &amp; private lenders to protect your equity and keep your low-rate 1st mortgage intact when possible.
              </p>
            </div>
            <div className="space-y-1.5">
              <div
                className={`text-sm font-bold tracking-tight ${
                  isBright ? 'text-slate-950' : 'text-white'
                }`}
              >
                DSCR From 5.99% &bull; 7&ndash;10 Days
              </div>
              <p className={`text-xs sm:text-sm leading-relaxed ${isBright ? 'text-slate-600' : 'text-slate-400'}`}>
                No W-2s or tax returns for investors, 0.75% points on loans over $450K, and fast California closings.
              </p>
            </div>
            <div className="space-y-1.5">
              <div
                className={`text-sm font-bold tracking-tight ${
                  isBright ? 'text-slate-950' : 'text-white'
                }`}
              >
                Erol Senel &bull; NMLS #252085
              </div>
              <p className={`text-xs sm:text-sm leading-relaxed ${isBright ? 'text-slate-600' : 'text-slate-400'}`}>
                Direct desk at{' '}
                <a
                  href="tel:+19493393555"
                  className={`hover:underline font-mono font-semibold ${
                    isBright ? 'text-blue-700' : 'text-cyan-300'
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
