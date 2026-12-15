import React, { useEffect, useState } from 'react';
import { Play, X, ChevronLeft, ChevronRight, Pause, MapPin } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { REAL_PEOPLE_GALLERY, VIDEO_TOURS } from '../../data/platformData';
import type { VideoTourItem } from '../../types';

export function RealPeopleGallerySection() {
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const openItem = lightboxIdx !== null ? REAL_PEOPLE_GALLERY[lightboxIdx] : null;

  const goPrev = () =>
    setLightboxIdx((prev) =>
      prev === null ? null : (prev - 1 + REAL_PEOPLE_GALLERY.length) % REAL_PEOPLE_GALLERY.length
    );
  const goNext = () =>
    setLightboxIdx((prev) => (prev === null ? null : (prev + 1) % REAL_PEOPLE_GALLERY.length));

  const handleTouchStart = (e: React.TouchEvent) => setTouchStartX(e.touches[0].clientX);
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX === null) return;
    const diff = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(diff) > 45) {
      if (diff > 0) goPrev();
      else goNext();
    }
    setTouchStartX(null);
  };

  return (
    <section className="py-16 lg:py-20 bg-[#F8F7FF]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#21165C]">
            Real People, Real Savings
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#666579]">
            Buyer circle showcase slots modeled on our 14-family gallery framework. Buyer portraits are published strictly with written homeowner consent.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {REAL_PEOPLE_GALLERY.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setLightboxIdx(idx)}
              className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-[#EAE8F2] bg-[#21165C] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <img
                src={item.image}
                alt={`${item.title} — ${item.projectReference}`}
                loading="lazy"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover opacity-65 transition-transform duration-500 group-hover:scale-110 group-hover:opacity-85"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#21165C]/95 via-[#21165C]/35 to-transparent" />
              <div className="absolute inset-x-2.5 bottom-2.5 text-white">
                <div className="text-[10px] font-medium text-[#C4B5FD]">{item.slotLabel}</div>
                <div className="mt-0.5 text-xs font-semibold leading-tight line-clamp-1">
                  {item.projectReference}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Lightbox Modal with Touch Swipe */}
      <AnimatePresence>
        {openItem && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label={openItem.title}
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setLightboxIdx(null)}
              className="fixed inset-0 bg-[#21165C]/75 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              className="relative z-10 w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl border border-[#EAE8F2]"
            >
              <div className="relative aspect-[16/10] bg-[#21165C]">
                <img
                  src={openItem.image}
                  alt={openItem.projectReference}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => setLightboxIdx(null)}
                  aria-label="Close gallery lightbox"
                  className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-[#21165C]/70 text-white hover:bg-[#21165C] cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous gallery item"
                  className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-[#21165C]/70 text-white hover:bg-[#21165C] cursor-pointer"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next gallery item"
                  className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-[#21165C]/70 text-white hover:bg-[#21165C] cursor-pointer"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
              <div className="p-4 sm:p-6">
                <div className="flex items-center justify-between text-xs text-[#666579]">
                  <span>{openItem.slotLabel} · {openItem.city}</span>
                  <span>
                    {(lightboxIdx ?? 0) + 1} / {REAL_PEOPLE_GALLERY.length}
                  </span>
                </div>
                <h3 className="mt-1 font-display text-xl sm:text-2xl font-bold text-[#21165C]">
                  {openItem.projectReference}
                </h3>
                <p className="mt-2 text-xs sm:text-sm text-[#17162B]">{openItem.illustrativeSaving}</p>
                <p className="mt-2 text-[11px] sm:text-xs text-[#85839A]">{openItem.consentNote}</p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}

export function VideoToursSection() {
  const [activeVideo, setActiveVideo] = useState<VideoTourItem | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!activeVideo || !isPlaying) return;
    const timer = window.setInterval(() => {
      setProgress((p) => (p >= 100 ? 0 : p + 1.5));
    }, 180);
    return () => window.clearInterval(timer);
  }, [activeVideo, isPlaying]);

  const openVideo = (item: VideoTourItem) => {
    setActiveVideo(item);
    setIsPlaying(true);
    setProgress(8);
  };

  return (
    <section className="py-16 lg:py-24 bg-[#F8F7FF]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#21165C]">
            Explore Projects Through Video
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#666579]">
            Experience architectural highlights and master plan walkthroughs across our sample project showcase.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {VIDEO_TOURS.map((tour) => (
            <div
              key={tour.id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-[#EAE8F2] bg-[#21165C] text-white shadow-[0_14px_34px_-14px_rgba(33,22,92,0.28)]"
            >
              <div className="relative aspect-[3/4] w-full overflow-hidden">
                <img
                  src={tour.thumbnail}
                  alt={tour.projectName}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover opacity-75 transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#21165C] via-[#21165C]/30 to-transparent" />

                <button
                  type="button"
                  onClick={() => openVideo(tour)}
                  aria-label={`Watch architectural tour for ${tour.projectName}`}
                  className="absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#E6DFFF]/80 bg-[#35208F]/90 text-white shadow-lg transition-all hover:scale-110 hover:bg-[#7048E8] cursor-pointer"
                >
                  <Play className="h-5 w-5 fill-current ml-0.5" />
                </button>

                <div className="absolute inset-x-4 bottom-4">
                  <div className="text-[11px] text-[#C4B5FD] font-mono tabular-nums">
                    {tour.duration} · Illustration
                  </div>
                  <h3 className="mt-1 font-display text-lg font-bold leading-snug">
                    {tour.projectName}
                  </h3>
                  <p className="mt-1 flex items-center gap-1 text-xs text-[#E6DFFF]/80">
                    <MapPin className="h-3 w-3 shrink-0 text-[#C4B5FD]" />
                    <span>{tour.location}</span>
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => openVideo(tour)}
                className="w-full border-t border-white/10 py-3 text-xs font-semibold text-[#E6DFFF] hover:bg-white/10 transition-colors cursor-pointer"
              >
                Watch Video Tour
              </button>
            </div>
          ))}
        </div>

        <p className="mt-5 text-center text-xs text-[#85839A]">
          These are not actual footage. Impressions intended for illustration.
        </p>
      </div>

      {/* Video Walkthrough Modal */}
      <AnimatePresence>
        {activeVideo && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label={activeVideo.title}
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveVideo(null)}
              className="fixed inset-0 bg-[#21165C]/80 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="relative z-10 w-full max-w-3xl overflow-hidden rounded-2xl bg-[#21165C] text-white shadow-2xl border border-white/15"
            >
              <div className="flex items-center justify-between border-b border-white/12 px-5 py-3.5">
                <div>
                  <h3 className="font-display text-lg font-bold">{activeVideo.title}</h3>
                  <p className="text-xs text-[#E6DFFF]/75">{activeVideo.location}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveVideo(null)}
                  aria-label="Close video modal"
                  className="flex h-10 w-10 items-center justify-center rounded-xl text-white/80 hover:bg-white/10 cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Simulated Walkthrough Viewport */}
              <div className="relative aspect-video overflow-hidden bg-black">
                <motion.img
                  src={activeVideo.thumbnail}
                  alt={activeVideo.projectName}
                  animate={isPlaying ? { scale: [1, 1.08, 1.03] } : { scale: 1.02 }}
                  transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
                  className="h-full w-full object-cover opacity-85"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/30" />

                <div className="absolute left-3 top-3 sm:left-5 sm:top-5 rounded-md bg-[#21165C]/80 px-2.5 py-1 text-[10px] sm:text-[11px] text-[#E6DFFF] backdrop-blur-xs">
                  {activeVideo.disclaimer}
                </div>

                {/* Live Highlight Captions */}
                <div className="hidden min-[420px]:block absolute inset-x-3 sm:inset-x-5 bottom-14 sm:bottom-16">
                  <div className="max-w-xl rounded-xl bg-[#21165C]/80 p-3 sm:p-4 backdrop-blur-xs border border-white/15">
                    <div className="text-[11px] sm:text-xs font-semibold text-[#C4B5FD]">
                      Walkthrough Chapter {Math.min(3, Math.floor(progress / 34) + 1)} of 3
                    </div>
                    <p className="mt-1 text-xs sm:text-sm text-white">
                      {activeVideo.highlights[Math.min(2, Math.floor(progress / 34))]}
                    </p>
                  </div>
                </div>

                {/* Controls Bar */}
                <div className="absolute inset-x-0 bottom-0 flex items-center gap-3 bg-[#21165C]/90 px-4 py-3">
                  <button
                    type="button"
                    onClick={() => setIsPlaying((p) => !p)}
                    aria-label={isPlaying ? 'Pause walkthrough' : 'Play walkthrough'}
                    className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#7048E8] text-white cursor-pointer"
                  >
                    {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(progress)}
                    onChange={(e) => setProgress(Number(e.target.value))}
                    aria-label="Seek video progress"
                    className="flex-1 accent-[#7048E8] cursor-pointer"
                  />
                  <span className="font-mono text-xs text-white/80 tabular-nums">
                    {activeVideo.duration}
                  </span>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
