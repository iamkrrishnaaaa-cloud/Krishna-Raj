import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  Heart,
  MapPin,
  Maximize2,
  MessageCircle,
  PhoneCall,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { SAMPLE_PROPERTIES } from '../data/propertiesData';
import { useAppContext } from '../context/AppContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { PropertyCard } from '../components/common/PropertyCard';
import {
  SmartRecommendationsSection,
  getDefaultTierForPrice,
} from '../components/common/SmartRecommendationsSection';
import { LeadCaptureForm } from '../components/common/LeadCaptureForm';
import { DeveloperLogo } from '../components/common/DeveloperLogo';
import { getWhatsAppEnquiryUrl } from '../config/siteConfig';
import { trackConversionEvent } from '../utils/analytics';
import type { Property } from '../types';

function buildSafeMapsUrls(property: Property): { embedUrl: string; openUrl: string } {
  const fallbackQuery = `${property.name}, ${property.location}, ${property.city}`;
  const raw = (property.googleMapsUrl || '').trim();
  const defaultOpen = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fallbackQuery)}`;
  const defaultEmbed = `https://maps.google.com/maps?q=${encodeURIComponent(fallbackQuery)}&output=embed`;

  if (!raw || !/^https?:\/\//i.test(raw)) {
    return { embedUrl: defaultEmbed, openUrl: defaultOpen };
  }
  try {
    const parsed = new URL(raw);
    const host = parsed.hostname.toLowerCase();
    const isShortGoogleMap = host === 'maps.app.goo.gl' || host === 'goo.gl';
    const isGoogleMapsHost =
      host === 'maps.google.com' ||
      host === 'www.google.com' ||
      host === 'google.com' ||
      host.endsWith('.google.com');

    if (isShortGoogleMap) {
      return { embedUrl: defaultEmbed, openUrl: parsed.toString() };
    }
    if (!isGoogleMapsHost) {
      return { embedUrl: defaultEmbed, openUrl: defaultOpen };
    }
    if (parsed.pathname.includes('/embed') || parsed.searchParams.get('output') === 'embed') {
      return { embedUrl: parsed.toString(), openUrl: parsed.toString() };
    }
    const qParam = parsed.searchParams.get('q') || parsed.searchParams.get('query');
    if (qParam) {
      return {
        embedUrl: `https://maps.google.com/maps?q=${encodeURIComponent(qParam)}&output=embed`,
        openUrl: parsed.toString(),
      };
    }
    const coordMatch = raw.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
    if (coordMatch) {
      const coords = `${coordMatch[1]},${coordMatch[2]}`;
      return {
        embedUrl: `https://maps.google.com/maps?q=${encodeURIComponent(coords)}&output=embed`,
        openUrl: parsed.toString(),
      };
    }
    return { embedUrl: defaultEmbed, openUrl: parsed.toString() };
  } catch {
    return { embedUrl: defaultEmbed, openUrl: defaultOpen };
  }
}

