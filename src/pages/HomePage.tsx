import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Edit3,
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
import { CASE_STUDIES, DEVELOPER_PARTNERS, FAQ_ITEMS } from '../data/platformData';
import { useAppContext } from '../context/AppContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { PropertySearchBar } from '../components/home/PropertySearchBar';
import { PropertyCard } from '../components/common/PropertyCard';
import { DeveloperLogo } from '../components/common/DeveloperLogo';
import { SmartRecommendationsSection } from '../components/common/SmartRecommendationsSection';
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
  { label: 'Noida', to: '/properties?city=Noida' },
  { label: 'Greater Noida', to: '/properties?city=Greater+Noida' },
  { label: 'Yamuna Expressway', to: '/properties?city=Yamuna+Expressway' },
  { label: 'Delhi', to: '/properties?city=Delhi' },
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
    image: SITE_CONFIG.images.luxuryAerial,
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
    image: SITE_CONFIG.images.luxuryTowers,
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
    image: SITE_CONFIG.images.luxuryLiving,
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
        className="glass-card relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#F7F5FF] via-white to-[#F0EDFF] p-3.5 min-[380px]:p-5 sm:p-7 shadow-[0_14px_38px_-16px_rgba(53,32,143,0.14)] cursor-pointer select-none"
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={{ opacity: 0, x: 14 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -14 }}
            transition={{ duration: 0.28, ease: 'easeOut' }}
            className="grid grid-cols-12 items-center gap-2.5 min-[380px]:gap-3 sm:gap-6"
          >
            <div className="col-span-7 space-y-1.5 sm:space-y-2 min-w-0">
              <div className="text-[9.5px] min-[380px]:text-[10px] sm:text-[11px] font-bold tracking-wider text-[#7048E8] uppercase">
                {current.eyebrow}
              </div>
              <h2 className="font-display text-base min-[380px]:text-lg sm:text-2xl font-bold text-[#21165C] leading-tight">
                {current.title}
              </h2>
              <p className="text-xs min-[380px]:text-sm sm:text-lg font-bold leading-snug text-[#35208F]">
                {current.headline}
              </p>
              <p className="text-[11px] min-[380px]:text-xs sm:text-sm leading-relaxed text-[#666579] max-w-xl">
                {current.description}
              </p>
            </div>

            {/* Right: Framed Property Image + Animated Floating Crest */}
            <div className="col-span-5 flex flex-col items-center justify-center relative">
              <div className="relative flex flex-col items-center w-full max-w-[190px]">
                <div className="relative h-20 min-[380px]:h-24 w-full sm:h-30 overflow-hidden rounded-2xl border border-[#E6DFFF] shadow-md bg-[#21165C]">
                  <motion.img
                    src={current.image}
                    alt={current.imageCaption}
                    initial={{ scale: 1.08 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 0.6, ease: 'easeOut' }}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover opacity-90"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#21165C]/80 via-transparent to-transparent" />
                  <span className="absolute bottom-1.5 left-2.5 right-2 text-[10px] font-semibold text-[#E6DFFF] truncate">
                    {current.imageCaption}
                  </span>
                </div>

                {/* Floating Crest Badge */}
                <motion.div
                  animate={{ y: [0, -4, 0] }}
                  transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                  className="-mt-5 relative z-10 flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-2xl border-2 border-white bg-purple-gradient text-white shadow-lg"
                >
                  {current.icon === 'shield' && (
                    <ShieldCheck className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
                  )}
                  {current.icon === 'users' && (
                    <Users className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
                  )}
                  {current.icon === 'growth' && (
                    <TrendingUp className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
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
              idx === activeSlide ? 'w-6 bg-[#35208F]' : 'w-1.5 bg-[#35208F]/20'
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
    <div ref={ref} className="rounded-2xl border border-[#EAE8F2] bg-[#F8F7FF] p-5 text-center">
      <div className="font-mono text-2xl sm:text-3xl font-bold text-[#35208F] tabular-nums">
        {prefix}
        {value}
        {suffix}
      </div>
      <div className="mt-1.5 text-sm font-semibold text-[#21165C]">{label}</div>
      <div className="mt-1 text-[11px] text-[#85839A]">{sublabel}</div>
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
  const { properties } = useAppContext();
  const catalog = properties.length > 0 ? properties : SAMPLE_PROPERTIES;
  const allInCategory = catalog.filter((p) => p.category === category);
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
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#21165C]">
            {title}
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-[#666579]">{subtitle}</p>
        </div>
        <div className="flex items-center gap-2.5">
          {canSlide && (
            <>
              <button
                type="button"
                onClick={() => setOffset((o) => Math.max(0, o - 1))}
                disabled={offset === 0}
                aria-label={`Previous ${title}`}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#EAE8F2] bg-white text-[#35208F] hover:bg-[#F7F5FF] disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setOffset((o) => Math.min(allInCategory.length - 3, o + 1))}
                disabled={offset >= allInCategory.length - 3}
                aria-label={`Next ${title}`}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#EAE8F2] bg-white text-[#35208F] hover:bg-[#F7F5FF] disabled:opacity-40 cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </>
          )}
          {allInCategory.length > 3 && (
            <button
              type="button"
              onClick={() => setShowAll((s) => !s)}
              className="rounded-full border border-[#EAE8F2] bg-white px-4 py-1.5 text-xs font-semibold text-[#35208F] hover:bg-[#35208F] hover:text-white transition-colors cursor-pointer"
            >
              {showAll ? 'Show 3' : 'Load More'}
            </button>
          )}
          <Link
            to={`/properties?inventory=${category}`}
            className="rounded-full border border-[#EAE8F2] bg-white px-4 py-1.5 text-xs font-semibold text-[#35208F] hover:bg-[#35208F] hover:text-white transition-colors whitespace-nowrap"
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
  const {
    openEnquiryModal,
    openGroupJoinModal,
    siteContent,
    developers,
    faqs,
    adminToken,
    editorQuickEdit,
    openEditorSectionDrawer,
  } = useAppContext();

  const liveDevelopers = developers.length > 0 ? developers : DEVELOPER_PARTNERS;
  const liveFaqs = faqs.length > 0 ? faqs : FAQ_ITEMS;

  useDocumentTitle(
    'Property Group Buying – Shared Dreams. Smart Ownership.',
    'Join 3–7 like-minded buyers in the same residential project and negotiate directly with developers while every member buys their own apartment.',
    {
      faqItems: liveFaqs.slice(0, 6).map((f) => ({
        question: f.question,
        answer: f.answer,
      })),
    }
  );

  const [marqueeOffset, setMarqueeOffset] = useState(0);
  const [heroQuery, setHeroQuery] = useState('');
  const navigate = useNavigate();

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = heroQuery.trim();
    navigate(trimmed ? `/properties?project=${encodeURIComponent(trimmed)}` : '/properties');
  };

  return (
    <main className="bg-white overflow-x-hidden">
      {/* SECTION 1: LUXURY LAVENDER & ROYAL PURPLE HERO + ELEVATED SEARCH + POPULAR SEARCHES + HIGHLIGHT CAROUSEL */}
      <section className="pt-4 pb-12 sm:pt-6 sm:pb-14 bg-hero-lavender">
        <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8">
          {/* Hero Showcase Card with Soft Lavender Palette & Luxury Real Estate Architecture */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="glass-card relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#F7F5FF] via-[#F0EDFF] to-[#E6DFFF]/80 px-5 pt-7 pb-14 sm:px-10 sm:pt-11 sm:pb-16 lg:px-14 shadow-[0_24px_56px_-22px_rgba(53,32,143,0.22)]"
          >
            {/* Subtle Architectural Grid Accent */}
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full opacity-40"
            >
              <defs>
                <pattern id="heroLavenderGrid" width="32" height="32" patternUnits="userSpaceOnUse">
                  <path
                    d="M 16 13 L 16 19 M 13 16 L 19 16"
                    fill="none"
                    stroke="#7048E8"
                    strokeWidth="1"
                    strokeOpacity="0.22"
                  />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#heroLavenderGrid)" />
            </svg>

            {/* Luxury Residential Architecture Visual on Right (preserved visibly across mobile & desktop) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-0 top-0 bottom-0 w-[56%] sm:w-[54%] lg:w-[52%] overflow-hidden"
            >
              <motion.img
                src={siteContent.heroImageUrl || SITE_CONFIG.images.luxuryHero}
                alt="Luxury contemporary villa and residential glass towers"
                fetchPriority="high"
                decoding="async"
                sizes="(max-width: 640px) 56vw, 52vw"
                referrerPolicy="no-referrer"
                animate={{ scale: [1, 1.04, 1] }}
                transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
                className="h-full w-full object-cover object-center opacity-55 sm:opacity-85 [mask-image:linear-gradient(to_right,transparent_0%,rgba(0,0,0,0.45)_34%,black_100%)]"
              />
            </div>

            {adminToken && editorQuickEdit && (
              <button
                type="button"
                onClick={() => openEditorSectionDrawer('hero')}
                className="absolute right-4 top-4 z-20 inline-flex items-center gap-1.5 rounded-full bg-[#21165C] px-3 py-1.5 text-xs font-semibold text-white shadow-md hover:bg-[#35208F] cursor-pointer"
              >
                <Edit3 className="h-3.5 w-3.5 text-[#C4B5FD]" />
                <span>Edit Hero</span>
              </button>
            )}

            <div className="relative z-10 max-w-xl space-y-3.5 sm:space-y-4">
              {/* Top Eyebrow */}
              <div className="inline-flex items-center gap-1.5 rounded-full border border-[#E6DFFF] bg-white/90 px-3 sm:px-3.5 py-1 text-[10.5px] sm:text-xs font-semibold text-[#35208F] shadow-2xs backdrop-blur-md">
                <Sparkles className="h-3.5 w-3.5 text-[#7048E8]" />
                <span>{siteContent.heroBadge || 'Group Power + Verified Audits'}</span>
              </div>

              {/* Bold Poppins Headline */}
              {siteContent.heroHeadline &&
              siteContent.heroHeadline !== 'Access Deals, Buy Better' ? (
                <h1 className="font-display text-[1.95rem] min-[380px]:text-[2.25rem] sm:text-5xl lg:text-[3.5rem] font-extrabold leading-[1.06] tracking-tight text-[#21165C] drop-shadow-[0_1px_8px_rgba(247,245,255,0.85)]">
                  {siteContent.heroHeadline}
                </h1>
              ) : (
                <h1 className="font-display text-[1.95rem] min-[380px]:text-[2.25rem] sm:text-5xl lg:text-[3.5rem] font-extrabold leading-[1.06] tracking-tight text-[#21165C] drop-shadow-[0_1px_8px_rgba(247,245,255,0.85)]">
                  Access Deals,
                  <span className="block text-purple-gradient">Buy Better</span>
                </h1>
              )}

              {siteContent.heroSubtitle &&
              siteContent.heroSubtitle !==
                'Get Group Discounts + 100% verified brokerage savings on your dream home.' ? (
                <p className="max-w-[85%] min-[380px]:max-w-[88%] sm:max-w-md rounded-xl bg-[#F7F5FF]/70 sm:bg-transparent px-2.5 py-1.5 sm:p-0 backdrop-blur-[3px] sm:backdrop-blur-none text-xs min-[380px]:text-sm sm:text-lg font-medium leading-relaxed text-[#4F4E63] sm:text-[#666579]">
                  {siteContent.heroSubtitle}
                </p>
              ) : (
                <p className="max-w-[85%] min-[380px]:max-w-[88%] sm:max-w-md rounded-xl bg-[#F7F5FF]/70 sm:bg-transparent px-2.5 py-1.5 sm:p-0 backdrop-blur-[3px] sm:backdrop-blur-none text-xs min-[380px]:text-sm sm:text-lg font-medium leading-relaxed text-[#4F4E63] sm:text-[#666579]">
                  Get <strong className="font-bold text-[#35208F]">Group Discounts</strong> + 100%
                  verified brokerage savings on your dream home.
                </p>
              )}

              {/* Become Member Gradient Pill CTA + Direct Advisory Enquiry */}
              <div className="pt-1 flex flex-wrap items-center gap-2.5 sm:gap-3">
                <button
                  type="button"
                  onClick={() => openGroupJoinModal()}
                  className="group inline-flex min-h-[46px] sm:min-h-[48px] items-center gap-2 sm:gap-2.5 rounded-full bg-purple-gradient pl-5 sm:pl-6 pr-2 sm:pr-2.5 py-2 sm:py-2.5 text-xs min-[380px]:text-sm sm:text-base font-bold text-white shadow-[0_14px_30px_-10px_rgba(56,35,165,0.6)] transition-transform hover:scale-[1.02] cursor-pointer"
                >
                  <span>{siteContent.heroPrimaryCta || 'Become Member'}</span>
                  <span className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full bg-white text-[#35208F] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    openEnquiryModal({
                      type: 'enquiry',
                      heading: 'Request Priority Group Advisory',
                    })
                  }
                  className="inline-flex min-h-[46px] sm:min-h-[48px] items-center gap-2 rounded-full border border-[#35208F]/20 bg-white/88 px-4 sm:px-5 py-2 sm:py-2.5 text-xs sm:text-sm font-semibold text-[#21165C] backdrop-blur-md hover:bg-white cursor-pointer shadow-2xs"
                >
                  <span>{siteContent.heroSecondaryCta || 'Book Free Consultation'}</span>
                </button>
              </div>
            </div>
          </motion.div>

          {/* Overlapping Elevated Search Pill */}
          <form
            onSubmit={handleHeroSearch}
            className="glass-surface relative z-20 mx-1 sm:mx-auto -mt-7 max-w-3xl flex items-center gap-2 rounded-full! p-1.5 pl-4 shadow-[0_18px_42px_-12px_rgba(53,32,143,0.22)]"
          >
            <Search className="h-4 w-4 sm:h-5 sm:w-5 shrink-0 text-[#7048E8]" />
            <input
              type="text"
              value={heroQuery}
              onChange={(e) => setHeroQuery(e.target.value)}
              placeholder="Search Properties, City or Builder..."
              aria-label="Search Properties"
              className="min-w-0 flex-1 bg-transparent text-xs sm:text-sm text-[#17162B] placeholder:text-[#85839A] focus:outline-none"
            />
            <Link
              to="/properties"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[#EAE8F2] bg-[#F7F5FF] px-3.5 py-1.5 text-xs font-semibold text-[#35208F] hover:bg-[#F0EDFF] transition-colors whitespace-nowrap"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#7048E8]" />
              <span>Filters</span>
            </Link>
            <button
              type="submit"
              aria-label="Search properties"
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-purple-gradient px-4 sm:px-5 text-xs sm:text-sm font-semibold text-white hover:opacity-95 transition-opacity cursor-pointer shrink-0"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Explore</span>
            </button>
          </form>

          {/* Popular Searches Tag Strip */}
          <div className="mt-5 mx-auto max-w-3xl">
            <p className="text-xs font-medium text-[#666579] mb-2">Popular Searches:</p>
            <div className="flex flex-wrap gap-2">
              {POPULAR_SEARCHES.map((chip) => (
                <Link
                  key={chip.label}
                  to={chip.to}
                  className="rounded-full border border-[#EAE8F2] bg-white px-3.5 py-1.5 text-xs font-medium text-[#35208F] hover:border-[#7048E8] hover:bg-[#35208F] hover:text-white transition-colors"
                >
                  {chip.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Swipeable Highlight Card Carousel */}
          <div className="mx-auto max-w-5xl">
            <HeroHighlightCarousel />
          </div>

          {/* Compact Group & Cashback Value Cards */}
          <div className="mt-6 mx-auto max-w-5xl rounded-2xl border border-[#EAE8F2] bg-[#F0EDFF]/75 p-4 sm:p-6 shadow-2xs relative">
            {adminToken && editorQuickEdit && (
              <button
                type="button"
                onClick={() => openEditorSectionDrawer('stats')}
                className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-[#21165C] px-2.5 py-1 text-[11px] font-semibold text-white cursor-pointer"
              >
                <Edit3 className="h-3 w-3 text-[#C4B5FD]" />
                <span>Edit Cards &amp; Stats</span>
              </button>
            )}
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-base font-bold text-[#21165C]">
                    {siteContent.groupCardTitle || 'Buy as a Group'}
                  </h2>
                  <button
                    type="button"
                    onClick={() => openGroupJoinModal()}
                    className="rounded-full bg-purple-gradient px-3 py-1 text-[11px] font-semibold text-white hover:opacity-95 cursor-pointer"
                  >
                    {siteContent.groupCardBadge || 'Get 5–10% Extra Discount*'}
                  </button>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#666579]">
                  {siteContent.groupCardDesc ||
                    'Join 3–7 buyers in the same project and negotiate directly with the developer. Each member buys their own apartment.'}
                </p>
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-base font-bold text-[#21165C]">
                    {siteContent.cashbackCardTitle || 'Get 3–5% Cashback*'}
                  </h2>
                  <button
                    type="button"
                    onClick={() =>
                      openEnquiryModal({
                        type: 'enquiry',
                        heading: 'Check Cashback & Group Terms',
                      })
                    }
                    className="rounded-full bg-[#21165C] px-3 py-1 text-[11px] font-semibold text-white hover:bg-[#35208F] cursor-pointer"
                  >
                    {siteContent.cashbackCardBadge || 'Illustrative offer'}
                  </button>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#666579]">
                  {siteContent.cashbackCardDesc ||
                    'We pass back our brokerage as extra savings (subject to eligibility and terms). On a ₹2 Cr home, savings are calculated per project.'}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-5 text-center space-y-2.5">
            {siteContent.savingsBannerText &&
            siteContent.savingsBannerText !==
              'We have saved ₹[XX] Cr for [XXX]+ families. Buyers save [XX]% (illustrative placeholders pending audit).' ? (
              <div className="mx-auto inline-block rounded-2xl sm:rounded-full border border-[#E6DFFF] bg-white px-4 py-2 sm:px-6 text-xs sm:text-sm font-medium text-[#17162B] shadow-2xs">
                {siteContent.savingsBannerText}
              </div>
            ) : (
              <div className="mx-auto inline-block rounded-2xl sm:rounded-full border border-[#E6DFFF] bg-white px-4 py-2 sm:px-6 text-xs sm:text-sm font-medium text-[#17162B] shadow-2xs">
                We have saved <strong className="font-bold text-[#35208F]">₹[XX] Cr</strong> for{' '}
                <strong className="font-bold text-[#35208F]">[XXX]+</strong> families. Buyers save{' '}
                <strong className="font-bold text-[#35208F]">[XX]%</strong> (illustrative placeholders pending audit).
              </div>
            )}
          </div>
        </div>
      </section>

      {/* SECTION 2: TRUST AND SAVINGS */}
      <section className="py-10 bg-[#F8F7FF]">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="rounded-2xl border border-[#EAE8F2] bg-white p-6 sm:p-8 text-center shadow-[0_12px_34px_-16px_rgba(33,22,92,0.12)]">
            <p className="text-xs font-semibold tracking-wider text-[#7048E8] uppercase">
              {siteContent.trustEyebrow || 'Collective Savings Benchmarks (Illustrative Placeholders)'}
            </p>
            <p className="mt-2 text-sm sm:text-base text-[#666579] max-w-2xl mx-auto">
              {siteContent.trustSubtitle ||
                'We negotiate directly with developers as a group, aiming for institutional pricing and passing our brokerage back to you as extra savings.'}
            </p>
            <div className="mt-6 grid grid-cols-1 gap-3.5 min-[480px]:grid-cols-3 sm:gap-4">
              {siteContent.stat1Value && siteContent.stat1Value !== '₹25 Cr*' ? (
                <div className="rounded-2xl border border-[#EAE8F2] bg-[#F8F7FF] p-5 text-center">
                  <div className="font-mono text-2xl sm:text-3xl font-bold text-[#35208F] tabular-nums">
                    {siteContent.stat1Value}
                  </div>
                  <div className="mt-1.5 text-sm font-semibold text-[#21165C]">
                    {siteContent.stat1Label || 'Total Savings Target'}
                  </div>
                  <div className="mt-1 text-[11px] text-[#85839A]">
                    {siteContent.stat1Sublabel || ''}
                  </div>
                </div>
              ) : (
                <AnimatedCounter
                  target={25}
                  prefix="₹"
                  suffix=" Cr*"
                  label={siteContent.stat1Label || 'Total Savings Target'}
                  sublabel={siteContent.stat1Sublabel || 'Placeholder benchmark — pending audit'}
                />
              )}

              {siteContent.stat2Value && siteContent.stat2Value !== '150+' ? (
                <div className="rounded-2xl border border-[#EAE8F2] bg-[#F8F7FF] p-5 text-center">
                  <div className="font-mono text-2xl sm:text-3xl font-bold text-[#35208F] tabular-nums">
                    {siteContent.stat2Value}
                  </div>
                  <div className="mt-1.5 text-sm font-semibold text-[#21165C]">
                    {siteContent.stat2Label || 'Families Benefited Target'}
                  </div>
                  <div className="mt-1 text-[11px] text-[#85839A]">
                    {siteContent.stat2Sublabel || ''}
                  </div>
                </div>
              ) : (
                <AnimatedCounter
                  target={150}
                  suffix="+"
                  label={siteContent.stat2Label || 'Families Benefited Target'}
                  sublabel={siteContent.stat2Sublabel || 'Placeholder benchmark — pending audit'}
                />
              )}

              {siteContent.stat3Value && siteContent.stat3Value !== '5–10%' ? (
                <div className="rounded-2xl border border-[#EAE8F2] bg-[#F8F7FF] p-5 text-center">
                  <div className="font-mono text-2xl sm:text-3xl font-bold text-[#35208F] tabular-nums">
                    {siteContent.stat3Value}
                  </div>
                  <div className="mt-1.5 text-sm font-semibold text-[#21165C]">
                    {siteContent.stat3Label || 'Illustrative Extra Discount'}
                  </div>
                  <div className="mt-1 text-[11px] text-[#85839A]">
                    {siteContent.stat3Sublabel || ''}
                  </div>
                </div>
              ) : (
                <AnimatedCounter
                  target={10}
                  prefix="5–"
                  suffix="%"
                  label={siteContent.stat3Label || 'Illustrative Extra Discount'}
                  sublabel={siteContent.stat3Sublabel || 'Subject to developer confirmation'}
                />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: TRUSTED DEVELOPERS CAROUSEL */}
      <section className="py-8 bg-white border-y border-[#EAE8F2] overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
            <p className="text-xs font-semibold tracking-wider text-[#35208F] uppercase">
              Trusted Developer Marks (Reference Showcase)
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setMarqueeOffset(
                    (o) => (o - 1 + liveDevelopers.length) % liveDevelopers.length
                  )
                }
                aria-label="Previous developer logo"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#EAE8F2] text-[#35208F] hover:bg-[#F7F5FF] cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setMarqueeOffset((o) => (o + 1) % liveDevelopers.length)}
                aria-label="Next developer logo"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#EAE8F2] text-[#35208F] hover:bg-[#F7F5FF] cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="relative overflow-hidden">
            <div className="animate-marquee gap-4 sm:gap-5">
              {[...liveDevelopers, ...liveDevelopers].map((dev, idx) => {
                const shifted =
                  liveDevelopers[(idx + marqueeOffset) % liveDevelopers.length];
                return (
                  <Link
                    key={`${shifted.id}-${idx}`}
                    to={`/properties?developer=${encodeURIComponent(shifted.shortCode)}`}
                    className="block shrink-0"
                  >
                    <DeveloperLogo
                      developerId={shifted.id}
                      developerName={shifted.name}
                      shortCode={shifted.shortCode}
                      logoUrl={shifted.logoUrl}
                      variant="marquee"
                    />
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
      <section className="py-8 bg-[#F8F7FF]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <PropertySearchBar navigateOnSubmit={true} />
        </div>
      </section>

      {/* SECTION 6: 3 STACKED PROPERTY LISTING CATEGORIES */}
      <section className="py-12 lg:py-16 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-16">
          {adminToken && editorQuickEdit && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#7048E8]/30 bg-[#F8F7FF] px-4 py-3 text-xs">
              <span className="font-semibold text-[#21165C]">
                Editor Tools: Manage Property Projects or Section Headings
              </span>
              <div className="flex flex-wrap gap-2">
                <Link
                  to="/admin?tab=properties&action=new"
                  className="rounded-xl bg-purple-gradient px-3.5 py-1.5 font-semibold text-white"
                >
                  + Add New Project
                </Link>
                <button
                  type="button"
                  onClick={() => openEditorSectionDrawer('sections')}
                  className="rounded-xl border border-[#EAE8F2] bg-white px-3.5 py-1.5 font-semibold text-[#35208F] cursor-pointer"
                >
                  Edit Section Titles
                </button>
              </div>
            </div>
          )}
          <PropertyCarouselRow
            title={siteContent.readySectionTitle || 'Fast Selling · Ready to Move Properties'}
            subtitle={
              siteContent.readySectionSubtitle ||
              'Sample ready and near-possession listings eligible for 3–7 buyer group inquiries.'
            }
            category="ready-to-move"
          />

          <PropertyCarouselRow
            title={siteContent.featuredSectionTitle || 'Featured Properties'}
            subtitle={
              siteContent.featuredSectionSubtitle ||
              'Flagship luxury residential samples along the Noida Expressway corridor.'
            }
            category="featured"
          />

          <PropertyCarouselRow
            title={siteContent.preLaunchSectionTitle || 'Pre Launch Properties'}
            subtitle={
              siteContent.preLaunchSectionSubtitle ||
              'Early priority sample releases for cohesive buyer cohorts.'
            }
            category="pre-launch"
          />

          <div className="pt-2 text-center">
            <Link
              to="/properties"
              className="inline-flex items-center gap-2 rounded-full bg-purple-gradient px-8 py-3.5 text-sm font-semibold text-white shadow-[0_14px_30px_-10px_rgba(56,35,165,0.5)] hover:opacity-95 transition-opacity"
            >
              <span>View All Properties</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* SMART BUDGET RECOMMENDATIONS */}
      <SmartRecommendationsSection />

      {/* SECTION 7: MASTER PLAN COMPARISON + ZERO RISK ₹1,000 BANNER */}
      <MasterPlanComparisonSection />

      <section className="py-8 bg-[#F8F7FF] border-b border-[#EAE8F2]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="glass-card rounded-2xl border border-[#E6DFFF] p-6 sm:p-8 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between relative">
            {adminToken && editorQuickEdit && (
              <button
                type="button"
                onClick={() => openEditorSectionDrawer('about')}
                className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-[#21165C] px-2.5 py-1 text-[11px] font-semibold text-white cursor-pointer"
              >
                <Edit3 className="h-3 w-3 text-[#C4B5FD]" />
                <span>Edit Banner</span>
              </button>
            )}
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-[#21165C]">
                <CheckCircle2 className="h-5 w-5 text-[#7048E8]" />
                <h3 className="font-display text-xl font-bold">
                  {siteContent.zeroRiskTitle || 'Zero Risk. 100% Value.'}
                </h3>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 text-xs text-[#666579]">
                {(siteContent.zeroRiskBulletsText ||
                  'Lifetime Access — use whenever you are ready to buy\nNew project master plan audits & groups added regularly\nTransparent brokerage terms — no hidden surprises\nVerified ₹1,100 INR one-time Premium Membership')
                  .split('\n')
                  .filter(Boolean)
                  .map((bullet, i) => (
                    <span key={i}>• {bullet}</span>
                  ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-5 shrink-0 border-t lg:border-t-0 lg:border-l border-[#EAE8F2] pt-4 lg:pt-0 lg:pl-8">
              <div>
                <div className="text-[11px] font-medium text-[#666579]">
                  Premium Membership
                </div>
                <div className="font-mono text-3xl font-bold text-[#21165C] tabular-nums">
                  {SITE_CONFIG.membership.illustrativeFeeLabel}
                </div>
                <div className="text-[11px] text-[#85839A]">One Time Payment (INR)</div>
              </div>
              <Link
                to="/membership"
                className="rounded-full bg-purple-gradient px-6 py-3 text-sm font-semibold text-white shadow-sm hover:opacity-95 transition-opacity whitespace-nowrap"
              >
                Join Membership ({SITE_CONFIG.membership.illustrativeFeeLabel}) →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 8: PROPERTY VIDEO TOURS */}
      <VideoToursSection />

      {/* SECTION 9: OUR TOP DEVELOPER PARTNERS */}
      <section className="py-14 lg:py-20 bg-white border-t border-[#EAE8F2]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#21165C]">
            Our Top <span className="text-purple-gradient">Developer</span> Partners
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-[#666579]">
            Reference developer emblems from our brief — verified active developer partnerships confirmed per project.
          </p>

          <div className="mt-10 grid grid-cols-2 min-[440px]:grid-cols-3 sm:flex sm:flex-wrap items-center justify-items-center sm:justify-center gap-4 sm:gap-7">
            {liveDevelopers.map((dev) => (
              <Link
                key={dev.id}
                to={`/properties?developer=${encodeURIComponent(dev.shortCode)}`}
                className="group flex flex-col items-center gap-2"
              >
                <DeveloperLogo
                  developerId={dev.id}
                  developerName={dev.name}
                  shortCode={dev.shortCode}
                  logoUrl={dev.logoUrl}
                  variant="emblem"
                />
              </Link>
            ))}
          </div>

          <div className="mt-8">
            <Link
              to="/developers"
              className="inline-flex items-center gap-2 rounded-full border border-[#EAE8F2] bg-[#F7F5FF] px-6 py-2.5 text-xs font-semibold text-[#35208F] hover:bg-[#35208F] hover:text-white transition-colors"
            >
              <span>Explore Developer Directory</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION 10: ABOUT PROPERTY GROUP BUYING */}
      <section className="py-12 lg:py-16 bg-[#F8F7FF]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-8 relative">
            {adminToken && editorQuickEdit && (
              <button
                type="button"
                onClick={() => openEditorSectionDrawer('about')}
                className="mb-2 inline-flex items-center gap-1 rounded-full bg-[#21165C] px-3 py-1 text-[11px] font-semibold text-white cursor-pointer"
              >
                <Edit3 className="h-3 w-3 text-[#C4B5FD]" />
                <span>Edit About Section</span>
              </button>
            )}
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#21165C]">
              {siteContent.aboutSectionHeading || 'Unlock unbeatable deals through group buying'}
            </h2>
            <p className="mt-2 text-sm text-[#666579]">
              {siteContent.aboutSectionSubtitle ||
                'Save big, stay secure, and enjoy full support from start to finish.'}
            </p>
          </div>

          <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-[#21165C] via-[#35208F] to-[#4F32C8] p-8 sm:p-12 text-white shadow-[0_24px_56px_-18px_rgba(33,22,92,0.4)]">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-6 space-y-5">
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
                  {siteContent.aboutCardTitle || 'About Property Group Buying'}
                </h3>
                <p className="text-sm sm:text-base leading-relaxed text-[#E6DFFF]/90">
                  {siteContent.aboutSummary ||
                    'Buying a home is expensive, but what if homebuyers could team up with their future neighbours and negotiate better deals just like big investors do? That is what we have built at Property Group Buying—a platform helping homebuyers explore collective terms through group buying.'}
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
                    className="rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-[#21165C] hover:bg-[#F0EDFF] shadow-sm cursor-pointer"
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
                <div className="overflow-hidden rounded-2xl border border-white/20 shadow-lg">
                  <img
                    src={siteContent.aboutImageUrl || SITE_CONFIG.images.luxuryLiving}
                    alt="Luxury double-height residential living room interior"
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

      {/* SECTION 13: CASE STUDIES (Asymmetric Story Grid) */}
      <section className="py-16 lg:py-20 bg-white border-t border-[#EAE8F2]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <p className="text-xs font-semibold tracking-wider text-[#7048E8] uppercase">
              {siteContent.caseStudiesEyebrow || 'Case Studies · Illustrative Scenarios'}
            </p>
            <h2 className="mt-1 font-display text-3xl sm:text-4xl font-bold text-[#21165C]">
              {siteContent.caseStudiesTitle || 'Real Estate Success Stories: Transforming Spaces'}
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left Stats Column */}
            <div className="lg:col-span-4 rounded-2xl border border-[#EAE8F2] bg-[#F8F7FF] p-6 flex flex-col justify-between space-y-5">
              <div>
                <div className="font-mono text-2xl font-bold text-[#35208F]">[XX]%*</div>
                <div className="text-xs text-[#666579]">Average discount benchmark (illustrative)</div>
              </div>
              <div className="border-t border-[#EAE8F2] pt-4">
                <div className="font-mono text-2xl font-bold text-[#35208F]">[XXX]+</div>
                <div className="text-xs text-[#666579]">Families benefited target (pending audit)</div>
              </div>
              <div className="border-t border-[#EAE8F2] pt-4">
                <div className="font-mono text-2xl font-bold text-[#35208F]">₹[XX] L*</div>
                <div className="text-xs text-[#666579]">Illustrative per-family savings framework</div>
              </div>
              <Link
                to="/case-studies"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7048E8] hover:underline"
              >
                <span>Explore all illustrative case studies</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {/* Right Featured Dark Card: The Group Buying Revolution */}
            <div className="lg:col-span-8 relative overflow-hidden rounded-2xl bg-[#21165C] text-white p-8 flex flex-col justify-end min-h-[280px] shadow-md">
              <img
                src={CASE_STUDIES[0].image}
                alt={CASE_STUDIES[0].title}
                loading="lazy"
                referrerPolicy="no-referrer"
                className="absolute inset-0 h-full w-full object-cover opacity-35"
              />
              <div className="relative z-10 max-w-xl space-y-3">
                <span className="text-xs font-semibold text-[#C4B5FD]">
                  Featured Framework · {CASE_STUDIES[0].groupSize}
                </span>
                <h3 className="font-display text-2xl sm:text-3xl font-bold">
                  {CASE_STUDIES[0].title}.
                </h3>
                <p className="text-sm text-[#E6DFFF]/85 leading-relaxed">
                  {CASE_STUDIES[0].summary}
                </p>
                <Link
                  to="/case-studies"
                  className="inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-2 text-xs font-semibold text-[#21165C] hover:bg-[#F0EDFF]"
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
                className="overflow-hidden rounded-2xl bg-[#35208F] text-white grid grid-cols-1 sm:grid-cols-12 shadow-sm"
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
                    <div className="text-[11px] font-medium text-[#C4B5FD]">
                      {cs.location} · Illustrative
                    </div>
                    <h3 className="mt-1 font-display text-lg font-bold leading-snug">
                      {cs.title}
                    </h3>
                    <p className="mt-2 text-xs text-[#E6DFFF]/80 line-clamp-2">{cs.summary}</p>
                  </div>
                  <Link
                    to="/case-studies"
                    className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#E6DFFF] hover:text-white hover:underline"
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
      <section className="py-14 lg:py-20 bg-[#F8F7FF] border-t border-[#EAE8F2]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <EMICalculatorWidget compactHeading={true} />
        </div>
      </section>

      {/* SECTION 16: FAQ SECTION */}
      <FAQSection />

      {/* SECTION 17: NEWSLETTER */}
      <NewsletterSection />

      {/* SECTION 18: RELATED TO YOUR SEARCH + FINAL LUXURY CTA BANNER */}
      <section className="py-10 bg-[#F8F7FF] border-t border-[#EAE8F2]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h3 className="text-xs font-semibold tracking-wider text-[#35208F] uppercase mb-5">
            Related to Your Search
          </h3>
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-5 text-xs text-[#666579]">
            <div className="space-y-1.5">
              <div className="font-semibold text-[#21165C]">By City</div>
              <Link to="/properties?city=Noida" className="block hover:text-[#7048E8]">
                Group Buying in Noida
              </Link>
              <Link to="/properties?city=Greater+Noida" className="block hover:text-[#7048E8]">
                Group Buying in Greater Noida
              </Link>
              <Link to="/properties?city=Yamuna+Expressway" className="block hover:text-[#7048E8]">
                Group Buying in Yamuna Expressway
              </Link>
              <Link to="/properties?city=Delhi" className="block hover:text-[#7048E8]">
                Group Buying in Delhi
              </Link>
            </div>
            <div className="space-y-1.5">
              <div className="font-semibold text-[#21165C]">By Configuration</div>
              <Link to="/properties?propertyType=3+BHK" className="block hover:text-[#7048E8]">
                3 BHK Group Residences
              </Link>
              <Link to="/properties?propertyType=4+BHK" className="block hover:text-[#7048E8]">
                4 BHK Luxury Apartments
              </Link>
              <Link to="/properties?propertyType=5+BHK" className="block hover:text-[#7048E8]">
                5 BHK Sky Suites
              </Link>
            </div>
            <div className="space-y-1.5">
              <div className="font-semibold text-[#21165C]">Reference Developers</div>
              <Link to="/properties?developer=ACE" className="block hover:text-[#7048E8]">
                ACE Group Projects
              </Link>
              <Link to="/properties?developer=M3M" className="block hover:text-[#7048E8]">
                M3M Sample Residences
              </Link>
              <Link to="/properties?developer=ELDECO" className="block hover:text-[#7048E8]">
                Eldeco Sample Projects
              </Link>
            </div>
            <div className="space-y-1.5">
              <div className="font-semibold text-[#21165C]">Inventory Stage</div>
              <Link to="/properties?inventory=ready-to-move" className="block hover:text-[#7048E8]">
                Ready to Move Homes
              </Link>
              <Link to="/properties?inventory=featured" className="block hover:text-[#7048E8]">
                Featured Residences
              </Link>
              <Link to="/properties?inventory=pre-launch" className="block hover:text-[#7048E8]">
                Pre-Launch Priority
              </Link>
            </div>
            <div className="space-y-1.5">
              <div className="font-semibold text-[#21165C]">Tools &amp; Advisory</div>
              <Link to="/emi-calculator" className="block hover:text-[#7048E8]">
                Home Loan EMI Calculator
              </Link>
              <Link to="/group-buying" className="block hover:text-[#7048E8]">
                Active Buyer Circles
              </Link>
              <Link to="/how-it-works" className="block hover:text-[#7048E8]">
                Master Plan Audit Guide
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Final Luxury Twilight Architectural CTA Banner */}
      <section className="py-12 bg-white border-t border-[#EAE8F2]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl bg-[#21165C] p-8 sm:p-12 text-white shadow-[0_22px_50px_-14px_rgba(33,22,92,0.38)]">
            <img
              src={SITE_CONFIG.images.luxuryTwilight}
              alt="Twilight luxury residential estate with reflecting pool"
              loading="lazy"
              referrerPolicy="no-referrer"
              className="absolute inset-0 h-full w-full object-cover opacity-35"
            />
            <div className="relative z-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div className="max-w-xl space-y-2">
                <p className="text-xs font-semibold tracking-wider text-[#C4B5FD] uppercase">
                  Shared Dreams. Smart Ownership.
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                  Ready to Explore Active 3–7 Buyer Circles?
                </h2>
                <p className="text-sm text-[#E6DFFF]/85">
                  Connect with our advisory desk for sanctioned master plan reviews and direct developer group terms.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => openGroupJoinModal()}
                  className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-[#21165C] hover:bg-[#F0EDFF] transition-colors shadow-sm cursor-pointer"
                >
                  Join a Buyer Group
                </button>
                <button
                  type="button"
                  onClick={() =>
                    openEnquiryModal({
                      type: 'site-visit',
                      heading: 'Schedule a Guided Site Visit',
                    })
                  }
                  className="rounded-full border border-white/35 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-xs hover:bg-white/20 transition-colors cursor-pointer"
                >
                  Schedule a Visit
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
