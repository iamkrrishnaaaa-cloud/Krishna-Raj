import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react';
import { AnimatePresence, motion, useInView } from 'motion/react';
import { SITE_CONFIG } from '../config/siteConfig';
import { SAMPLE_PROPERTIES } from '../data/propertiesData';
import { CASE_STUDIES, DEVELOPER_PARTNERS } from '../data/platformData';
import { useAppContext } from '../context/AppContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { PropertySearchBar } from '../components/home/PropertySearchBar';
import { PropertyCard } from '../components/common/PropertyCard';
import { EMICalculatorWidget } from '../components/common/EMICalculatorWidget';
import { MasterPlanComparisonSection } from '../components/home/MasterPlanComparisonSection';
import {
  RealPeopleGallerySection,
  VideoToursSection,
} from '../components/home/VideoToursAndGallery';
import { HowItWorksTimeline } from '../components/home/HowItWorksTimeline';
import { TestimonialsCarousel } from '../components/home/TestimonialsCarousel';
import { FAQSection, NewsletterSection } from '../components/home/FAQAndNewsletter';
import type { PropertyCategory } from '../types';

const POPULAR_SEARCHES = [
  { label: 'Noida Expressway', to: '/properties?city=Noida' },
  { label: 'Sector 150', to: '/properties?location=Sector+150' },
  { label: 'Gurugram', to: '/properties?city=Gurugram' },
  { label: 'New Delhi', to: '/properties?city=Delhi' },
  { label: 'Under ₹3 Cr', to: '/properties?budget=under-3' },
  { label: '3 BHK', to: '/properties?propertyType=3+BHK' },
  { label: 'Ready to Move', to: '/properties?inventory=ready-to-move' },
];

const HERO_HIGHLIGHT_SLIDES = [
  {
    id: 'safe-secure',
    title: 'Safe & Secure',
    eyebrow: 'VERIFIED PROPERTIES',
    headline: 'Legally vetted & transparent deals',
    description:
      'Every property is vetted against sanctioned master plans and RERA records, backed by direct developer agreements.',
    image: SITE_CONFIG.images.masterPlanAerial,
    imageCaption: 'Master Plan Checked',
    icon: 'shield' as const,
  },
  {
    id: 'group-discount',
    title: 'Buy as a Group',
    eyebrow: '3–7 BUYER CIRCLES',
    headline: 'Get 5–10% Extra Group Discount*',
    description:
      'Join fellow homebuyers in the same residential project and negotiate collectively while buying your own apartment.',
    image: SITE_CONFIG.images.skylineResidences,
    imageCaption: 'Collective Negotiation',
    icon: 'users' as const,
  },
  {
    id: 'cashback-advantage',
    title: '3–5% Cashback*',
    eyebrow: 'BROKERAGE PASS-BACK',
    headline: 'Zero hidden markups, real savings',
    description:
      'We pass back our brokerage as extra member savings (illustrative terms per project) so you buy smarter.',
    image: SITE_CONFIG.images.penthouseInterior,
    imageCaption: 'Direct Savings',
    icon: 'growth' as const,
  },
];

