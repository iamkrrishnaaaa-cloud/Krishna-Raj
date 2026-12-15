import { useState } from 'react';
import { Calendar, CheckCircle2, MapPin, Users } from 'lucide-react';
import { motion } from 'motion/react';
import { GROUP_OPPORTUNITIES } from '../data/platformData';
import { LeadCaptureForm } from '../components/common/LeadCaptureForm';
import { useAppContext } from '../context/AppContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { storageService } from '../services/storageService';

export function GroupBuyingPage() {
  useDocumentTitle(
    'Active Buyer Groups – Join 3–7 Homebuyers',
    'Browse active sample group-buying opportunities, track buyer circle progress, and express interest in joining a group.',
    {
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Active Buyer Groups', path: '/group-buying' },
      ],
    }
  );

  const { openGroupJoinModal, openEnquiryModal } = useAppContext();
  const [cityFilter, setCityFilter] = useState<string>('All');
  const savedDemoJoins = storageService.getGroupJoins();

  const filteredGroups = GROUP_OPPORTUNITIES.filter(
    (g) => cityFilter === 'All' || g.city === cityFilter
  );

  return (
    <main className="py-12 lg:py-16 bg-[#F8F7FF] min-h-[75vh]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold tracking-wider text-[#7048E8] uppercase">
            Collective Buying Circles · 3–7 Buyers Per Group
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-5xl font-bold text-[#21165C]">
            Active Group Buying Opportunities
          </h1>
          <p className="mt-3 text-base text-[#666579]">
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
              className={`rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer transition-colors ${
                cityFilter === c
                  ? 'bg-purple-gradient text-white shadow-xs'
                  : 'border border-[#EAE8F2] bg-white text-[#35208F] hover:bg-[#F7F5FF]'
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
                className="glass-card flex flex-col justify-between p-6 sm:p-8 shadow-[0_10px_30px_-16px_rgba(33,22,92,0.12)]"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#85839A]">
                    <span className="font-medium text-[#35208F]">{group.developerName}</span>
                    <span>Sample Group Cohort</span>
                  </div>

                  <h2 className="mt-1.5 font-display text-2xl font-bold text-[#21165C]">
                    {group.projectName}
                  </h2>

                  <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-[#666579]">
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-[#7048E8]" />
                      <span>{group.location}</span>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{group.targetConfiguration}</span>
                  </div>

                  {/* Interactive Progress Bar */}
                  <div className="mt-5 rounded-xl border border-[#EAE8F2] bg-[#F8F7FF] p-4">
                    <div className="flex items-center justify-between text-xs font-semibold text-[#21165C] mb-2">
                      <span className="flex items-center gap-1.5">
                        <Users className="h-4 w-4 text-[#7048E8]" />
                        <span>
                          {group.interestedBuyers} of {group.requiredGroupSize} required buyers interested
                        </span>
                      </span>
                      <span className="font-mono tabular-nums text-[#7048E8]">{pct}%</span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#E6DFFF]">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: `${pct}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.7, ease: 'easeOut' }}
                        className="h-full rounded-full bg-gradient-to-r from-[#6846E8] to-[#3823A5]"
                      />
                    </div>
                    <div className="mt-2 flex items-center justify-between text-[11px] text-[#666579]">
                      <span>Target group cap: {group.maxGroupSize} buyers</span>
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3 text-[#7048E8]" />
                        <span>{group.nextSiteVisitDate}</span>
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 space-y-2">
                    <div className="text-xs font-semibold text-[#21165C]">
                      Potential Collective Benefits (Subject to Confirmation):
                    </div>
                    {group.potentialBenefits.map((benefit) => (
                      <div key={benefit} className="flex items-start gap-2 text-xs text-[#666579]">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#7048E8] mt-0.5" />
                        <span>{benefit}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-6 pt-5 border-t border-[#EAE8F2] flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => openGroupJoinModal(group.projectName)}
                    className="w-full min-[420px]:w-auto flex-1 min-h-[44px] rounded-xl bg-purple-gradient px-4 py-2.5 text-xs font-semibold text-white hover:opacity-95 shadow-sm cursor-pointer whitespace-nowrap"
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
                    className="flex-1 min-[420px]:flex-none min-h-[44px] rounded-xl border border-[#EAE8F2] bg-white px-4 py-2.5 text-xs font-semibold text-[#35208F] hover:bg-[#F7F5FF] cursor-pointer whitespace-nowrap"
                  >
                    Request Info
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
                    className="flex-1 min-[420px]:flex-none min-h-[44px] rounded-xl border border-[#EAE8F2] bg-white px-4 py-2.5 text-xs font-semibold text-[#35208F] hover:bg-[#F7F5FF] cursor-pointer whitespace-nowrap"
                  >
                    Book Site Visit
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* Dedicated Group Property Buying Enquiry Form */}
        <section
          id="group-enquiry-form"
          className="mt-14 grid grid-cols-1 gap-8 lg:grid-cols-12 items-start"
        >
          <div className="lg:col-span-5 space-y-4">
            <p className="text-xs font-semibold tracking-wider text-[#7048E8] uppercase">
              Group Property Buying Desk
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#21165C]">
              Submit a Group Buying Enquiry
            </h2>
            <p className="text-sm leading-relaxed text-[#666579]">
              Share your name, phone, email, budget range, preferred location, and investment requirements. Our advisory team matches you into a verified 3–7 buyer group cohort and delivers a full summary directly to our business desk.
            </p>
            <div className="glass-card p-5 space-y-2.5 text-xs text-[#666579]">
              <div className="font-semibold text-[#21165C]">What happens next:</div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#7048E8] mt-0.5" />
                <span>Instant registration &amp; email notification to jasronrealestate@gmail.com</span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#7048E8] mt-0.5" />
                <span>Priority matching with 3–7 verified buyers in your preferred corridor</span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#7048E8] mt-0.5" />
                <span>Individual Builder-Buyer Agreement with collective group terms</span>
              </div>
            </div>
          </div>

          <div className="glass-card lg:col-span-7 p-6 sm:p-8 shadow-2xs">
            <LeadCaptureForm
              leadSource="group-buying"
              emailRequired={true}
              defaultRequirements="Interested in joining an active 3–7 buyer group cohort."
              submitLabel="Submit Group Buying Enquiry"
            />
          </div>
        </section>

        {/* User's Local Demo Registrations */}
        {savedDemoJoins.length > 0 && (
          <section className="mt-12 rounded-2xl border border-[#EAE8F2] bg-white p-6">
            <h2 className="font-display text-xl font-bold text-[#21165C]">
              Your Locally Saved Demo Group Requests ({savedDemoJoins.length})
            </h2>
            <p className="mt-1 text-xs text-[#666579]">
              Stored in browser localStorage for demonstration only. Confirmations require backend CRM processing.
            </p>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {savedDemoJoins.map((entry) => (
                <div
                  key={entry.id}
                  className="rounded-xl border border-[#EAE8F2] bg-[#F8F7FF] p-4 text-xs space-y-1"
                >
                  <div className="font-semibold text-[#21165C]">{entry.preferredProject}</div>
                  <div className="text-[#17162B]">
                    {entry.fullName} · {entry.preferredConfiguration}
                  </div>
                  <div className="text-[#666579]">Budget: {entry.budget}</div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
