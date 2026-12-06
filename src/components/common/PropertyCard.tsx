import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MapPin, Users, Building2, Eye } from 'lucide-react';
import { motion } from 'motion/react';
import type { Property } from '../../types';
import { useAppContext } from '../../context/AppContext';

export function PropertyCard({ property }: { property: Property }) {
  const { favorites, toggleFavorite, openGroupJoinModal, openEnquiryModal } = useAppContext();
  const [imgError, setImgError] = useState(false);
  const isFav = favorites.includes(property.id);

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
      whileHover={{ y: -3 }}
      transition={{ duration: 0.2 }}
      className="group flex flex-col overflow-hidden rounded-2xl border border-[#073D2B]/14 bg-white shadow-[0_6px_22px_-12px_rgba(7,61,43,0.12)] transition-shadow duration-200 hover:shadow-[0_16px_34px_-14px_rgba(7,61,43,0.22)]"
    >
      {/* Image Header matching PDF card style */}
      <div className="relative aspect-[16/11] w-full overflow-hidden bg-[#F1F3F1]">
        {!imgError ? (
          <img
            src={property.images[0]}
            alt={`${property.name} in ${property.location}`}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#073D2B] to-[#16845B] p-6 text-center text-white">
            <Building2 className="h-8 w-8 text-[#C7A45B] mb-2" />
            <span className="font-serif text-lg font-semibold">{property.name}</span>
          </div>
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-black/25" />

        {/* Top Row: Category indicator + Heart / Details */}
        <div className="absolute inset-x-3 top-3 flex items-center justify-between">
          <span className="rounded-md bg-[#052F23]/85 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-[#C7A45B] backdrop-blur-xs">
            {property.categoryLabel}
          </span>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => toggleFavorite(property.id)}
              aria-label={isFav ? `Remove ${property.name} from shortlist` : `Save ${property.name} to shortlist`}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#073D2B] shadow-sm hover:bg-white cursor-pointer"
            >
              <Heart className={`h-4 w-4 ${isFav ? 'fill-[#16845B] text-[#16845B]' : ''}`} />
            </button>
            <Link
              to={`/properties/${property.slug}`}
              aria-label={`View ${property.name} details`}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#073D2B] shadow-sm hover:bg-white"
            >
              <Eye className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* Bottom Left Circular Cohort Ring + Bottom Right Enquire Action (matching PDF card) */}
        <div className="absolute inset-x-3 bottom-3 flex items-end justify-between gap-2">
          <div className="flex items-center gap-2 rounded-full bg-white/95 px-3 py-1.5 text-[#073D2B] shadow-md">
            <span className="font-mono text-xs font-bold tabular-nums text-[#16845B]">
              {property.currentInterestedBuyers}/{property.groupSizeMax}
            </span>
            <span className="text-[11px] font-semibold">Buyers</span>
          </div>

          <button
            type="button"
            onClick={() =>
              openEnquiryModal({
                projectInterest: property.name,
                type: 'enquiry',
                heading: `Make Enquiry: ${property.name}`,
              })
            }
            className="rounded-full bg-[#073D2B]/90 px-3 py-1.5 text-[11px] font-semibold text-white backdrop-blur-xs hover:bg-[#073D2B] cursor-pointer"
          >
            Enquire Now
          </button>
        </div>
      </div>

      {/* Card Body matching PDF layout */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-serif text-lg font-bold text-[#073D2B] leading-snug">
              <Link to={`/properties/${property.slug}`} className="hover:text-[#16845B] transition-colors">
                {property.name}
              </Link>
            </h3>
            <p className="mt-0.5 flex items-center gap-1 text-xs text-[#17251F]/70">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-[#16845B]" />
              <span>{property.location}</span>
            </p>
          </div>
          <span className="text-[11px] font-medium text-[#17251F]/55 shrink-0">
            Sample Listing
          </span>
        </div>

        {/* Buyer Group Momentum Box (matching PDF) */}
        <div className="mt-4 rounded-xl border border-[#073D2B]/10 bg-[#F7F6EF] p-3">
          <div className="flex items-center justify-between text-[11px] font-semibold text-[#16845B]">
            <span>Group buying in progress</span>
            <span>{property.developerName}</span>
          </div>
          <p className="mt-1.5 text-xs font-medium text-[#17251F]">
            <span className="font-semibold text-[#073D2B]">
              {property.currentInterestedBuyers} families
            </span>{' '}
            are evaluating units! Join the group as the {suffix} member.
          </p>
          {/* Visual Member Dots representing real cohort slots */}
          <div className="mt-2.5 flex items-center gap-1.5">
            {Array.from({ length: property.groupSizeMax }).map((_, i) => (
              <span
                key={i}
                className={`flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-semibold ${
                  i < property.currentInterestedBuyers
                    ? 'bg-[#073D2B] text-[#C7A45B]'
                    : 'border border-dashed border-[#073D2B]/35 text-[#073D2B]/50 bg-white'
                }`}
              >
                <Users className="h-3 w-3" />
              </span>
            ))}
          </div>
        </div>

        {/* Target Price vs Developer List Price + Join Group CTA (matching PDF bottom row) */}
        <div className="mt-4 flex items-center justify-between gap-3 pt-1">
          <div>
            <span className="block text-[10px] font-medium text-[#17251F]/60">
              Target Price*
            </span>
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-lg font-bold text-[#073D2B] tabular-nums">
                {property.startingPriceLabel}
              </span>
              <span className="font-mono text-xs text-[#17251F]/50 line-through tabular-nums">
                {property.developerListPriceLabel}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => openGroupJoinModal(property.name)}
            className="rounded-lg bg-[#073D2B] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#16845B] cursor-pointer whitespace-nowrap"
          >
            Join Group
          </button>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-[#073D2B]/10 pt-3 text-[11px]">
          <span className="font-medium text-[#16845B]">{property.groupBenefitSummary}</span>
          <Link
            to={`/properties/${property.slug}`}
            className="font-semibold text-[#073D2B] hover:underline whitespace-nowrap"
          >
            View Details →
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