function HeroHighlightCarousel() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const current = HERO_HIGHLIGHT_SLIDES[activeSlide];

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveSlide((s) => (s + 1) % HERO_HIGHLIGHT_SLIDES.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="mt-6">
      <div
        onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchStartX === null) return;
          const diff = e.changedTouches[0].clientX - touchStartX;
          if (Math.abs(diff) > 36) {
            setActiveSlide((s) =>
              diff > 0
                ? (s - 1 + HERO_HIGHLIGHT_SLIDES.length) % HERO_HIGHLIGHT_SLIDES.length
                : (s + 1) % HERO_HIGHLIGHT_SLIDES.length
            );
          }
          setTouchStartX(null);
        }}
        onClick={() => setActiveSlide((s) => (s + 1) % HERO_HIGHLIGHT_SLIDES.length)}
        role="region"
        aria-label="Platform key assurances"
        className="relative overflow-hidden rounded-2xl border border-[#073D2B]/14 bg-gradient-to-br from-[#E9F1EC] via-[#F2F6F1] to-[#FBF6E8] p-5 sm:p-7 shadow-xs cursor-pointer select-none"
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={{ opacity: 0, x: 14 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -14 }}
            transition={{ duration: 0.28, ease: 'easeOut' }}
            className="grid grid-cols-12 items-center gap-3 sm:gap-6"
          >
            <div className="col-span-7 sm:col-span-7 space-y-2">
              <h2 className="font-serif text-lg sm:text-2xl font-bold text-[#073D2B] leading-tight">
                {current.title}
              </h2>
              <span className="inline-block rounded-md border border-[#16845B]/50 bg-white/80 px-2.5 py-0.5 text-[10px] sm:text-[11px] font-bold tracking-wider text-[#073D2B] uppercase">
                {current.eyebrow}
              </span>
              <p className="text-sm sm:text-lg font-bold leading-snug text-[#16845B]">
                {current.headline}
              </p>
              <p className="text-xs sm:text-sm leading-relaxed text-[#17251F]/80 max-w-xl">
                {current.description}
              </p>
            </div>

            {/* Right: Framed Property Image + Animated Floating Pedestal Emblem */}
            <div className="col-span-5 flex flex-col items-center justify-center relative">
              <div className="relative flex flex-col items-center w-full max-w-[180px]">
                <div className="relative h-24 w-full sm:h-28 overflow-hidden rounded-2xl border-2 border-[#C7A45B]/60 shadow-md bg-[#052F23]">
                  <motion.img
                    src={current.image}
                    alt={current.imageCaption}
                    initial={{ scale: 1.08 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 0.6, ease: 'easeOut' }}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover opacity-85"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#052F23]/80 via-transparent to-transparent" />
                  <span className="absolute bottom-1.5 left-2 right-2 text-[10px] font-semibold text-[#F7F3E3] truncate">
                    {current.imageCaption}
                  </span>
                </div>

                {/* Floating Crest Badge */}
                <motion.div
                  animate={{ y: [0, -4, 0] }}
                  transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                  className="-mt-5 relative z-10 flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-2xl border-2 border-[#C7A45B] bg-gradient-to-b from-[#16845B] to-[#073D2B] text-white shadow-lg"
                >
                  {current.icon === 'shield' && (
                    <ShieldCheck className="h-5 w-5 sm:h-6 sm:w-6 text-[#F7F3E3]" />
                  )}
                  {current.icon === 'users' && (
                    <Users className="h-5 w-5 sm:h-6 sm:w-6 text-[#F7F3E3]" />
                  )}
                  {current.icon === 'growth' && (
                    <TrendingUp className="h-5 w-5 sm:h-6 sm:w-6 text-[#F7F3E3]" />
                  )}
                </motion.div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Carousel Pagination Indicators */}
      <div className="mt-3 flex items-center justify-center gap-2">
        {HERO_HIGHLIGHT_SLIDES.map((slide, idx) => (
          <button
            key={slide.id}
            type="button"
            onClick={() => setActiveSlide(idx)}
            aria-label={`View highlight ${slide.title}`}
            className={`h-1.5 rounded-full transition-all cursor-pointer ${
              idx === activeSlide ? 'w-6 bg-[#073D2B]' : 'w-1.5 bg-[#073D2B]/25'
            }`}
          />
        ))}
      </div>
    </div>
  );
}

function AnimatedCounter({
  target,
  prefix = '',
  suffix = '',
  label,
  sublabel,
}: {
  target: number;
  prefix?: string;
  suffix?: string;
  label: string;
  sublabel: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const duration = 900;
    const start = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(eased * target));
      if (progress < 1) frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [inView, target]);

  return (
    <div ref={ref} className="rounded-xl border border-[#073D2B]/12 bg-white p-5 text-center">
      <div className="font-mono text-2xl sm:text-3xl font-bold text-[#073D2B] tabular-nums">
        {prefix}
        {value}
        {suffix}
      </div>
      <div className="mt-1.5 text-sm font-semibold text-[#17251F]">{label}</div>
      <div className="mt-1 text-[11px] text-[#17251F]/60">{sublabel}</div>
    </div>
  );
}

