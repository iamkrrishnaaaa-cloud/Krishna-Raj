import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Sparkles,
  Tag,
} from 'lucide-react';
import type { CustomBuilderSection } from '../../types';

function SmartLinkButton({
  label,
  href,
  variant = 'primary',
}: {
  label: string;
  href?: string;
  variant?: 'primary' | 'secondary' | 'dark';
}) {
  const target = href?.trim() || '/properties';
  const classes =
    variant === 'primary'
      ? 'inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-purple-gradient px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-95 transition-opacity'
      : variant === 'dark'
        ? 'inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#21165C] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#35208F] transition-colors'
        : 'inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#EAE8F2] bg-white px-5 py-2.5 text-sm font-semibold text-[#35208F] hover:bg-[#F7F5FF] transition-colors';

  if (target.startsWith('/')) {
    return (
      <Link to={target} className={classes}>
        <span>{label}</span>
        <ArrowRight className="h-4 w-4" />
      </Link>
    );
  }
  return (
    <a href={target} target="_blank" rel="noopener noreferrer" className={classes}>
      <span>{label}</span>
      <ArrowRight className="h-4 w-4" />
    </a>
  );
}

export function CustomSectionRenderer({
  section,
  editable,
  onEdit,
}: {
  section: CustomBuilderSection;
  editable?: boolean;
  onEdit?: (sectionId: string) => void;
}) {
  const [slideIdx, setSlideIdx] = useState(0);
  const items = section.items || [];

  useEffect(() => {
    if (section.type !== 'promo_slider' || items.length <= 1) return;
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % items.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [section.type, items.length]);

  const bgStyle: React.CSSProperties = {
    ...(section.bgColor ? { backgroundColor: section.bgColor } : {}),
    ...(section.textColor ? { color: section.textColor } : {}),
  };

  const alignClass =
    section.alignment === 'left'
      ? 'text-left items-start'
      : section.alignment === 'right'
        ? 'text-right items-end'
        : 'text-center items-center';

  return (
    <section
      style={bgStyle}
      className="relative py-12 lg:py-16 border-y border-[#EAE8F2]/80 bg-[#FFFFFF]"
    >
      {editable && onEdit && (
        <button
          type="button"
          onClick={() => onEdit(section.id)}
          className="absolute right-4 top-4 z-20 inline-flex items-center gap-1.5 rounded-xl bg-[#21165C] px-3 py-1.5 text-xs font-semibold text-white shadow-md hover:bg-[#35208F] cursor-pointer"
        >
          <Edit3 className="h-3.5 w-3.5 text-[#C4B5FD]" />
          <span>Edit Block</span>
        </button>
      )}

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {section.type === 'hero_banner' && (
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#21165C] via-[#35208F] to-[#4F32C8] p-8 sm:p-12 text-white shadow-lg">
            {section.imageUrl && (
              <img
                src={section.imageUrl}
                alt={section.title}
                className="absolute inset-0 h-full w-full object-cover opacity-30"
              />
            )}
            <div className={`relative z-10 flex flex-col gap-4 max-w-2xl ${alignClass}`}>
              {section.eyebrow && (
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/15 px-3 py-1 text-xs font-semibold text-[#E6DFFF]">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>{section.eyebrow}</span>
                </span>
              )}
              <h2 className="font-display text-3xl sm:text-4xl font-bold leading-tight">
                {section.title}
              </h2>
              {section.subtitle && (
                <p className="text-sm sm:text-base text-[#E6DFFF]/90 leading-relaxed">
                  {section.subtitle}
                </p>
              )}
              {section.body && (
                <p className="text-xs sm:text-sm text-[#E6DFFF]/80 whitespace-pre-line">
                  {section.body}
                </p>
              )}
              {(section.ctaLabel || section.secondaryCtaLabel) && (
                <div className="flex flex-wrap gap-3 pt-2">
                  {section.ctaLabel && (
                    <SmartLinkButton
                      label={section.ctaLabel}
                      href={section.ctaLink}
                      variant="secondary"
                    />
                  )}
                  {section.secondaryCtaLabel && (
                    <SmartLinkButton
                      label={section.secondaryCtaLabel}
                      href={section.secondaryCtaLink}
                      variant="primary"
                    />
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {section.type === 'promo_slider' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                {section.eyebrow && (
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#7048E8]">
                    {section.eyebrow}
                  </p>
                )}
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#21165C]">
                  {section.title}
                </h2>
                {section.subtitle && (
                  <p className="mt-1 text-sm text-[#666579]">{section.subtitle}</p>
                )}
              </div>
              {items.length > 1 && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSlideIdx((s) => (s - 1 + items.length) % items.length)}
                    aria-label="Previous slide"
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#EAE8F2] bg-white text-[#35208F] hover:bg-[#F7F5FF] cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSlideIdx((s) => (s + 1) % items.length)}
                    aria-label="Next slide"
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#EAE8F2] bg-white text-[#35208F] hover:bg-[#F7F5FF] cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>

            {items.length > 0 ? (
              <div className="glass-card overflow-hidden grid grid-cols-1 lg:grid-cols-12">
                <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center space-y-3">
                  {items[slideIdx]?.badge && (
                    <span className="inline-flex w-fit items-center gap-1 rounded-lg bg-[#F0EDFF] px-3 py-1 text-xs font-semibold text-[#35208F]">
                      {items[slideIdx].badge}
                    </span>
                  )}
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-[#21165C]">
                    {items[slideIdx]?.title}
                  </h3>
                  <p className="text-sm text-[#666579] leading-relaxed">
                    {items[slideIdx]?.description}
                  </p>
                  {items[slideIdx]?.ctaLabel && (
                    <div className="pt-2">
                      <SmartLinkButton
                        label={items[slideIdx].ctaLabel!}
                        href={items[slideIdx].ctaLink}
                      />
                    </div>
                  )}
                </div>
                <div className="lg:col-span-5 min-h-[220px] bg-[#F7F5FF]">
                  {items[slideIdx]?.imageUrl || section.imageUrl ? (
                    <img
                      src={items[slideIdx]?.imageUrl || section.imageUrl}
                      alt={items[slideIdx]?.title || section.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full min-h-[220px] items-center justify-center text-xs text-[#85839A]">
                      Slide {slideIdx + 1} of {items.length}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-[#EAE8F2] bg-[#F8F7FF] p-8 text-center text-sm text-[#666579]">
                Add slides to this slider block inside the Developer Visual Website Builder.
              </div>
            )}
          </div>
        )}

        {section.type === 'split_media_text' && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6 space-y-4">
              {section.eyebrow && (
                <p className="text-xs font-semibold uppercase tracking-wider text-[#7048E8]">
                  {section.eyebrow}
                </p>
              )}
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#21165C]">
                {section.title}
              </h2>
              {section.subtitle && (
                <p className="text-base font-medium text-[#35208F]">{section.subtitle}</p>
              )}
              {section.body && (
                <p className="text-sm leading-relaxed text-[#666579] whitespace-pre-line">
                  {section.body}
                </p>
              )}
              {section.ctaLabel && (
                <div className="pt-1">
                  <SmartLinkButton label={section.ctaLabel} href={section.ctaLink} />
                </div>
              )}
            </div>
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-2xl border border-[#EAE8F2] bg-[#F8F7FF] shadow-md">
                {section.videoUrl ? (
                  <video
                    src={section.videoUrl}
                    controls
                    className="aspect-[16/10] w-full object-cover"
                  />
                ) : section.imageUrl ? (
                  <img
                    src={section.imageUrl}
                    alt={section.title}
                    className="aspect-[16/10] w-full object-cover"
                  />
                ) : (
                  <div className="flex aspect-[16/10] items-center justify-center text-xs text-[#85839A]">
                    Upload an image or video in Developer Builder
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {section.type === 'feature_grid' && (
          <div className="space-y-8">
            <div className={`flex flex-col gap-2 max-w-3xl ${section.alignment === 'center' ? 'mx-auto text-center' : ''}`}>
              {section.eyebrow && (
                <p className="text-xs font-semibold uppercase tracking-wider text-[#7048E8]">
                  {section.eyebrow}
                </p>
              )}
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#21165C]">
                {section.title}
              </h2>
              {section.subtitle && <p className="text-sm text-[#666579]">{section.subtitle}</p>}
            </div>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((item) => (
                <div key={item.id} className="glass-card p-6 space-y-2.5">
                  {item.imageUrl && (
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="h-36 w-full rounded-xl object-cover border border-[#EAE8F2]"
                    />
                  )}
                  {item.badge && (
                    <span className="inline-block rounded-lg bg-[#F0EDFF] px-2.5 py-0.5 text-[11px] font-semibold text-[#35208F]">
                      {item.badge}
                    </span>
                  )}
                  <h3 className="font-display text-lg font-bold text-[#21165C]">{item.title}</h3>
                  <p className="text-xs sm:text-sm text-[#666579] leading-relaxed">
                    {item.description}
                  </p>
                  {item.ctaLabel && (
                    <Link
                      to={item.ctaLink || '/properties'}
                      className="inline-flex items-center gap-1 pt-1 text-xs font-semibold text-[#7048E8] hover:underline"
                    >
                      <span>{item.ctaLabel}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {section.type === 'cta_banner' && (
          <div className="rounded-3xl bg-[#21165C] p-8 sm:p-10 text-white flex flex-col gap-5 md:flex-row md:items-center md:justify-between shadow-lg">
            <div className="max-w-2xl space-y-2">
              {section.eyebrow && (
                <p className="text-xs font-semibold uppercase tracking-wider text-[#C4B5FD]">
                  {section.eyebrow}
                </p>
              )}
              <h2 className="font-display text-2xl sm:text-3xl font-bold">{section.title}</h2>
              {section.subtitle && (
                <p className="text-sm text-[#E6DFFF]/85">{section.subtitle}</p>
              )}
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              {section.ctaLabel && (
                <SmartLinkButton
                  label={section.ctaLabel}
                  href={section.ctaLink}
                  variant="secondary"
                />
              )}
              {section.secondaryCtaLabel && (
                <SmartLinkButton
                  label={section.secondaryCtaLabel}
                  href={section.secondaryCtaLink}
                  variant="primary"
                />
              )}
            </div>
          </div>
        )}

        {section.type === 'offer_spotlight' && (
          <div className="rounded-3xl border border-[#7048E8]/25 bg-gradient-to-r from-[#F7F5FF] to-[#F0EDFF] p-6 sm:p-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#7048E8]">
                <Tag className="h-3.5 w-3.5" />
                <span>{section.eyebrow || 'Limited Group Offer'}</span>
              </div>
              <h3 className="font-display text-2xl font-bold text-[#21165C]">{section.title}</h3>
              {section.subtitle && <p className="text-sm text-[#666579]">{section.subtitle}</p>}
            </div>
            {section.ctaLabel && (
              <SmartLinkButton label={section.ctaLabel} href={section.ctaLink} />
            )}
          </div>
        )}

        {section.type === 'video_showcase' && (
          <div className="space-y-5">
            <div className="max-w-2xl">
              {section.eyebrow && (
                <p className="text-xs font-semibold uppercase tracking-wider text-[#7048E8]">
                  {section.eyebrow}
                </p>
              )}
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#21165C]">
                {section.title}
              </h2>
              {section.subtitle && <p className="mt-1 text-sm text-[#666579]">{section.subtitle}</p>}
            </div>
            {section.videoUrl ? (
              <div className="overflow-hidden rounded-2xl border border-[#EAE8F2] bg-black shadow-md">
                <video src={section.videoUrl} controls className="aspect-video w-full" />
              </div>
            ) : (
              <div className="rounded-2xl border border-[#EAE8F2] bg-[#F8F7FF] p-10 text-center text-xs text-[#666579]">
                Upload or link an MP4/WebM video in the Developer Visual Builder.
              </div>
            )}
          </div>
        )}

        {section.type === 'stats_strip' && (
          <div className="space-y-6">
            {section.title && (
              <h2 className="font-display text-2xl font-bold text-[#21165C] text-center">
                {section.title}
              </h2>
            )}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {(items.length > 0
                ? items
                : [
                    { id: 's1', title: '3–7 Buyers', description: 'Optimal cohort negotiation size' },
                    { id: 's2', title: '4 NCR Hubs', description: 'Noida, Greater Noida, Yamuna Expy, Delhi' },
                    { id: 's3', title: '₹1,100', description: 'One-time verified buyer membership' },
                  ]
              ).map((stat) => (
                <div
                  key={stat.id}
                  className="rounded-2xl border border-[#EAE8F2] bg-[#F8F7FF] p-5 text-center"
                >
                  <div className="font-mono text-2xl sm:text-3xl font-bold text-[#35208F] tabular-nums">
                    {stat.title}
                  </div>
                  <div className="mt-1 text-xs text-[#666579]">{stat.description}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {(section.type === 'rich_text' || section.type === 'property_spotlight') && (
          <div className={`mx-auto max-w-4xl space-y-4 ${section.alignment === 'center' ? 'text-center' : ''}`}>
            {section.eyebrow && (
              <p className="text-xs font-semibold uppercase tracking-wider text-[#7048E8]">
                {section.eyebrow}
              </p>
            )}
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#21165C]">
              {section.title}
            </h2>
            {section.subtitle && (
              <p className="text-base font-medium text-[#35208F]">{section.subtitle}</p>
            )}
            {section.body && (
              <div className="text-sm sm:text-base leading-relaxed text-[#666579] whitespace-pre-line">
                {section.body}
              </div>
            )}
            {section.imageUrl && (
              <img
                src={section.imageUrl}
                alt={section.title}
                className="w-full max-h-[380px] rounded-2xl object-cover border border-[#EAE8F2]"
              />
            )}
            {section.ctaLabel && (
              <div className="pt-2">
                <SmartLinkButton label={section.ctaLabel} href={section.ctaLink} />
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
