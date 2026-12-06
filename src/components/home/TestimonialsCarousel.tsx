import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Star, Plus } from 'lucide-react';
import { DEFAULT_TESTIMONIALS } from '../../data/platformData';
import { storageService } from '../../services/storageService';
import type { TestimonialItem } from '../../types';

export function TestimonialsCarousel({ showSubmitOption = false }: { showSubmitOption?: boolean }) {
  const [userReviews, setUserReviews] = useState<TestimonialItem[]>(() =>
    storageService.getUserTestimonials()
  );
  const allItems = [...userReviews, ...DEFAULT_TESTIMONIALS];
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [project, setProject] = useState('');
  const [city, setCity] = useState('Noida');
  const [reviewText, setReviewText] = useState('');
  const [rating, setRating] = useState(5);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (paused || allItems.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % allItems.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [paused, allItems.length]);

  const prev = () => setActiveIndex((i) => (i - 1 + allItems.length) % allItems.length);
  const next = () => setActiveIndex((i) => (i + 1) % allItems.length);

  const handleTouchStart = (e: React.TouchEvent) => setTouchStartX(e.touches[0].clientX);
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX === null) return;
    const diff = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(diff) > 40) {
      if (diff > 0) prev();
      else next();
    }
    setTouchStartX(null);
  };

  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (name.trim().length < 2 || project.trim().length < 2 || reviewText.trim().length < 12) {
      setFormError('Please provide your name, project name, and a brief review (min 12 chars).');
      return;
    }
    const saved = storageService.saveUserTestimonial({
      customerName: name.trim(),
      projectName: project.trim(),
      city: city.trim() || 'Delhi NCR',
      reviewText: reviewText.trim(),
      rating,
    });
    setUserReviews((curr) => [saved, ...curr]);
    setActiveIndex(0);
    setName('');
    setProject('');
    setReviewText('');
    setShowForm(false);
  };

  return (
    <section
      className="py-16 lg:py-24 bg-white"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#073D2B]">
              What Our Customers Say
            </h2>
            <p className="mt-2 max-w-2xl text-sm sm:text-base text-[#17251F]/75">
              Client review section structured for verified homeowner submissions. Placeholder review templates are clearly labeled—we never fabricate client reviews.
            </p>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            {showSubmitOption && (
              <button
                type="button"
                onClick={() => setShowForm((s) => !s)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#073D2B]/25 px-3.5 py-2 text-xs font-semibold text-[#073D2B] hover:bg-[#F7F6EF] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Submit Feedback (Demo)</span>
              </button>
            )}
            <button
              type="button"
              onClick={prev}
              aria-label="Previous testimonial"
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#073D2B]/20 text-[#073D2B] hover:bg-[#F7F6EF] cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next testimonial"
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#073D2B]/20 text-[#073D2B] hover:bg-[#F7F6EF] cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {showForm && (
          <form
            onSubmit={handleAddReview}
            className="mt-6 rounded-xl border border-[#073D2B]/15 bg-[#F7F6EF] p-5 space-y-4"
          >
            <h3 className="font-serif text-lg font-semibold text-[#073D2B]">
              Add Local Demo Review
            </h3>
            {formError && <p className="text-xs text-red-700">{formError}</p>}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <input
                type="text"
                placeholder="Your Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="rounded-lg border border-[#073D2B]/20 bg-white px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Project Name"
                value={project}
                onChange={(e) => setProject(e.target.value)}
                className="rounded-lg border border-[#073D2B]/20 bg-white px-3 py-2 text-sm"
              />
              <select
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
                className="rounded-lg border border-[#073D2B]/20 bg-white px-3 py-2 text-sm"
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
              className="w-full rounded-lg border border-[#073D2B]/20 bg-white px-3 py-2 text-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-lg px-4 py-2 text-xs font-medium text-[#17251F] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-[#073D2B] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                Save Demo Review
              </button>
            </div>
          </form>
        )}

        <div
          className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {[0, 1, 2].map((offset) => {
            const idx = (activeIndex + offset) % allItems.length;
            const item = allItems[idx];
            return (
              <article
                key={`${item.id}-${offset}`}
                className="flex flex-col justify-between rounded-2xl border border-[#073D2B]/12 bg-[#F7F6EF] p-6"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#073D2B] font-serif text-xs font-bold text-[#C7A45B]">
                        G
                      </span>
                      {item.rating !== null ? (
                        <div className="flex items-center gap-0.5 text-[#C7A45B]" aria-label={`${item.rating} stars`}>
                          {Array.from({ length: item.rating }).map((_, i) => (
                            <Star key={i} className="h-4 w-4 fill-current" />
                          ))}
                        </div>
                      ) : (
                        <span className="text-xs font-medium text-[#17251F]/55">
                          Awaiting Verified Rating
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] font-medium text-[#16845B]">
                      {item.isPlaceholderTemplate ? 'Review Template' : 'Local Demo Entry'}
                    </span>
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-[#17251F]/85">
                    “{item.reviewText}”
                  </p>
                </div>

                <div className="mt-6 flex items-center gap-3 border-t border-[#073D2B]/10 pt-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#073D2B] text-xs font-semibold text-[#C7A45B]">
                    {item.initials}
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-[#073D2B]">
                      {item.customerName}
                    </div>
                    <div className="text-xs text-[#17251F]/65">
                      {item.projectName} · {item.city}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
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
                i === activeIndex ? 'w-6 bg-[#073D2B]' : 'w-2 bg-[#073D2B]/25'
              }`}
            />
          ))}
        </div>

        {/* Summary Rating Indicator matching PDF */}
        <div className="mt-6 text-center text-xs text-[#17251F]/65">
          <span className="font-semibold text-[#073D2B]">[4.X] stars, [XX]+ reviews</span> ·{' '}
          <span>Verified rating summary published once client reviews are confirmed.</span>
        </div>
      </div>
    </section>
  );
}
