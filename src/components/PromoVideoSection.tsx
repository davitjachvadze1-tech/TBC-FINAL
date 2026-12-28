import React, { useEffect, useRef, useState } from 'react';
import {
  Loader2,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { SectionHeaderMotif } from './DesignPrimitives';

const VIDEO_SRC = '/assets/media/smart-timetable-promo.mp4';
const POSTER_SRC = '/assets/media/smart-timetable-poster.jpg';

interface VideoChapter {
  time: number;
  label: string;
  title: string;
  desc: string;
}

const CHAPTERS: VideoChapter[] = [
  {
    time: 0,
    label: '00:00',
    title: 'ქაოსიდან წესრიგამდე',
    desc: '162 გაკვეთილი კვირაში და ერთი გაცდენის გავლენა განრიგზე',
  },
  {
    time: 11,
    label: '00:11',
    title: 'გადატანა კონფლიქტის გარეშე',
    desc: 'გაკვეთილების სწრაფი გადაადგილება Drag-and-Drop რედაქტორში',
  },
  {
    time: 15,
    label: '00:15',
    title: 'შემცვლელის შერჩევა წამებში',
    desc: 'კანდიდატების ავტომატური შეფასება ქულებით და ერთი კლიკით დამტკიცება',
  },
  {
    time: 20,
    label: '00:20',
    title: 'მყისიერი შეტყობინებები',
    desc: 'WhatsApp, SMS და Push განახლებები მშობლებისა და პედაგოგებისთვის',
  },
  {
    time: 23,
    label: '00:23',
    title: 'ცხრილი ყოველთვის ხელთ',
    desc: 'მობილური დღის ხედი, PDF, Excel და Google Calendar ექსპორტი',
  },
];

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const total = Math.floor(sec);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

export const PromoVideoSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const progressFillRef = useRef<HTMLDivElement | null>(null);
  const timeTextRef = useRef<HTMLSpanElement | null>(null);
  const sliderRef = useRef<HTMLDivElement | null>(null);
  const durationRef = useRef<number>(32);
  const activeChapterRef = useRef<number>(0);

  const [isPlaying, setIsPlaying] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [activeChapterIndex, setActiveChapterIndex] = useState(0);
  const [shouldLoad, setShouldLoad] = useState(false);
  const didPrimeLoadRef = useRef(false);

  // Start pre-buffering the lightweight 2.7MB video smoothly before user reaches this section
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setShouldLoad(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin: '700px 0px' },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Trigger a single smooth preload when video source becomes active
  useEffect(() => {
    if (!shouldLoad || didPrimeLoadRef.current) return;
    const video = videoRef.current;
    if (!video) return;
    didPrimeLoadRef.current = true;
    video.preload = 'auto';
    video.load();
  }, [shouldLoad]);

  // Pause automatically if scrolled completely out of view so CPU/audio stay clean
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const video = videoRef.current;
        if (video && !video.paused && !entries[0]?.isIntersecting) {
          video.pause();
        }
      },
      { threshold: 0.05 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const syncUiRefs = (time: number) => {
    const dur = durationRef.current || 32;
    const ratio = dur > 0 ? Math.min(1, Math.max(0, time / dur)) : 0;

    if (progressFillRef.current) {
      progressFillRef.current.style.transform = `scaleX(${ratio})`;
    }
    if (timeTextRef.current) {
      timeTextRef.current.textContent = `${formatTime(time)} / ${formatTime(dur)}`;
    }
    if (sliderRef.current) {
      sliderRef.current.setAttribute('aria-valuenow', String(Math.round(time)));
    }

    let nextIdx = 0;
    for (let i = 0; i < CHAPTERS.length; i++) {
      if (time >= CHAPTERS[i].time) nextIdx = i;
    }
    if (nextIdx !== activeChapterRef.current) {
      activeChapterRef.current = nextIdx;
      setActiveChapterIndex(nextIdx);
    }
  };

  const playVideoSafely = (video: HTMLVideoElement, preferredMuted: boolean) => {
    setVideoError(false);
    video.muted = preferredMuted;
    const p = video.play();
    if (p && typeof p.catch === 'function') {
      p.catch((err: unknown) => {
        const name = (err as { name?: string } | null)?.name;
        if (name === 'NotAllowedError' && !preferredMuted) {
          video.muted = true;
          setIsMuted(true);
          video.play().catch(() => {});
        } else if (name !== 'AbortError') {
          setVideoError(true);
        }
      });
    }
  };

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (!shouldLoad) {
      setShouldLoad(true);
      didPrimeLoadRef.current = true;
      video.src = VIDEO_SRC;
      video.preload = 'auto';
      video.load();
    }
    if (video.paused) {
      playVideoSafely(video, isMuted);
    } else {
      video.pause();
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !isMuted;
    video.muted = nextMuted;
    setIsMuted(nextMuted);
    if (!nextMuted && video.paused) {
      playVideoSafely(video, false);
    }
  };

  const handleSeekToChapter = (time: number) => {
    const video = videoRef.current;
    if (!video) return;
    if (!shouldLoad) {
      setShouldLoad(true);
      didPrimeLoadRef.current = true;
      video.src = VIDEO_SRC;
      video.preload = 'auto';
      video.load();
    }
    video.currentTime = time;
    syncUiRefs(time);
    playVideoSafely(video, isMuted);
  };

  const handleScrub = (e: React.MouseEvent<HTMLDivElement>) => {
    const video = videoRef.current;
    if (!video || !durationRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const target = ratio * durationRef.current;
    video.currentTime = target;
    syncUiRefs(target);
  };

  return (
    <section
      id="video"
      ref={sectionRef}
      className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-12 sm:py-24 border-t border-[#E1DAF2]/80 dark:border-[#8B5CF6]/18 overflow-x-clip"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-12 items-center">
        {/* Left: Lightweight Vertical Phone Showcase Frame (9:16) */}
        <div className="lg:col-span-5 flex items-center justify-center relative">
          {/* Pure radial-gradient ambient glow (zero GPU blur-filter overhead) */}
          <div
            className="pointer-events-none absolute -inset-4 sm:-inset-12 opacity-50 dark:opacity-70"
            style={{
              background:
                'radial-gradient(circle at 50% 50%, rgba(139,92,246,0.42) 0%, rgba(168,85,247,0.14) 44%, transparent 72%)',
            }}
            aria-hidden="true"
          />

          <div className="relative w-full max-w-[260px] min-[380px]:max-w-[295px] sm:max-w-[330px] mx-auto rounded-[28px] sm:rounded-[32px] p-1.5 sm:p-2.5 bg-gradient-to-b from-[#2B1B52] via-[#140D28] to-[#090714] border border-[#8B5CF6]/45 shadow-[0_22px_54px_rgba(20,13,42,0.34)] dark:shadow-[0_26px_64px_rgba(4,2,12,0.72)]">
            <div
              className="pointer-events-none absolute top-3 sm:top-4 left-1/2 -translate-x-1/2 z-20 w-14 sm:w-16 h-1.5 rounded-full bg-black/60"
              aria-hidden="true"
            />

            <div className="relative aspect-[9/16] w-full rounded-[22px] sm:rounded-[24px] overflow-hidden bg-[#090714]">
              <video
                ref={videoRef}
                poster={POSTER_SRC}
                playsInline
                disablePictureInPicture
                loop
                muted={isMuted}
                preload={shouldLoad ? 'auto' : 'none'}
                onClick={togglePlay}
                onPlay={() => {
                  setIsPlaying(true);
                  setHasStarted(true);
                  setVideoError(false);
                }}
                onPlaying={() => setIsBuffering(false)}
                onCanPlay={() => setIsBuffering(false)}
                onWaiting={() => setIsBuffering(true)}
                onPause={() => {
                  setIsPlaying(false);
                  setIsBuffering(false);
                }}
                onError={() => {
                  setIsBuffering(false);
                  setVideoError(true);
                }}
                onLoadedMetadata={(e) => {
                  const dur = e.currentTarget.duration;
                  if (Number.isFinite(dur) && dur > 0) {
                    durationRef.current = dur;
                    if (sliderRef.current) {
                      sliderRef.current.setAttribute('aria-valuemax', String(Math.round(dur)));
                    }
                    syncUiRefs(e.currentTarget.currentTime);
                  }
                }}
                onTimeUpdate={(e) => syncUiRefs(e.currentTarget.currentTime)}
                aria-label="ჭკვიანი ცხრილის გახმოვანებული ვიდეო პრეზენტაცია"
                className="w-full h-full object-cover cursor-pointer block"
              >
                {shouldLoad && (
                  <source src={VIDEO_SRC} type="video/mp4" onError={() => setVideoError(true)} />
                )}
              </video>

              {/* Subtle buffering indicator only when actively waiting for network bytes */}
              {isPlaying && isBuffering && (
                <div
                  className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-black/20"
                  aria-hidden="true"
                >
                  <span className="w-11 h-11 rounded-full bg-[#090714]/80 border border-white/20 flex items-center justify-center text-white">
                    <Loader2 className="w-5 h-5 animate-spin text-[#C4B5FD]" />
                  </span>
                </div>
              )}

              {/* Guaranteed visible poster layer prior to first playback frame */}
              {!hasStarted && (
                <img
                  src={POSTER_SRC}
                  alt="ჭკვიანი ცხრილის პრეზენტაცია"
                  loading="eager"
                  decoding="async"
                  className="pointer-events-none absolute inset-0 w-full h-full object-cover"
                />
              )}

              {/* Centered Play overlay when paused */}
              {!isPlaying && (
                <button
                  type="button"
                  onClick={() => {
                    if (videoError && videoRef.current) {
                      videoRef.current.load();
                    }
                    togglePlay();
                  }}
                  aria-label="ვიდეოს ხმით ჩართვა"
                  className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-black/28 hover:bg-black/36 transition-colors cursor-pointer touch-manipulation"
                >
                  <span className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-br from-[#A855F7] to-[#6D28D9] text-white shadow-[0_10px_28px_rgba(139,92,246,0.58)] flex items-center justify-center border border-white/30">
                    <Play className="w-6 h-6 sm:w-7 sm:h-7 fill-current ml-0.5" />
                  </span>
                  <span className="px-3.5 py-1.5 rounded-full bg-[#090714]/82 border border-white/20 text-white text-xs font-semibold inline-flex items-center gap-1.5">
                    <Volume2 className="w-3.5 h-3.5 text-[#C4B5FD]" />
                    <span>{videoError ? 'თავიდან ცდა' : 'ხმით ჩართვა'}</span>
                  </span>
                  {videoError && (
                    <span className="px-3 py-1 rounded-lg bg-[#090714]/90 border border-rose-400/35 text-rose-200 text-[11px] font-medium">
                      ვიდეო ვერ ჩაიტვირთა, სცადეთ თავიდან
                    </span>
                  )}
                </button>
              )}

              {/* Compact Bottom Controls Overlay (no backdrop-blur over live video!) */}
              <div className="absolute inset-x-0 bottom-0 z-20 px-2.5 sm:px-3 pt-7 pb-2.5 sm:pb-3 bg-gradient-to-t from-[#090714]/94 via-[#090714]/60 to-transparent space-y-1.5">
                <div
                  ref={sliderRef}
                  role="slider"
                  tabIndex={0}
                  aria-label="ვიდეოს დროის ზოლი"
                  aria-valuemin={0}
                  aria-valuemax={32}
                  aria-valuenow={0}
                  onClick={handleScrub}
                  onKeyDown={(e) => {
                    const video = videoRef.current;
                    if (!video) return;
                    if (e.key === 'ArrowRight') {
                      const t = Math.min(durationRef.current, video.currentTime + 3);
                      video.currentTime = t;
                      syncUiRefs(t);
                    } else if (e.key === 'ArrowLeft') {
                      const t = Math.max(0, video.currentTime - 3);
                      video.currentTime = t;
                      syncUiRefs(t);
                    }
                  }}
                  className="w-full py-2 -my-1 cursor-pointer touch-manipulation"
                >
                  <div className="w-full h-1.5 rounded-full bg-white/25 overflow-hidden">
                    <div
                      ref={progressFillRef}
                      className="w-full h-full rounded-full bg-gradient-to-r from-[#A855F7] to-[#C084FC] origin-left will-change-transform"
                      style={{ transform: 'scaleX(0)' }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 text-white">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={togglePlay}
                      aria-label={isPlaying ? 'პაუზა' : 'ჩართვა'}
                      className="h-9 w-9 sm:h-8 sm:w-8 rounded-full bg-[#191130]/85 hover:bg-[#2B1B52] border border-white/15 flex items-center justify-center cursor-pointer transition-colors touch-manipulation"
                    >
                      {isPlaying ? (
                        <Pause className="w-3.5 h-3.5 fill-current" />
                      ) : (
                        <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={toggleMute}
                      aria-label={isMuted ? 'ხმის ჩართვა' : 'ხმის გამორთვა'}
                      className="h-9 w-9 sm:h-8 sm:w-8 rounded-full bg-[#191130]/85 hover:bg-[#2B1B52] border border-white/15 flex items-center justify-center cursor-pointer transition-colors touch-manipulation"
                    >
                      {isMuted ? (
                        <VolumeX className="w-3.5 h-3.5" />
                      ) : (
                        <Volume2 className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>

                  <span
                    ref={timeTextRef}
                    className="text-[11px] font-mono tabular-nums text-white/90 pr-0.5"
                  >
                    0:00 / 0:32
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Editorial Copy + Interactive Video Chapters */}
        <div className="lg:col-span-7 space-y-6 sm:space-y-8">
          <SectionHeaderMotif
            eyebrow="გახმოვანებული ვიდეო"
            title="იხილეთ პლატფორმა 32 წამში"
            subtitle="ერთი გაცდენიდან სრულად დაბალანსებულ ცხრილამდე: დააჭირეთ ვიდეოს ხმით მოსასმენად ან გადადით სასურველ ეპიზოდზე."
          />

          <div className="divide-y divide-[#E1DAF2] dark:divide-[#8B5CF6]/20 border-y border-[#E1DAF2] dark:border-[#8B5CF6]/20">
            {CHAPTERS.map((chapter, idx) => {
              const isActive = idx === activeChapterIndex;
              return (
                <button
                  key={chapter.label}
                  type="button"
                  onClick={() => handleSeekToChapter(chapter.time)}
                  className={`w-full text-left py-3 sm:py-4 px-2.5 sm:px-4 transition-colors flex items-start gap-2.5 sm:gap-4 cursor-pointer relative touch-manipulation ${
                    isActive
                      ? 'bg-[#8B5CF6]/10 dark:bg-[#8B5CF6]/14'
                      : 'hover:bg-[#ECE8FA]/60 dark:hover:bg-[#181130]/55'
                  }`}
                >
                  {isActive && (
                    <span
                      className="absolute left-0 top-2 bottom-2 w-[3px] rounded-full bg-gradient-to-b from-[#A855F7] to-[#6D28D9]"
                      aria-hidden="true"
                    />
                  )}
                  <span
                    className={`font-mono text-xs font-semibold tabular-nums pt-0.5 shrink-0 ${
                      isActive
                        ? 'text-[#7C3AED] dark:text-[#C4B5FD]'
                        : 'text-[#5B5175]/80 dark:text-[#A89EC4]/75'
                    }`}
                  >
                    {chapter.label}
                  </span>
                  <div className="min-w-0 flex-1 break-words">
                    <div className="text-sm sm:text-base font-bold text-[#140D2A] dark:text-[#F8F7FF]">
                      {chapter.title}
                    </div>
                    <p className="text-xs sm:text-sm text-[#5B5175] dark:text-[#A89EC4] mt-0.5 leading-relaxed">
                      {chapter.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

        </div>
      </div>
    </section>
  );
};
