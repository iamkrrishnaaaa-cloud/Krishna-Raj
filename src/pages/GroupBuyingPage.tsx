import { useState } from 'react';
import { Calendar, CheckCircle2, MapPin, Users } from 'lucide-react';
import { motion } from 'motion/react';
import { GROUP_OPPORTUNITIES } from '../data/platformData';
import { useAppContext } from '../context/AppContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { storageService } from '../services/storageService';

export function GroupBuyingPage() {
  useDocumentTitle(
    'Active Buyer Groups – Join 3–7 Homebuyers',
    'Browse active sample group-buying opportunities, track buyer circle progress, and express interest in joining a group.'
  );

  const { openGroupJoinModal, openEnquiryModal } = useAppContext();
  const [cityFilter, setCityFilter] = useState<string>('All');
  const savedDemoJoins = storageService.getGroupJoins();

  const filteredGroups = GROUP_OPPORTUNITIES.filter(
    (g) => cityFilter === 'All' || g.city === cityFilter
  );

  return (
    <main className="py-12 lg:py-16 bg-[#F7F6EF] min-h-[75vh]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold tracking-wider text-[#16845B] uppercase">
            Collective Buying Circles · 3–7 Buyers Per Group
          </p>
          <h1 className="mt-2 font-serif text-3xl sm:text-5xl font-semibold text-[#073D2B]">
            Active Group Buying Opportunities
          </h1>
          <p className="mt-3 text-base text-[#17251F]/75">
            Every member purchases their own apartment independently while negotiating collectively with the developer. Listings below represent demonstration cohorts—live slot confirmation requires advisory verification.
          </p>
        </div>

        {/* City Filter */}
        <div className="mt-8 flex flex-wrap gap-2">
          {['All', 'Noida'].map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCityFilter(c)}
              className={`rounded-lg px-4 py-2 text-xs font-semibold cursor-pointer ${
                cityFilter === c
                  ? 'bg-[#073D2B] text-white'
                  : 'border border-[#073D2B]/20 bg-white text-[#073D2B]'
              }`}
            >
              {c === 'All' ? 'All Corridors' : c}
            </button>
          ))}
        </div>

        {/* Active Groups Grid */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {filteredGroups.map((group) => {
            const pct = Math.min(
              100,
              Math.round((group.interestedBuyers / group.requiredGroupSize) * 100)
            );
            return (
              <article
                key={group.id}
                className="flex flex-col justify-between rounded-2xl border border-[#073D2B]/12 bg-white p-6 sm:p-8 shadow-xs"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#17251F]/65">
                    <span>{group.developerName}</span>
                    <span>Sample Group Cohort</span>
                  </div>

                  <h2 className="mt-1.5 font-serif text-2xl font-semibold text-[#073D2B]">
                    {group.projectName}
                  </h2>

                  <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-[#17251F]/75">
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-[#16845B]" />
                      <span>{group.location}</span>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{group.targetConfiguration}</span>
                  </div>

                  {/* Interactive Progress Bar */}
                  <div className="mt-5 rounded-xl bg-[#F7F6EF] p-4">
                    <div className="flex items-center justify-between text-xs font-semibold text-[#073D2B] mb-2">
                      <span className="flex items-center gap-1.5">
                        <Users className="h-4 w-4 text-[#16845B]" />
                        <span>
                          {group.interestedBuyers} of {group.requiredGroupSize} required buyers interested
                        </span>
                      </span>
                      <span className="font-mono tabular-nums text-[#16845B]">{pct}%</span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#073D2B]/12">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: `${pct}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.7, ease: 'easeOut' }}
                        className="h-full rounded-full bg-gradient-to-r from-[#073D2B] to-[#16845B]"
                      />
                    </div>
                    <div className="mt-2 flex items-center justify-between text-[11px] text-[#17251F]/65">
                      <span>Target group cap: {group.maxGroupSize} buyers</span>
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        <span>{group.nextSiteVisitDate}</span>
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 space-y-2">
                    <div className="text-xs font-semibold text-[#073D2B]">
                      Potential Collective Benefits (Subject to Confirmation):
                    </div>
                    {group.potentialBenefits.map((benefit) => (
                      <div key={benefit} className="flex items-start gap-2 text-xs text-[#17251F]/80">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#16845B] mt-0.5" />
                        <span>{benefit}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-6 pt-5 border-t border-[#073D2B]/10 flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => openGroupJoinModal(group.projectName)}
                    className="flex-1 rounded-lg bg-[#073D2B] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#052F23] cursor-pointer whitespace-nowrap"
                  >
                    Join This Group
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      openEnquiryModal({
                        projectInterest: group.projectName,
                        type: 'enquiry',
                        heading: `Request Information: ${group.projectName}`,
                      })
                    }
                    className="rounded-lg border border-[#073D2B]/25 px-4 py-2.5 text-xs font-semibold text-[#073D2B] hover:bg-[#F7F6EF] cursor-pointer whitespace-nowrap"
                  >
                    Request Information
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      openEnquiryModal({
                        projectInterest: group.projectName,
                        type: 'site-visit',
                        heading: `Book Site Visit: ${group.projectName}`,
                      })
                    }
                    className="rounded-lg border border-[#073D2B]/25 px-4 py-2.5 text-xs font-semibold text-[#073D2B] hover:bg-[#F7F6EF] cursor-pointer whitespace-nowrap"
                  >
                    Book Site Visit
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* User's Local Demo Registrations */}
        {savedDemoJoins.length > 0 && (
          <section className="mt-12 rounded-2xl border border-[#073D2B]/12 bg-white p-6">
            <h2 className="font-serif text-xl font-semibold text-[#073D2B]">
              Your Locally Saved Demo Group Requests ({savedDemoJoins.length})
            </h2>
            <p className="mt-1 text-xs text-[#17251F]/65">
              Stored in browser localStorage for demonstration only. Confirmations require backend CRM processing.
            </p>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {savedDemoJoins.map((entry) => (
                <div
                  key={entry.id}
                  className="rounded-xl border border-[#073D2B]/10 bg-[#F7F6EF] p-4 text-xs space-y-1"
                >
                  <div className="font-semibold text-[#073D2B]">{entry.preferredProject}</div>
                  <div>
                    {entry.fullName} · {entry.preferredConfiguration}
                  </div>
                  <div className="text-[#17251F]/65">Budget: {entry.budget}</div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