export function PropertyDetailsPage() {
  const { slug } = useParams<{ slug: string }>();
  const { favorites, toggleFavorite, openEnquiryModal, openGroupJoinModal, properties, developers } =
    useAppContext();
  const catalog = properties.length > 0 ? properties : SAMPLE_PROPERTIES;

  const property = useMemo(
    () => catalog.find((p) => p.slug === slug) || catalog[0] || SAMPLE_PROPERTIES[0],
    [catalog, slug]
  );

  const matchedDeveloper = developers.find(
    (d) =>
      d.id === property.developerId ||
      d.name.toLowerCase() === property.developerName.toLowerCase()
  );
  const listingStatus =
    property.listingStatus || (property.isFeatured ? 'Featured' : 'Available');
  const mapsUrls = useMemo(() => buildSafeMapsUrls(property), [property]);

  useDocumentTitle(
    `${property.name} – ${property.location}`,
    `Explore ${property.name} in ${property.location} with Property Group Buying. View floor plans, master plan checks, Google Maps location, and active buyer group benefits.`,
    {
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Properties', path: '/properties' },
        { name: property.name, path: `/properties/${property.slug}` },
      ],
    }
  );

  const isFav = favorites.includes(property.id);

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [fullscreenOpen, setFullscreenOpen] = useState(false);
  const [selectedFloorId, setSelectedFloorId] = useState(property.floorPlans[0]?.id || '');
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const activePlan =
    property.floorPlans.find((fp) => fp.id === selectedFloorId) || property.floorPlans[0];

  const relatedProperties = catalog.filter((p) => p.id !== property.id).slice(0, 3);

  const prevImg = () =>
    setActiveImageIdx((i) => (i - 1 + property.images.length) % property.images.length);
  const nextImg = () => setActiveImageIdx((i) => (i + 1) % property.images.length);

  const handleTouchStart = (e: React.TouchEvent) => setTouchStartX(e.touches[0].clientX);
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX === null) return;
    const diff = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(diff) > 40) {
      if (diff > 0) prevImg();
      else nextImg();
    }
    setTouchStartX(null);
  };

  const handleDownloadBrochure = () => {
    openGroupJoinModal(property.name, { pendingBrochureProperty: property });
  };

  return (
    <main className="py-8 sm:py-10 lg:py-14 bg-[#F8F7FF]">
      <div className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8">
        {/* Back Breadcrumb */}
        <div className="mb-5 sm:mb-6 flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/properties"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#35208F] hover:text-[#7048E8]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to All Properties</span>
          </Link>
          <span className="text-xs text-[#85839A]">
            {property.segment || 'Residential'} · {listingStatus}
          </span>
        </div>

        {/* Top Header */}
        <div className="flex flex-col gap-5 sm:gap-6 lg:flex-row lg:items-end lg:justify-between border-b border-[#EAE8F2] pb-6">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold uppercase tracking-wider text-[#7048E8]">
              <span>{property.categoryLabel}</span>
              <span aria-hidden="true">·</span>
              <span
                className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                  listingStatus === 'Sold'
                    ? 'bg-rose-100 text-rose-700'
                    : listingStatus === 'Featured'
                      ? 'bg-[#7048E8] text-white'
                      : 'bg-emerald-100 text-emerald-700'
                }`}
              >
                {listingStatus}
              </span>
              <span aria-hidden="true">·</span>
              <DeveloperLogo
                developerId={property.developerId}
                developerName={property.developerName}
                logoUrl={matchedDeveloper?.logoUrl}
                variant="badge"
              />
            </div>
            <h1 className="mt-2 font-display text-2xl min-[380px]:text-3xl sm:text-5xl font-bold text-[#21165C] leading-tight break-words">
              {property.name}
            </h1>
            <p className="mt-2 flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-[#666579]">
              <MapPin className="h-4 w-4 shrink-0 text-[#7048E8]" />
              <span>{property.location}</span>
              <span aria-hidden="true">·</span>
              <span>{property.propertyType}</span>
              {property.sizeLabel && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-[#35208F]">{property.sizeLabel}</span>
                </>
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => toggleFavorite(property.id)}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#EAE8F2] bg-white px-3.5 sm:px-4 py-2 text-xs font-semibold text-[#35208F] hover:bg-[#F7F5FF] cursor-pointer"
            >
              <Heart className={`h-4 w-4 ${isFav ? 'fill-[#7048E8] text-[#7048E8]' : ''}`} />
              <span>{isFav ? 'Shortlisted' : 'Shortlist'}</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadBrochure}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#EAE8F2] bg-white px-3.5 sm:px-4 py-2 text-xs font-semibold text-[#35208F] hover:bg-[#F7F5FF] cursor-pointer"
            >
              <Download className="h-4 w-4" />
              <span>Download Brochure</span>
            </button>
            <button
              type="button"
              onClick={() => openGroupJoinModal(property.name)}
              className="min-h-[42px] rounded-xl bg-purple-gradient px-5 py-2 text-xs font-semibold text-white shadow-sm hover:opacity-95 cursor-pointer"
            >
              Join Group
            </button>
          </div>
        </div>

        {/* Gallery + Sticky Summary Column */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left 8 cols: Gallery & Details */}
          <div className="lg:col-span-8 space-y-10">
            {/* Image Gallery with Touch Swipe */}
            <div>
              <div
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
                className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-[#EAE8F2] bg-[#21165C] shadow-md"
              >
                <img
                  src={property.images[activeImageIdx]}
                  alt={`${property.name} architectural view ${activeImageIdx + 1}`}
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => setFullscreenOpen(true)}
                  aria-label="Open full-screen gallery"
                  className="absolute right-4 top-4 flex h-10 items-center gap-1.5 rounded-xl bg-[#21165C]/75 px-3 text-xs font-medium text-white backdrop-blur-xs hover:bg-[#21165C] cursor-pointer"
                >
                  <Maximize2 className="h-4 w-4" />
                  <span>Full Screen</span>
                </button>
                <button
                  type="button"
                  onClick={prevImg}
                  aria-label="Previous image"
                  className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-[#21165C]/70 text-white hover:bg-[#21165C] cursor-pointer"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={nextImg}
                  aria-label="Next image"
                  className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-[#21165C]/70 text-white hover:bg-[#21165C] cursor-pointer"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>

              {/* Thumbnails */}
              <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-6">
                {property.images.map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setActiveImageIdx(i)}
                    className={`aspect-[4/3] overflow-hidden rounded-xl border-2 cursor-pointer transition-opacity ${
                      i === activeImageIdx
                        ? 'border-[#7048E8] opacity-100'
                        : 'border-transparent opacity-65 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={img}
                      alt={`Thumbnail ${i + 1}`}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>

              {property.videos && property.videos.length > 0 && (
                <div className="mt-6 space-y-3">
                  <h3 className="font-display text-lg font-bold text-[#21165C]">
                    Project Walkthrough Videos
                  </h3>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {property.videos.map((vidUrl, idx) => (
                      <video
                        key={vidUrl + idx}
                        src={vidUrl}
                        controls
                        preload="metadata"
                        className="w-full rounded-2xl border border-[#EAE8F2] bg-black aspect-video"
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Project Overview & Group Benefits */}
            <section className="rounded-2xl border border-[#EAE8F2] bg-white p-6 sm:p-8 space-y-4 shadow-2xs">
              <h2 className="font-display text-2xl font-bold text-[#21165C]">
                Project Overview &amp; Group Buying Structure
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-[#666579]">
                {property.overview}
              </p>

              <div className="grid grid-cols-1 gap-4 pt-3 sm:grid-cols-3">
                <div className="rounded-xl border border-[#EAE8F2] bg-[#F8F7FF] p-4">
                  <div className="text-xs text-[#666579]">Target Group Price*</div>
                  <div className="mt-1 font-mono text-xl font-bold text-[#21165C] tabular-nums">
                    {property.startingPriceLabel}
                  </div>
                  <div className="text-[11px] text-[#85839A]">
                    vs. {property.developerListPriceLabel} sample list
                  </div>
                </div>
                <div className="rounded-xl border border-[#EAE8F2] bg-[#F8F7FF] p-4">
                  <div className="text-xs text-[#666579]">Buyer Cohort Size</div>
                  <div className="mt-1 font-mono text-xl font-bold text-[#21165C] tabular-nums">
                    {property.groupSizeMin}–{property.groupSizeMax} Buyers
                  </div>
                  <div className="text-[11px] font-semibold text-[#7048E8]">
                    {property.currentInterestedBuyers} currently interested
                  </div>
                </div>
                <div className="rounded-xl border border-[#EAE8F2] bg-[#F8F7FF] p-4">
                  <div className="text-xs text-[#666579]">Potential Benefit*</div>
                  <div className="mt-1 text-sm font-semibold text-[#35208F]">
                    {property.groupBenefitSummary}
                  </div>
                  <div className="text-[11px] text-[#666579] mt-0.5">
                    {property.cashbackBenefit}
                  </div>
                </div>
              </div>
            </section>

            {/* Floor Plans */}
            <section className="rounded-2xl border border-[#EAE8F2] bg-white p-6 sm:p-8 shadow-2xs">
              <h2 className="font-display text-2xl font-bold text-[#21165C]">
                Illustrative Configurations &amp; Floor Plans
              </h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {property.floorPlans.map((fp) => (
                  <button
                    key={fp.id}
                    type="button"
                    onClick={() => setSelectedFloorId(fp.id)}
                    className={`rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer transition-colors ${
                      activePlan?.id === fp.id
                        ? 'bg-purple-gradient text-white shadow-xs'
                        : 'border border-[#EAE8F2] text-[#35208F] hover:bg-[#F7F5FF]'
                    }`}
                  >
                    {fp.label}
                  </button>
                ))}
              </div>

              {activePlan && (
                <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 items-center rounded-2xl border border-[#EAE8F2] bg-[#F8F7FF] p-5">
                  <div className="space-y-3">
                    <h3 className="font-display text-xl font-bold text-[#21165C]">
                      {activePlan.label}
                    </h3>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <span className="block text-xs text-[#666579]">Approx. Super Area</span>
                        <span className="font-mono font-semibold text-[#21165C] tabular-nums">
                          {activePlan.areaSqFt} sq. ft.
                        </span>
                      </div>
                      <div>
                        <span className="block text-xs text-[#666579]">Illustrative Price</span>
                        <span className="font-mono font-semibold text-[#35208F] tabular-nums">
                          {activePlan.illustrativePrice}
                        </span>
                      </div>
                      <div>
                        <span className="block text-xs text-[#666579]">Bedrooms</span>
                        <span className="font-semibold text-[#17162B]">{activePlan.bedrooms}</span>
                      </div>
                      <div>
                        <span className="block text-xs text-[#666579]">Bathrooms</span>
                        <span className="font-semibold text-[#17162B]">{activePlan.bathrooms}</span>
                      </div>
                    </div>
                  </div>
                  {/* Clean SVG Architectural Schematic */}
                  <div className="rounded-xl border border-[#EAE8F2] bg-white p-4">
                    <svg viewBox="0 0 260 150" className="w-full h-36" aria-hidden="true">
                      <rect x="10" y="10" width="240" height="130" fill="#F8F7FF" stroke="#35208F" strokeWidth="1.5" />
                      <rect x="10" y="10" width="110" height="75" fill="none" stroke="#35208F" strokeWidth="1" />
                      <rect x="120" y="10" width="130" height="75" fill="none" stroke="#35208F" strokeWidth="1" />
                      <rect x="10" y="85" width="80" height="55" fill="none" stroke="#35208F" strokeWidth="1" />
                      <rect x="90" y="85" width="80" height="55" fill="none" stroke="#35208F" strokeWidth="1" />
                      <rect x="170" y="85" width="80" height="55" fill="none" stroke="#7048E8" strokeWidth="1.5" strokeDasharray="4 2" />
                      <text x="65" y="50" textAnchor="middle" fontSize="9" fill="#21165C">Living &amp; Dining</text>
                      <text x="185" y="50" textAnchor="middle" fontSize="9" fill="#21165C">Master Suite</text>
                      <text x="50" y="116" textAnchor="middle" fontSize="8" fill="#17162B">Kitchen</text>
                      <text x="130" y="116" textAnchor="middle" fontSize="8" fill="#17162B">Bedroom</text>
                      <text x="210" y="116" textAnchor="middle" fontSize="8" fill="#7048E8">Balcony</text>
                    </svg>
                    <p className="mt-2 text-center text-[11px] text-[#85839A]">
                      Schematic layout only — verify sanctioned unit plans with developer.
                    </p>
                  </div>
                </div>
              )}
            </section>

            {/* Master Plan & RERA Notes */}
            <section className="rounded-2xl border border-[#EAE8F2] bg-white p-6 sm:p-8 space-y-4 shadow-2xs">
              <div className="flex items-center gap-2 text-[#21165C]">
                <ShieldCheck className="h-5 w-5 text-[#7048E8]" />
                <h2 className="font-display text-2xl font-bold">
                  Master Plan Checks &amp; RERA Transparency
                </h2>
              </div>
              <ul className="space-y-2.5 text-sm text-[#666579]">
                {property.masterPlanNotes.map((note, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#7048E8] mt-0.5" />
                    <span>{note}</span>
                  </li>
                ))}
              </ul>
              <div className="rounded-xl border border-[#EAE8F2] bg-[#F8F7FF] p-4 text-xs text-[#666579]">
                <strong className="text-[#21165C]">RERA Verification Notice:</strong>{' '}
                {property.reraNote}
              </div>
            </section>

            {/* Amenities */}
            <section className="rounded-2xl border border-[#EAE8F2] bg-white p-6 sm:p-8 shadow-2xs">
              <h2 className="font-display text-2xl font-bold text-[#21165C]">
                Planned Lifestyle &amp; Community Amenities
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {property.amenities.map((amenity) => (
                  <div
                    key={amenity}
                    className="flex items-center gap-2.5 rounded-xl border border-[#EAE8F2] bg-[#F8F7FF] px-4 py-3 text-sm text-[#17162B]"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#7048E8]" />
                    <span>{amenity}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* Google Maps Location */}
            <section className="rounded-2xl border border-[#EAE8F2] bg-white p-6 sm:p-8 space-y-4 shadow-2xs">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-[#21165C]">
                    <MapPin className="h-5 w-5 text-[#7048E8]" />
                    <h2 className="font-display text-2xl font-bold">
                      Project Location &amp; Google Maps
                    </h2>
                  </div>
                  <p className="mt-1 text-xs sm:text-sm text-[#666579]">
                    {property.location}, {property.city}
                  </p>
                </div>
                <a
                  href={mapsUrls.openUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#EAE8F2] bg-[#F8F7FF] px-3.5 py-2 text-xs font-semibold text-[#35208F] hover:bg-[#F0EDFF]"
                >
                  <span>Open in Google Maps</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
              <div className="overflow-hidden rounded-2xl border border-[#EAE8F2] bg-[#F8F7FF]">
                <iframe
                  title={`Google Map for ${property.name}`}
                  src={mapsUrls.embedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-64 sm:h-80 w-full border-0"
                />
              </div>
            </section>
          </div>

          {/* Right 4 cols: Actions + Validated Enquiry Form */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="glass-card p-5 sm:p-6 space-y-4 sticky top-24 shadow-[0_14px_38px_-16px_rgba(33,22,92,0.14)]">
              <div className="border-b border-[#EAE8F2] pb-4">
                <div className="text-xs font-semibold text-[#7048E8]">
                  {property.possessionStatus}
                </div>
                <div className="mt-1 font-mono text-2xl font-bold text-[#21165C] tabular-nums">
                  {property.startingPriceLabel}
                </div>
                <p className="text-xs text-[#666579] mt-1">
                  Illustrative group-buying target · Individual unit purchase
                </p>
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => openGroupJoinModal(property.name)}
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-purple-gradient py-3 text-sm font-semibold text-white hover:opacity-95 shadow-sm cursor-pointer"
                >
                  <Users className="h-4 w-4" />
                  <span>Join Group ({property.currentInterestedBuyers}/{property.groupSizeMax})</span>
                </button>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
                  <button
                    type="button"
                    onClick={() =>
                      openEnquiryModal({
                        projectInterest: property.name,
                        type: 'site-visit',
                        heading: `Schedule Site Visit: ${property.name}`,
                      })
                    }
                    className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-[#EAE8F2] bg-[#F8F7FF] py-2.5 text-xs font-semibold text-[#35208F] hover:bg-[#F0EDFF] cursor-pointer"
                  >
                    <Calendar className="h-4 w-4" />
                    <span>Schedule Site Visit</span>
                  </button>
                  <a
                    href={getWhatsAppEnquiryUrl(property.name)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackConversionEvent('whatsapp_click', `property:${property.name}`)}
                    className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] py-2.5 text-xs font-semibold text-white hover:bg-[#1DB954]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>WhatsApp Property Enquiry</span>
                  </a>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    openEnquiryModal({
                      projectInterest: property.name,
                      type: 'callback',
                      heading: `Request Callback: ${property.name}`,
                    })
                  }
                  className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-[#EAE8F2] bg-[#F8F7FF] py-2.5 text-xs font-semibold text-[#35208F] hover:bg-[#F0EDFF] cursor-pointer"
                >
                  <PhoneCall className="h-4 w-4" />
                  <span>Request Callback</span>
                </button>
              </div>

              {/* Inline Validated Lead Capture Form */}
              <div className="border-t border-[#EAE8F2] pt-5">
                <h3 className="font-display text-lg font-bold text-[#21165C] mb-3">
                  Quick Project Enquiry
                </h3>
                <LeadCaptureForm
                  leadSource={`property-details:${property.slug}`}
                  defaultProject={property.name}
                  defaultLocation={property.city}
                  defaultPropertyType={activePlan?.label || property.configurations[0] || '3 BHK'}
                  compact={true}
                  submitLabel="Submit Enquiry"
                />
              </div>
            </div>
          </aside>
        </div>

        {/* Smart Budget-Matched Recommendations */}
        <div className="mt-14">
          <SmartRecommendationsSection
            compact={true}
            excludePropertyId={property.id}
            defaultBudgetTier={getDefaultTierForPrice(property.startingPriceCr)}
            heading="Smart Budget-Matched Recommendations"
            subtitle={`Active group-buying alternatives aligned with ${property.startingPriceLabel} target pricing across Noida, Greater Noida, Yamuna Expressway & Delhi.`}
          />
        </div>

        {/* Related Properties */}
        <section className="mt-10 border-t border-[#EAE8F2] pt-10">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#21165C]">
            More Active Group Projects
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
            {relatedProperties.map((rel) => (
              <PropertyCard key={rel.id} property={rel} />
            ))}
          </div>
        </section>
      </div>

      {/* Fullscreen Lightbox */}
      <AnimatePresence>
        {fullscreenOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#21165C]/92 p-4">
            <button
              type="button"
              onClick={() => setFullscreenOpen(false)}
              aria-label="Close fullscreen gallery"
              className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={prevImg}
              aria-label="Previous image"
              className="absolute left-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 cursor-pointer"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <motion.img
              key={activeImageIdx}
              initial={{ opacity: 0.4 }}
              animate={{ opacity: 1 }}
              src={property.images[activeImageIdx]}
              alt={property.name}
              className="max-h-[85vh] max-w-[90vw] rounded-xl object-contain"
            />
            <button
              type="button"
              onClick={nextImg}
              aria-label="Next image"
              className="absolute right-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 cursor-pointer"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        )}
      </AnimatePresence>
    </main>
  );
}
