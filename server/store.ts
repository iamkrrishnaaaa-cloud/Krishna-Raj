import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { SAMPLE_PROPERTIES } from '../src/data/propertiesData.ts';
import {
  DEFAULT_TESTIMONIALS,
  DEVELOPER_PARTNERS,
  FAQ_ITEMS,
} from '../src/data/platformData.ts';
import type {
  ActivityLogEntry,
  AdminAccountSummary,
  CustomBuilderSection,
  CustomPageDefinition,
  Developer,
  DeveloperAuthUser,
  EmployeeAccount,
  EmployeePermissions,
  FAQItem,
  FooterLayoutConfig,
  FunnelSummaryMetrics,
  HeaderNavConfig,
  HomeSectionEntry,
  LeadFollowUpStage,
  MediaAssetItem,
  OfferDiscount,
  PageBannerOverride,
  Property,
  SeoPageMeta,
  SiteThemeConfig,
  TestimonialItem,
} from '../src/types/index.ts';
import {
  MEMBERSHIP_CURRENCY,
  MEMBERSHIP_PRICE_INR,
  type OtpChallengePurpose,
  hashPasswordScrypt,
  normalizePhoneDigits,
  verifyPasswordScrypt,
} from './security.ts';

export const DEVELOPER_LOCKED_EMAIL = 'krishuuuboss776@gmail.com';
export const ADMIN_OTP_EMAIL = 'jasronrealestate@gmail.com';
export const MAX_ADMIN_ACCOUNTS = 2;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const DATA_DIR = path.resolve(__dirname, '..', 'data');
export const UPLOADS_MEDIA_DIR = path.join(DATA_DIR, 'uploads', 'media');
export const UPLOADS_SCREENSHOTS_DIR = path.join(DATA_DIR, 'uploads', 'screenshots');

const LEADS_FILE = path.join(DATA_DIR, 'leads.json');
const MEMBERSHIPS_FILE = path.join(DATA_DIR, 'memberships.json');
const MEMBERSHIP_PLANS_FILE = path.join(DATA_DIR, 'membership_plans.json');
const PROPERTIES_FILE = path.join(DATA_DIR, 'properties.json');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const EMPLOYEES_FILE = path.join(DATA_DIR, 'employees.json');
const EMPLOYEE_OTPS_FILE = path.join(DATA_DIR, 'employee_otp_challenges.json');
const PORTAL_OTPS_FILE = path.join(DATA_DIR, 'portal_otp_challenges.json');
const SITE_CONTENT_FILE = path.join(DATA_DIR, 'site_content.json');
const SITE_CONTENT_STATE_FILE = path.join(DATA_DIR, 'site_content_state.json');
const DEVELOPERS_FILE = path.join(DATA_DIR, 'developers.json');
const TESTIMONIALS_FILE = path.join(DATA_DIR, 'testimonials.json');
const FAQS_FILE = path.join(DATA_DIR, 'faqs.json');
const OFFERS_FILE = path.join(DATA_DIR, 'offers.json');
const ACTIVITY_LOGS_FILE = path.join(DATA_DIR, 'activity_logs.json');
const VISITOR_STATS_FILE = path.join(DATA_DIR, 'visitor_stats.json');
const ADMIN_AUTH_FILE = path.join(DATA_DIR, 'admin_auth.json');
const ADMIN_ACCOUNTS_FILE = path.join(DATA_DIR, 'admin_accounts.json');
const DEVELOPER_AUTH_FILE = path.join(DATA_DIR, 'developer_auth.json');
const SECURITY_LOG_FILE = path.join(DATA_DIR, 'security_events.json');

export type LeadIntentLevel = 'High Intent' | 'Medium Intent' | 'Low Intent';

export interface StoredLead {
  leadId: string;
  userId?: string;
  fullName: string;
  mobileNumber: string;
  normalizedPhone: string;
  email: string;
  preferredLocation: string;
  propertyType: string;
  preferredProject: string;
  budget: string;
  purposeOfInvestment: string;
  purchaseTimeline: string;
  groupBuyingInterest: boolean;
  membershipInterest: boolean;
  preferredContactMethod: string;
  additionalRequirements: string;
  leadSource: string;
  consentAccepted: boolean;
  qualificationStatus: LeadIntentLevel;
  followUpStatus: LeadFollowUpStage;
  dealValueInr?: number;
  advisoryNotes?: string;
  createdAt: string;
}

export interface StoredMembershipPlan {
  id: string;
  name: string;
  priceInr: number;
  currency: 'INR';
  durationLabel: string;
  badge: string;
  description: string;
  features: string[];
  isActive: boolean;
  isDefault: boolean;
  updatedAt: string;
}

export type MembershipVerificationStatus = 'pending' | 'approved' | 'rejected';

export interface StoredMembershipOrder {
  orderId: string;
  userId?: string;
  fullName: string;
  email: string;
  phone: string;
  normalizedPhone: string;
  city: string;
  planId: string;
  amountInr: number;
  currency: 'INR';
  planLabel: string;
  paymentMethod?: 'online_gateway' | 'upi_qr';
  gatewayProvider?: string;
  gatewayOrderId?: string;
  gatewayPaymentId?: string;
  paymentChannel?: string;
  transactionId?: string;
  screenshotFilename?: string;
  status: MembershipVerificationStatus;
  paymentStatus:
    | 'Pending Admin Verification'
    | 'Approved'
    | 'Rejected'
    | 'Verified Pending Payment'
    | 'Active – Online Payment Verified'
    | 'Pending Gateway Payment'
    | 'Confirmed (Demo)';
  adminNote?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  activatedAt?: string;
  consentAccepted: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface StoredUserAccount {
  id: string;
  uid?: string;
  fullName: string;
  email: string;
  phone: string;
  city: string;
  passwordHash?: string;
  authProvider: 'password' | 'google';
  membershipStatus?: 'active' | 'pending' | 'none';
  membershipPlanId?: string;
  membershipPlanName?: string;
  membershipOrderId?: string;
  membershipActivatedAt?: string;
  createdAt: string;
  lastLoginAt: string;
}

export interface StoredSiteContent {
  announcementText: string;
  brandName: string;
  brandTagline: string;
  brandLogoUrl: string;
  themeConfig: SiteThemeConfig;
  headerConfig: HeaderNavConfig;
  footerConfig: FooterLayoutConfig;
  homeSectionOrder: HomeSectionEntry[];
  customSections: Record<string, CustomBuilderSection>;
  customPages: CustomPageDefinition[];
  navHomeLabel: string;
  navProjectsLabel: string;
  navInsightsLabel: string;
  navMembershipLabel: string;
  navResourcesLabel: string;
  navCorporateLabel: string;
  headerSignInLabel: string;
  headerSignUpLabel: string;
  heroBadge: string;
  heroHeadline: string;
  heroSubtitle: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  heroImageUrl: string;
  groupCardTitle: string;
  groupCardBadge: string;
  groupCardDesc: string;
  cashbackCardTitle: string;
  cashbackCardBadge: string;
  cashbackCardDesc: string;
  savingsBannerText: string;
  trustEyebrow: string;
  trustSubtitle: string;
  stat1Value: string;
  stat1Label: string;
  stat1Sublabel: string;
  stat2Value: string;
  stat2Label: string;
  stat2Sublabel: string;
  stat3Value: string;
  stat3Label: string;
  stat3Sublabel: string;
  readySectionTitle: string;
  readySectionSubtitle: string;
  featuredSectionTitle: string;
  featuredSectionSubtitle: string;
  preLaunchSectionTitle: string;
  preLaunchSectionSubtitle: string;
  zeroRiskTitle: string;
  zeroRiskBulletsText: string;
  membershipHeadline: string;
  membershipSubtitle: string;
  aboutSectionHeading: string;
  aboutSectionSubtitle: string;
  aboutCardTitle: string;
  aboutSummary: string;
  aboutImageUrl: string;
  caseStudiesEyebrow: string;
  caseStudiesTitle: string;
  footerDescription: string;
  footerCopyrightText: string;
  pageBanners: Record<string, PageBannerOverride>;
  seoPages: Record<string, SeoPageMeta>;
  officeEmail: string;
  officePhone: string;
  whatsappNumber: string;
  officeAddress: string;
  upiId: string;
  upiName: string;
  upiQrUrl: string;
  updatedAt: string;
}

export interface StoredCmsVersion {
  versionId: string;
  savedAt: string;
  publishedBy: string;
  note: string;
  content: StoredSiteContent;
}

export interface StoredSiteContentState {
  published: StoredSiteContent;
  draft: StoredSiteContent;
  versions: StoredCmsVersion[];
}

export interface AdminCredentialRecord {
  email: string;
  passwordHash: string;
  claimedAt: string;
}

export interface StoredAdminAccount extends AdminAccountSummary {
  passwordHash: string;
  tokenVersion: number;
}

export interface StoredDeveloperAccount extends DeveloperAuthUser {
  passwordHash: string;
  tokenVersion: number;
  createdAt: string;
  updatedAt: string;
}

export interface StoredPortalOtpChallenge {
  challengeId: string;
  subjectId: string;
  purpose: Exclude<OtpChallengePurpose, 'employee'>;
  otpHash: string;
  expiresAt: number;
  attempts: number;
  used: boolean;
  createdAt: number;
  lastSentAt: number;
}

export interface StoredEmployeeAccount extends EmployeeAccount {
  passwordHash: string;
  tokenVersion: number;
}

export interface StoredEmployeeOtpChallenge {
  challengeId: string;
  employeeId: string;
  otpHash: string;
  expiresAt: number;
  attempts: number;
  used: boolean;
  createdAt: number;
  lastSentAt: number;
}

export interface SecurityEvent {
  id: string;
  type:
    | 'rate_limit_exceeded'
    | 'bot_challenge_failed'
    | 'honeypot_triggered'
    | 'duplicate_lead_blocked'
    | 'amount_tampering_blocked'
    | 'validation_error'
    | 'ai_quota_or_error'
    | 'unauthorized_access';
  route: string;
  ipHash: string;
  detail: string;
  createdAt: string;
}

export function ensureStorageDirs(): void {
  for (const dir of [DATA_DIR, UPLOADS_MEDIA_DIR, UPLOADS_SCREENSHOTS_DIR]) {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
    }
  }
}

