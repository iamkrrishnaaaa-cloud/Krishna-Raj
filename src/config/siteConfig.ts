export const SITE_CONFIG = {
  brandName: 'Property Group Buying',
  tagline: 'Shared Dreams. Smart Ownership.',
  shortDescription:
    'Join 3–7 like-minded buyers in the same project and negotiate directly with developers. Every member purchases their own apartment.',
  contact: {
    address:
      'First floor, D-1/177, New Kondli Rd, Block D, Mayur Vihar Phase III, Kondli, New Delhi, Delhi, 110096',
    email: 'info@propertygroupbuying.com',
    // Phone & WhatsApp numbers were left blank in the reference PDF.
    // Replace these configurable values with verified office numbers before production launch.
    phoneDisplay: 'Pending verified office line (Demo)',
    phoneHref: 'tel:+910000000000',
    whatsappDisplay: 'Configure verified WhatsApp in siteConfig',
    whatsappHref: 'https://wa.me/910000000000?text=Hello%20Property%20Group%20Buying%2C%20I%20would%20like%20to%20learn%20more%20about%20joining%20a%20buyer%20group.',
    isPhoneConfigured: false,
  },
  membership: {
    illustrativeFeeLabel: '₹1,450',
    feeFrequencyNote: 'Illustrative one-time membership fee (subject to terms)',
  },
  images: {
    hero: '/src/assets/images/hero_luxury_residences_1796213400484.jpg',
    towerFacade: '/src/assets/images/property_tower_facade_1796213402013.jpg',
    penthouseInterior: '/src/assets/images/property_penthouse_interior_1796213401997.jpg',
    skylineResidences: '/src/assets/images/property_skyline_residences_1796213402844.jpg',
    corporateArchitecture: '/src/assets/images/about_corporate_architecture_1796213403257.jpg',
    masterPlanAerial: '/src/assets/images/masterplan_aerial_view_1796213403555.jpg',
  },
  socialLinks: [
    { label: 'LinkedIn', href: '#social-linkedin', note: 'Official handle pending configuration' },
    { label: 'Instagram', href: '#social-instagram', note: 'Official handle pending configuration' },
    { label: 'YouTube', href: '#social-youtube', note: 'Official handle pending configuration' },
  ],
} as const;
