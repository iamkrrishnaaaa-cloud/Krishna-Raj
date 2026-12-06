import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen } from 'lucide-react';
import { ARTICLES, CASE_STUDIES } from '../data/platformData';
import { TestimonialsCarousel } from '../components/home/TestimonialsCarousel';
import { RealPeopleGallerySection } from '../components/home/VideoToursAndGallery';
import { useAppContext } from '../context/AppContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function MarketInsightsPage() {
  useDocumentTitle(
    'Market Insights – Real Estate Research & Master Plan Guides',
    'Read corridor research, RERA checklists, and collective homebuying intelligence for Delhi NCR and Noida.'
  );

  return (
    <main className="py-12 lg:py-16 bg-[#F7F6EF] min-h-[75vh]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold tracking-wider text-[#16845B] uppercase">
            Research &amp; Due Diligence
          </p>
          <h1 className="mt-2 font-serif text-3xl sm:text-5xl font-semibold text-[#073D2B]">
            Market Insights
          </h1>
          <p className="mt-3 text-base text-[#17251F]/75">
            Practical frameworks on sanctioned master plans, collective buyer economics, and NCR corridor checklists.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {ARTICLES.map((art) => (
            <article
              key={art.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-[#073D2B]/12 bg-white"
            >
              <div className="aspect-[16/10] overflow-hidden bg-[#052F23]">
                <img
                  src={art.image}
                  alt={art.title}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <div className="text-xs text-[#16845B] font-medium">
                    {art.category} · {art.readTime}
                  </div>
                  <h2 className="mt-2 font-serif text-xl font-semibold text-[#073D2B]">
                    {art.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#17251F]/75">{art.excerpt}</p>
                </div>
                <Link
                  to={`/resources/${art.slug}`}
                  className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#073D2B] hover:text-[#16845B]"
                >
                  <span>Read Full Brief</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}

export function CaseStudiesPage() {
  useDocumentTitle(
    'Case Studies – Collective Homebuying Frameworks',
    'Explore illustrative case studies demonstrating how groups of 3–7 homebuyers audit master plans and negotiate collectively.'
  );

  const { openGroupJoinModal } = useAppContext();

  return (
    <main className="py-12 lg:py-16 bg-[#F7F6EF] min-h-[75vh]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold tracking-wider text-[#16845B] uppercase">
            Illustrative Case Frameworks
          </p>
          <h1 className="mt-2 font-serif text-3xl sm:text-5xl font-semibold text-[#073D2B]">
            Real Estate Case Studies
          </h1>
          <p className="mt-3 text-base text-[#17251F]/75">
            Structured walkthroughs illustrating how collective buyer cohorts evaluate projects, review sanctioned master plans, and structure savings. Figures shown are illustrative scenarios.
          </p>
        </div>

        <div className="mt-10 space-y-8">
          {CASE_STUDIES.map((cs) => (
            <article
              key={cs.id}
              className="overflow-hidden rounded-2xl border border-[#073D2B]/12 bg-white shadow-xs"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12">
                <div className="lg:col-span-5 min-h-[260px] bg-[#052F23]">
                  <img
                    src={cs.image}
                    alt={cs.title}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="lg:col-span-7 p-6 sm:p-8 space-y-4">
                  <div className="text-xs font-medium text-[#16845B]">
                    {cs.location} · {cs.groupSize} · Illustrative Scenario
                  </div>
                  <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#073D2B]">
                    {cs.title}
                  </h2>
                  <p className="text-sm text-[#17251F]/80 leading-relaxed">{cs.summary}</p>

                  <div className="grid grid-cols-1 gap-4 border-y border-[#073D2B]/10 py-4 sm:grid-cols-3 text-xs">
                    <div>
                      <span className="block font-semibold text-[#073D2B]">Challenge</span>
                      <span className="mt-1 block text-[#17251F]/75">{cs.challenge}</span>
                    </div>
                    <div>
                      <span className="block font-semibold text-[#073D2B]">Collective Approach</span>
                      <span className="mt-1 block text-[#17251F]/75">{cs.collectiveApproach}</span>
                    </div>
                    <div>
                      <span className="block font-semibold text-[#073D2B]">Outcome</span>
                      <span className="mt-1 block text-[#17251F]/75">{cs.outcome}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                    <div className="text-xs text-[#17251F]/70">
                      <strong className="text-[#073D2B]">Investment:</strong> {cs.investmentRange}
                    </div>
                    <button
                      type="button"
                      onClick={() => openGroupJoinModal()}
                      className="rounded-lg bg-[#073D2B] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#052F23] cursor-pointer"
                    >
                      Join an Active Group
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}

export function TestimonialsPage() {
  useDocumentTitle(
    'Customer Testimonials',
    'View verified client feedback templates and submit demonstration homeowner experiences.'
  );

  return (
    <main className="bg-[#F7F6EF]">
      <section className="py-12 lg:py-16 border-b border-[#073D2B]/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 max-w-3xl">
          <p className="text-xs font-semibold tracking-wider text-[#16845B] uppercase">
            Client Voices
          </p>
          <h1 className="mt-2 font-serif text-3xl sm:text-5xl font-semibold text-[#073D2B]">
            Testimonials &amp; Buyer Stories
          </h1>
          <p className="mt-3 text-base text-[#17251F]/75">
            We publish real homeowner reviews and photographs strictly with written client consent. Use the feedback button below to test submitting a local demo review.
          </p>
        </div>
      </section>

      <TestimonialsCarousel showSubmitOption={true} />
      <RealPeopleGallerySection />
    </main>
  );
}

export function ResourcesPage() {
  const { slug } = useParams<{ slug?: string }>();
  const [selectedCategory, setSelectedCategory] = useState('All');

  const activeArticle = useMemo(
    () => (slug ? ARTICLES.find((a) => a.slug === slug) : undefined),
    [slug]
  );

  useDocumentTitle(
    activeArticle ? activeArticle.title : 'Resources & Buyer Guides',
    activeArticle
      ? activeArticle.excerpt
      : 'Educational guides on master plan auditing, RERA verification, and collective property buying.'
  );

  if (activeArticle) {
    return (
      <main className="py-12 lg:py-16 bg-[#F7F6EF]">
        <article className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <Link
            to="/resources"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#073D2B] hover:text-[#16845B]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>All Resources &amp; Articles</span>
          </Link>

          <div className="mt-6 text-xs font-medium text-[#16845B]">
            {activeArticle.category} · {activeArticle.readTime} · {activeArticle.author}
          </div>
          <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-semibold text-[#073D2B] leading-tight">
            {activeArticle.title}
          </h1>

          <div className="mt-6 overflow-hidden rounded-2xl border border-[#073D2B]/12">
            <img
              src={activeArticle.image}
              alt={activeArticle.title}
              referrerPolicy="no-referrer"
              className="aspect-[16/9] w-full object-cover"
            />
          </div>

          <div className="mt-8 space-y-6 rounded-2xl border border-[#073D2B]/12 bg-white p-6 sm:p-10">
            <p className="text-base leading-relaxed text-[#17251F]/85 font-medium">
              {activeArticle.excerpt}
            </p>
            {activeArticle.sections.map((sec) => (
              <section key={sec.heading} className="space-y-2">
                <h2 className="font-serif text-xl font-semibold text-[#073D2B]">
                  {sec.heading}
                </h2>
                <p className="text-sm sm:text-base leading-relaxed text-[#17251F]/80">
                  {sec.body}
                </p>
              </section>
            ))}
          </div>
        </article>
      </main>
    );
  }

  const categories = ['All', ...Array.from(new Set(ARTICLES.map((a) => a.category)))];
  const visible = ARTICLES.filter(
    (a) => selectedCategory === 'All' || a.category === selectedCategory
  );

  return (
    <main className="py-12 lg:py-16 bg-[#F7F6EF] min-h-[75vh]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold tracking-wider text-[#16845B] uppercase">
            Knowledge Library
          </p>
          <h1 className="mt-2 font-serif text-3xl sm:text-5xl font-semibold text-[#073D2B]">
            Articles &amp; Homebuyer Guides
          </h1>
          <p className="mt-3 text-base text-[#17251F]/75">
            In-depth guides covering sanctioned master plan analysis, collective pricing dynamics, and RERA due diligence.
          </p>
        </div>

        <div className="mt-8 flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-lg px-4 py-2 text-xs font-semibold cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-[#073D2B] text-white'
                  : 'border border-[#073D2B]/20 bg-white text-[#073D2B]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          {visible.map((art) => (
            <article
              key={art.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-[#073D2B]/12 bg-white"
            >
              <div className="aspect-[16/10] overflow-hidden bg-[#052F23]">
                <img
                  src={art.image}
                  alt={art.title}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <div className="flex items-center gap-2 text-xs text-[#16845B] font-medium">
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>{art.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{art.readTime}</span>
                  </div>
                  <h2 className="mt-2 font-serif text-xl font-semibold text-[#073D2B]">
                    {art.title}
                  </h2>
                  <p className="mt-2 text-sm text-[#17251F]/75 leading-relaxed">{art.excerpt}</p>
                </div>
                <Link
                  to={`/resources/${art.slug}`}
                  className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#073D2B] hover:text-[#16845B]"
                >
                  <span>Read Article</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