function readJson<T>(filePath: string, fallback: T): T {
  try {
    ensureStorageDirs();
    if (!fs.existsSync(filePath)) return fallback;
    const raw = fs.readFileSync(filePath, 'utf8');
    if (!raw.trim()) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJsonAtomic<T>(filePath: string, data: T): void {
  ensureStorageDirs();
  const tempPath = `${filePath}.${crypto.randomBytes(4).toString('hex')}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), { mode: 0o600 });
  fs.renameSync(tempPath, filePath);
}

export function hashIp(ip: string): string {
  return crypto.createHash('sha256').update(ip || 'unknown').digest('hex').slice(0, 16);
}

// ---------- PROPERTIES CRUD ----------

const ALLOWED_CITIES: Property['city'][] = [
  'Noida',
  'Greater Noida',
  'Yamuna Expressway',
  'Delhi',
];

function normalizePropertyCity(city: string): Property['city'] {
  if (ALLOWED_CITIES.includes(city as Property['city'])) {
    return city as Property['city'];
  }
  const lower = (city || '').toLowerCase();
  if (lower.includes('yamuna')) return 'Yamuna Expressway';
  if (lower.includes('greater')) return 'Greater Noida';
  if (lower.includes('delhi')) return 'Delhi';
  return 'Greater Noida';
}

export function getStoredProperties(): Property[] {
  const existing = readJson<Property[] | null>(PROPERTIES_FILE, null);
  if (Array.isArray(existing) && existing.length > 0) {
    let changed = false;
    const normalized = existing.map((prop) => {
      if (!ALLOWED_CITIES.includes(prop.city)) {
        changed = true;
        const safeCity = normalizePropertyCity(prop.city);
        return {
          ...prop,
          city: safeCity,
          location: prop.location.replace(/Gurugram|Gurgaon|Faridabad|Ghaziabad/gi, safeCity),
        };
      }
      return prop;
    });
    if (changed) {
      writeJsonAtomic(PROPERTIES_FILE, normalized);
    }
    return normalized;
  }
  writeJsonAtomic(PROPERTIES_FILE, SAMPLE_PROPERTIES);
  return SAMPLE_PROPERTIES;
}

export function saveStoredProperties(properties: Property[]): Property[] {
  writeJsonAtomic(PROPERTIES_FILE, properties);
  return properties;
}

export function upsertStoredProperty(property: Property): Property {
  const list = getStoredProperties();
  const idx = list.findIndex((p) => p.id === property.id || p.slug === property.slug);
  if (idx >= 0) {
    list[idx] = property;
  } else {
    list.unshift(property);
  }
  saveStoredProperties(list);
  return property;
}

export function deleteStoredProperty(propertyId: string): boolean {
  const list = getStoredProperties();
  const filtered = list.filter((p) => p.id !== propertyId);
  if (filtered.length === list.length) return false;
  saveStoredProperties(filtered);
  return true;
}

export function duplicateStoredProperty(propertyId: string): Property | null {
  const list = getStoredProperties();
  const source = list.find((p) => p.id === propertyId);
  if (!source) return null;
  const suffix = crypto.randomBytes(2).toString('hex');
  const copyName = `${source.name} (Copy)`;
  const copySlugBase = source.slug.replace(/-copy-[a-f0-9]+$/i, '');
  const duplicated: Property = {
    ...source,
    id: `prop-${copySlugBase.slice(0, 48)}-copy-${suffix}`,
    slug: `${copySlugBase}-copy-${suffix}`,
    name: copyName,
    isPublished: false,
    listingStatus: source.listingStatus === 'Sold' ? 'Available' : source.listingStatus || 'Available',
  };
  list.unshift(duplicated);
  saveStoredProperties(list);
  return duplicated;
}

// ---------- SITE CONTENT, DRAFT / PUBLISH / VERSIONING & UPI SETTINGS ----------

const DEFAULT_PAGE_BANNERS: Record<string, PageBannerOverride> = {
  properties: {
    eyebrow: 'Verified Residential, Commercial & Industrial Circles',
    title: 'Explore Group Buying Properties',
    subtitle:
      'Filter verified projects across Noida, Greater Noida, Yamuna Expressway & Delhi to join an active 3–7 buyer group.',
  },
  membership: {
    eyebrow: 'Priority Buyer Access',
    title: 'Join the Premium Buyer Circle Membership',
    subtitle:
      'One-time ₹1,100 INR registration unlocks priority 3–7 buyer matching, sanctioned master plan reviews, and relationship manager coordination.',
  },
  developers: {
    eyebrow: 'Reference Developer Network',
    title: 'Developers & Project Partners',
    subtitle:
      'Explore developers represented across our collective buying catalog in Noida, Greater Noida, Yamuna Expressway & Delhi.',
  },
  corporate: {
    eyebrow: 'Workplace Buyer Cohorts',
    title: 'Corporate Employee Group Buying Circles',
    subtitle:
      'Organize private residential buying circles for corporate teams with dedicated RERA & master plan diligence.',
  },
};

const DEFAULT_SEO_PAGES: Record<string, SeoPageMeta> = {
  '/': {
    title: 'Property Group Buying | Collective Real Estate Deals in Noida, Greater Noida, Yamuna Expressway & Delhi',
    description:
      'Join 3–7 homebuyers on the same project to negotiate direct developer group discounts, brokerage pass-back, and master plan audits across Noida, Greater Noida, Yamuna Expressway & Delhi.',
  },
  '/properties': {
    title: 'Properties | Noida, Greater Noida, Yamuna Expressway & Delhi Group Deals',
    description:
      'Browse active real estate group buying listings across Noida, Greater Noida, Yamuna Expressway & Delhi with budget filters and verified collective savings.',
  },
  '/membership': {
    title: 'Premium Membership (₹1,100 One-Time) | Property Group Buying',
    description:
      'Join our ₹1,100 INR one-time Premium Membership via instant online payment gateway or UPI to unlock priority cohort matching and guided site visits.',
  },
  '/developers': {
    title: 'Developers & Project Partners | Property Group Buying',
    description:
      'Explore real estate developers featured across Noida, Greater Noida, Yamuna Expressway & Delhi in Property Group Buying buyer cohorts.',
  },
  '/about': {
    title: 'About Us | Property Group Buying',
    description:
      'Learn how Property Group Buying organizes 3–7 homebuyer cohorts for transparent developer negotiations.',
  },
  '/contact': {
    title: 'Contact & Advisory Desk | Property Group Buying',
    description:
      'Schedule a guided site visit, request a callback, or connect with our Delhi real estate advisory desk.',
  },
};

export const DEFAULT_THEME_CONFIG: SiteThemeConfig = {
  primaryColor: '#1a2744',
  secondaryColor: '#3b82f6',
  accentColor: '#10b981',
  backgroundColor: '#f8fafc',
  surfaceColor: '#ffffff',
  textColor: '#0f172a',
  displayFont: 'Poppins',
  bodyFont: 'Manrope',
  buttonRadius: 'rounded',
};

export const DEFAULT_HEADER_CONFIG: HeaderNavConfig = {
  showSearchIcon: false,
  showCitySelector: false,
  ctaLabel: 'Join Group',
  ctaLink: '/membership',
  customLinks: [],
};

export const DEFAULT_FOOTER_CONFIG: FooterLayoutConfig = {
  showNewsletter: true,
  extraLinks: [],
  socialInstagram: '',
  socialLinkedin: '',
  socialYoutube: '',
};

export const DEFAULT_HOME_SECTION_ORDER: HomeSectionEntry[] = [
  { id: 'sec-hero', label: 'Hero Banner & Highlights', kind: 'builtin', visible: true, builtinKey: 'hero' },
  { id: 'sec-trust', label: 'Collective Savings Benchmarks', kind: 'builtin', visible: true, builtinKey: 'trust' },
  { id: 'sec-offers', label: 'Active Offers & Discounts', kind: 'builtin', visible: true, builtinKey: 'offers' },
  { id: 'sec-developers', label: 'Developer Logos Strip', kind: 'builtin', visible: true, builtinKey: 'developers' },
  { id: 'sec-gallery', label: 'Verified Group Highlights', kind: 'builtin', visible: true, builtinKey: 'gallery' },
  { id: 'sec-search', label: 'Property Search & Filters', kind: 'builtin', visible: true, builtinKey: 'search' },
  { id: 'sec-properties', label: 'Property Listings Catalog', kind: 'builtin', visible: true, builtinKey: 'properties' },
  { id: 'sec-recommendations', label: 'Curated Recommendations', kind: 'builtin', visible: true, builtinKey: 'recommendations' },
  { id: 'sec-masterplan', label: 'Master Plan Audit Callout', kind: 'builtin', visible: true, builtinKey: 'masterplan' },
  { id: 'sec-videos', label: 'Video Walkthroughs', kind: 'builtin', visible: true, builtinKey: 'videos' },
  { id: 'sec-partners', label: 'Developer Partners Directory', kind: 'builtin', visible: true, builtinKey: 'partners' },
  { id: 'sec-about', label: 'About & Why Join Us', kind: 'builtin', visible: true, builtinKey: 'about' },
  { id: 'sec-howitworks', label: 'How Group Buying Works', kind: 'builtin', visible: true, builtinKey: 'howitworks' },
  { id: 'sec-casestudies', label: 'Case Studies', kind: 'builtin', visible: true, builtinKey: 'casestudies' },
  { id: 'sec-testimonials', label: 'Homebuyer Reviews', kind: 'builtin', visible: true, builtinKey: 'testimonials' },
  { id: 'sec-emi', label: 'EMI & Savings Calculator', kind: 'builtin', visible: true, builtinKey: 'emi' },
  { id: 'sec-faq', label: 'Frequently Asked Questions', kind: 'builtin', visible: true, builtinKey: 'faq' },
  { id: 'sec-newsletter', label: 'Advisory Briefings Signup', kind: 'builtin', visible: true, builtinKey: 'newsletter' },
  { id: 'sec-related', label: 'Quick Navigation Links', kind: 'builtin', visible: true, builtinKey: 'related' },
  { id: 'sec-finalcta', label: 'Final Membership CTA', kind: 'builtin', visible: true, builtinKey: 'finalcta' },
];

const DEFAULT_SITE_CONTENT: StoredSiteContent = {
  announcementText: '',
  brandName: 'Property Group Buying',
  brandTagline: 'Shared Dreams. Smart Ownership.',
  brandLogoUrl: '/assets/aistudio/property_group_logo_png_03283e8b.png',
  themeConfig: DEFAULT_THEME_CONFIG,
  headerConfig: DEFAULT_HEADER_CONFIG,
  footerConfig: DEFAULT_FOOTER_CONFIG,
  homeSectionOrder: DEFAULT_HOME_SECTION_ORDER,
  customSections: {},
  customPages: [],
  navHomeLabel: 'Home',
  navProjectsLabel: 'Projects',
  navInsightsLabel: 'Market Insights',
  navMembershipLabel: 'Membership',
  navResourcesLabel: 'Resources',
  navCorporateLabel: 'Corporate',
  headerSignInLabel: 'Login',
  headerSignUpLabel: 'Sign Up',
  heroBadge: 'Group Power + Verified Audits',
  heroHeadline: 'Access Deals, Buy Better',
  heroSubtitle:
    'Get Group Discounts + 100% verified brokerage savings on your dream home.',
  heroPrimaryCta: 'Become Member',
  heroSecondaryCta: 'Book Free Consultation',
  heroImageUrl: '',
  groupCardTitle: 'Buy as a Group',
  groupCardBadge: 'Get 5–10% Extra Discount*',
  groupCardDesc:
    'Join 3–7 buyers in the same project and negotiate directly with the developer. Each member buys their own apartment.',
  cashbackCardTitle: 'Get 3–5% Cashback*',
  cashbackCardBadge: 'Illustrative offer',
  cashbackCardDesc:
    'We pass back our brokerage as extra savings (subject to eligibility and terms). On a ₹2 Cr home, savings are calculated per project.',
  savingsBannerText:
    'We have saved ₹[XX] Cr for [XXX]+ families. Buyers save [XX]% (illustrative placeholders pending audit).',
  trustEyebrow: 'Collective Savings Benchmarks (Illustrative Placeholders)',
  trustSubtitle:
    'We negotiate directly with developers as a group, aiming for institutional pricing and passing our brokerage back to you as extra savings.',
  stat1Value: '₹25 Cr*',
  stat1Label: 'Total Savings Target',
  stat1Sublabel: 'Placeholder benchmark — pending audit',
  stat2Value: '150+',
  stat2Label: 'Families Benefited Target',
  stat2Sublabel: 'Placeholder benchmark — pending audit',
  stat3Value: '5–10%',
  stat3Label: 'Illustrative Extra Discount',
  stat3Sublabel: 'Subject to developer confirmation',
  readySectionTitle: 'Fast Selling · Ready to Move Properties',
  readySectionSubtitle:
    'Sample ready and near-possession listings eligible for 3–7 buyer group inquiries.',
  featuredSectionTitle: 'Featured Properties',
  featuredSectionSubtitle:
    'Flagship luxury residential samples across Noida, Greater Noida, Yamuna Expressway & Delhi.',
  preLaunchSectionTitle: 'Pre Launch Properties',
  preLaunchSectionSubtitle:
    'Early priority sample releases for cohesive buyer cohorts.',
  zeroRiskTitle: 'Zero Risk. 100% Value.',
  zeroRiskBulletsText:
    'Lifetime Access — use whenever you are ready to buy\nNew project master plan audits & groups added regularly\nTransparent brokerage terms — no hidden surprises\nVerified ₹1,100 INR one-time Premium Membership',
  membershipHeadline: 'Join the Premium Buyer Circle for Just ₹1,100 INR',
  membershipSubtitle:
    'A transparent one-time ₹1,100 INR registration unlocks priority project cohort matching, master plan audit briefings, and collective developer negotiations.',
  aboutSectionHeading: 'Unlock unbeatable deals through group buying',
  aboutSectionSubtitle:
    'Save big, stay secure, and enjoy full support from start to finish.',
  aboutCardTitle: 'About Property Group Buying',
  aboutSummary:
    'Buying a home is expensive, but what if homebuyers could team up with their future neighbours and negotiate better deals just like big investors do? That is what we have built at Property Group Buying—a platform helping homebuyers explore collective terms through group buying.',
  aboutImageUrl: '',
  caseStudiesEyebrow: 'Case Studies · Illustrative Scenarios',
  caseStudiesTitle: 'Real Estate Success Stories: Transforming Spaces',
  footerDescription:
    'Helping 3–7 homebuyers come together across Noida, Greater Noida, Yamuna Expressway & Delhi to negotiate directly with developers while every member purchases their own apartment.',
  footerCopyrightText: '© 2026 Property Group Buying · Shared Dreams. Smart Ownership.',
  pageBanners: DEFAULT_PAGE_BANNERS,
  seoPages: DEFAULT_SEO_PAGES,
  officeEmail: 'info@propertygroupbuying.com',
  officePhone: '',
  whatsappNumber: '',
  officeAddress:
    'First floor, D-1/177, New Kondli Rd, Block D, Mayur Vihar Phase III, Kondli, New Delhi, Delhi, 110096',
  upiId: 'jasronrealestate@okaxis',
  upiName: 'Jasron Real Estate / Property Group Buying',
  upiQrUrl: '',
  updatedAt: new Date().toISOString(),
};

function mergeHomeSectionOrder(incoming?: HomeSectionEntry[] | null): HomeSectionEntry[] {
  if (!Array.isArray(incoming) || incoming.length === 0) {
    return DEFAULT_HOME_SECTION_ORDER;
  }
  const seen = new Set<string>();
  const valid: HomeSectionEntry[] = [];
  for (const item of incoming) {
    if (!item || !item.id || seen.has(item.id)) continue;
    seen.add(item.id);
    valid.push(item);
  }
  for (const def of DEFAULT_HOME_SECTION_ORDER) {
    if (!seen.has(def.id)) {
      valid.push(def);
    }
  }
  return valid;
}

function mergeWithDefaults(partial?: Partial<StoredSiteContent> | null): StoredSiteContent {
  return {
    ...DEFAULT_SITE_CONTENT,
    ...(partial || {}),
    themeConfig: {
      ...DEFAULT_THEME_CONFIG,
      ...(partial?.themeConfig || {}),
    },
    headerConfig: {
      ...DEFAULT_HEADER_CONFIG,
      ...(partial?.headerConfig || {}),
      customLinks: Array.isArray(partial?.headerConfig?.customLinks)
        ? partial.headerConfig.customLinks
        : DEFAULT_HEADER_CONFIG.customLinks,
    },
    footerConfig: {
      ...DEFAULT_FOOTER_CONFIG,
      ...(partial?.footerConfig || {}),
      extraLinks: Array.isArray(partial?.footerConfig?.extraLinks)
        ? partial.footerConfig.extraLinks
        : DEFAULT_FOOTER_CONFIG.extraLinks,
    },
    homeSectionOrder: mergeHomeSectionOrder(partial?.homeSectionOrder),
    customSections: partial?.customSections ? { ...partial.customSections } : {},
    customPages: Array.isArray(partial?.customPages) ? partial.customPages : [],
    pageBanners: {
      ...DEFAULT_PAGE_BANNERS,
      ...(partial?.pageBanners || {}),
    },
    seoPages: {
      ...DEFAULT_SEO_PAGES,
      ...(partial?.seoPages || {}),
    },
  };
}

function readCmsState(): StoredSiteContentState {
  const existingState = readJson<StoredSiteContentState | null>(SITE_CONTENT_STATE_FILE, null);
  if (existingState?.published && existingState?.draft) {
    return {
      published: mergeWithDefaults(existingState.published),
      draft: mergeWithDefaults(existingState.draft),
      versions: Array.isArray(existingState.versions) ? existingState.versions : [],
    };
  }
  const legacyPublished = mergeWithDefaults(
    readJson<Partial<StoredSiteContent> | null>(SITE_CONTENT_FILE, null)
  );
  const initialState: StoredSiteContentState = {
    published: legacyPublished,
    draft: legacyPublished,
    versions: [
      {
        versionId: `ver_${Date.now().toString(36)}`,
        savedAt: legacyPublished.updatedAt || new Date().toISOString(),
        publishedBy: 'System Baseline',
        note: 'Initial live baseline',
        content: legacyPublished,
      },
    ],
  };
  writeJsonAtomic(SITE_CONTENT_STATE_FILE, initialState);
  writeJsonAtomic(SITE_CONTENT_FILE, legacyPublished);
  return initialState;
}

function writeCmsState(state: StoredSiteContentState): StoredSiteContentState {
  writeJsonAtomic(SITE_CONTENT_STATE_FILE, state);
  writeJsonAtomic(SITE_CONTENT_FILE, state.published);
  return state;
}

export function getSiteContent(): StoredSiteContent {
  return readCmsState().published;
}

export function getCmsDraftAndVersions(): StoredSiteContentState {
  return readCmsState();
}

export function saveCmsDraftContent(patch: Partial<StoredSiteContent>): StoredSiteContentState {
  const state = readCmsState();
  const nextDraft = mergeWithDefaults({
    ...state.draft,
    ...patch,
    themeConfig: patch.themeConfig
      ? { ...state.draft.themeConfig, ...patch.themeConfig }
      : state.draft.themeConfig,
    headerConfig: patch.headerConfig
      ? { ...state.draft.headerConfig, ...patch.headerConfig }
      : state.draft.headerConfig,
    footerConfig: patch.footerConfig
      ? { ...state.draft.footerConfig, ...patch.footerConfig }
      : state.draft.footerConfig,
    homeSectionOrder: patch.homeSectionOrder ?? state.draft.homeSectionOrder,
    customSections: patch.customSections !== undefined ? patch.customSections : state.draft.customSections,
    customPages: patch.customPages !== undefined ? patch.customPages : state.draft.customPages,
    pageBanners: patch.pageBanners
      ? { ...state.draft.pageBanners, ...patch.pageBanners }
      : state.draft.pageBanners,
    seoPages: patch.seoPages ? { ...state.draft.seoPages, ...patch.seoPages } : state.draft.seoPages,
    updatedAt: new Date().toISOString(),
  });
  return writeCmsState({
    ...state,
    draft: nextDraft,
  });
}

export function publishCmsContent(
  publishedBy = 'Developer',
  note = 'Published CMS update',
  overridePatch?: Partial<StoredSiteContent>
): StoredSiteContentState {
  const state = readCmsState();
  const now = new Date().toISOString();
  const nextPublished = mergeWithDefaults({
    ...(overridePatch ? { ...state.draft, ...overridePatch } : state.draft),
    themeConfig: overridePatch?.themeConfig
      ? { ...state.draft.themeConfig, ...overridePatch.themeConfig }
      : state.draft.themeConfig,
    headerConfig: overridePatch?.headerConfig
      ? { ...state.draft.headerConfig, ...overridePatch.headerConfig }
      : state.draft.headerConfig,
    footerConfig: overridePatch?.footerConfig
      ? { ...state.draft.footerConfig, ...overridePatch.footerConfig }
      : state.draft.footerConfig,
    homeSectionOrder: overridePatch?.homeSectionOrder ?? state.draft.homeSectionOrder,
    customSections:
      overridePatch?.customSections !== undefined
        ? overridePatch.customSections
        : state.draft.customSections,
    customPages:
      overridePatch?.customPages !== undefined
        ? overridePatch.customPages
        : state.draft.customPages,
    pageBanners: overridePatch?.pageBanners
      ? { ...state.draft.pageBanners, ...overridePatch.pageBanners }
      : state.draft.pageBanners,
    seoPages: overridePatch?.seoPages
      ? { ...state.draft.seoPages, ...overridePatch.seoPages }
      : state.draft.seoPages,
    updatedAt: now,
  });

  const version: StoredCmsVersion = {
    versionId: `ver_${Date.now().toString(36)}_${crypto.randomBytes(2).toString('hex')}`,
    savedAt: now,
    publishedBy,
    note: note.slice(0, 140) || 'Published update',
    content: nextPublished,
  };

  return writeCmsState({
    published: nextPublished,
    draft: nextPublished,
    versions: [version, ...state.versions].slice(0, 30),
  });
}

export function restoreCmsVersion(
  versionId: string,
  restoredBy = 'Administrator'
): StoredSiteContentState | null {
  const state = readCmsState();
  const target = state.versions.find((v) => v.versionId === versionId);
  if (!target) return null;
  const now = new Date().toISOString();
  const restored = mergeWithDefaults({ ...target.content, updatedAt: now });
  const version: StoredCmsVersion = {
    versionId: `ver_${Date.now().toString(36)}_${crypto.randomBytes(2).toString('hex')}`,
    savedAt: now,
    publishedBy: restoredBy,
    note: `Restored from ${new Date(target.savedAt).toLocaleString('en-IN')}`,
    content: restored,
  };
  return writeCmsState({
    published: restored,
    draft: restored,
    versions: [version, ...state.versions].slice(0, 30),
  });
}

export function updateSiteContent(
  patch: Partial<StoredSiteContent>,
  publishedBy = 'Administrator'
): StoredSiteContent {
  return publishCmsContent(publishedBy, 'Direct website editor update', patch).published;
}

// ---------- DEVELOPERS, TESTIMONIALS & FAQS CMS STORES ----------

export function getStoredDevelopers(): Developer[] {
  const list = readJson<Developer[] | null>(DEVELOPERS_FILE, null);
  if (Array.isArray(list) && list.length > 0) return list;
  writeJsonAtomic(DEVELOPERS_FILE, DEVELOPER_PARTNERS);
  return DEVELOPER_PARTNERS;
}

export function upsertStoredDeveloper(dev: Developer): Developer {
  const list = getStoredDevelopers();
  const idx = list.findIndex((d) => d.id === dev.id);
  if (idx >= 0) list[idx] = dev;
  else list.unshift(dev);
  writeJsonAtomic(DEVELOPERS_FILE, list);
  return dev;
}

export function deleteStoredDeveloper(id: string): boolean {
  const list = getStoredDevelopers();
  const next = list.filter((d) => d.id !== id);
  if (next.length === list.length) return false;
  writeJsonAtomic(DEVELOPERS_FILE, next);
  return true;
}

export function getStoredTestimonials(): TestimonialItem[] {
  const list = readJson<TestimonialItem[] | null>(TESTIMONIALS_FILE, null);
  if (Array.isArray(list) && list.length > 0) return list;
  writeJsonAtomic(TESTIMONIALS_FILE, DEFAULT_TESTIMONIALS);
  return DEFAULT_TESTIMONIALS;
}

export function upsertStoredTestimonial(item: TestimonialItem): TestimonialItem {
  const list = getStoredTestimonials();
  const idx = list.findIndex((t) => t.id === item.id);
  if (idx >= 0) list[idx] = item;
  else list.unshift(item);
  writeJsonAtomic(TESTIMONIALS_FILE, list);
  return item;
}

export function deleteStoredTestimonial(id: string): boolean {
  const list = getStoredTestimonials();
  const next = list.filter((t) => t.id !== id);
  if (next.length === list.length) return false;
  writeJsonAtomic(TESTIMONIALS_FILE, next);
  return true;
}

export function getStoredFaqs(): FAQItem[] {
  const list = readJson<FAQItem[] | null>(FAQS_FILE, null);
  if (Array.isArray(list) && list.length > 0) return list;
  writeJsonAtomic(FAQS_FILE, FAQ_ITEMS);
  return FAQ_ITEMS;
}

export function upsertStoredFaq(faq: FAQItem): FAQItem {
  const list = getStoredFaqs();
  const idx = list.findIndex((f) => f.id === faq.id);
  if (idx >= 0) list[idx] = faq;
  else list.push(faq);
  writeJsonAtomic(FAQS_FILE, list);
  return faq;
}

export function deleteStoredFaq(id: string): boolean {
  const list = getStoredFaqs();
  const next = list.filter((f) => f.id !== id);
  if (next.length === list.length) return false;
  writeJsonAtomic(FAQS_FILE, next);
  return true;
}

// ---------- VISITOR TRACKING ----------

export function trackSiteVisitor(ipHash: string): number {
  const current = readJson<{ totalVisits: number; uniqueHashes: string[] }>(VISITOR_STATS_FILE, {
    totalVisits: 0,
    uniqueHashes: [],
  });
  const nextHashes = current.uniqueHashes.includes(ipHash)
    ? current.uniqueHashes
    : [ipHash, ...current.uniqueHashes].slice(0, 5000);
  const next = {
    totalVisits: (current.totalVisits || 0) + 1,
    uniqueHashes: nextHashes,
  };
  writeJsonAtomic(VISITOR_STATS_FILE, next);
  return next.totalVisits;
}

export function getVisitorCount(): number {
  const current = readJson<{ totalVisits: number; uniqueHashes: string[] }>(VISITOR_STATS_FILE, {
    totalVisits: 0,
    uniqueHashes: [],
  });
  return Math.max(current.totalVisits || 0, current.uniqueHashes?.length || 0);
}

// ---------- MEMBERSHIP PLANS ----------

const DEFAULT_PLANS: StoredMembershipPlan[] = [
  {
    id: 'plan-premium-1100',
    name: 'Premium Group Joining Membership',
    priceInr: MEMBERSHIP_PRICE_INR,
    currency: MEMBERSHIP_CURRENCY,
    durationLabel: 'One-Time Payment (Lifetime Access)',
    badge: 'Most Popular',
    description:
      'Priority matching into active 3–7 buyer project circles, sanctioned master plan audit briefing, and transparent brokerage pass-back terms.',
    features: [
      'Priority matching into active 3–7 buyer project groups',
      'Sanctioned master plan & setback audit briefing before booking',
      'Dedicated relationship manager coordination for site visits',
      'Transparent written breakdown of group terms & brokerage pass-back',
      'Zero pressure to purchase—walk away freely if terms do not fit',
    ],
    isActive: true,
    isDefault: true,
    updatedAt: new Date().toISOString(),
  },
];

export function getMembershipPlans(): StoredMembershipPlan[] {
  const plans = readJson<StoredMembershipPlan[] | null>(MEMBERSHIP_PLANS_FILE, null);
  if (Array.isArray(plans) && plans.length > 0) {
    let changed = false;
    const migrated = plans.map((plan) => {
      if ((plan.isDefault || plan.id === 'plan-premium-1000') && plan.priceInr !== MEMBERSHIP_PRICE_INR) {
        changed = true;
        return {
          ...plan,
          priceInr: MEMBERSHIP_PRICE_INR,
          updatedAt: new Date().toISOString(),
        };
      }
      return plan;
    });
    if (changed) {
      writeJsonAtomic(MEMBERSHIP_PLANS_FILE, migrated);
    }
    return migrated;
  }
  writeJsonAtomic(MEMBERSHIP_PLANS_FILE, DEFAULT_PLANS);
  return DEFAULT_PLANS;
}

export function upsertMembershipPlan(plan: StoredMembershipPlan): StoredMembershipPlan {
  const plans = getMembershipPlans();
  const idx = plans.findIndex((p) => p.id === plan.id);
  if (idx >= 0) plans[idx] = plan;
  else plans.push(plan);
  writeJsonAtomic(MEMBERSHIP_PLANS_FILE, plans);
  return plan;
}

export function deleteMembershipPlan(planId: string): boolean {
  const plans = getMembershipPlans();
  if (plans.length <= 1) return false;
  const target = plans.find((p) => p.id === planId);
  if (!target || target.isDefault) return false;
  writeJsonAtomic(
    MEMBERSHIP_PLANS_FILE,
    plans.filter((p) => p.id !== planId)
  );
  return true;
}

// ---------- CUSTOMER & ADMIN AUTH ----------

export function getAllUsers(): Omit<StoredUserAccount, 'passwordHash'>[] {
  const users = readJson<StoredUserAccount[]>(USERS_FILE, []);
  return users.map(({ passwordHash: _ph, ...safe }) => safe);
}

export function findUserByEmail(email: string): StoredUserAccount | null {
  const norm = email.trim().toLowerCase();
  const users = readJson<StoredUserAccount[]>(USERS_FILE, []);
  return users.find((u) => u.email.toLowerCase() === norm) || null;
}

export function registerPasswordUser(input: {
  fullName: string;
  email: string;
  phone: string;
  city: string;
  password: string;
}): StoredUserAccount {
  const users = readJson<StoredUserAccount[]>(USERS_FILE, []);
  const normEmail = input.email.trim().toLowerCase();
  const existing = users.find((u) => u.email.toLowerCase() === normEmail);
  if (existing) {
    throw new Error('EMAIL_EXISTS');
  }
  const now = new Date().toISOString();
  const user: StoredUserAccount = {
    id: `usr_${crypto.randomBytes(6).toString('hex')}`,
    fullName: input.fullName,
    email: normEmail,
    phone: input.phone,
    city: input.city || 'Noida',
    passwordHash: hashPasswordScrypt(input.password),
    authProvider: 'password',
    createdAt: now,
    lastLoginAt: now,
  };
  writeJsonAtomic(USERS_FILE, [user, ...users].slice(0, 5000));
  return user;
}

export function authenticatePasswordUser(email: string, password: string): StoredUserAccount | null {
  const users = readJson<StoredUserAccount[]>(USERS_FILE, []);
  const normEmail = email.trim().toLowerCase();
  const idx = users.findIndex((u) => u.email.toLowerCase() === normEmail);
  if (idx < 0) return null;
  const user = users[idx];
  if (!user.passwordHash || !verifyPasswordScrypt(password, user.passwordHash)) {
    return null;
  }
  users[idx] = { ...user, lastLoginAt: new Date().toISOString() };
  writeJsonAtomic(USERS_FILE, users);
  return users[idx];
}

export function upsertFirebaseCustomer(input: {
  uid: string;
  fullName: string;
  email: string;
  phone?: string;
  city?: string;
}): { user: StoredUserAccount; isNewUser: boolean } {
  const users = readJson<StoredUserAccount[]>(USERS_FILE, []);
  const normEmail = input.email.trim().toLowerCase();
  const idx = users.findIndex((u) => u.uid === input.uid || u.email.toLowerCase() === normEmail);
  const now = new Date().toISOString();

  if (idx >= 0) {
    const updated: StoredUserAccount = {
      ...users[idx],
      uid: input.uid,
      fullName: input.fullName || users[idx].fullName,
      phone: input.phone || users[idx].phone,
      city: input.city || users[idx].city,
      lastLoginAt: now,
    };
    users[idx] = updated;
    writeJsonAtomic(USERS_FILE, users);
    return { user: updated, isNewUser: false };
  }

  const created: StoredUserAccount = {
    id: `usr_${crypto.randomBytes(6).toString('hex')}`,
    uid: input.uid,
    fullName: input.fullName || normEmail.split('@')[0],
    email: normEmail,
    phone: input.phone || '',
    city: input.city || 'Noida',
    authProvider: 'google',
    createdAt: now,
    lastLoginAt: now,
  };
  writeJsonAtomic(USERS_FILE, [created, ...users].slice(0, 5000));
  return { user: created, isNewUser: true };
}

export function getAdminCredentialRecord(): AdminCredentialRecord | null {
  return readJson<AdminCredentialRecord | null>(ADMIN_AUTH_FILE, null);
}

export function claimAdminCredentialOnce(email: string, password: string): AdminCredentialRecord {
  const existing = getAdminCredentialRecord();
  if (existing) {
    throw new Error('ADMIN_ALREADY_CLAIMED');
  }
  const record: AdminCredentialRecord = {
    email: email.trim().toLowerCase(),
    passwordHash: hashPasswordScrypt(password),
    claimedAt: new Date().toISOString(),
  };
  writeJsonAtomic(ADMIN_AUTH_FILE, record);
  return record;
}

// ---------- PRIVATE DEVELOPER OWNER ACCOUNT (LOCKED TO krishuuuboss776@gmail.com) ----------

export function toSafeDeveloper(dev: StoredDeveloperAccount): DeveloperAuthUser {
  const { passwordHash: _ph, tokenVersion: _tv, createdAt: _ca, updatedAt: _ua, ...safe } = dev;
  return safe;
}

export function getDeveloperCredentialRecord(): StoredDeveloperAccount | null {
  const record = readJson<StoredDeveloperAccount | null>(DEVELOPER_AUTH_FILE, null);
  if (!record) return null;
  if (record.email.trim().toLowerCase() !== DEVELOPER_LOCKED_EMAIL) {
    return null;
  }
  return record;
}

export function claimDeveloperCredentialOnce(input: {
  username: string;
  password: string;
  fullName?: string;
}): StoredDeveloperAccount {
  const existing = getDeveloperCredentialRecord();
  if (existing) {
    throw new Error('DEVELOPER_ALREADY_CLAIMED');
  }
  const cleanUsername = input.username.trim().toLowerCase().replace(/[^a-z0-9._-]/g, '') || 'owner';
  const now = new Date().toISOString();
  const record: StoredDeveloperAccount = {
    id: 'dev_owner_primary',
    username: cleanUsername,
    email: DEVELOPER_LOCKED_EMAIL,
    fullName: input.fullName?.trim() || 'Platform Owner',
    role: 'developer',
    passwordHash: hashPasswordScrypt(input.password),
    tokenVersion: 1,
    createdAt: now,
    updatedAt: now,
  };
  writeJsonAtomic(DEVELOPER_AUTH_FILE, record);
  return record;
}

export function findDeveloperByIdentifier(identifier: string): StoredDeveloperAccount | null {
  const record = getDeveloperCredentialRecord();
  if (!record) return null;
  const norm = identifier.trim().toLowerCase();
  if (record.email.toLowerCase() === norm || record.username.toLowerCase() === norm) {
    return record;
  }
  return null;
}

export function updateDeveloperCredentials(patch: {
  username?: string;
  fullName?: string;
  newPassword?: string;
  bumpTokenVersion?: boolean;
  lastLoginAt?: string;
}): StoredDeveloperAccount | null {
  const current = getDeveloperCredentialRecord();
  if (!current) return null;
  const shouldBump = Boolean(patch.bumpTokenVersion || patch.newPassword);
  const cleanUsername = patch.username
    ? patch.username.trim().toLowerCase().replace(/[^a-z0-9._-]/g, '')
    : current.username;

  const updated: StoredDeveloperAccount = {
    ...current,
    email: DEVELOPER_LOCKED_EMAIL,
    username: cleanUsername || current.username,
    ...(patch.fullName ? { fullName: patch.fullName.trim() } : {}),
    ...(patch.newPassword ? { passwordHash: hashPasswordScrypt(patch.newPassword) } : {}),
    ...(patch.lastLoginAt ? { lastLoginAt: patch.lastLoginAt } : {}),
    tokenVersion: shouldBump ? (current.tokenVersion || 1) + 1 : current.tokenVersion || 1,
    updatedAt: new Date().toISOString(),
  };
  writeJsonAtomic(DEVELOPER_AUTH_FILE, updated);
  return updated;
}

// ---------- ADMIN ACCOUNTS (STRICT 1–2 AUTHORIZED USERS CAP, OTP VIA jasronrealestate@gmail.com) ----------

export function toSafeAdmin(admin: StoredAdminAccount): AdminAccountSummary {
  const { passwordHash: _ph, tokenVersion: _tv, ...safe } = admin;
  return safe;
}

function readAdminAccountsRaw(): StoredAdminAccount[] {
  const existing = readJson<StoredAdminAccount[] | null>(ADMIN_ACCOUNTS_FILE, null);
  if (Array.isArray(existing)) {
    return existing.slice(0, MAX_ADMIN_ACCOUNTS);
  }
  const legacy = getAdminCredentialRecord();
  if (legacy && legacy.email && legacy.passwordHash) {
    const migrated: StoredAdminAccount = {
      id: `adm_${crypto.randomBytes(4).toString('hex')}`,
      username: legacy.email.split('@')[0] || 'admin',
      email: legacy.email.trim().toLowerCase(),
      fullName: 'Primary Administrator',
      isActive: true,
      createdBy: 'Legacy Migration',
      createdAt: legacy.claimedAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      passwordHash: legacy.passwordHash,
      tokenVersion: 1,
    };
    writeJsonAtomic(ADMIN_ACCOUNTS_FILE, [migrated]);
    return [migrated];
  }
  return [];
}

export function getAdminAccountsSafe(): AdminAccountSummary[] {
  return readAdminAccountsRaw().map(toSafeAdmin);
}

export function findAdminById(id: string): StoredAdminAccount | null {
  return readAdminAccountsRaw().find((a) => a.id === id) || null;
}

export function findAdminByIdentifier(identifier: string): StoredAdminAccount | null {
  const norm = identifier.trim().toLowerCase();
  return (
    readAdminAccountsRaw().find(
      (a) => a.email.toLowerCase() === norm || a.username.toLowerCase() === norm
    ) || null
  );
}

export function bootstrapFirstAdminAccount(input: {
  username: string;
  email: string;
  fullName: string;
  password: string;
}): StoredAdminAccount {
  const list = readAdminAccountsRaw();
  if (list.length > 0) {
    throw new Error('ADMIN_BOOTSTRAP_CLOSED');
  }
  const cleanUsername = input.username.trim().toLowerCase().replace(/[^a-z0-9._-]/g, '') || 'admin1';
  const now = new Date().toISOString();
  const created: StoredAdminAccount = {
    id: `adm_${crypto.randomBytes(5).toString('hex')}`,
    username: cleanUsername,
    email: input.email.trim().toLowerCase(),
    fullName: input.fullName.trim() || 'Authorized Admin',
    isActive: true,
    createdBy: 'First-Run Bootstrap',
    createdAt: now,
    updatedAt: now,
    passwordHash: hashPasswordScrypt(input.password),
    tokenVersion: 1,
  };
  writeJsonAtomic(ADMIN_ACCOUNTS_FILE, [created]);
  return created;
}

export function createAdminAccountByDeveloper(input: {
  username: string;
  email: string;
  fullName: string;
  password: string;
  isActive?: boolean;
  createdBy: string;
}): StoredAdminAccount {
  const list = readAdminAccountsRaw();
  if (list.length >= MAX_ADMIN_ACCOUNTS) {
    throw new Error('ADMIN_LIMIT_REACHED');
  }
  const normEmail = input.email.trim().toLowerCase();
  const cleanUsername = input.username.trim().toLowerCase().replace(/[^a-z0-9._-]/g, '');
  if (!cleanUsername) {
    throw new Error('INVALID_USERNAME');
  }
  if (normEmail === DEVELOPER_LOCKED_EMAIL) {
    throw new Error('RESERVED_DEVELOPER_EMAIL');
  }
  if (
    list.some((a) => a.email.toLowerCase() === normEmail || a.username.toLowerCase() === cleanUsername)
  ) {
    throw new Error('ADMIN_ALREADY_EXISTS');
  }
  const now = new Date().toISOString();
  const record: StoredAdminAccount = {
    id: `adm_${crypto.randomBytes(5).toString('hex')}`,
    username: cleanUsername,
    email: normEmail,
    fullName: input.fullName.trim() || 'Authorized Admin',
    isActive: input.isActive !== false,
    createdBy: input.createdBy,
    createdAt: now,
    updatedAt: now,
    passwordHash: hashPasswordScrypt(input.password),
    tokenVersion: 1,
  };
  writeJsonAtomic(ADMIN_ACCOUNTS_FILE, [record, ...list]);
  return record;
}

export function updateAdminAccount(
  id: string,
  patch: {
    fullName?: string;
    username?: string;
    email?: string;
    isActive?: boolean;
    newPassword?: string;
    bumpTokenVersion?: boolean;
    lastLoginAt?: string;
  }
): StoredAdminAccount | null {
  const list = readAdminAccountsRaw();
  const idx = list.findIndex((a) => a.id === id);
  if (idx < 0) return null;
  const current = list[idx];
  const shouldBump =
    Boolean(patch.bumpTokenVersion) ||
    Boolean(patch.newPassword) ||
    patch.isActive === false;

  const nextEmail = patch.email ? patch.email.trim().toLowerCase() : current.email;
  if (nextEmail === DEVELOPER_LOCKED_EMAIL) {
    throw new Error('RESERVED_DEVELOPER_EMAIL');
  }
  const nextUsername = patch.username
    ? patch.username.trim().toLowerCase().replace(/[^a-z0-9._-]/g, '')
    : current.username;
  if (
    list.some(
      (a, i) =>
        i !== idx &&
        (a.email.toLowerCase() === nextEmail || a.username.toLowerCase() === nextUsername)
    )
  ) {
    throw new Error('ADMIN_ALREADY_EXISTS');
  }

  const updated: StoredAdminAccount = {
    ...current,
    username: nextUsername || current.username,
    email: nextEmail,
    ...(patch.fullName ? { fullName: patch.fullName.trim() } : {}),
    ...(typeof patch.isActive === 'boolean' ? { isActive: patch.isActive } : {}),
    ...(patch.newPassword ? { passwordHash: hashPasswordScrypt(patch.newPassword) } : {}),
    ...(patch.lastLoginAt ? { lastLoginAt: patch.lastLoginAt } : {}),
    tokenVersion: shouldBump ? (current.tokenVersion || 1) + 1 : current.tokenVersion || 1,
    updatedAt: new Date().toISOString(),
  };
  list[idx] = updated;
  writeJsonAtomic(ADMIN_ACCOUNTS_FILE, list);
  return updated;
}

export function deleteAdminAccount(id: string): boolean {
  const list = readAdminAccountsRaw();
  const next = list.filter((a) => a.id !== id);
  if (next.length === list.length) return false;
  writeJsonAtomic(ADMIN_ACCOUNTS_FILE, next);
  return true;
}

// ---------- PORTAL OTP CHALLENGES (ADMIN & DEVELOPER) ----------

function getActivePortalChallenges(): StoredPortalOtpChallenge[] {
  const now = Date.now();
  const list = readJson<StoredPortalOtpChallenge[]>(PORTAL_OTPS_FILE, []);
  return list.filter((c) => !c.used && c.expiresAt > now - 60_000).slice(0, 200);
}

export function createPortalOtpChallenge(
  subjectId: string,
  purpose: Exclude<OtpChallengePurpose, 'employee'>,
  otp: string,
  ttlMs = 10 * 60 * 1000
): StoredPortalOtpChallenge {
  const existing = getActivePortalChallenges().filter(
    (c) => !(c.subjectId === subjectId && c.purpose === purpose)
  );
  const now = Date.now();
  const challenge: StoredPortalOtpChallenge = {
    challengeId: `potp_${crypto.randomBytes(12).toString('hex')}`,
    subjectId,
    purpose,
    otpHash: hashPasswordScrypt(otp),
    expiresAt: now + ttlMs,
    attempts: 0,
    used: false,
    createdAt: now,
    lastSentAt: now,
  };
  writeJsonAtomic(PORTAL_OTPS_FILE, [challenge, ...existing]);
  return challenge;
}

export function deletePortalOtpChallenge(challengeId: string): void {
  const existing = readJson<StoredPortalOtpChallenge[]>(PORTAL_OTPS_FILE, []);
  writeJsonAtomic(
    PORTAL_OTPS_FILE,
    existing.filter((c) => c.challengeId !== challengeId)
  );
}

export function refreshPortalOtpChallenge(
  challengeId: string,
  subjectId: string,
  purpose: Exclude<OtpChallengePurpose, 'employee'>,
  newOtp: string,
  ttlMs = 10 * 60 * 1000
):
  | { ok: true; challenge: StoredPortalOtpChallenge }
  | { ok: false; error: string; retryAfterSeconds?: number } {
  const list = readJson<StoredPortalOtpChallenge[]>(PORTAL_OTPS_FILE, []);
  const idx = list.findIndex(
    (c) => c.challengeId === challengeId && c.subjectId === subjectId && c.purpose === purpose
  );
  if (idx < 0) {
    return { ok: false, error: 'OTP verification session expired or not found. Please sign in again.' };
  }
  const current = list[idx];
  const now = Date.now();
  if (current.used) {
    return { ok: false, error: 'This OTP session has already been used. Please sign in again.' };
  }
  const elapsed = now - current.lastSentAt;
  if (elapsed < 30_000) {
    const retryAfterSeconds = Math.ceil((30_000 - elapsed) / 1000);
    return {
      ok: false,
      error: `Please wait ${retryAfterSeconds}s before requesting another OTP.`,
      retryAfterSeconds,
    };
  }
  const updated: StoredPortalOtpChallenge = {
    ...current,
    otpHash: hashPasswordScrypt(newOtp),
    expiresAt: now + ttlMs,
    attempts: 0,
    lastSentAt: now,
  };
  list[idx] = updated;
  writeJsonAtomic(PORTAL_OTPS_FILE, list);
  return { ok: true, challenge: updated };
}

export function verifyPortalOtpChallenge(
  challengeId: string,
  subjectId: string,
  purpose: Exclude<OtpChallengePurpose, 'employee'>,
  otp: string
): { ok: true } | { ok: false; error: string } {
  const list = readJson<StoredPortalOtpChallenge[]>(PORTAL_OTPS_FILE, []);
  const idx = list.findIndex(
    (c) => c.challengeId === challengeId && c.subjectId === subjectId && c.purpose === purpose
  );
  if (idx < 0) {
    return { ok: false, error: 'OTP verification session expired or invalid. Please log in again.' };
  }
  const challenge = list[idx];
  const now = Date.now();
  if (challenge.used) {
    return { ok: false, error: 'OTP has already been used. Please log in again.' };
  }
  if (now > challenge.expiresAt) {
    list[idx] = { ...challenge, used: true };
    writeJsonAtomic(PORTAL_OTPS_FILE, list);
    return { ok: false, error: 'OTP has expired. Please request a new verification code.' };
  }
  if (challenge.attempts >= 5) {
    list[idx] = { ...challenge, used: true };
    writeJsonAtomic(PORTAL_OTPS_FILE, list);
    return { ok: false, error: 'Too many incorrect OTP attempts. Please sign in again.' };
  }
  const cleanOtp = otp.trim();
  const matches = /^\d{6}$/.test(cleanOtp) && verifyPasswordScrypt(cleanOtp, challenge.otpHash);
  if (!matches) {
    const nextAttempts = challenge.attempts + 1;
    list[idx] = {
      ...challenge,
      attempts: nextAttempts,
      used: nextAttempts >= 5,
    };
    writeJsonAtomic(PORTAL_OTPS_FILE, list);
    return {
      ok: false,
      error:
        nextAttempts >= 5
          ? 'Maximum OTP attempts exceeded. Please sign in again.'
          : `Incorrect 6-digit OTP. ${5 - nextAttempts} attempt(s) remaining.`,
    };
  }
  list[idx] = { ...challenge, used: true };
  writeJsonAtomic(PORTAL_OTPS_FILE, list);
  return { ok: true };
}

// ---------- EMPLOYEE ACCOUNTS & EMAIL OTP VERIFICATION ----------

export function toSafeEmployee(emp: StoredEmployeeAccount): EmployeeAccount {
  const { passwordHash: _ph, tokenVersion: _tv, ...safe } = emp;
  return safe;
}

export function getAllEmployeesSafe(): EmployeeAccount[] {
  const list = readJson<StoredEmployeeAccount[]>(EMPLOYEES_FILE, []);
  return list.map(toSafeEmployee);
}

export function findEmployeeById(id: string): StoredEmployeeAccount | null {
  const list = readJson<StoredEmployeeAccount[]>(EMPLOYEES_FILE, []);
  return list.find((e) => e.id === id) || null;
}

export function findEmployeeByEmail(email: string): StoredEmployeeAccount | null {
  const norm = email.trim().toLowerCase();
  const list = readJson<StoredEmployeeAccount[]>(EMPLOYEES_FILE, []);
  return list.find((e) => e.email.toLowerCase() === norm) || null;
}

export function createEmployeeAccount(input: {
  fullName: string;
  email: string;
  password: string;
  designation: string;
  isActive: boolean;
  permissions: EmployeePermissions;
  createdBy: string;
}): StoredEmployeeAccount {
  const list = readJson<StoredEmployeeAccount[]>(EMPLOYEES_FILE, []);
  const normEmail = input.email.trim().toLowerCase();
  if (list.some((e) => e.email.toLowerCase() === normEmail)) {
    throw new Error('EMPLOYEE_EMAIL_EXISTS');
  }
  const now = new Date().toISOString();
  const record: StoredEmployeeAccount = {
    id: `emp_${crypto.randomBytes(6).toString('hex')}`,
    fullName: input.fullName,
    email: normEmail,
    designation: input.designation || 'Property Listing Specialist',
    isActive: input.isActive,
    permissions: {
      canAddProperties: Boolean(input.permissions.canAddProperties),
      canEditProperties: Boolean(input.permissions.canEditProperties),
      canDeleteProperties: Boolean(input.permissions.canDeleteProperties),
      canUploadMedia: Boolean(input.permissions.canUploadMedia),
    },
    passwordHash: hashPasswordScrypt(input.password),
    tokenVersion: 1,
    createdBy: input.createdBy,
    createdAt: now,
    updatedAt: now,
  };
  writeJsonAtomic(EMPLOYEES_FILE, [record, ...list].slice(0, 500));
  return record;
}

export function updateEmployeeAccount(
  id: string,
  patch: {
    fullName?: string;
    designation?: string;
    isActive?: boolean;
    permissions?: Partial<EmployeePermissions>;
    newPassword?: string;
    bumpTokenVersion?: boolean;
    lastLoginAt?: string;
  }
): StoredEmployeeAccount | null {
  const list = readJson<StoredEmployeeAccount[]>(EMPLOYEES_FILE, []);
  const idx = list.findIndex((e) => e.id === id);
  if (idx < 0) return null;
  const current = list[idx];
  const shouldBump =
    Boolean(patch.bumpTokenVersion) ||
    Boolean(patch.newPassword) ||
    patch.isActive === false;

  const updated: StoredEmployeeAccount = {
    ...current,
    ...(patch.fullName ? { fullName: patch.fullName } : {}),
    ...(patch.designation !== undefined ? { designation: patch.designation } : {}),
    ...(typeof patch.isActive === 'boolean' ? { isActive: patch.isActive } : {}),
    ...(patch.permissions
      ? {
          permissions: {
            canAddProperties:
              patch.permissions.canAddProperties ?? current.permissions.canAddProperties,
            canEditProperties:
              patch.permissions.canEditProperties ?? current.permissions.canEditProperties,
            canDeleteProperties:
              patch.permissions.canDeleteProperties ?? current.permissions.canDeleteProperties,
            canUploadMedia:
              patch.permissions.canUploadMedia ?? current.permissions.canUploadMedia,
          },
        }
      : {}),
    ...(patch.newPassword ? { passwordHash: hashPasswordScrypt(patch.newPassword) } : {}),
    ...(patch.lastLoginAt ? { lastLoginAt: patch.lastLoginAt } : {}),
    tokenVersion: shouldBump ? (current.tokenVersion || 1) + 1 : current.tokenVersion || 1,
    updatedAt: new Date().toISOString(),
  };

  list[idx] = updated;
  writeJsonAtomic(EMPLOYEES_FILE, list);
  return updated;
}

export function deleteEmployeeAccount(id: string): boolean {
  const list = readJson<StoredEmployeeAccount[]>(EMPLOYEES_FILE, []);
  const next = list.filter((e) => e.id !== id);
  if (next.length === list.length) return false;
  writeJsonAtomic(EMPLOYEES_FILE, next);
  return true;
}

function getActiveChallenges(): StoredEmployeeOtpChallenge[] {
  const now = Date.now();
  const list = readJson<StoredEmployeeOtpChallenge[]>(EMPLOYEE_OTPS_FILE, []);
  return list.filter((c) => !c.used && c.expiresAt > now - 60_000).slice(0, 200);
}

export function createEmployeeOtpChallenge(
  employeeId: string,
  otp: string,
  ttlMs = 10 * 60 * 1000
): StoredEmployeeOtpChallenge {
  const existing = getActiveChallenges().filter((c) => c.employeeId !== employeeId);
  const now = Date.now();
  const challenge: StoredEmployeeOtpChallenge = {
    challengeId: `otp_${crypto.randomBytes(12).toString('hex')}`,
    employeeId,
    otpHash: hashPasswordScrypt(otp),
    expiresAt: now + ttlMs,
    attempts: 0,
    used: false,
    createdAt: now,
    lastSentAt: now,
  };
  writeJsonAtomic(EMPLOYEE_OTPS_FILE, [challenge, ...existing]);
  return challenge;
}

export function deleteEmployeeOtpChallenge(challengeId: string): void {
  const existing = readJson<StoredEmployeeOtpChallenge[]>(EMPLOYEE_OTPS_FILE, []);
  writeJsonAtomic(
    EMPLOYEE_OTPS_FILE,
    existing.filter((c) => c.challengeId !== challengeId)
  );
}

export function refreshEmployeeOtpChallenge(
  challengeId: string,
  employeeId: string,
  newOtp: string,
  ttlMs = 10 * 60 * 1000
): { ok: true; challenge: StoredEmployeeOtpChallenge } | { ok: false; error: string; retryAfterSeconds?: number } {
  const list = readJson<StoredEmployeeOtpChallenge[]>(EMPLOYEE_OTPS_FILE, []);
  const idx = list.findIndex((c) => c.challengeId === challengeId && c.employeeId === employeeId);
  if (idx < 0) {
    return { ok: false, error: 'OTP session not found or expired. Please sign in again.' };
  }
  const current = list[idx];
  const now = Date.now();
  if (current.used) {
    return { ok: false, error: 'This OTP session has already been used. Please sign in again.' };
  }
  const elapsed = now - current.lastSentAt;
  if (elapsed < 30_000) {
    const retryAfterSeconds = Math.ceil((30_000 - elapsed) / 1000);
    return {
      ok: false,
      error: `Please wait ${retryAfterSeconds}s before requesting another OTP.`,
      retryAfterSeconds,
    };
  }
  const updated: StoredEmployeeOtpChallenge = {
    ...current,
    otpHash: hashPasswordScrypt(newOtp),
    expiresAt: now + ttlMs,
    attempts: 0,
    lastSentAt: now,
  };
  list[idx] = updated;
  writeJsonAtomic(EMPLOYEE_OTPS_FILE, list);
  return { ok: true, challenge: updated };
}

export function verifyEmployeeOtpChallenge(
  challengeId: string,
  employeeId: string,
  otp: string
): { ok: true } | { ok: false; error: string } {
  const list = readJson<StoredEmployeeOtpChallenge[]>(EMPLOYEE_OTPS_FILE, []);
  const idx = list.findIndex((c) => c.challengeId === challengeId && c.employeeId === employeeId);
  if (idx < 0) {
    return { ok: false, error: 'OTP verification session expired or invalid. Please log in again.' };
  }
  const challenge = list[idx];
  const now = Date.now();
  if (challenge.used) {
    return { ok: false, error: 'OTP has already been used. Please log in again.' };
  }
  if (now > challenge.expiresAt) {
    list[idx] = { ...challenge, used: true };
    writeJsonAtomic(EMPLOYEE_OTPS_FILE, list);
    return { ok: false, error: 'OTP has expired. Please request a new verification code.' };
  }
  if (challenge.attempts >= 5) {
    list[idx] = { ...challenge, used: true };
    writeJsonAtomic(EMPLOYEE_OTPS_FILE, list);
    return { ok: false, error: 'Too many incorrect OTP attempts. Please sign in again.' };
  }

  const cleanOtp = otp.trim();
  const matches = /^\d{6}$/.test(cleanOtp) && verifyPasswordScrypt(cleanOtp, challenge.otpHash);
  if (!matches) {
    const nextAttempts = challenge.attempts + 1;
    list[idx] = {
      ...challenge,
      attempts: nextAttempts,
      used: nextAttempts >= 5,
    };
    writeJsonAtomic(EMPLOYEE_OTPS_FILE, list);
    return {
      ok: false,
      error:
        nextAttempts >= 5
          ? 'Maximum OTP attempts exceeded. Please sign in again.'
          : `Incorrect 6-digit OTP. ${5 - nextAttempts} attempt(s) remaining.`,
    };
  }

  list[idx] = { ...challenge, used: true };
  writeJsonAtomic(EMPLOYEE_OTPS_FILE, list);
  return { ok: true };
}

// ---------- LEADS & ENQUIRIES ----------

export function qualifyLeadIntent(input: {
  budget: string;
  preferredLocation: string;
  propertyType: string;
  purchaseTimeline: string;
  groupBuyingInterest: boolean;
  membershipInterest: boolean;
  additionalRequirements: string;
  leadSource: string;
}): LeadIntentLevel {
  let score = 0;

  if (input.purchaseTimeline === 'Immediate (0–3 Months)') score += 3;
  else if (input.purchaseTimeline === '3–6 Months') score += 2;
  else if (input.purchaseTimeline === '6–12 Months') score += 1;

  if (
    input.budget === '₹5 Cr – ₹10 Cr' ||
    input.budget === '₹10 Cr+' ||
    input.budget === '₹2 Cr – ₹5 Cr'
  ) {
    score += 2;
  } else if (input.budget) {
    score += 1;
  }

  if (input.preferredLocation && input.preferredLocation !== 'Any NCR Corridor') score += 1;
  if (input.propertyType && input.propertyType !== 'Not Decided') score += 1;
  if (input.groupBuyingInterest) score += 2;
  if (input.membershipInterest) score += 2;
  if (input.additionalRequirements.trim().length >= 20) score += 1;
  if (
    input.leadSource === 'property-pdf-download' ||
    input.leadSource === 'group-buying' ||
    input.leadSource === 'membership'
  ) {
    score += 1;
  }

  if (score >= 7) return 'High Intent';
  if (score >= 4) return 'Medium Intent';
  return 'Low Intent';
}

export function findDuplicateLead(
  phone: string,
  email: string,
  preferredProject: string
): StoredLead | null {
  const leads = readJson<StoredLead[]>(LEADS_FILE, []);
  const normPhone = normalizePhoneDigits(phone);
  const normEmail = email.trim().toLowerCase();
  const windowMs = 24 * 60 * 60 * 1000;
  const now = Date.now();

  return (
    leads.find((existing) => {
      const ageMs = now - Date.parse(existing.createdAt);
      if (!Number.isFinite(ageMs) || ageMs > windowMs) return false;
      const samePhone = Boolean(normPhone && existing.normalizedPhone === normPhone);
      const sameEmail = Boolean(normEmail && existing.email.toLowerCase() === normEmail);
      const sameProject =
        !preferredProject ||
        existing.preferredProject.toLowerCase() === preferredProject.toLowerCase();
      return (samePhone || sameEmail) && sameProject;
    }) || null
  );
}

export function saveLeadRecord(
  input: Omit<StoredLead, 'leadId' | 'normalizedPhone' | 'qualificationStatus' | 'followUpStatus' | 'createdAt'>
): StoredLead {
  const leads = readJson<StoredLead[]>(LEADS_FILE, []);
  const record: StoredLead = {
    ...input,
    leadId: `PGB-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${crypto
      .randomBytes(3)
      .toString('hex')
      .toUpperCase()}`,
    normalizedPhone: normalizePhoneDigits(input.mobileNumber),
    qualificationStatus: qualifyLeadIntent(input),
    followUpStatus: 'New – Pending Advisory Review',
    createdAt: new Date().toISOString(),
  };

  writeJsonAtomic(LEADS_FILE, [record, ...leads].slice(0, 5000));
  return record;
}

export function getAllLeads(): StoredLead[] {
  return readJson<StoredLead[]>(LEADS_FILE, []);
}

export function getUserLeads(email: string, userId?: string): StoredLead[] {
  const normEmail = email.trim().toLowerCase();
  return getAllLeads().filter(
    (l) => (userId && l.userId === userId) || (normEmail && l.email.toLowerCase() === normEmail)
  );
}

export function updateLeadFollowUpStatus(
  leadId: string,
  followUpStatus: StoredLead['followUpStatus'],
  extra?: { dealValueInr?: number; advisoryNotes?: string }
): StoredLead | null {
  const leads = getAllLeads();
  const idx = leads.findIndex((l) => l.leadId === leadId);
  if (idx < 0) return null;
  leads[idx] = {
    ...leads[idx],
    followUpStatus,
    ...(typeof extra?.dealValueInr === 'number' && Number.isFinite(extra.dealValueInr)
      ? { dealValueInr: Math.max(0, Math.round(extra.dealValueInr)) }
      : {}),
    ...(extra?.advisoryNotes !== undefined ? { advisoryNotes: extra.advisoryNotes } : {}),
  };
  writeJsonAtomic(LEADS_FILE, leads);
  return leads[idx];
}

// ---------- MEMBERSHIP ORDERS & UPI VERIFICATION ----------

export function findDuplicateMembership(phone: string, email: string): StoredMembershipOrder | null {
  const orders = readJson<StoredMembershipOrder[]>(MEMBERSHIPS_FILE, []);
  const normPhone = normalizePhoneDigits(phone);
  const normEmail = email.trim().toLowerCase();
  const now = Date.now();
  const windowMs = 30 * 60 * 1000;

  return (
    orders.find((order) => {
      if (order.status === 'rejected') return false;
      const ageMs = now - Date.parse(order.createdAt);
      if (!Number.isFinite(ageMs) || ageMs > windowMs) return false;
      return order.normalizedPhone === normPhone && order.email.toLowerCase() === normEmail && !order.transactionId;
    }) || null
  );
}

export function syncUserMembershipState(
  email: string,
  userId: string | undefined,
  patch: {
    membershipStatus: 'active' | 'pending' | 'none';
    membershipPlanId?: string;
    membershipPlanName?: string;
    membershipOrderId?: string;
    membershipActivatedAt?: string;
  }
): void {
  const users = readJson<StoredUserAccount[]>(USERS_FILE, []);
  const normEmail = email.trim().toLowerCase();
  const idx = users.findIndex(
    (u) => (userId && (u.id === userId || u.uid === userId)) || (normEmail && u.email.toLowerCase() === normEmail)
  );
  if (idx < 0) return;

  // Never downgrade an active member back to pending/none via sync
  if (users[idx].membershipStatus === 'active' && patch.membershipStatus !== 'active') {
    return;
  }

  users[idx] = {
    ...users[idx],
    ...patch,
  };
  writeJsonAtomic(USERS_FILE, users);
}

export function saveMembershipOrder(input: {
  userId?: string;
  fullName: string;
  email: string;
  phone: string;
  city: string;
  planId?: string;
  planLabel?: string;
  amountInr?: number;
  paymentMethod?: 'online_gateway' | 'upi_qr';
  gatewayProvider?: string;
  gatewayOrderId?: string;
  paymentChannel?: string;
  transactionId?: string;
  screenshotFilename?: string;
  consentAccepted: boolean;
}): StoredMembershipOrder {
  const orders = readJson<StoredMembershipOrder[]>(MEMBERSHIPS_FILE, []);
  const amount = input.amountInr ?? MEMBERSHIP_PRICE_INR;
  const now = new Date().toISOString();
  const hasProof = Boolean(input.transactionId);
  const method = input.paymentMethod || 'upi_qr';

  const record: StoredMembershipOrder = {
    orderId: `MEM-${Date.now().toString(36).toUpperCase()}-${crypto
      .randomBytes(2)
      .toString('hex')
      .toUpperCase()}`,
    ...(input.userId ? { userId: input.userId } : {}),
    fullName: input.fullName,
    email: input.email,
    phone: input.phone,
    normalizedPhone: normalizePhoneDigits(input.phone),
    city: input.city,
    planId: input.planId || 'plan-premium-1100',
    amountInr: amount,
    currency: MEMBERSHIP_CURRENCY,
    planLabel: input.planLabel || `Premium Group Joining Membership (₹${amount.toLocaleString('en-IN')} INR)`,
    paymentMethod: method,
    ...(input.gatewayProvider ? { gatewayProvider: input.gatewayProvider } : {}),
    ...(input.gatewayOrderId ? { gatewayOrderId: input.gatewayOrderId } : {}),
    ...(input.paymentChannel ? { paymentChannel: input.paymentChannel } : {}),
    ...(input.transactionId ? { transactionId: input.transactionId } : {}),
    ...(input.screenshotFilename ? { screenshotFilename: input.screenshotFilename } : {}),
    status: 'pending',
    paymentStatus:
      method === 'online_gateway'
        ? 'Pending Gateway Payment'
        : hasProof
          ? 'Pending Admin Verification'
          : 'Verified Pending Payment',
    consentAccepted: input.consentAccepted,
    createdAt: now,
    updatedAt: now,
  };
  writeJsonAtomic(MEMBERSHIPS_FILE, [record, ...orders].slice(0, 2000));
  syncUserMembershipState(input.email, input.userId, {
    membershipStatus: 'pending',
    membershipPlanId: record.planId,
    membershipPlanName: record.planLabel,
    membershipOrderId: record.orderId,
  });
  return record;
}

export function getAllMembershipOrders(): StoredMembershipOrder[] {
  return readJson<StoredMembershipOrder[]>(MEMBERSHIPS_FILE, []);
}

export function getUserMembershipOrders(email: string, userId?: string): StoredMembershipOrder[] {
  const normEmail = email.trim().toLowerCase();
  return getAllMembershipOrders().filter(
    (m) => (userId && m.userId === userId) || (normEmail && m.email.toLowerCase() === normEmail)
  );
}

export function getUserMembershipSummary(email: string, userId?: string): {
  isPremiumMember: boolean;
  membershipStatus: 'active' | 'pending' | 'none';
  activeOrder: Omit<StoredMembershipOrder, 'screenshotFilename'> | null;
  latestOrder: Omit<StoredMembershipOrder, 'screenshotFilename'> | null;
} {
  const orders = getUserMembershipOrders(email, userId).map(({ screenshotFilename: _sf, ...safe }) => safe);
  const approved = orders.find((o) => o.status === 'approved') || null;
  if (approved) {
    return {
      isPremiumMember: true,
      membershipStatus: 'active',
      activeOrder: approved,
      latestOrder: approved,
    };
  }
  const userRecord = email ? findUserByEmail(email) : null;
  if (userRecord?.membershipStatus === 'active') {
    return {
      isPremiumMember: true,
      membershipStatus: 'active',
      activeOrder: null,
      latestOrder: orders[0] || null,
    };
  }
  const pending = orders.find((o) => o.status === 'pending') || null;
  return {
    isPremiumMember: false,
    membershipStatus: pending ? 'pending' : 'none',
    activeOrder: null,
    latestOrder: pending || orders[0] || null,
  };
}

export function verifyAndActivateGatewayOrder(params: {
  orderId: string;
  gatewayProvider: string;
  gatewayOrderId: string;
  gatewayPaymentId: string;
  userId?: string;
}): StoredMembershipOrder | null {
  const orders = getAllMembershipOrders();
  const idx = orders.findIndex((o) => o.orderId === params.orderId);
  if (idx < 0) return null;
  const now = new Date().toISOString();
  const current = orders[idx];
  const updated: StoredMembershipOrder = {
    ...current,
    ...(params.userId && !current.userId ? { userId: params.userId } : {}),
    paymentMethod: 'online_gateway',
    gatewayProvider: params.gatewayProvider,
    gatewayOrderId: params.gatewayOrderId,
    gatewayPaymentId: params.gatewayPaymentId,
    transactionId: params.gatewayPaymentId,
    status: 'approved',
    paymentStatus: 'Active – Online Payment Verified',
    adminNote: `Auto-activated via ${params.gatewayProvider} (${params.gatewayPaymentId})`,
    reviewedBy: 'Automated Payment Gateway',
    reviewedAt: now,
    activatedAt: now,
    updatedAt: now,
  };
  orders[idx] = updated;
  writeJsonAtomic(MEMBERSHIPS_FILE, orders);
  syncUserMembershipState(updated.email, updated.userId || params.userId, {
    membershipStatus: 'active',
    membershipPlanId: updated.planId,
    membershipPlanName: updated.planLabel,
    membershipOrderId: updated.orderId,
    membershipActivatedAt: now,
  });
  return updated;
}

export function reviewMembershipOrder(
  orderId: string,
  decision: 'approved' | 'rejected',
  adminNote: string,
  reviewedBy: string
): StoredMembershipOrder | null {
  const orders = getAllMembershipOrders();
  const idx = orders.findIndex((o) => o.orderId === orderId);
  if (idx < 0) return null;
  const now = new Date().toISOString();
  const updated: StoredMembershipOrder = {
    ...orders[idx],
    status: decision,
    paymentStatus: decision === 'approved' ? 'Approved' : 'Rejected',
    adminNote,
    reviewedBy,
    reviewedAt: now,
    ...(decision === 'approved' ? { activatedAt: orders[idx].activatedAt || now } : {}),
    updatedAt: now,
  };
  orders[idx] = updated;
  writeJsonAtomic(MEMBERSHIPS_FILE, orders);
  if (decision === 'approved') {
    syncUserMembershipState(updated.email, updated.userId, {
      membershipStatus: 'active',
      membershipPlanId: updated.planId,
      membershipPlanName: updated.planLabel,
      membershipOrderId: updated.orderId,
      membershipActivatedAt: updated.activatedAt || now,
    });
  }
  return updated;
}

// ---------- SECURITY & METRICS ----------

export function recordSecurityEvent(
  type: SecurityEvent['type'],
  route: string,
  ip: string,
  detail: string
): void {
  try {
    const events = readJson<SecurityEvent[]>(SECURITY_LOG_FILE, []);
    const entry: SecurityEvent = {
      id: `sec_${crypto.randomBytes(4).toString('hex')}`,
      type,
      route,
      ipHash: hashIp(ip),
      detail: detail.slice(0, 240),
      createdAt: new Date().toISOString(),
    };
    writeJsonAtomic(SECURITY_LOG_FILE, [entry, ...events].slice(0, 2000));
  } catch {
    // Do not interrupt primary request path on log failure
  }
}

export function getPrivateSummaryMetrics() {
  const leads = getAllLeads();
  const memberships = getAllMembershipOrders();
  const events = readJson<SecurityEvent[]>(SECURITY_LOG_FILE, []);
  const users = getAllUsers();
  const properties = getStoredProperties();
  const employees = getAllEmployeesSafe();
  const visitors = getVisitorCount();

  const propertyRevenueInr = leads.reduce((sum, l) => sum + (Number(l.dealValueInr) || 0), 0);
  const membershipRevenueInr = memberships
    .filter((m) => m.status === 'approved')
    .reduce((sum, m) => sum + (Number(m.amountInr) || 0), 0);

  const funnel: FunnelSummaryMetrics = {
    visitors: Math.max(visitors, users.length + leads.length),
    registrations: users.length,
    propertyInterest: leads.filter(
      (l) => l.preferredProject && l.preferredProject !== 'General Group Buying Advisory'
    ).length,
    enquiries: leads.length,
    qualifiedLeads: leads.filter(
      (l) => l.qualificationStatus === 'High Intent' || l.followUpStatus === 'Qualified Lead'
    ).length,
    followUps: leads.filter(
      (l) => l.followUpStatus === 'Contacted' || l.followUpStatus === 'Follow-up'
    ).length,
    siteVisits: leads.filter((l) => l.followUpStatus === 'Scheduled Visit').length,
    bookings: leads.filter((l) => l.followUpStatus === 'Booking' || l.followUpStatus === 'Revenue')
      .length,
    revenueDeals:
      leads.filter((l) => l.followUpStatus === 'Revenue' || (Number(l.dealValueInr) || 0) > 0)
        .length + memberships.filter((m) => m.status === 'approved').length,
    totalRevenueInr: propertyRevenueInr + membershipRevenueInr,
  };

  return {
    totalProperties: properties.length,
    publishedProperties: properties.filter((p) => p.isPublished !== false).length,
    totalUsers: users.length,
    totalEmployees: employees.length,
    activeEmployees: employees.filter((e) => e.isActive).length,
    totalLeads: leads.length,
    highIntentLeads: leads.filter((l) => l.qualificationStatus === 'High Intent').length,
    totalMemberships: memberships.length,
    pendingMemberships: memberships.filter((m) => (m.status || 'pending') === 'pending').length,
    approvedMemberships: memberships.filter((m) => m.status === 'approved').length,
    membershipPriceInr: MEMBERSHIP_PRICE_INR,
    recentSecurityEventsCount: events.length,
    funnel,
  };
}

// ---------- OFFERS & DISCOUNTS ----------

export function getStoredOffers(): OfferDiscount[] {
  return readJson<OfferDiscount[]>(OFFERS_FILE, []);
}

export function upsertStoredOffer(offer: OfferDiscount): OfferDiscount {
  const list = getStoredOffers();
  const idx = list.findIndex((o) => o.id === offer.id);
  if (idx >= 0) list[idx] = offer;
  else list.unshift(offer);
  writeJsonAtomic(OFFERS_FILE, list.slice(0, 500));
  return offer;
}

export function deleteStoredOffer(id: string): boolean {
  const list = getStoredOffers();
  const next = list.filter((o) => o.id !== id);
  if (next.length === list.length) return false;
  writeJsonAtomic(OFFERS_FILE, next);
  return true;
}

// ---------- PORTAL ACTIVITY & LOGIN AUDIT LOGS ----------

export function recordActivityLog(input: {
  actorRole: ActivityLogEntry['actorRole'];
  actorEmail: string;
  actorName: string;
  action: string;
  detail: string;
  status?: ActivityLogEntry['status'];
}): void {
  try {
    const existing = readJson<ActivityLogEntry[]>(ACTIVITY_LOGS_FILE, []);
    const entry: ActivityLogEntry = {
      id: `act_${crypto.randomBytes(5).toString('hex')}`,
      actorRole: input.actorRole,
      actorEmail: input.actorEmail,
      actorName: input.actorName,
      action: input.action.slice(0, 100),
      detail: input.detail.slice(0, 260),
      status: input.status || 'success',
      createdAt: new Date().toISOString(),
    };
    writeJsonAtomic(ACTIVITY_LOGS_FILE, [entry, ...existing].slice(0, 2000));
  } catch {
    // Non-blocking audit log
  }
}

export function getActivityLogs(opts: { includeDeveloper: boolean; limit?: number }): ActivityLogEntry[] {
  const list = readJson<ActivityLogEntry[]>(ACTIVITY_LOGS_FILE, []);
  const filtered = opts.includeDeveloper
    ? list
    : list.filter((item) => item.actorRole !== 'developer');
  return filtered.slice(0, opts.limit || 200);
}

// ---------- UPLOADED MEDIA LIBRARY (FOR NO-CODE WEBSITE BUILDER) ----------

export function listUploadedMediaFiles(): MediaAssetItem[] {
  ensureDataDirectories();
  const files = fs.readdirSync(UPLOADS_MEDIA_DIR);
  const assets: MediaAssetItem[] = [];
  for (const filename of files) {
    if (!filename || filename.startsWith('.')) continue;
    const fullPath = resolveSafeUploadPath(UPLOADS_MEDIA_DIR, filename);
    if (!fullPath) continue;
    try {
      const stat = fs.statSync(fullPath);
      if (!stat.isFile()) continue;
      const ext = path.extname(filename).toLowerCase();
      const isVideo = ['.mp4', '.webm', '.mov', '.m4v'].includes(ext);
      assets.push({
        filename,
        url: `/api/media/${encodeURIComponent(filename)}`,
        mediaType: isVideo ? 'video' : 'image',
        sizeBytes: stat.size,
        createdAt: stat.mtime.toISOString(),
      });
    } catch {
      // Skip unreadable entries
    }
  }
  return assets.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
}

export function deleteUploadedMediaFile(filename: string): boolean {
  const safePath = resolveSafeUploadPath(UPLOADS_MEDIA_DIR, filename);
  if (!safePath || !fs.existsSync(safePath)) return false;
  try {
    fs.unlinkSync(safePath);
    return true;
  } catch {
    return false;
  }
}


