import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ArrowRight, Compass } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import { SAMPLE_PROPERTIES } from '../../data/propertiesData';
import type { Property, PropertySegment } from '../../types';
import { PropertyCard } from './PropertyCard';

export type BudgetTierId = 'all' | 'under-2' | '2-to-5' | '5-to-10' | 'above-10';

const BUDGET_TIERS: { id: BudgetTierId; label: string }[] = [
  { id: 'all', label: 'All Budgets' },
  { id: 'under-2', label: 'Under ₹2 Cr' },
  { id: '2-to-5', label: '₹2 – ₹5 Cr' },
  { id: '5-to-10', label: '₹5 – ₹10 Cr' },
  { id: 'above-10', label: '₹10 Cr+' },
];

const SEGMENTS: ('All' | PropertySegment)[] = ['All', 'Residential', 'Commercial', 'Industrial'];

export function matchesBudgetTier(priceCr: number, tier: BudgetTierId): boolean {
  if (tier === 'under-2') return priceCr < 2;
  if (tier === '2-to-5') return priceCr >= 2 && priceCr <= 5;
  if (tier === '5-to-10') return priceCr > 5 && priceCr <= 10;
  if (tier === 'above-10') return priceCr > 10;
  return true;
}

export function getDefaultTierForPrice(priceCr?: number): BudgetTierId {
  if (typeof priceCr !== 'number' || Number.isNaN(priceCr)) return 'all';
  if (priceCr < 2) return 'under-2';
  if (priceCr <= 5) return '2-to-5';
  if (priceCr <= 10) return '5-to-10';
  return 'above-10';
}

interface SmartRecommendationsSectionProps {
  defaultBudgetTier?: BudgetTierId;
  excludePropertyId?: string;
  compact?: boolean;
  heading?: string;
  subtitle?: string;
}

