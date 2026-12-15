import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MapPin, Users, Building2, Eye, MessageCircle, ArrowRight, Edit3 } from 'lucide-react';
import { motion } from 'motion/react';
import type { Property } from '../../types';
import { useAppContext } from '../../context/AppContext';
import { getWhatsAppEnquiryUrl } from '../../config/siteConfig';
import { trackConversionEvent } from '../../utils/analytics';
import { DeveloperLogo } from './DeveloperLogo';

export function PropertyCard({ property }: { property: Property }) {
  const {
    favorites,
    toggleFavorite,
    openGroupJoinModal,
    openEnquiryModal,
    adminToken,
    editorQuickEdit,
    developers,
  } = useAppContext();
  const [imgError, setImgError] = useState(false);
  const isFav = favorites.includes(property.id);

  const matchedDeveloper = developers.find(
    (d) =>
      d.id === property.developerId ||
      d.name.toLowerCase() === property.developerName.toLowerCase()
  );
  const segmentLabel = property.segment || 'Residential';
  const listingStatus =
    property.listingStatus || (property.isFeatured ? 'Featured' : 'Available');

  const statusBadgeClass =
    listingStatus === 'Sold'
      ? 'bg-rose-600/90 text-white border-rose-300/40'
      : listingStatus === 'Featured'
        ? 'bg-[#7048E8]/90 text-white border-white/30'
        : 'bg-emerald-600/90 text-white border-emerald-200/30';

  const nextMemberOrdinal = property.currentInterestedBuyers + 1;
  const suffix =
    nextMemberOrdinal === 1
      ? '1st'
      : nextMemberOrdinal === 2
        ? '2nd'
        : nextMemberOrdinal === 3
          ? '3rd'
          : `${nextMemberOrdinal}th`;

  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      className="glass-card group flex min-w-0 flex-col overflow-hidden transition-all duration-200 hover:border-[#7048E8]/35 hover:shadow-[0_22px_48px_-16px_rgba(53,32,143,0.24)]"
    >
      {/* Image Header */}
      <div className="relative aspect-[16/10] sm:aspect-[16/11] w-full overflow-hidden bg-[#F0EDFF]">
        {!imgError ? (
          <img
            src={property.images[0]}
            alt={`${property.name} in ${property.location}`}
            loading="lazy"
            decoding="async"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#21165C] to-[#35208F] p-6 text-center text-white">
            <Building2 className="h-8 w-8 text-[#E6DFFF] mb-2" />
            <span className="font-display text-lg font-semibold">{property.name}</span>
          </div>
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#21165C]/80 via-[#21165C]/15 to-black/20" />

        {/* Top Row: Category + Listing Status + Heart / Details */}
        <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded-lg border border-white/20 bg-[#21165C]/80 px-2.5 py-1 text-[10.5px] sm:text-[11px] font-semibold uppercase tracking-wide text-[#E6DFFF] backdrop-blur-md">
              {property.categoryLabel}
            </span>
            <span
              className={`rounded-lg border px-2 py-1 text-[10px] font-semibold uppercase tracking-wide backdrop-blur-md ${statusBadgeClass}`}
            >
              {listingStatus}
            </span>
            {adminToken && editorQuickEdit && (
              <Link
                to={`/admin?tab=properties&edit=${encodeURIComponent(property.id)}`}
                className="inline-flex items-center gap-1 rounded-lg bg-[#7048E8] px-2.5 py-1 text-[10.5px] font-semibold text-white shadow-sm hover:bg-[#5E38D6]"
              >
                <Edit3 className="h-3 w-3" />
                <span>Edit Project</span>
              </Link>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => toggleFavorite(property.id)}
              aria-label={isFav ? `Remove ${property.name} from shortlist` : `Save ${property.name} to shortlist`}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/60 bg-white/90 text-[#21165C] shadow-sm backdrop-blur-md hover:bg-white cursor-pointer"
            >
              <Heart className={`h-4 w-4 ${isFav ? 'fill-[#7048E8] text-[#7048E8]' : ''}`} />
            </button>
            <Link
              to={`/properties/${property.slug}`}
              aria-label={`View ${property.name} details`}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/60 bg-white/90 text-[#21165C] shadow-sm backdrop-blur-md hover:bg-white"
            >
              <Eye className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* Bottom Left Buyer Cohort Progress + Bottom Right Enquire & WhatsApp */}
        <div className="absolute inset-x-3 bottom-3 flex items-end justify-between gap-2">
          <div className="flex items-center gap-1.5 sm:gap-2 rounded-full border border-white/70 bg-white/92 px-2.5 sm:px-3 py-1.5 text-[#21165C] shadow-md backdrop-blur-md">
            <span className="font-mono text-xs font-bold tabular-nums text-[#7048E8]">
              {property.currentInterestedBuyers}/{property.groupSizeMax}
            </span>
            <span className="text-[10.5px] sm:text-[11px] font-semibold">Buyers</span>
          </div>

          <div className="flex items-center gap-1.5">
            <a
              href={getWhatsAppEnquiryUrl(property.name)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackConversionEvent('whatsapp_click', `card:${property.name}`)}
              aria-label={`WhatsApp enquiry for ${property.name}`}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/40 bg-[#25D366] text-white shadow-sm hover:bg-[#1DB954] transition-transform hover:scale-105"
            >
              <MessageCircle className="h-4 w-4" />
            </a>
            <button
              type="button"
              onClick={() =>
                openEnquiryModal({
                  projectInterest: property.name,
                  type: 'enquiry',
                  heading: `Make Enquiry: ${property.name}`,
                })
              }
              className="rounded-full border border-white/25 bg-[#35208F]/90 px-3 sm:px-3.5 py-2 text-[11px] font-semibold text-white backdrop-blur-md hover:bg-[#35208F] cursor-pointer whitespace-nowrap"
            >
              Enquire Now
            </button>
          </div>
        </div>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-4 sm:p-5 min-w-0">
        {/* Developer Brand Mark + Segment & Property Type */}
        <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#EAE8F2]/80">
          <DeveloperLogo
            developerId={property.developerId}
            developerName={property.developerName}
            logoUrl={matchedDeveloper?.logoUrl}
            variant="badge"
          />
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="rounded bg-[#F0EDFF] px-1.5 py-0.5 text-[10px] font-semibold text-[#35208F]">
              {segmentLabel}
            </span>
            <span className="text-[10.5px] font-medium text-[#85839A]">
              {property.propertyType}
            </span>
          </div>
        </div>

        {/* Clear, Never-Truncated Project Title & Location */}
        <div className="mt-3 min-w-0">
          <h3 className="font-display text-[17px] sm:text-[19px] font-extrabold tracking-tight text-[#21165C] leading-snug break-words">
            <Link
              to={`/properties/${property.slug}`}
              className="hover:text-[#7048E8] transition-colors"
            >
              {property.name}
            </Link>
          </h3>
          <p className="mt-1 flex flex-wrap items-center gap-1 text-xs font-medium text-[#666579]">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#7048E8]" />
            <span className="leading-snug">{property.location}</span>
            {property.sizeLabel && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-[#35208F]">{property.sizeLabel}</span>
              </>
            )}
          </p>
        </div>

        {/* Buyer Group Momentum Box */}
        <div className="mt-3.5 rounded-xl border border-[#EAE8F2] bg-[#F8F7FF]/90 p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] font-semibold text-[#7048E8]">
            <span>Group buying in progress</span>
            <span className="text-[#35208F] font-mono tabular-nums">
              {property.availableInventory}
            </span>
          </div>
          <p className="mt-1.5 text-xs font-medium text-[#17162B] leading-relaxed">
            <span className="font-semibold text-[#35208F]">
              {property.currentInterestedBuyers} families
            </span>{' '}
            are evaluating units! Join as the {suffix} member.
          </p>
          {/* Visual Member Dots representing real cohort slots */}
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            {Array.from({ length: property.groupSizeMax }).map((_, i) => (
              <span
                key={i}
                className={`flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-semibold ${
                  i < property.currentInterestedBuyers
                    ? 'bg-[#35208F] text-white'
                    : 'border border-dashed border-[#7048E8]/40 text-[#7048E8]/65 bg-white'
                }`}
              >
                <Users className="h-3 w-3" />
              </span>
            ))}
          </div>
        </div>

        {/* Target Price vs Developer List Price + Join Group CTA */}
        <div className="mt-4 flex items-center justify-between gap-2.5 pt-1">
          <div className="min-w-0">
            <span className="block text-[10px] font-medium text-[#85839A]">
              Target Price*
            </span>
            <div className="flex flex-wrap items-baseline gap-1.5 sm:gap-2">
              <span className="font-mono text-base sm:text-lg font-bold text-[#21165C] tabular-nums">
                {property.startingPriceLabel}
              </span>
              <span className="font-mono text-xs text-[#85839A] line-through tabular-nums">
                {property.developerListPriceLabel}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => openGroupJoinModal(property.name)}
            className="min-h-[40px] rounded-xl bg-purple-gradient px-3.5 sm:px-4 py-2 text-xs font-semibold text-white shadow-sm transition-all hover:opacity-95 hover:-translate-y-0.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            Join Group
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#EAE8F2] pt-3 text-[11px]">
          <span className="font-semibold text-[#7048E8]">{property.groupBenefitSummary}</span>
          <Link
            to={`/properties/${property.slug}`}
            className="inline-flex items-center gap-1 font-bold text-[#35208F] hover:text-[#7048E8] transition-colors whitespace-nowrap"
          >
            <span>View Details</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
