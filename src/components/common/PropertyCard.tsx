import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MapPin, Users, Building2, Eye, MessageCircle } from 'lucide-react';
import { motion } from 'motion/react';
import type { Property } from '../../types';
import { useAppContext } from '../../context/AppContext';
import { getWhatsAppEnquiryUrl } from '../../config/siteConfig';
import { trackConversionEvent } from '../../utils/analytics';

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
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      className="glass-card group flex flex-col overflow-hidden transition-shadow duration-200 hover:shadow-[0_20px_42px_-16px_rgba(53,32,143,0.22)]"
    >
      {/* Image Header */}
      <div className="relative aspect-[16/11] w-full overflow-hidden bg-[#F0EDFF]">
        {!imgError ? (
          <img
            src={property.images[0]}
            alt={`${property.name} in ${property.location}`}
            loading="lazy"
            decoding="async"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#21165C] to-[#35208F] p-6 text-center text-white">
            <Building2 className="h-8 w-8 text-[#E6DFFF] mb-2" />
            <span className="font-display text-lg font-semibold">{property.name}</span>
          </div>
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#21165C]/75 via-[#21165C]/15 to-black/20" />

        {/* Top Row: Category indicator + Heart / Details */}
        <div className="absolute inset-x-3 top-3 flex items-center justify-between">
          <span className="rounded-lg bg-[#21165C]/85 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-[#E6DFFF] backdrop-blur-xs">
            {property.categoryLabel}
          </span>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => toggleFavorite(property.id)}
              aria-label={isFav ? `Remove ${property.name} from shortlist` : `Save ${property.name} to shortlist`}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-[#21165C] shadow-sm hover:bg-white cursor-pointer"
            >
              <Heart className={`h-4 w-4 ${isFav ? 'fill-[#7048E8] text-[#7048E8]' : ''}`} />
            </button>
            <Link
              to={`/properties/${property.slug}`}
              aria-label={`View ${property.name} details`}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-[#21165C] shadow-sm hover:bg-white"
            >
              <Eye className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* Bottom Left Buyer Cohort Progress + Bottom Right Enquire & WhatsApp */}
        <div className="absolute inset-x-3 bottom-3 flex items-end justify-between gap-2">
          <div className="flex items-center gap-2 rounded-full bg-white/95 px-3 py-1.5 text-[#21165C] shadow-md">
            <span className="font-mono text-xs font-bold tabular-nums text-[#7048E8]">
              {property.currentInterestedBuyers}/{property.groupSizeMax}
            </span>
            <span className="text-[11px] font-semibold">Buyers</span>
          </div>

          <div className="flex items-center gap-1.5">
            <a
              href={getWhatsAppEnquiryUrl(property.name)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackConversionEvent('whatsapp_click', `card:${property.name}`)}
              aria-label={`WhatsApp enquiry for ${property.name}`}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-[#25D366] text-white shadow-sm hover:bg-[#1DB954]"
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
              className="rounded-full bg-[#35208F]/90 px-3.5 py-1.5 text-[11px] font-semibold text-white backdrop-blur-xs hover:bg-[#35208F] cursor-pointer"
            >
              Enquire Now
            </button>
          </div>
        </div>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-display text-lg font-bold text-[#21165C] leading-snug">
              <Link to={`/properties/${property.slug}`} className="hover:text-[#7048E8] transition-colors">
                {property.name}
              </Link>
            </h3>
            <p className="mt-0.5 flex items-center gap-1 text-xs text-[#666579]">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-[#7048E8]" />
              <span>{property.location}</span>
            </p>
          </div>
          <span className="text-[11px] font-medium text-[#85839A] shrink-0">
            Sample Listing
          </span>
        </div>

        {/* Buyer Group Momentum Box */}
        <div className="mt-4 rounded-xl border border-[#EAE8F2] bg-[#F8F7FF] p-3.5">
          <div className="flex items-center justify-between text-[11px] font-semibold text-[#7048E8]">
            <span>Group buying in progress</span>
            <span className="text-[#35208F]">{property.developerName}</span>
          </div>
          <p className="mt-1.5 text-xs font-medium text-[#17162B]">
            <span className="font-semibold text-[#35208F]">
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
        <div className="mt-4 flex items-center justify-between gap-3 pt-1">
          <div>
            <span className="block text-[10px] font-medium text-[#85839A]">
              Target Price*
            </span>
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-lg font-bold text-[#21165C] tabular-nums">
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
            className="rounded-xl bg-purple-gradient px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition-opacity hover:opacity-95 cursor-pointer whitespace-nowrap"
          >
            Join Group
          </button>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-[#EAE8F2] pt-3 text-[11px]">
          <span className="font-semibold text-[#7048E8]">{property.groupBenefitSummary}</span>
          <Link
            to={`/properties/${property.slug}`}
            className="font-semibold text-[#35208F] hover:underline whitespace-nowrap"
          >
            View Details →
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
