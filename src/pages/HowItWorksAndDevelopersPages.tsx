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
    'Understand how 3–7 buyers shortlist, inspect sanctioned master plans, negotiate collectively, and purchase individual apartments directly from developers.'
  );

  const { openGroupJoinModal, openEnquiryModal } = useAppContext();

  return (
    <main className="bg-[#F7F6EF]">
      <section className="bg-[#073D2B] py-16 lg:py-20 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-4">
            <p className="text-xs font-semibold tracking-wider text-[#C7A45B] uppercase">
              Transparent Process
            </p>
            <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-balance">
              Collective Negotiation. Independent Ownership.
            </h1>
            <p className="text-base text-white/80 leading-relaxed">
              Property Group Buying aligns 3 to 7 homebuyers interested in the same project so you gain institutional leverage without shared title or co-ownership risk.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => openGroupJoinModal()}
                className="rounded-lg bg-[#C7A45B] px-6 py-3 text-sm font-semibold text-[#052F23] hover:bg-[#d6b66f] cursor-pointer"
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
                className="rounded-lg border border-white/30 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10 cursor-pointer"
              >
                Book a Site Visit
              </button>
            </div>
          </div>
        </div>
      </section>

      <HowItWorksTimeline />

      <section className="py-12 bg-white border-t border-[#073D2B]/10">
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
              <div key={item.title} className="rounded-xl border border-[#073D2B]/12 bg-[#F7F6EF] p-6">
                <ShieldCheck className="h-5 w-5 text-[#16845B]" />
                <h2 className="mt-3 font-serif text-xl font-semibold text-[#073D2B]">
                  {item.title}
                </h2>
                <p className="mt-2 text-sm text-[#17251F]/75 leading-relaxed">{item.body}</p>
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
    'Explore reference residential developers across Noida, Yamuna Expressway, and Delhi NCR featured in our sample catalog.'
  );

  const { openEnquiryModal } = useAppContext();

  return (
    <main className="py-12 lg:py-16 bg-[#F7F6EF] min-h-[75vh]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold tracking-wider text-[#16845B] uppercase">
              Developer Showcase Directory
            </p>
            <h1 className="mt-2 font-serif text-3xl sm:text-5xl font-semibold text-[#073D2B]">
              Reference Developer Directory
            </h1>
            <p className="mt-3 text-base text-[#17251F]/75">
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
            className="rounded-lg bg-[#073D2B] px-5 py-3 text-xs font-semibold text-white hover:bg-[#052F23] cursor-pointer whitespace-nowrap self-start"
          >
            Partner With Us
          </button>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {DEVELOPER_PARTNERS.map((dev) => (
            <article
              key={dev.id}
              className="flex flex-col justify-between rounded-2xl border border-[#073D2B]/12 bg-white p-6"
            >
              <div>
                <div className="flex items-center gap-3.5">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#073D2B] font-mono text-xs font-bold text-[#C7A45B]">
                    {dev.shortCode.slice(0, 4)}
                  </div>
                  <div>
                    <h2 className="font-serif text-xl font-semibold text-[#073D2B]">
                      {dev.name}
                    </h2>
                    <p className="text-xs text-[#17251F]/65">{dev.headquarters}</p>
                  </div>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-[#17251F]/80">
                  {dev.description}
                </p>

                <div className="mt-4 space-y-1.5 text-xs text-[#17251F]/75">
                  <div className="font-semibold text-[#073D2B]">Reference Corridors:</div>
                  <div className="flex flex-wrap gap-x-2 gap-y-1">
                    {dev.focusAreas.map((area, idx) => (
                      <span key={area}>
                        {area}
                        {idx < dev.focusAreas.length - 1 ? ' · ' : ''}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-4 flex items-start gap-2 rounded-lg bg-[#F7F6EF] p-3 text-xs text-[#17251F]/75">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#16845B] mt-0.5" />
                  <span>{dev.verifiedProjectCountNote}</span>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-[#073D2B]/10 flex items-center justify-between">
                <Link
                  to={`/properties?developer=${encodeURIComponent(dev.shortCode)}`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#073D2B] hover:text-[#16845B]"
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