export function SmartRecommendationsSection({
  defaultBudgetTier = 'all',
  excludePropertyId,
  compact = false,
  heading = 'Smart Budget-Based Recommendations',
  subtitle = 'Filter active group-buying residences, commercial hubs, and industrial plots matched to your target investment bracket.',
}: SmartRecommendationsSectionProps) {
  const { properties, openGroupJoinModal, openEnquiryModal } = useAppContext();
  const [selectedBudget, setSelectedBudget] = useState<BudgetTierId>(defaultBudgetTier);
  const [selectedSegment, setSelectedSegment] = useState<'All' | PropertySegment>('All');

  const catalog: Property[] = properties.length > 0 ? properties : SAMPLE_PROPERTIES;

  const matchedProperties = useMemo(() => {
    const filtered = catalog.filter((p) => {
      if (excludePropertyId && p.id === excludePropertyId) return false;
      const seg = p.segment || 'Residential';
      if (selectedSegment !== 'All' && seg !== selectedSegment) return false;
      if (!matchesBudgetTier(p.startingPriceCr, selectedBudget)) return false;
      return true;
    });

    return [...filtered]
      .sort((a, b) => {
        const featA = a.isFeatured || a.listingStatus === 'Featured' ? 1 : 0;
        const featB = b.isFeatured || b.listingStatus === 'Featured' ? 1 : 0;
        if (featA !== featB) return featB - featA;
        return b.currentInterestedBuyers - a.currentInterestedBuyers;
      })
      .slice(0, 3);
  }, [catalog, excludePropertyId, selectedBudget, selectedSegment]);

  return (
    <section
      className={compact ? 'py-10 border-t border-[#EAE8F2]' : 'py-12 lg:py-16 bg-[#F8F7FF] border-t border-[#EAE8F2]'}
      aria-label="Smart Property Recommendations"
    >
      <div className={compact ? '' : 'mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'}>
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#E6DFFF] bg-white px-3 py-1 text-[11px] font-semibold text-[#7048E8] shadow-2xs">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Curated Cohort Matching</span>
            </div>
            <h2 className="mt-2.5 font-display text-2xl sm:text-3xl font-bold text-[#21165C]">
              {heading}
            </h2>
            <p className="mt-1.5 text-xs sm:text-sm text-[#666579] leading-relaxed">{subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => openGroupJoinModal()}
              className="rounded-xl bg-purple-gradient px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:opacity-95 cursor-pointer whitespace-nowrap"
            >
              Join Circle
            </button>
            <button
              type="button"
              onClick={() =>
                openEnquiryModal({
                  type: 'enquiry',
                  heading: 'Request Advisory Recommendations',
                })
              }
              className="rounded-xl border border-[#EAE8F2] bg-white px-4 py-2.5 text-xs font-semibold text-[#35208F] hover:bg-[#F0EDFF] cursor-pointer whitespace-nowrap"
            >
              Request Advisory Recommendations
            </button>
          </div>
        </div>

        {/* Interactive Budget & Segment Bar */}
        <div className="mt-6 glass-surface p-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold text-[#666579] mr-1">Budget:</span>
            {BUDGET_TIERS.map((tier) => {
              const active = selectedBudget === tier.id;
              return (
                <button
                  key={tier.id}
                  type="button"
                  onClick={() => setSelectedBudget(tier.id)}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#35208F] text-white shadow-xs'
                      : 'bg-white border border-[#EAE8F2] text-[#21165C] hover:border-[#7048E8]/50 hover:bg-[#F7F5FF]'
                  }`}
                >
                  {tier.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-1.5 border-t lg:border-t-0 lg:border-l border-[#EAE8F2] pt-3 lg:pt-0 lg:pl-4">
            <span className="text-[11px] font-semibold text-[#666579] mr-1">Segment:</span>
            {SEGMENTS.map((seg) => {
              const active = selectedSegment === seg;
              return (
                <button
                  key={seg}
                  type="button"
                  onClick={() => setSelectedSegment(seg)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-purple-gradient text-white shadow-xs'
                      : 'bg-white border border-[#EAE8F2] text-[#35208F] hover:bg-[#F7F5FF]'
                  }`}
                >
                  {seg === 'All' ? 'All Types' : seg}
                </button>
              );
            })}
          </div>
        </div>

        {/* Results */}
        {matchedProperties.length > 0 ? (
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {matchedProperties.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        ) : (
          <div className="mt-6 glass-card p-8 text-center space-y-3">
            <Compass className="h-8 w-8 text-[#7048E8] mx-auto" />
            <h3 className="font-display text-lg font-bold text-[#21165C]">
              Custom Cohort Advisory Available for This Bracket
            </h3>
            <p className="text-xs sm:text-sm text-[#666579] max-w-lg mx-auto">
              No active public cards match this exact segment and budget filter right now. Request custom developer inventory or reset filters to inspect all live projects.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={() =>
                  openEnquiryModal({
                    type: 'enquiry',
                    heading: 'Request Advisory Recommendations',
                  })
                }
                className="rounded-xl bg-purple-gradient px-5 py-2.5 text-xs font-semibold text-white cursor-pointer"
              >
                Request Advisory Recommendations
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedBudget('all');
                  setSelectedSegment('All');
                }}
                className="rounded-xl border border-[#EAE8F2] bg-white px-4 py-2.5 text-xs font-semibold text-[#35208F] hover:bg-[#F7F5FF] cursor-pointer"
              >
                Reset Match Filters
              </button>
            </div>
          </div>
        )}

        {!compact && (
          <div className="mt-6 text-right">
            <Link
              to={`/properties${
                selectedBudget !== 'all' || selectedSegment !== 'All'
                  ? `?${new URLSearchParams({
                      ...(selectedBudget !== 'all' ? { budget: selectedBudget } : {}),
                      ...(selectedSegment !== 'All' ? { segment: selectedSegment } : {}),
                    }).toString()}`
                  : ''
              }`}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#35208F] hover:text-[#7048E8]"
            >
              <span>Browse Full Catalog with Active Filters</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
