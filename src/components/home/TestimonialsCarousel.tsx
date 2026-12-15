import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Star, Plus, MapPin } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import { storageService } from '../../services/storageService';
import type { TestimonialItem } from '../../types';

export function TestimonialsCarousel({ showSubmitOption = false }: { showSubmitOption?: boolean }) {
  const { testimonials, refreshTestimonials } = useAppContext();
  const [localReviews, setLocalReviews] = useState<TestimonialItem[]>(() =>
    storageService.getUserTestimonials()
  );

  const allItems = [
    ...localReviews.filter((loc) => !testimonials.some((t) => t.id === loc.id)),
    ...testimonials,
  ];
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [project, setProject] = useState('');
  const [city, setCity] = useState('Noida');
  const [reviewText, setReviewText] = useState('');
  const [rating, setRating] = useState(5);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  useEffect(() => {
    if (paused || reducedMotion || allItems.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % allItems.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [paused, reducedMotion, allItems.length]);

  useEffect(() => {
    if (activeIndex >= allItems.length && allItems.length > 0) {
      setActiveIndex(0);
    }
  }, [activeIndex, allItems.length]);

  const prev = () => setActiveIndex((i) => (i - 1 + allItems.length) % allItems.length);
  const next = () => setActiveIndex((i) => (i + 1) % allItems.length);

  const handleTouchStart = (e: React.TouchEvent) => setTouchStartX(e.touches[0].clientX);
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX === null) return;
    const diff = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(diff) > 36) {
      if (diff > 0) prev();
      else next();
    }
    setTouchStartX(null);
  };

  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setFormError('');
    if (name.trim().length < 2 || project.trim().length < 2 || reviewText.trim().length < 12) {
      setFormError('Please provide your name, project name, and a brief review (min 12 chars).');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/testimonials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: name.trim(),
          projectName: project.trim(),
          city: city.trim() || 'Noida',
          reviewText: reviewText.trim(),
          rating,
        }),
      });
      if (res.ok) {
        await refreshTestimonials();
      } else {
        const saved = storageService.saveUserTestimonial({
          customerName: name.trim(),
          projectName: project.trim(),
          city: city.trim() || 'Noida',
          reviewText: reviewText.trim(),
          rating,
        });
        setLocalReviews((curr) => [saved, ...curr]);
      }
      setActiveIndex(0);
      setName('');
      setProject('');
      setReviewText('');
      setShowForm(false);
    } catch {
      const saved = storageService.saveUserTestimonial({
        customerName: name.trim(),
        projectName: project.trim(),
        city: city.trim() || 'Noida',
        reviewText: reviewText.trim(),
        rating,
      });
      setLocalReviews((curr) => [saved, ...curr]);
      setActiveIndex(0);
      setName('');
      setProject('');
      setReviewText('');
      setShowForm(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      className="py-14 lg:py-20 bg-gradient-to-b from-white via-[#F8F7FF]/60 to-white"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-label="Homebuyer Reviews Slider"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-wider text-[#7048E8] uppercase">
              Noida · Greater Noida · Yamuna Expressway · Delhi
            </p>
            <h2 className="mt-1 font-display text-3xl sm:text-4xl font-bold text-[#21165C]">
              What Our Customers Say
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-[#666579]">
              Structured homeowner feedback slots across our primary corridors. Demo placeholders are clearly marked—never fabricated reviews.
            </p>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            {showSubmitOption && (
              <button
                type="button"
                onClick={() => setShowForm((s) => !s)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#EAE8F2] bg-white px-3.5 py-2 text-xs font-semibold text-[#35208F] hover:bg-[#F7F5FF] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Submit Feedback</span>
              </button>
            )}
            <button
              type="button"
              onClick={prev}
              aria-label="Previous testimonial"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#EAE8F2] bg-white text-[#35208F] hover:bg-[#F7F5FF] cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next testimonial"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#EAE8F2] bg-white text-[#35208F] hover:bg-[#F7F5FF] cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {showForm && (
          <form
            onSubmit={handleAddReview}
            className="glass-card mt-6 rounded-2xl p-5 space-y-4"
          >
            <h3 className="font-display text-lg font-bold text-[#21165C]">
              Add Local Demo Review
            </h3>
            {formError && <p className="text-xs text-red-700">{formError}</p>}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
              <input
                type="text"
                placeholder="Your Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="rounded-xl border border-[#EAE8F2] bg-white px-3.5 py-2.5 text-sm focus:border-[#7048E8] focus:outline-none"
              />
              <input
                type="text"
                placeholder="Project Name"
                value={project}
                onChange={(e) => setProject(e.target.value)}
                className="rounded-xl border border-[#EAE8F2] bg-white px-3.5 py-2.5 text-sm focus:border-[#7048E8] focus:outline-none"
              />
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="rounded-xl border border-[#EAE8F2] bg-white px-3.5 py-2.5 text-sm focus:border-[#7048E8] focus:outline-none"
              >
                <option value="Noida">Noida</option>
                <option value="Greater Noida">Greater Noida</option>
                <option value="Yamuna Expressway">Yamuna Expressway</option>
                <option value="Delhi">Delhi</option>
              </select>
              <select
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
                className="rounded-xl border border-[#EAE8F2] bg-white px-3.5 py-2.5 text-sm focus:border-[#7048E8] focus:outline-none"
              >
                <option value={5}>5 Stars</option>
                <option value={4}>4 Stars</option>
                <option value={3}>3 Stars</option>
              </select>
            </div>
            <textarea
              rows={2}
              placeholder="Share your experience..."
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              className="w-full rounded-xl border border-[#EAE8F2] bg-white px-3.5 py-2.5 text-sm focus:border-[#7048E8] focus:outline-none"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-xl px-4 py-2 text-xs font-medium text-[#666579] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-purple-gradient px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                Save Demo Review
              </button>
            </div>
          </form>
        )}

        {/* Compact Smooth Horizontal Slider */}
        <div
          className="mt-8 overflow-hidden"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3 transition-all duration-300">
            {[0, 1, 2].map((offset) => {
              const idx = (activeIndex + offset) % allItems.length;
              const item = allItems[idx];
              return (
                <article
                  key={`${item.id}-${idx}`}
                  className={`glass-card flex flex-col justify-between p-5 sm:p-6 transition-transform duration-300 ${
                    offset === 2 ? 'hidden lg:flex' : offset === 1 ? 'hidden md:flex' : 'flex'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1 text-[#7048E8]" aria-label="Review rating">
                        {Array.from({ length: item.rating ?? 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`h-4 w-4 ${
                              item.rating !== null ? 'fill-[#7048E8] text-[#7048E8]' : 'text-[#C4B5FD]'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="rounded-md bg-[#F0EDFF] px-2 py-0.5 text-[10px] font-semibold text-[#35208F]">
                        {item.isPlaceholderTemplate ? 'Demo Placeholder' : 'Local Entry'}
                      </span>
                    </div>

                    <p className="mt-3.5 text-sm leading-relaxed text-[#17162B]">
                      “{item.reviewText}”
                    </p>
                  </div>

                  <div className="mt-5 flex items-center gap-3 border-t border-[#EAE8F2] pt-3.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-purple-gradient text-xs font-bold text-white shadow-xs">
                      {item.initials}
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold text-[#21165C]">
                        {item.customerName}
                      </div>
                      <div className="flex items-center gap-1 truncate text-xs text-[#666579]">
                        <MapPin className="h-3 w-3 shrink-0 text-[#7048E8]" />
                        <span className="truncate">
                          {item.projectName} · {item.city}
                        </span>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* Dots */}
        <div className="mt-6 flex items-center justify-center gap-2">
          {allItems.map((item, i) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveIndex(i)}
              aria-label={`View testimonial ${i + 1}`}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                i === activeIndex ? 'w-6 bg-[#35208F]' : 'w-2 bg-[#35208F]/20'
              }`}
            />
          ))}
        </div>

        {/* Summary Rating Indicator */}
        <div className="mt-4 text-center text-xs text-[#666579]">
          <span className="font-semibold text-[#21165C]">[4.X] stars, [XX]+ verified homeowner entries</span> ·{' '}
          <span>Real client ratings published strictly upon verified consent.</span>
        </div>
      </div>
    </section>
  );
}