function PropertyCarouselRow({
  title,
  subtitle,
  category,
}: {
  title: string;
  subtitle: string;
  category: PropertyCategory;
}) {
  const allInCategory = SAMPLE_PROPERTIES.filter((p) => p.category === category);
  const [offset, setOffset] = useState(0);
  const [showAll, setShowAll] = useState(false);

  const displayed = showAll
    ? allInCategory
    : allInCategory.slice(offset, offset + 3).length === 3
      ? allInCategory.slice(offset, offset + 3)
      : allInCategory.slice(0, 3);

  const canSlide = allInCategory.length > 3 && !showAll;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#073D2B]">
            {title}
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-[#17251F]/65">{subtitle}</p>
        </div>
        <div className="flex items-center gap-2.5">
          {canSlide && (
            <>
              <button
                type="button"
                onClick={() => setOffset((o) => Math.max(0, o - 1))}
                disabled={offset === 0}
                aria-label={`Previous ${title}`}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#073D2B]/20 bg-white text-[#073D2B] disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setOffset((o) => Math.min(allInCategory.length - 3, o + 1))}
                disabled={offset >= allInCategory.length - 3}
                aria-label={`Next ${title}`}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#073D2B]/20 bg-white text-[#073D2B] disabled:opacity-40 cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </>
          )}
          {allInCategory.length > 3 && (
            <button
              type="button"
              onClick={() => setShowAll((s) => !s)}
              className="rounded-full border border-[#073D2B]/20 bg-white px-4 py-1.5 text-xs font-semibold text-[#073D2B] hover:bg-[#073D2B] hover:text-white transition-colors cursor-pointer"
            >
              {showAll ? 'Show 3' : 'Load More'}
            </button>
          )}
          <Link
            to={`/properties?inventory=${category}`}
            className="rounded-full border border-[#073D2B]/20 bg-white px-4 py-1.5 text-xs font-semibold text-[#073D2B] hover:bg-[#073D2B] hover:text-white transition-colors whitespace-nowrap"
          >
            view all ↗
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {displayed.map((property) => (
          <PropertyCard key={property.id} property={property} />
        ))}
      </div>
    </div>
  );
}

