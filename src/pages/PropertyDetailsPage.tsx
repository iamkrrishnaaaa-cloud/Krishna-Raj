import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Heart,
  MapPin,
  Maximize2,
  PhoneCall,
  ShieldCheck,
  Users,
  X,
  AlertCircle,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { SAMPLE_PROPERTIES } from '../data/propertiesData';
import { useAppContext } from '../context/AppContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { PropertyCard } from '../components/common/PropertyCard';
import { storageService } from '../services/storageService';

export function PropertyDetailsPage() {
  const { slug } = useParams<{ slug: string }>();
  const property = useMemo(
    () => SAMPLE_PROPERTIES.find((p) => p.slug === slug) || SAMPLE_PROPERTIES[0],
    [slug]
  );

  useDocumentTitle(
    `${property.name} – ${property.location}`,
    `Explore ${property.name} in ${property.location} with Property Group Buying. View sample floor plans, master plan checks, and active buyer group benefits.`
  );

  const { favorites, toggleFavorite, openEnquiryModal, openGroupJoinModal } = useAppContext();
  const isFav = favorites.includes(property.id);

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [fullscreenOpen, setFullscreenOpen] = useState(false);
  const [selectedFloorId, setSelectedFloorId] = useState(property.floorPlans[0]?.id || '');
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const [brochureDownloaded, setBrochureDownloaded] = useState(false);

  // Inline Enquiry Form state
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [formError, setFormError] = useState('');
  const [formSubmitted, setFormSubmitted] = useState(false);

  const activePlan =
    property.floorPlans.find((fp) => fp.id === selectedFloorId) || property.floorPlans[0];

  const relatedProperties = SAMPLE_PROPERTIES.filter((p) => p.id !== property.id).slice(0, 3);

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
    const content = [
      `PROPERTY GROUP BUYING — SAMPLE PROJECT SUMMARY`,
      `Project: ${property.name}`,
      `Developer: ${property.developerName}`,
      `Location: ${property.location}`,
      `Starting Illustrative Price: ${property.startingPriceLabel}`,
      `RERA Note: ${property.reraNote}`,
      `Overview: ${property.overview}`,
      `Notice: This is a demonstration summary sheet. Verify sanctioned drawings and official brochures directly with the developer.`,
    ].join('\n\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${property.slug}-sample-summary.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setBrochureDownloaded(true);
    window.setTimeout(() => setBrochureDownloaded(false), 3500);
  };

  const handleInlineSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (fullName.trim().length < 2) {
      setFormError('Please enter your full name.');
      return;
    }
    if (!/^[+\d\s-]{8,16}$/.test(phone.trim())) {
      setFormError('Please enter a valid phone number.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFormError('Please enter a valid email address.');
      return;
    }
    storageService.saveEnquiry({
      fullName: fullName.trim(),
      phone: phone.trim(),
      email: email.trim(),
      projectInterest: property.name,
      configuration: activePlan?.label,
      message: message.trim() || `Enquiry regarding ${property.name}`,
      type: 'enquiry',
    });
    setFormSubmitted(true);
    setFullName('');
    setPhone('');
    setEmail('');
    setMessage('');
  };

  return (
    <main className="py-10 lg:py-14 bg-[#F7F6EF]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Back Breadcrumb */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/properties"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#073D2B] hover:text-[#16845B]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to All Properties</span>
          </Link>
          <span className="text-xs text-[#17251F]/65">
            Sample Listing · Illustrative Data &amp; Pricing
          </span>
        </div>

        {/* Top Header */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between border-b border-[#073D2B]/12 pb-6">
          <div>
            <div className="text-xs font-medium text-[#16845B]">
              {property.categoryLabel} · {property.developerName}
            </div>
            <h1 className="mt-1 font-serif text-3xl sm:text-5xl font-semibold text-[#073D2B]">
              {property.name}
            </h1>
            <p className="mt-2 flex items-center gap-1.5 text-sm text-[#17251F]/75">
              <MapPin className="h-4 w-4 text-[#16845B]" />
              <span>{property.location}</span>
              <span aria-hidden="true">·</span>
              <span>{property.propertyType}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => toggleFavorite(property.id)}
              className="inline-flex items-center gap-2 rounded-lg border border-[#073D2B]/25 bg-white px-4 py-2.5 text-xs font-semibold text-[#073D2B] hover:bg-[#F1F3F1] cursor-pointer"
            >
              <Heart className={`h-4 w-4 ${isFav ? 'fill-[#16845B] text-[#16845B]' : ''}`} />
              <span>{isFav ? 'Shortlisted' : 'Shortlist'}</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadBrochure}
              className="inline-flex items-center gap-2 rounded-lg border border-[#073D2B]/25 bg-white px-4 py-2.5 text-xs font-semibold text-[#073D2B] hover:bg-[#F1F3F1] cursor-pointer"
            >
              <Download className="h-4 w-4" />
              <span>{brochureDownloaded ? 'Summary Downloaded' : 'Download Brochure'}</span>
            </button>
            <button
              type="button"
              onClick={() => openGroupJoinModal(property.name)}
              className="rounded-lg bg-[#073D2B] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#052F23] cursor-pointer"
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
                className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-[#073D2B]/12 bg-[#052F23]"
              >
                <img
                  src={property.images[activeImageIdx]}
                  alt={`${property.name} architectural view ${activeImageIdx + 1}`}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => setFullscreenOpen(true)}
                  aria-label="Open full-screen gallery"
                  className="absolute right-4 top-4 flex h-10 items-center gap-1.5 rounded-lg bg-black/60 px-3 text-xs font-medium text-white backdrop-blur-xs hover:bg-black/80 cursor-pointer"
                >
                  <Maximize2 className="h-4 w-4" />
                  <span>Full Screen</span>
                </button>
                <button
                  type="button"
                  onClick={prevImg}
                  aria-label="Previous image"
                  className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white hover:bg-black/75 cursor-pointer"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={nextImg}
                  aria-label="Next image"
                  className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white hover:bg-black/75 cursor-pointer"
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
                    className={`aspect-[4/3] overflow-hidden rounded-lg border-2 cursor-pointer ${
                      i === activeImageIdx ? 'border-[#073D2B]' : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={img}
                      alt={`Thumbnail ${i + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Project Overview & Group Benefits */}
            <section className="rounded-2xl border border-[#073D2B]/12 bg-white p-6 sm:p-8 space-y-4">
              <h2 className="font-serif text-2xl font-semibold text-[#073D2B]">
                Project Overview &amp; Group Buying Structure
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-[#17251F]/80">
                {property.overview}
              </p>

              <div className="grid grid-cols-1 gap-4 pt-3 sm:grid-cols-3">
                <div className="rounded-xl bg-[#F7F6EF] p-4">
                  <div className="text-xs text-[#17251F]/65">Target Group Price*</div>
                  <div className="mt-1 font-mono text-xl font-bold text-[#073D2B] tabular-nums">
                    {property.startingPriceLabel}
                  </div>
                  <div className="text-[11px] text-[#17251F]/60">
                    vs. {property.developerListPriceLabel} sample list
                  </div>
                </div>
                <div className="rounded-xl bg-[#F7F6EF] p-4">
                  <div className="text-xs text-[#17251F]/65">Buyer Cohort Size</div>
                  <div className="mt-1 font-mono text-xl font-bold text-[#073D2B] tabular-nums">
                    {property.groupSizeMin}–{property.groupSizeMax} Buyers
                  </div>
                  <div className="text-[11px] text-[#16845B]">
                    {property.currentInterestedBuyers} currently interested
                  </div>
                </div>
                <div className="rounded-xl bg-[#F7F6EF] p-4">
                  <div className="text-xs text-[#17251F]/65">Potential Benefit*</div>
                  <div className="mt-1 text-sm font-semibold text-[#073D2B]">
                    {property.groupBenefitSummary}
                  </div>
                  <div className="text-[11px] text-[#17251F]/65 mt-0.5">
                    {property.cashbackBenefit}
                  </div>
                </div>
              </div>
            </section>

            {/* Floor Plans */}
            <section className="rounded-2xl border border-[#073D2B]/12 bg-white p-6 sm:p-8">
              <h2 className="font-serif text-2xl font-semibold text-[#073D2B]">
                Illustrative Configurations &amp; Floor Plans
              </h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {property.floorPlans.map((fp) => (
                  <button
                    key={fp.id}
                    type="button"
                    onClick={() => setSelectedFloorId(fp.id)}
                    className={`rounded-lg px-4 py-2 text-xs font-semibold cursor-pointer ${
                      activePlan?.id === fp.id
                        ? 'bg-[#073D2B] text-white'
                        : 'border border-[#073D2B]/20 text-[#073D2B] hover:bg-[#F7F6EF]'
                    }`}
                  >
                    {fp.label}
                  </button>
                ))}
              </div>

              {activePlan && (
                <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 items-center rounded-xl border border-[#073D2B]/10 bg-[#F7F6EF] p-5">
                  <div className="space-y-3">
                    <h3 className="font-serif text-xl font-semibold text-[#073D2B]">
                      {activePlan.label}
                    </h3>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <span className="block text-xs text-[#17251F]/60">Approx. Super Area</span>
                        <span className="font-mono font-semibold text-[#073D2B] tabular-nums">
                          {activePlan.areaSqFt} sq. ft.
                        </span>
                      </div>
                      <div>
                        <span className="block text-xs text-[#17251F]/60">Illustrative Price</span>
                        <span className="font-mono font-semibold text-[#073D2B] tabular-nums">
                          {activePlan.illustrativePrice}
                        </span>
                      </div>
                      <div>
                        <span className="block text-xs text-[#17251F]/60">Bedrooms</span>
                        <span className="font-semibold text-[#17251F]">{activePlan.bedrooms}</span>
                      </div>
                      <div>
                        <span className="block text-xs text-[#17251F]/60">Bathrooms</span>
                        <span className="font-semibold text-[#17251F]">{activePlan.bathrooms}</span>
                      </div>
                    </div>
                  </div>
                  {/* Clean SVG Architectural Schematic */}
                  <div className="rounded-lg border border-[#073D2B]/15 bg-white p-4">
                    <svg viewBox="0 0 260 150" className="w-full h-36" aria-hidden="true">
                      <rect x="10" y="10" width="240" height="130" fill="#F7F6EF" stroke="#073D2B" strokeWidth="1.5" />
                      <rect x="10" y="10" width="110" height="75" fill="none" stroke="#073D2B" strokeWidth="1" />
                      <rect x="120" y="10" width="130" height="75" fill="none" stroke="#073D2B" strokeWidth="1" />
                      <rect x="10" y="85" width="80" height="55" fill="none" stroke="#073D2B" strokeWidth="1" />
                      <rect x="90" y="85" width="80" height="55" fill="none" stroke="#073D2B" strokeWidth="1" />
                      <rect x="170" y="85" width="80" height="55" fill="none" stroke="#C7A45B" strokeWidth="1.5" strokeDasharray="4 2" />
                      <text x="65" y="50" textAnchor="middle" fontSize="9" fill="#073D2B">Living &amp; Dining</text>
                      <text x="185" y="50" textAnchor="middle" fontSize="9" fill="#073D2B">Master Suite</text>
                      <text x="50" y="116" textAnchor="middle" fontSize="8" fill="#17251F">Kitchen</text>
                      <text x="130" y="116" textAnchor="middle" fontSize="8" fill="#17251F">Bedroom</text>
                      <text x="210" y="116" textAnchor="middle" fontSize="8" fill="#16845B">Balcony</text>
                    </svg>
                    <p className="mt-2 text-center text-[11px] text-[#17251F]/60">
                      Schematic layout only — verify sanctioned unit plans with developer.
                    </p>
                  </div>
                </div>
              )}
            </section>

            {/* Master Plan & RERA Notes */}
            <section className="rounded-2xl border border-[#073D2B]/12 bg-white p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-2 text-[#073D2B]">
                <ShieldCheck className="h-5 w-5 text-[#16845B]" />
                <h2 className="font-serif text-2xl font-semibold">
                  Master Plan Checks &amp; RERA Transparency
                </h2>
              </div>
              <ul className="space-y-2.5 text-sm text-[#17251F]/80">
                {property.masterPlanNotes.map((note, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#16845B] mt-0.5" />
                    <span>{note}</span>
                  </li>
                ))}
              </ul>
              <div className="rounded-xl bg-[#F7F6EF] p-4 text-xs text-[#17251F]/75">
                <strong className="text-[#073D2B]">RERA Verification Notice:</strong>{' '}
                {property.reraNote}
              </div>
            </section>

            {/* Amenities */}
            <section className="rounded-2xl border border-[#073D2B]/12 bg-white p-6 sm:p-8">
              <h2 className="font-serif text-2xl font-semibold text-[#073D2B]">
                Planned Lifestyle &amp; Community Amenities
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {property.amenities.map((amenity) => (
                  <div
                    key={amenity}
                    className="flex items-center gap-2.5 rounded-lg bg-[#F7F6EF] px-4 py-3 text-sm text-[#17251F]"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#16845B]" />
                    <span>{amenity}</span>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Right 4 cols: Actions + Validated Enquiry Form */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="rounded-2xl border border-[#073D2B]/14 bg-white p-6 space-y-4 sticky top-24">
              <div className="border-b border-[#073D2B]/10 pb-4">
                <div className="text-xs font-medium text-[#16845B]">
                  {property.possessionStatus}
                </div>
                <div className="mt-1 font-mono text-2xl font-bold text-[#073D2B] tabular-nums">
                  {property.startingPriceLabel}
                </div>
                <p className="text-xs text-[#17251F]/65 mt-1">
                  Illustrative group-buying target · Individual unit purchase
                </p>
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => openGroupJoinModal(property.name)}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#073D2B] py-3 text-sm font-semibold text-white hover:bg-[#052F23] cursor-pointer"
                >
                  <Users className="h-4 w-4" />
                  <span>Join Group ({property.currentInterestedBuyers}/{property.groupSizeMax})</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    openEnquiryModal({
                      projectInterest: property.name,
                      type: 'site-visit',
                      heading: `Schedule Site Visit: ${property.name}`,
                    })
                  }
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#073D2B]/25 py-2.5 text-sm font-semibold text-[#073D2B] hover:bg-[#F7F6EF] cursor-pointer"
                >
                  <Calendar className="h-4 w-4" />
                  <span>Schedule Site Visit</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    openEnquiryModal({
                      projectInterest: property.name,
                      type: 'callback',
                      heading: `Request Callback: ${property.name}`,
                    })
                  }
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#073D2B]/25 py-2.5 text-sm font-semibold text-[#073D2B] hover:bg-[#F7F6EF] cursor-pointer"
                >
                  <PhoneCall className="h-4 w-4" />
                  <span>Request Callback</span>
                </button>
              </div>

              {/* Inline Validated Enquiry Form */}
              <div className="border-t border-[#073D2B]/12 pt-5">
                <h3 className="font-serif text-lg font-semibold text-[#073D2B]">
                  Quick Project Enquiry
                </h3>
                {formSubmitted ? (
                  <div className="mt-3 rounded-xl bg-[#F7F6EF] p-4 text-xs text-[#073D2B] space-y-2">
                    <div className="flex items-center gap-2 font-semibold">
                      <CheckCircle2 className="h-4 w-4 text-[#16845B]" />
                      <span>Enquiry Saved Locally (Demo)</span>
                    </div>
                    <p className="text-[#17251F]/75">
                      Stored in your browser demo ledger. Connect a CRM API endpoint for live dispatch.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleInlineSubmit} className="mt-3 space-y-3" noValidate>
                    {formError && (
                      <div className="flex items-center gap-1.5 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                        <span>{formError}</span>
                      </div>
                    )}
                    <input
                      type="text"
                      placeholder="Full Name *"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full rounded-lg border border-[#073D2B]/20 px-3 py-2 text-sm focus:border-[#16845B] focus:outline-none"
                    />
                    <input
                      type="tel"
                      placeholder="Phone Number *"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full rounded-lg border border-[#073D2B]/20 px-3 py-2 text-sm focus:border-[#16845B] focus:outline-none"
                    />
                    <input
                      type="email"
                      placeholder="Email Address *"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full rounded-lg border border-[#073D2B]/20 px-3 py-2 text-sm focus:border-[#16845B] focus:outline-none"
                    />
                    <textarea
                      rows={2}
                      placeholder="Questions about master plan or group slot..."
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="w-full rounded-lg border border-[#073D2B]/20 px-3 py-2 text-sm focus:border-[#16845B] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="w-full rounded-lg bg-[#16845B] py-2.5 text-sm font-semibold text-white hover:bg-[#073D2B] transition-colors cursor-pointer"
                    >
                      Submit Enquiry
                    </button>
                  </form>
                )}
              </div>
            </div>
          </aside>
        </div>

        {/* Related Properties */}
        <section className="mt-16 border-t border-[#073D2B]/12 pt-12">
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#073D2B]">
            Related Sample Residences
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
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4">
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
