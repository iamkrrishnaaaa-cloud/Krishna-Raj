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
    'Read corridor research, RERA checklists, and collective homebuying intelligence for Noida, Greater Noida, Yamuna Expressway, and Delhi.',
    {
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Market Insights', path: '/market-insights' },
      ],
    }
  );

  return (
    <main className="py-12 lg:py-16 bg-[#F8F7FF] min-h-[75vh]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold tracking-wider text-[#7048E8] uppercase">
            Research &amp; Due Diligence
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-5xl font-bold text-[#21165C]">
            Market Insights
          </h1>
          <p className="mt-3 text-base text-[#666579]">
            Practical frameworks on sanctioned master plans, collective buyer economics, and corridor checklists across Noida, Greater Noida, Yamuna Expressway, and Delhi.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {ARTICLES.map((art) => (
            <article
              key={art.id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-[#EAE8F2] bg-white shadow-2xs transition-shadow hover:shadow-[0_18px_40px_-16px_rgba(33,22,92,0.18)]"
            >
              <div className="aspect-[16/10] overflow-hidden bg-[#21165C]">
                <img
                  src={art.image}
                  alt={art.title}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <div className="text-xs text-[#7048E8] font-semibold">
                    {art.category} · {art.readTime}
                  </div>
                  <h2 className="mt-2 font-display text-xl font-bold text-[#21165C]">
                    {art.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#666579]">{art.excerpt}</p>
                </div>
                <Link
                  to={`/resources/${art.slug}`}
                  className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#35208F] hover:text-[#7048E8]"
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
    'Explore illustrative case studies demonstrating how groups of 3–7 homebuyers audit master plans and negotiate collectively.',
    {
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Case Studies', path: '/case-studies' },
      ],
    }
  );

  const { openGroupJoinModal } = useAppContext();

  return (
    <main className="py-12 lg:py-16 bg-[#F8F7FF] min-h-[75vh]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold tracking-wider text-[#7048E8] uppercase">
            Illustrative Case Frameworks
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-5xl font-bold text-[#21165C]">
            Real Estate Case Studies
          </h1>
          <p className="mt-3 text-base text-[#666579]">
            Structured walkthroughs illustrating how collective buyer cohorts evaluate projects, review sanctioned master plans, and structure savings. Figures shown are illustrative scenarios.
          </p>
        </div>

        <div className="mt-10 space-y-8">
          {CASE_STUDIES.map((cs) => (
            <article
              key={cs.id}
              className="overflow-hidden rounded-2xl border border-[#EAE8F2] bg-white shadow-[0_12px_34px_-16px_rgba(33,22,92,0.12)]"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12">
                <div className="lg:col-span-5 min-h-[260px] bg-[#21165C]">
                  <img
                    src={cs.image}
                    alt={cs.title}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="lg:col-span-7 p-6 sm:p-8 space-y-4">
                  <div className="text-xs font-semibold text-[#7048E8]">
                    {cs.location} · {cs.groupSize} · Illustrative Scenario
                  </div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#21165C]">
                    {cs.title}
                  </h2>
                  <p className="text-sm text-[#666579] leading-relaxed">{cs.summary}</p>

                  <div className="grid grid-cols-1 gap-4 border-y border-[#EAE8F2] py-4 sm:grid-cols-3 text-xs">
                    <div>
                      <span className="block font-semibold text-[#21165C]">Challenge</span>
                      <span className="mt-1 block text-[#666579]">{cs.challenge}</span>
                    </div>
                    <div>
                      <span className="block font-semibold text-[#21165C]">Collective Approach</span>
                      <span className="mt-1 block text-[#666579]">{cs.collectiveApproach}</span>
                    </div>
                    <div>
                      <span className="block font-semibold text-[#21165C]">Outcome</span>
                      <span className="mt-1 block text-[#666579]">{cs.outcome}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                    <div className="text-xs text-[#666579]">
                      <strong className="text-[#21165C]">Investment:</strong> {cs.investmentRange}
                    </div>
                    <button
                      type="button"
                      onClick={() => openGroupJoinModal()}
                      className="rounded-xl bg-purple-gradient px-5 py-2.5 text-xs font-semibold text-white hover:opacity-95 shadow-sm cursor-pointer"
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
    'View verified client feedback templates and submit demonstration homeowner experiences.',
    {
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Testimonials', path: '/testimonials' },
      ],
    }
  );

  return (
    <main className="bg-[#F8F7FF]">
      <section className="py-12 lg:py-16 border-b border-[#EAE8F2]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold tracking-wider text-[#7048E8] uppercase">
              Client Voices
            </p>
            <h1 className="mt-2 font-display text-3xl sm:text-5xl font-bold text-[#21165C]">
              Testimonials &amp; Buyer Stories
            </h1>
            <p className="mt-3 text-base text-[#666579]">
              We publish real homeowner reviews and photographs strictly with written client consent. Use the feedback button below to test submitting a local demo review.
            </p>
          </div>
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
      : 'Educational guides on master plan auditing, RERA verification, and collective property buying.',
    {
      breadcrumbs: activeArticle
        ? [
            { name: 'Home', path: '/' },
            { name: 'Resources', path: '/resources' },
            { name: activeArticle.title, path: `/resources/${activeArticle.slug}` },
          ]
        : [
            { name: 'Home', path: '/' },
            { name: 'Resources', path: '/resources' },
          ],
    }
  );

  if (activeArticle) {
    return (
      <main className="py-12 lg:py-16 bg-[#F8F7FF]">
        <article className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <Link
            to="/resources"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#35208F] hover:text-[#7048E8]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>All Resources &amp; Articles</span>
          </Link>

          <div className="mt-6 text-xs font-semibold text-[#7048E8]">
            {activeArticle.category} · {activeArticle.readTime} · {activeArticle.author}
          </div>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-[#21165C] leading-tight">
            {activeArticle.title}
          </h1>

          <div className="mt-6 overflow-hidden rounded-2xl border border-[#EAE8F2] shadow-sm">
            <img
              src={activeArticle.image}
              alt={activeArticle.title}
              referrerPolicy="no-referrer"
              className="aspect-[16/9] w-full object-cover"
            />
          </div>

          <div className="mt-8 space-y-6 rounded-2xl border border-[#EAE8F2] bg-white p-6 sm:p-10 shadow-2xs">
            <p className="text-base leading-relaxed text-[#17162B] font-medium">
              {activeArticle.excerpt}
            </p>
            {activeArticle.sections.map((sec) => (
              <section key={sec.heading} className="space-y-2">
                <h2 className="font-display text-xl font-bold text-[#21165C]">
                  {sec.heading}
                </h2>
                <p className="text-sm sm:text-base leading-relaxed text-[#666579]">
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
    <main className="py-12 lg:py-16 bg-[#F8F7FF] min-h-[75vh]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold tracking-wider text-[#7048E8] uppercase">
            Knowledge Library
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-5xl font-bold text-[#21165C]">
            Articles &amp; Homebuyer Guides
          </h1>
          <p className="mt-3 text-base text-[#666579]">
            In-depth guides covering sanctioned master plan analysis, collective pricing dynamics, and RERA due diligence.
          </p>
        </div>

        <div className="mt-8 flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer transition-colors ${
                selectedCategory === cat
                  ? 'bg-purple-gradient text-white shadow-xs'
                  : 'border border-[#EAE8F2] bg-white text-[#35208F] hover:bg-[#F7F5FF]'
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
              className="group flex flex-col overflow-hidden rounded-2xl border border-[#EAE8F2] bg-white shadow-2xs transition-shadow hover:shadow-[0_18px_40px_-16px_rgba(33,22,92,0.18)]"
            >
              <div className="aspect-[16/10] overflow-hidden bg-[#21165C]">
                <img
                  src={art.image}
                  alt={art.title}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <div className="flex items-center gap-2 text-xs text-[#7048E8] font-semibold">
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>{art.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{art.readTime}</span>
                  </div>
                  <h2 className="mt-2 font-display text-xl font-bold text-[#21165C]">
                    {art.title}
                  </h2>
                  <p className="mt-2 text-sm text-[#666579] leading-relaxed">{art.excerpt}</p>
                </div>
                <Link
                  to={`/resources/${art.slug}`}
                  className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#35208F] hover:text-[#7048E8]"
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
