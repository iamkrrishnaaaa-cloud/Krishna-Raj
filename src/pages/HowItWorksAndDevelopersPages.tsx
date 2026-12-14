import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ShieldCheck } from 'lucide-react';
import { HowItWorksTimeline } from '../components/home/HowItWorksTimeline';
import { MasterPlanComparisonSection } from '../components/home/MasterPlanComparisonSection';
import { DEVELOPER_PARTNERS } from '../data/platformData';
import { useAppContext } from '../context/AppContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function HowItWorksPage() {
  useDocumentTitle(
    'How It Works – 5-Step Collective Homebuying Process',
    'Understand how 3–7 buyers shortlist, inspect sanctioned master plans, negotiate collectively, and purchase individual apartments directly from developers.',
    {
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'How It Works', path: '/how-it-works' },
      ],
    }
  );

  const { openGroupJoinModal, openEnquiryModal } = useAppContext();

  return (
    <main className="bg-[#F8F7FF]">
      <section className="bg-gradient-to-br from-[#21165C] via-[#35208F] to-[#4F32C8] py-16 lg:py-20 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-4">
            <p className="text-xs font-semibold tracking-wider text-[#C4B5FD] uppercase">
              Transparent Process
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-bold text-balance">
              Collective Negotiation. Independent Ownership.
            </h1>
            <p className="text-base text-[#E6DFFF]/85 leading-relaxed">
              Property Group Buying aligns 3 to 7 homebuyers interested in the same project so you gain institutional leverage without shared title or co-ownership risk.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => openGroupJoinModal()}
                className="rounded-xl bg-white px-6 py-3 text-sm font-semibold text-[#21165C] hover:bg-[#F0EDFF] shadow-sm cursor-pointer"
              >
                Join a Group
              </button>
              <button
                type="button"
                onClick={() =>
                  openEnquiryModal({
                    type: 'site-visit',
                    heading: 'Schedule a Fact-Guided Site Visit',
                  })
                }
                className="rounded-xl border border-white/35 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10 cursor-pointer"
              >
                Book a Site Visit
              </button>
            </div>
          </div>
        </div>
      </section>

      <HowItWorksTimeline />

      <section className="py-12 bg-white border-t border-[#EAE8F2]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                title: '3–7 Independent Buyers',
                body: 'Every member applies in their own name, chooses their preferred floor/stack, and signs an individual allotment letter.',
              },
              {
                title: 'Sanctioned Drawing Checks',
                body: 'Before group pricing discussions begin, our team reviews open space setbacks, utility blocks, and approach roads.',
              },
              {
                title: 'Brokerage Pass-Back Model',
                body: 'Channel commissions traditionally kept by brokers are structured back as transparent savings subject to written terms.',
              },
            ].map((item) => (
              <div key={item.title} className="rounded-2xl border border-[#EAE8F2] bg-[#F8F7FF] p-6">
                <ShieldCheck className="h-5 w-5 text-[#7048E8]" />
                <h2 className="mt-3 font-display text-xl font-bold text-[#21165C]">
                  {item.title}
                </h2>
                <p className="mt-2 text-sm text-[#666579] leading-relaxed">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <MasterPlanComparisonSection />
    </main>
  );
}

export function DevelopersPage() {
  useDocumentTitle(
    'Developers – Reference Developer Directory',
    'Explore reference residential developers across Noida, Yamuna Expressway, and Delhi NCR featured in our sample catalog.',
    {
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Developers', path: '/developers' },
      ],
    }
  );

  const { openEnquiryModal } = useAppContext();

  return (
    <main className="py-12 lg:py-16 bg-[#F8F7FF] min-h-[75vh]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold tracking-wider text-[#7048E8] uppercase">
              Developer Showcase Directory
            </p>
            <h1 className="mt-2 font-display text-3xl sm:text-5xl font-bold text-[#21165C]">
              Reference Developer Directory
            </h1>
            <p className="mt-3 text-base text-[#666579]">
              Marks below reflect developer references from our project brief. Verified active partnerships and live project counts are displayed only upon formal developer confirmation.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              openEnquiryModal({
                projectInterest: 'Developer Partnership Inquiry',
                type: 'enquiry',
                heading: 'Developer Onboarding Enquiry',
              })
            }
            className="rounded-xl bg-purple-gradient px-5 py-3 text-xs font-semibold text-white hover:opacity-95 shadow-sm cursor-pointer whitespace-nowrap self-start"
          >
            Partner With Us
          </button>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {DEVELOPER_PARTNERS.map((dev) => (
            <article
              key={dev.id}
              className="flex flex-col justify-between rounded-2xl border border-[#EAE8F2] bg-white p-6 shadow-2xs"
            >
              <div>
                <div className="flex items-center gap-3.5">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-purple-gradient font-mono text-xs font-bold text-white">
                    {dev.shortCode.slice(0, 4)}
                  </div>
                  <div>
                    <h2 className="font-display text-xl font-bold text-[#21165C]">
                      {dev.name}
                    </h2>
                    <p className="text-xs text-[#666579]">{dev.headquarters}</p>
                  </div>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-[#666579]">
                  {dev.description}
                </p>

                <div className="mt-4 space-y-1.5 text-xs text-[#666579]">
                  <div className="font-semibold text-[#21165C]">Reference Corridors:</div>
                  <div className="flex flex-wrap gap-x-2 gap-y-1">
                    {dev.focusAreas.map((area, idx) => (
                      <span key={area}>
                        {area}
                        {idx < dev.focusAreas.length - 1 ? ' · ' : ''}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-4 flex items-start gap-2 rounded-xl border border-[#EAE8F2] bg-[#F8F7FF] p-3 text-xs text-[#666579]">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#7048E8] mt-0.5" />
                  <span>{dev.verifiedProjectCountNote}</span>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-[#EAE8F2] flex items-center justify-between">
                <Link
                  to={`/properties?developer=${encodeURIComponent(dev.shortCode)}`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#35208F] hover:text-[#7048E8]"
                >
                  <span>Explore Sample Projects</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
