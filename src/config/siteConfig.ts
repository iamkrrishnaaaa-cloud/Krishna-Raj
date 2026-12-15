const envPhoneRaw =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_OFFICE_PHONE?.trim()) || '';
const envWhatsappRaw =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_WHATSAPP_NUMBER?.trim()) || '';

const normalizedPhoneDigits = envPhoneRaw.replace(/[^\d+]/g, '');
const normalizedWhatsappDigits = envWhatsappRaw.replace(/\D/g, '');

const DEFAULT_WHATSAPP_MESSAGE =
  'Hello Property Group Buying, I would like to enquire about property group buying opportunities and active buyer circles.';

export function getWhatsAppEnquiryUrl(projectName?: string): string {
  const digits = normalizedWhatsappDigits || '910000000000';
  const text = projectName
    ? `Hello Property Group Buying, I would like to enquire about "${projectName}" and joining an active 3-7 buyer group.`
    : DEFAULT_WHATSAPP_MESSAGE;
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export const SITE_CONFIG = {
  brandName: 'Property Group Buying',
  tagline: 'Shared Dreams. Smart Ownership.',
  shortDescription:
    'Join 3–7 like-minded buyers in the same project and negotiate directly with developers. Every member purchases their own apartment.',
  contact: {
    address:
      'First floor, D-1/177, New Kondli Rd, Block D, Mayur Vihar Phase III, Kondli, New Delhi, Delhi, 110096',
    email: 'info@propertygroupbuying.com',
    // Uses verified VITE_OFFICE_PHONE / VITE_WHATSAPP_NUMBER when configured; preserves existing demo defaults otherwise.
    phoneDisplay: envPhoneRaw || 'Pending verified office line (Demo)',
    phoneHref: normalizedPhoneDigits ? `tel:${normalizedPhoneDigits}` : 'tel:+910000000000',
    whatsappDisplay: envWhatsappRaw || 'Configure verified WhatsApp in siteConfig',
    whatsappHref: getWhatsAppEnquiryUrl(),
    isPhoneConfigured: Boolean(normalizedPhoneDigits),
  },
  membership: {
    feeAmountInr: 1100,
    feeCurrency: 'INR',
    illustrativeFeeLabel: '₹1,100',
    feeFrequencyNote: 'One-time membership payment (₹1,100 INR)',
  },
  images: {
    hero: '/src/assets/images/hero_luxury_residences_1796213400484.jpg',
    towerFacade: '/src/assets/images/property_tower_facade_1796213402013.jpg',
    penthouseInterior: '/src/assets/images/property_penthouse_interior_1796213401997.jpg',
    skylineResidences: '/src/assets/images/property_skyline_residences_1796213402844.jpg',
    corporateArchitecture: '/src/assets/images/about_corporate_architecture_1796213403257.jpg',
    masterPlanAerial: '/src/assets/images/masterplan_aerial_view_1796213403555.jpg',
    luxuryHero: '/src/assets/images/luxury_hero_architecture_1797257877073.jpg',
    luxuryLiving: '/src/assets/images/luxury_living_interior_1797257878783.jpg',
    luxuryTowers: '/src/assets/images/luxury_glass_towers_1797257878459.jpg',
    luxuryVilla: '/src/assets/images/luxury_villa_garden_1797257879099.jpg',
    luxuryAerial: '/src/assets/images/luxury_aerial_township_1797257879386.jpg',
    luxuryTwilight: '/src/assets/images/luxury_twilight_estate_1797257880978.jpg',
  },
  socialLinks: [
    { label: 'LinkedIn', href: '#social-linkedin', note: 'Official handle pending configuration' },
    { label: 'Instagram', href: '#social-instagram', note: 'Official handle pending configuration' },
    { label: 'YouTube', href: '#social-youtube', note: 'Official handle pending configuration' },
  ],
} as const;