export function HomePage() {
  useDocumentTitle(
    'Property Group Buying – Shared Dreams. Smart Ownership.',
    'Join 3–7 like-minded buyers in the same residential project and negotiate directly with developers while every member buys their own apartment.'
  );

  const { openEnquiryModal, openGroupJoinModal } = useAppContext();
  const [marqueeOffset, setMarqueeOffset] = useState(0);
  const [heroQuery, setHeroQuery] = useState('');
  const navigate = useNavigate();

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = heroQuery.trim();
    navigate(trimmed ? `/properties?project=${encodeURIComponent(trimmed)}` : '/properties');
  };

  return (
    <main className="bg-[#F7F6EF] overflow-x-hidden">
      {/* SECTION 1: HERO CARD + OVERLAPPING SEARCH PILL + POPULAR SEARCHES + HIGHLIGHT CAROUSEL */}
      <section className="pt-3 pb-10 sm:pt-5 sm:pb-12 bg-[#F7F6EF]">
        <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8">
          {/* Forest Green Hero Card with Crosshair '+' Grid Pattern */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-[#073D2B]/25 bg-gradient-to-br from-[#04281D] via-[#073D2B] to-[#0E543C] px-5 pt-6 pb-14 sm:px-10 sm:pt-10 sm:pb-16 lg:px-12 text-white shadow-xl"
          >
            {/* Architectural '+' Crosshair Pattern matching uploaded Hero layout */}
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
            >
              <defs>
                <pattern id="heroCrossPattern" width="28" height="28" patternUnits="userSpaceOnUse">
                  <path
                    d="M 14 11 L 14 17 M 11 14 L 17 14"
                    fill="none"
                    stroke="#C7A45B"
                    strokeWidth="1"
                    strokeOpacity="0.6"
                  />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#heroCrossPattern)" />
            </svg>

            {/* Architectural Building Visual on Bottom Right with subtle motion */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-0 bottom-0 w-[56%] sm:w-[46%] lg:w-[40%] h-[58%] sm:h-[78%] lg:h-[88%] overflow-hidden"
            >
              <motion.img
                src={SITE_CONFIG.images.towerFacade}
                alt="Modern residential apartment building"
                referrerPolicy="no-referrer"
                animate={{ scale: [1, 1.045, 1] }}
                transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
                className="h-full w-full object-cover object-top opacity-75 sm:opacity-85 [mask-image:linear-gradient(to_top_left,black_55%,transparent_100%)]"
              />
            </div>

            <div className="relative z-10 max-w-xl space-y-4">
              {/* Top Feature Pill */}
              <div className="inline-flex items-center gap-1.5 rounded-full border border-[#E8C56E]/40 bg-white/12 px-3.5 py-1 text-[11px] sm:text-xs font-semibold text-[#F7F3E3] backdrop-blur-xs">
                <Sparkles className="h-3.5 w-3.5 text-[#E8C56E]" />
                <span>Group Power + Verified Audits</span>
              </div>

              {/* Main Bold Headline */}
              <h1 className="font-sans text-[2.1rem] sm:text-5xl lg:text-[3.4rem] font-extrabold leading-[1.06] tracking-tight text-white">
                Access Deals,
                <span className="block text-[#E8C56E]">Buy Better</span>
              </h1>

              <p className="max-w-[78%] sm:max-w-md text-sm sm:text-lg font-medium leading-snug text-white/95">
                Get <strong className="font-extrabold text-[#E8C56E]">Group Discounts</strong> +{' '}
                100% verified brokerage savings on your dream home.
              </p>

              {/* Become Member Pill CTA */}
              <div className="pt-1 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => openGroupJoinModal()}
                  className="group inline-flex items-center gap-2.5 rounded-full bg-[#F7F3E3] pl-5 pr-2 py-2 text-sm sm:text-base font-bold text-[#073D2B] shadow-lg transition-transform hover:scale-[1.02] cursor-pointer"
                >
                  <span>Become Member</span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#073D2B] text-[#E8C56E] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </button>
              </div>
            </div>
          </motion.div>

          {/* Overlapping Elevated Search Pill matching reference screenshot */}
          <form
            onSubmit={handleHeroSearch}
            className="relative z-20 mx-1 sm:mx-auto -mt-7 max-w-3xl flex items-center gap-2 rounded-full border border-[#073D2B]/15 bg-white p-1.5 pl-4 shadow-[0_12px_28px_-8px_rgba(7,61,43,0.22)]"
          >
            <Search className="h-4 w-4 sm:h-5 sm:w-5 shrink-0 text-[#073D2B]" />
            <input
              type="text"
              value={heroQuery}
              onChange={(e) => setHeroQuery(e.target.value)}
              placeholder="Search Properties, City or Builder..."
              aria-label="Search Properties"
              className="min-w-0 flex-1 bg-transparent text-xs sm:text-sm text-[#17251F] placeholder:text-[#17251F]/50 focus:outline-none"
            />
            <Link
              to="/properties"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[#C7A45B]/55 bg-[#F7F6EF] px-3.5 py-1.5 text-xs font-semibold text-[#073D2B] hover:bg-[#EDE9D5] transition-colors whitespace-nowrap"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#16845B]" />
              <span>Filters</span>
            </Link>
            <button
              type="submit"
              aria-label="Search properties"
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-[#073D2B] px-4 sm:px-5 text-xs sm:text-sm font-semibold text-[#E8C56E] hover:bg-[#052F23] transition-colors cursor-pointer shrink-0"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Explore</span>
            </button>
          </form>

          {/* Popular Searches Tag Strip */}
          <div className="mt-5 mx-auto max-w-3xl">
            <p className="text-xs font-medium text-[#17251F]/70 mb-2">Popular Searches:</p>
            <div className="flex flex-wrap gap-2">
              {POPULAR_SEARCHES.map((chip) => (
                <Link
                  key={chip.label}
                  to={chip.to}
                  className="rounded-full border border-[#073D2B]/15 bg-white px-3.5 py-1.5 text-xs font-medium text-[#17251F] hover:border-[#073D2B] hover:bg-[#073D2B] hover:text-white transition-colors"
                >
                  {chip.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Swipeable Highlight Card Carousel (Safe & Secure / Buy as Group / Cashback) */}
          <div className="mx-auto max-w-5xl">
            <HeroHighlightCarousel />
          </div>

          {/* Compact Group & Cashback Value Cards + Gold Savings Summary */}
          <div className="mt-6 mx-auto max-w-5xl rounded-2xl border border-[#073D2B]/15 bg-[#EAE7DA] p-4 sm:p-6 shadow-xs">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-bold text-[#17251F]">Buy as a Group</h2>
                  <button
                    type="button"
                    onClick={() => openGroupJoinModal()}
                    className="rounded-full bg-[#073D2B] px-3 py-1 text-[11px] font-semibold text-[#E8C56E] hover:bg-[#052F23] cursor-pointer"
                  >
                    Get 5–10% Extra Discount*
                  </button>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#17251F]/80">
                  Join 3–7 buyers in the same project and negotiate directly with the developer. Each member buys their own apartment.
                </p>
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-bold text-[#17251F]">Get 3–5% Cashback*</h2>
                  <button
                    type="button"
                    onClick={() =>
                      openEnquiryModal({
                        type: 'enquiry',
                        heading: 'Check Cashback & Group Terms',
                      })
                    }
                    className="rounded-full bg-[#073D2B] px-3 py-1 text-[11px] font-semibold text-white hover:bg-[#052F23] cursor-pointer"
                  >
                    Illustrative offer
                  </button>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#17251F]/80">
                  We pass back our brokerage as extra savings (subject to eligibility and terms). On a ₹2 Cr home, savings are calculated per project.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-5 text-center space-y-2.5">
            <div className="mx-auto inline-block rounded-2xl sm:rounded-full border border-[#C7A45B] bg-white px-4 py-2 sm:px-6 text-xs sm:text-sm font-medium text-[#17251F] shadow-2xs">
              We have saved <strong className="font-bold">₹[XX] Cr</strong> for{' '}
              <strong className="font-bold">[XXX]+</strong> families. Buyers save{' '}
              <strong className="font-bold">[XX]%</strong> (illustrative placeholders pending audit).
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: TRUST AND SAVINGS */}
      <section className="py-10 bg-[#F7F6EF]">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="rounded-2xl border border-[#073D2B]/12 bg-white p-6 sm:p-8 text-center shadow-xs">
            <p className="text-xs font-semibold tracking-wider text-[#16845B] uppercase">
              Collective Savings Benchmarks (Illustrative Placeholders)
            </p>
            <p className="mt-2 text-sm sm:text-base text-[#17251F]/80 max-w-2xl mx-auto">
              We negotiate directly with developers as a group, aiming for institutional pricing and passing our brokerage back to you as extra savings.
            </p>
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <AnimatedCounter
                target={25}
                prefix="₹"
                suffix=" Cr*"
                label="Total Savings Target"
                sublabel="Placeholder benchmark — pending audit"
              />
              <AnimatedCounter
                target={150}
                suffix="+"
                label="Families Benefited Target"
                sublabel="Placeholder benchmark — pending audit"
              />
              <AnimatedCounter
                target={10}
                prefix="5–"
                suffix="%"
                label="Illustrative Extra Discount"
                sublabel="Subject to developer confirmation"
              />
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: TRUSTED DEVELOPERS CAROUSEL */}
      <section className="py-8 bg-white border-y border-[#073D2B]/10 overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
            <p className="text-xs font-semibold tracking-wider text-[#073D2B]/70 uppercase">
              Trusted Developer Marks (Reference Showcase)
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setMarqueeOffset(
                    (o) => (o - 1 + DEVELOPER_PARTNERS.length) % DEVELOPER_PARTNERS.length
                  )
                }
                aria-label="Previous developer logo"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#073D2B]/20 text-[#073D2B] hover:bg-[#F7F6EF] cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setMarqueeOffset((o) => (o + 1) % DEVELOPER_PARTNERS.length)}
                aria-label="Next developer logo"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#073D2B]/20 text-[#073D2B] hover:bg-[#F7F6EF] cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="relative overflow-hidden">
            <div className="animate-marquee gap-5">
              {[...DEVELOPER_PARTNERS, ...DEVELOPER_PARTNERS].map((dev, idx) => {
                const shifted =
                  DEVELOPER_PARTNERS[(idx + marqueeOffset) % DEVELOPER_PARTNERS.length];
                return (
                  <Link
                    key={`${shifted.id}-${idx}`}
                    to={`/properties?developer=${encodeURIComponent(shifted.shortCode)}`}
                    className="flex min-w-[165px] items-center justify-center gap-3 rounded-xl border border-[#073D2B]/10 bg-[#F7F6EF]/70 px-5 py-3 transition-colors hover:border-[#073D2B]/35 hover:bg-white"
                  >
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#073D2B] font-mono text-[10px] font-bold text-[#C7A45B]">
                      {shifted.shortCode.slice(0, 3)}
                    </span>
                    <span className="font-serif text-sm font-bold text-[#073D2B]">
                      {shifted.shortCode}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: REAL PEOPLE, REAL SAVINGS GALLERY (14 Slots) */}
      <RealPeopleGallerySection />

      {/* SECTION 5: SLEEK PROPERTY SEARCH BAR */}
      <section className="py-8 bg-[#F7F6EF]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <PropertySearchBar navigateOnSubmit={true} />
        </div>
      </section>

      {/* SECTION 6: 3 STACKED PROPERTY LISTING CATEGORIES (Matching PDF) */}
      <section className="py-12 lg:py-16 bg-[#F7F6EF]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-16">
          <PropertyCarouselRow
            title="Fast Selling · Ready to Move Properties"
            subtitle="Sample ready and near-possession listings eligible for 3–7 buyer group inquiries."
            category="ready-to-move"
          />

          <PropertyCarouselRow
            title="Featured Properties"
            subtitle="Flagship luxury residential samples along the Noida Expressway corridor."
            category="featured"
          />

          <PropertyCarouselRow
            title="Pre Launch Properties"
            subtitle="Early priority sample releases for cohesive buyer cohorts."
            category="pre-launch"
          />

          <div className="pt-2 text-center">
            <Link
              to="/properties"
              className="inline-flex items-center gap-2 rounded-full bg-[#073D2B] px-8 py-3.5 text-sm font-semibold text-white hover:bg-[#052F23] transition-colors"
            >
              <span>View All Properties</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION 7: MASTER PLAN COMPARISON + ZERO RISK ₹1450 BANNER (Matching PDF) */}
      <MasterPlanComparisonSection />

      <section className="py-8 bg-white border-b border-[#073D2B]/10">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-[#16845B]/25 bg-[#F1F3F1] p-6 sm:p-8 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-[#073D2B]">
                <CheckCircle2 className="h-5 w-5 text-[#16845B]" />
                <h3 className="font-serif text-xl font-semibold">
                  Zero Risk. 100% Value.
                </h3>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 text-xs text-[#17251F]/80">
                <span>• Lifetime Access — use whenever you are ready to buy</span>
                <span>• New sample project audits &amp; groups added regularly</span>
                <span>• Transparent brokerage terms — no hidden surprises</span>
                <span>• Reference membership terms subject to confirmation</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-5 shrink-0 border-t lg:border-t-0 lg:border-l border-[#073D2B]/12 pt-4 lg:pt-0 lg:pl-8">
              <div>
                <div className="text-[11px] font-medium text-[#17251F]/65">
                  Illustrative access tier
                </div>
                <div className="font-mono text-3xl font-bold text-[#073D2B] tabular-nums">
                  ₹1450
                </div>
                <div className="text-[11px] text-[#17251F]/60">One Time Payment (Demo)</div>
              </div>
              <Link
                to="/membership"
                className="rounded-full bg-[#073D2B] px-6 py-3 text-sm font-semibold text-[#C7A45B] hover:bg-[#052F23] transition-colors whitespace-nowrap"
              >
                Join Platform Now →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 8: PROPERTY VIDEO TOURS */}
      <VideoToursSection />

      {/* SECTION 9: OUR TOP DEVELOPER PARTNERS (Circular Medallions matching PDF) */}
      <section className="py-14 lg:py-20 bg-white border-t border-[#073D2B]/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#073D2B]">
            Our Top <span className="text-[#16845B]">Developer</span> Partners
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-[#17251F]/65">
            Reference developer emblems from our brief — verified active developer partnerships confirmed per project.
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-6 sm:gap-8">
            {DEVELOPER_PARTNERS.map((dev) => (
              <Link
                key={dev.id}
                to={`/properties?developer=${encodeURIComponent(dev.shortCode)}`}
                className="group flex flex-col items-center gap-2.5"
              >
                <div className="flex h-24 w-24 items-center justify-center rounded-full border-2 border-[#C7A45B] bg-[#073D2B] text-white shadow-md transition-transform group-hover:scale-105">
                  <span className="font-serif text-base font-bold tracking-wide text-[#C7A45B]">
                    {dev.shortCode}
                  </span>
                </div>
                <span className="text-xs font-semibold text-[#073D2B] group-hover:text-[#16845B]">
                  {dev.shortCode}
                </span>
              </Link>
            ))}
          </div>

          <div className="mt-8">
            <Link
              to="/developers"
              className="inline-flex items-center gap-2 rounded-full border border-[#073D2B]/25 px-6 py-2.5 text-xs font-semibold text-[#073D2B] hover:bg-[#073D2B] hover:text-white transition-colors"
            >
              <span>Explore Developer Directory</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION 10: ABOUT PROPERTY GROUP BUYING (Dark Forest Rounded Card matching PDF) */}
      <section className="py-12 lg:py-16 bg-[#F7F6EF]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#073D2B]">
              Unlock unbeatable deals through group buying
            </h2>
            <p className="mt-2 text-sm text-[#17251F]/70">
              Save big, stay secure, and enjoy full support from start to finish.
            </p>
          </div>

          <div className="overflow-hidden rounded-3xl bg-[#073D2B] p-8 sm:p-12 text-white shadow-xl">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-6 space-y-5">
                <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-white">
                  About Property Group Buying
                </h3>
                <p className="text-sm sm:text-base leading-relaxed text-white/85">
                  Buying a home is expensive, but what if homebuyers could team up with their future neighbours and negotiate better deals just like big investors do? That is what we have built at Property Group Buying—a platform helping homebuyers explore collective terms through group buying.
                </p>
                <div className="flex flex-wrap gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      openEnquiryModal({
                        type: 'enquiry',
                        heading: 'Get in Touch with Property Group Buying',
                      })
                    }
                    className="rounded-full bg-[#C7A45B] px-6 py-2.5 text-sm font-semibold text-[#052F23] hover:bg-[#d6b66f] cursor-pointer"
                  >
                    Get in Touch
                  </button>
                  <Link
                    to="/about"
                    className="rounded-full border border-white/30 px-6 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
                  >
                    Learn More ↗
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="overflow-hidden rounded-2xl border border-[#C7A45B]/35">
                  <img
                    src={SITE_CONFIG.images.corporateArchitecture}
                    alt="Modern residential building facade"
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="aspect-[4/3] w-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 11 & 12: HOW IT WORKS + EXPLAINER REEL + TOP EXCLUSIVE PROPERTIES */}
      <HowItWorksTimeline showExplainerAndBanner={true} />

      {/* SECTION 13: CASE STUDIES (PDF Asymmetric Dark Story Grid) */}
      <section className="py-16 lg:py-20 bg-white border-t border-[#073D2B]/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <p className="text-xs font-semibold tracking-wider text-[#16845B] uppercase">
              Case Studies · Illustrative Scenarios
            </p>
            <h2 className="mt-1 font-serif text-3xl sm:text-4xl font-semibold text-[#073D2B]">
              Real Estate Success Stories: Transforming Spaces
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left Stats Column */}
            <div className="lg:col-span-4 rounded-2xl border border-[#073D2B]/12 bg-[#F7F6EF] p-6 flex flex-col justify-between space-y-5">
              <div>
                <div className="font-mono text-2xl font-bold text-[#073D2B]">[XX]%*</div>
                <div className="text-xs text-[#17251F]/70">Average discount benchmark (illustrative)</div>
              </div>
              <div className="border-t border-[#073D2B]/10 pt-4">
                <div className="font-mono text-2xl font-bold text-[#073D2B]">[XXX]+</div>
                <div className="text-xs text-[#17251F]/70">Families benefited target (pending audit)</div>
              </div>
              <div className="border-t border-[#073D2B]/10 pt-4">
                <div className="font-mono text-2xl font-bold text-[#073D2B]">₹[XX] L*</div>
                <div className="text-xs text-[#17251F]/70">Illustrative per-family savings framework</div>
              </div>
              <Link
                to="/case-studies"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#16845B] hover:underline"
              >
                <span>Explore all illustrative case studies</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {/* Right Featured Dark Card: The Group Buying Revolution */}
            <div className="lg:col-span-8 relative overflow-hidden rounded-2xl bg-[#052F23] text-white p-8 flex flex-col justify-end min-h-[280px]">
              <img
                src={CASE_STUDIES[0].image}
                alt={CASE_STUDIES[0].title}
                loading="lazy"
                referrerPolicy="no-referrer"
                className="absolute inset-0 h-full w-full object-cover opacity-35"
              />
              <div className="relative z-10 max-w-xl space-y-3">
                <span className="text-xs font-semibold text-[#C7A45B]">
                  Featured Framework · {CASE_STUDIES[0].groupSize}
                </span>
                <h3 className="font-serif text-2xl sm:text-3xl font-semibold">
                  {CASE_STUDIES[0].title}.
                </h3>
                <p className="text-sm text-white/80 leading-relaxed">
                  {CASE_STUDIES[0].summary}
                </p>
                <Link
                  to="/case-studies"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#C7A45B] px-5 py-2 text-xs font-semibold text-[#052F23] hover:bg-[#d6b66f]"
                >
                  <span>Read More ↗</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Bottom 2-Column Case Study Cards */}
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
            {CASE_STUDIES.slice(1).map((cs) => (
              <article
                key={cs.id}
                className="overflow-hidden rounded-2xl bg-[#073D2B] text-white grid grid-cols-1 sm:grid-cols-12"
              >
                <div className="sm:col-span-5 min-h-[180px]">
                  <img
                    src={cs.image}
                    alt={cs.title}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="sm:col-span-7 p-6 flex flex-col justify-between">
                  <div>
                    <div className="text-[11px] font-medium text-[#C7A45B]">
                      {cs.location} · Illustrative
                    </div>
                    <h3 className="mt-1 font-serif text-lg font-semibold leading-snug">
                      {cs.title}
                    </h3>
                    <p className="mt-2 text-xs text-white/75 line-clamp-2">{cs.summary}</p>
                  </div>
                  <Link
                    to="/case-studies"
                    className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#C7A45B] hover:underline"
                  >
                    <span>Read more ↗</span>
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 14: CUSTOMER TESTIMONIALS */}
      <TestimonialsCarousel showSubmitOption={true} />

      {/* SECTION 15: INTERACTIVE HOME LOAN EMI CALCULATOR */}
      <section className="py-14 lg:py-20 bg-[#F7F6EF] border-t border-[#073D2B]/10">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <EMICalculatorWidget compactHeading={true} />
        </div>
      </section>

      {/* SECTION 16: FAQ SECTION */}
      <FAQSection />

      {/* SECTION 16: NEWSLETTER + RELATED SEARCH DIRECTORY */}
      <NewsletterSection />

      <section className="py-10 bg-[#F7F6EF] border-t border-[#073D2B]/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h3 className="text-xs font-semibold tracking-wider text-[#073D2B]/70 uppercase mb-5">
            Related to Your Search
          </h3>
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-5 text-xs text-[#17251F]/75">
            <div className="space-y-1.5">
              <div className="font-semibold text-[#073D2B]">By City</div>
              <Link to="/properties?city=Noida" className="block hover:text-[#16845B]">
                Group Buying in Noida
              </Link>
              <Link to="/properties?city=Gurugram" className="block hover:text-[#16845B]">
                Group Buying in Gurugram
              </Link>
              <Link to="/properties?city=Delhi" className="block hover:text-[#16845B]">
                Group Buying in Delhi
              </Link>
            </div>
            <div className="space-y-1.5">
              <div className="font-semibold text-[#073D2B]">By Configuration</div>
              <Link to="/properties?propertyType=3+BHK" className="block hover:text-[#16845B]">
                3 BHK Group Residences
              </Link>
              <Link to="/properties?propertyType=4+BHK" className="block hover:text-[#16845B]">
                4 BHK Luxury Apartments
              </Link>
              <Link to="/properties?propertyType=5+BHK" className="block hover:text-[#16845B]">
                5 BHK Sky Suites
              </Link>
            </div>
            <div className="space-y-1.5">
              <div className="font-semibold text-[#073D2B]">Reference Developers</div>
              <Link to="/properties?developer=ACE" className="block hover:text-[#16845B]">
                ACE Group Projects
              </Link>
              <Link to="/properties?developer=M3M" className="block hover:text-[#16845B]">
                M3M Sample Residences
              </Link>
              <Link to="/properties?developer=ELDECO" className="block hover:text-[#16845B]">
                Eldeco Sample Projects
              </Link>
            </div>
            <div className="space-y-1.5">
              <div className="font-semibold text-[#073D2B]">Inventory Stage</div>
              <Link to="/properties?inventory=ready-to-move" className="block hover:text-[#16845B]">
                Ready to Move Homes
              </Link>
              <Link to="/properties?inventory=featured" className="block hover:text-[#16845B]">
                Featured Residences
              </Link>
              <Link to="/properties?inventory=pre-launch" className="block hover:text-[#16845B]">
                Pre-Launch Priority
              </Link>
            </div>
            <div className="space-y-1.5">
              <div className="font-semibold text-[#073D2B]">Tools &amp; Advisory</div>
              <Link to="/emi-calculator" className="block hover:text-[#16845B]">
                Home Loan EMI Calculator
              </Link>
              <Link to="/group-buying" className="block hover:text-[#16845B]">
                Active Buyer Circles
              </Link>
              <Link to="/how-it-works" className="block hover:text-[#16845B]">
                Master Plan Audit Guide
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
