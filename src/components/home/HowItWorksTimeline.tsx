import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, X } from 'lucide-react';
import { SITE_CONFIG } from '../../config/siteConfig';
import { useAppContext } from '../../context/AppContext';

const STEPS = [
  {
    number: '01',
    title: 'Shortlist Dream Project',
    description:
      'Use our search, floor plate comparisons, and walkthrough tours to quickly shortlist your top preferred homes.',
  },
  {
    number: '02',
    title: 'Express Interest',
    description:
      'After shortlisting, plan a site visit to choose your dream project—our relationship manager guides you with facts & data.',
  },
  {
    number: '03',
    title: 'Join Group',
    description:
      'Join the active group of 3–7 buyers in that project and choose your preferred inventory based on current availability.',
  },
  {
    number: '04',
    title: 'Unlock Discount',
    description:
      'Enjoy collective negotiations and extra group benefits, saving significantly on your dream home through group buying power.',
  },
  {
    number: '05',
    title: 'Finalize Purchase',
    description:
      'Once the group deal is finalized, complete your individual purchase directly with confidence and clear terms.',
  },
];

export function HowItWorksTimeline({ showExplainerAndBanner = true }: { showExplainerAndBanner?: boolean }) {
  const { openEnquiryModal } = useAppContext();
  const [reelOpen, setReelOpen] = useState(false);

  return (
    <section className="py-14 lg:py-22 bg-[#F7F5FF]">
      <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-wider text-[#7048E8] uppercase">
            Simple 5-Step Process
          </p>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-[#21165C] text-balance">
            How Does Property Group Buying Work?
          </h2>
          <p className="mt-2.5 text-sm sm:text-base text-[#666579]">
            Follow the simple 5 steps to your dream home while purchasing individually in your own name.
          </p>
        </div>

        {/* Winding S-Curve Capsule Timeline in Deep Navy Purple & Vibrant Violet */}
        <div className="mt-10 sm:mt-12 mx-auto max-w-2xl">
          {STEPS.map((step, index) => {
            const isOddNodeRight = index % 2 === 0;
            const hasNext = index < STEPS.length - 1;
            const hasPrev = index > 0;

            return (
              <div key={step.number} className="relative">
                {/* Step Capsule Row with Outer Connector Node */}
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.35, delay: index * 0.05 }}
                  className={`relative flex items-center ${
                    isOddNodeRight ? 'flex-row pr-2 sm:pr-4' : 'flex-row-reverse pl-2 sm:pl-4'
                  }`}
                >
                  {hasPrev && (
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute top-0 bottom-1/2 border-l-2 border-dashed border-[#7048E8]/40 ${
                        isOddNodeRight ? 'right-[17px] sm:right-[25px]' : 'left-[17px] sm:left-[25px]'
                      }`}
                    />
                  )}
                  {hasNext && (
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute top-1/2 bottom-0 border-l-2 border-dashed border-[#7048E8]/40 ${
                        isOddNodeRight ? 'right-[17px] sm:right-[25px]' : 'left-[17px] sm:left-[25px]'
                      }`}
                    />
                  )}

                  {/* Full-Capsule Royal Purple Pill Card */}
                  <div
                    className={`relative z-10 flex w-[88%] sm:w-[85%] items-center justify-between gap-2.5 min-[420px]:gap-3 sm:gap-5 rounded-3xl min-[480px]:rounded-full border border-[#7048E8]/35 bg-gradient-to-br from-[#21165C] via-[#35208F] to-[#4F32C8] p-3 sm:p-4 text-white shadow-[0_14px_32px_-12px_rgba(53,32,143,0.45)] ${
                      isOddNodeRight ? 'flex-row pl-4 min-[480px]:pl-6 sm:pl-8' : 'flex-row-reverse pr-4 min-[480px]:pr-6 sm:pr-8'
                    }`}
                  >
                    {/* Copy Side */}
                    <div className="min-w-0 flex-1 py-0.5 sm:py-1">
                      <h3 className="font-display text-[13.5px] min-[380px]:text-sm sm:text-lg font-bold leading-snug text-white">
                        {step.title}
                      </h3>
                      <p className="mt-1 text-[11px] sm:text-xs leading-relaxed text-[#E6DFFF]/90">
                        {step.description}
                      </p>
                    </div>

                    {/* Crisp White Circular STEP Badge */}
                    <div className="flex h-13 w-13 min-[420px]:h-16 min-[420px]:w-16 sm:h-20 sm:w-20 shrink-0 flex-col items-center justify-center rounded-full bg-white text-[#21165C] shadow-md ring-2 ring-[#E6DFFF]">
                      <span className="text-[8.5px] min-[420px]:text-[9px] sm:text-[10px] font-bold tracking-wider text-[#7048E8] uppercase leading-none">
                        STEP
                      </span>
                      <span className="mt-0.5 font-mono text-base min-[420px]:text-xl sm:text-2xl font-extrabold text-[#21165C] tabular-nums leading-none">
                        {step.number}
                      </span>
                    </div>
                  </div>

                  {/* Triangle Pointer Tip + Connector Stem + Double-Ring Node */}
                  <div
                    aria-hidden="true"
                    className={`relative z-10 flex flex-1 items-center ${
                      isOddNodeRight ? 'flex-row justify-end' : 'flex-row-reverse justify-end'
                    }`}
                  >
                    <div
                      className={`h-0 w-0 border-y-[8px] border-y-transparent ${
                        isOddNodeRight
                          ? 'border-l-[10px] border-l-[#4F32C8] -ml-0.5'
                          : 'border-r-[10px] border-r-[#4F32C8] -mr-0.5'
                      }`}
                    />
                    <div className="h-[2px] flex-1 bg-[#7048E8]/35" />
                    <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 border-[#35208F] bg-white shadow-xs">
                      <span className="h-2 w-2 rounded-full bg-[#7048E8]" />
                    </div>
                  </div>
                </motion.div>

                {/* Curved Dashed S-Curve SVG Connector between Steps */}
                {hasNext && (
                  <div aria-hidden="true" className="relative h-10 sm:h-12 w-full overflow-visible">
                    <svg
                      viewBox="0 0 400 48"
                      preserveAspectRatio="none"
                      className="h-full w-full"
                    >
                      {isOddNodeRight ? (
                        <path
                          d="M 381 0 C 381 30, 19 18, 19 48"
                          fill="none"
                          stroke="#7048E8"
                          strokeOpacity="0.4"
                          strokeWidth="2.2"
                          strokeDasharray="6 5"
                        />
                      ) : (
                        <path
                          d="M 19 0 C 19 30, 381 18, 381 48"
                          fill="none"
                          stroke="#7048E8"
                          strokeOpacity="0.4"
                          strokeWidth="2.2"
                          strokeDasharray="6 5"
                        />
                      )}
                    </svg>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Explainer Reel + Top Exclusive Properties Banner */}
        {showExplainerAndBanner && (
          <div className="mt-14 space-y-12">
            <div className="mx-auto max-w-4xl grid grid-cols-1 gap-8 md:grid-cols-12 items-center">
              <div className="md:col-span-5 flex justify-center">
                <button
                  type="button"
                  onClick={() => setReelOpen(true)}
                  aria-label="Play 5 easy steps explainer walkthrough"
                  className="group relative aspect-[9/14] w-56 overflow-hidden rounded-2xl border-2 border-[#E6DFFF] bg-[#21165C] shadow-[0_18px_40px_-14px_rgba(33,22,92,0.38)] cursor-pointer"
                >
                  <img
                    src={SITE_CONFIG.images.luxuryTowers}
                    alt="Your Home Buying Journey explainer preview"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover opacity-65 transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#21165C] via-transparent to-[#21165C]/45" />
                  <div className="absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#E6DFFF] bg-[#35208F]/90 text-white shadow-lg transition-all group-hover:scale-110 group-hover:bg-[#7048E8]">
                    <Play className="h-5 w-5 fill-current ml-0.5" />
                  </div>
                  <div className="absolute inset-x-4 bottom-4 text-left text-white">
                    <div className="text-[10px] font-medium text-[#C4B5FD]">Explainer Reel</div>
                    <div className="text-sm font-display font-bold">5 Easy Steps</div>
                  </div>
                </button>
              </div>

              <div className="md:col-span-7 space-y-3 text-center md:text-left">
                <h3 className="font-display text-3xl font-bold text-[#21165C]">
                  Your Home Buying <span className="text-purple-gradient">Journey</span>
                </h3>
                <p className="text-sm sm:text-base text-[#666579]">
                  5 easy steps explained — see how independent families team up to verify master plans and negotiate collectively without broker markups.
                </p>
                <button
                  type="button"
                  onClick={() => setReelOpen(true)}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#EAE8F2] bg-white px-5 py-2.5 text-xs font-semibold text-[#35208F] hover:bg-[#35208F] hover:text-white transition-colors shadow-xs cursor-pointer"
                >
                  <Play className="h-3.5 w-3.5" />
                  <span>Watch Explainer Summary</span>
                </button>
              </div>
            </div>

            {/* Rounded Luxury Dark Purple Banner: Top Exclusive Properties */}
            <div className="mx-auto max-w-4xl rounded-3xl sm:rounded-full bg-gradient-to-r from-[#21165C] via-[#35208F] to-[#4F32C8] px-6 py-5 sm:px-10 sm:py-6 text-white shadow-[0_18px_42px_-12px_rgba(33,22,92,0.35)] flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border border-[#7048E8]/40">
              <div>
                <h3 className="font-display text-xl sm:text-2xl font-bold text-white">
                  Top Exclusive Properties
                </h3>
                <p className="text-xs sm:text-sm text-[#E6DFFF]/85">
                  Book a visit now and explore group offers on exclusive residential inventory.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  openEnquiryModal({
                    type: 'site-visit',
                    heading: 'Book Exclusive Property Visit',
                  })
                }
                className="rounded-full bg-white px-6 py-3 text-xs sm:text-sm font-semibold text-[#21165C] hover:bg-[#F0EDFF] transition-colors shadow-sm cursor-pointer whitespace-nowrap self-start sm:self-auto"
              >
                Get in Touch
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Explainer Reel Modal */}
      <AnimatePresence>
        {reelOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setReelOpen(false)}
              className="fixed inset-0 bg-[#21165C]/75 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="relative z-10 w-full max-w-lg rounded-2xl bg-[#21165C] p-6 text-white border border-white/15 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-white/15 pb-3">
                <h4 className="font-display text-xl font-bold">
                  Your Home Buying Journey (Illustration)
                </h4>
                <button
                  type="button"
                  onClick={() => setReelOpen(false)}
                  aria-label="Close explainer"
                  className="flex h-9 w-9 items-center justify-center rounded-lg hover:bg-white/10 cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="mt-4 space-y-3">
                {STEPS.map((s) => (
                  <div key={s.number} className="rounded-xl bg-white/10 p-3.5 text-xs">
                    <span className="font-mono font-bold text-[#C4B5FD]">STEP {s.number} · </span>
                    <strong className="text-white">{s.title}:</strong>{' '}
                    <span className="text-[#E6DFFF]/85">{s.description}</span>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-[11px] text-[#E6DFFF]/65">
                Illustrative step walkthrough — replace with authorized video stream when available.
              </p>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
