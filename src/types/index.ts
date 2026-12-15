export type PropertyCategory = 'ready-to-move' | 'featured' | 'pre-launch';
export type PropertySegment = 'Residential' | 'Commercial' | 'Industrial';
export type PropertyListingStatus = 'Available' | 'Sold' | 'Featured';

export interface FloorPlanOption {
  id: string;
  label: string;
  areaSqFt: number;
  illustrativePrice: string;
  bedrooms: number;
  bathrooms: number;
}

export interface Property {
  id: string;
  slug: string;
  name: string;
  developerId: string;
  developerName: string;
  city: 'Noida' | 'Greater Noida' | 'Yamuna Expressway' | 'Delhi';
  location: string;
  category: PropertyCategory;
  categoryLabel: string;
  segment?: PropertySegment;
  sizeLabel?: string;
  listingStatus?: PropertyListingStatus;
  isFeatured?: boolean;
  isPublished?: boolean;
  googleMapsUrl?: string;
  propertyType: string;
  configurations: string[];
  startingPriceCr: number;
  startingPriceLabel: string;
  developerListPriceLabel: string;
  availableInventory: string;
  groupSizeMin: number;
  groupSizeMax: number;
  currentInterestedBuyers: number;
  groupBenefitSummary: string;
  cashbackBenefit: string;
  possessionStatus: string;
  reraNote: string;
  isDemoData: boolean;
  overview: string;
  amenities: string[];
  floorPlans: FloorPlanOption[];
  images: string[];
  videos?: string[];
  masterPlanNotes: string[];
}

export interface Developer {
  id: string;
  name: string;
  shortCode: string;
  headquarters: string;
  focusAreas: string[];
  verifiedProjectCountNote: string;
  description: string;
  isReferenceSample: boolean;
  logoUrl?: string;
  websiteUrl?: string;
}

export interface GroupOpportunity {
  id: string;
  propertyId: string;
  projectName: string;
  developerName: string;
  location: string;
  city: string;
  interestedBuyers: number;
  requiredGroupSize: number;
  maxGroupSize: number;
  targetConfiguration: string;
  potentialBenefits: string[];
  nextSiteVisitDate: string;
  isDemoData: boolean;
}

export interface VideoTourItem {
  id: string;
  title: string;
  projectName: string;
  location: string;
  duration: string;
  thumbnail: string;
  highlights: string[];
  disclaimer: string;
}

export interface GalleryItem {
  id: string;
  slotLabel: string;
  title: string;
  city: string;
  projectReference: string;
  illustrativeSaving: string;
  consentNote: string;
  image: string;
}

export interface CaseStudy {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  project: string;
  location: string;
  investmentRange: string;
  illustrativeSavings: string;
  groupSize: string;
  summary: string;
  challenge: string;
  collectiveApproach: string;
  outcome: string;
  image: string;
  isIllustrative: boolean;
}

export interface TestimonialItem {
  id: string;
  customerName: string;
  initials: string;
  projectName: string;
  city: string;
  reviewText: string;
  rating: number | null;
  isPlaceholderTemplate: boolean;
  submittedAt?: string;
}

export interface FAQItem {
  id: string;
  category:
    | 'About Property Group Buying'
    | 'Joining a Group and Key Benefits'
    | 'Membership and Subscription Fees'
    | 'Our Clients and Success Stories';
  question: string;
  answer: string;
}

export interface ArticleItem {
  id: string;
  slug: string;
  category: string;
  title: string;
  excerpt: string;
  readTime: string;
  publishedLabel: string;
  author: string;
  image: string;
  sections: { heading: string; body: string }[];
}

export interface EnquiryPayload {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  city?: string;
  projectInterest: string;
  configuration?: string;
  budget?: string;
  message: string;
  type: 'enquiry' | 'site-visit' | 'callback' | 'contact' | 'corporate';
  createdAt: string;
}

export interface GroupJoinPayload {
  id: string;
  fullName: string;
  mobileNumber: string;
  email: string;
  preferredProject: string;
  budget: string;
  preferredConfiguration: string;
  createdAt: string;
}

export interface DemoUser {
  name: string;
  email: string;
  city: string;
  signedInAt: string;
}

export interface AuthUser {
  id: string;
  uid?: string;
  fullName: string;
  email: string;
  phone: string;
  city: string;
  authProvider: 'password' | 'google';
  role: 'customer' | 'admin' | 'employee';
  membershipStatus?: 'active' | 'pending' | 'none';
  isPremiumMember?: boolean;
  membershipOrderId?: string;
  membershipActivatedAt?: string;
  createdAt?: string;
  lastLoginAt?: string;
}

export interface EmployeePermissions {
  canAddProperties: boolean;
  canEditProperties: boolean;
  canDeleteProperties: boolean;
  canUploadMedia: boolean;
}

export interface EmployeeAccount {
  id: string;
  fullName: string;
  email: string;
  designation: string;
  isActive: boolean;
  permissions: EmployeePermissions;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  lastLoginAt?: string;
}

export interface MembershipPlan {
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
  updatedAt?: string;
}

export interface MembershipPaymentOrder {
  orderId: string;
  userId?: string;
  fullName: string;
  email: string;
  phone: string;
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
  status: 'pending' | 'approved' | 'rejected';
  paymentStatus: string;
  adminNote?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  activatedAt?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface SeoPageMeta {
  title: string;
  description: string;
}

export interface PageBannerOverride {
  eyebrow: string;
  title: string;
  subtitle: string;
}

export type LeadFollowUpStage =
  | 'New – Pending Advisory Review'
  | 'Qualified Lead'
  | 'Contacted'
  | 'Follow-up'
  | 'Scheduled Visit'
  | 'Booking'
  | 'Revenue'
  | 'Closed';

export interface AdminLeadRecord {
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
  qualificationStatus: 'High Intent' | 'Medium Intent' | 'Low Intent';
  followUpStatus: LeadFollowUpStage;
  dealValueInr?: number;
  advisoryNotes?: string;
  createdAt: string;
}

export interface FunnelSummaryMetrics {
  visitors: number;
  registrations: number;
  propertyInterest: number;
  enquiries: number;
  qualifiedLeads: number;
  followUps: number;
  siteVisits: number;
  bookings: number;
  revenueDeals: number;
  totalRevenueInr: number;
}

export interface SiteThemeConfig {
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  backgroundColor: string;
  surfaceColor: string;
  textColor: string;
  displayFont: string;
  bodyFont: string;
  buttonRadius: 'rounded' | 'sharp' | 'soft';
}

export interface HeaderCustomLink {
  id: string;
  label: string;
  url: string;
  openInNewTab?: boolean;
}

export interface HeaderNavConfig {
  showSearchIcon: boolean;
  showCitySelector: boolean;
  ctaLabel: string;
  ctaLink: string;
  customLinks: HeaderCustomLink[];
}

export interface FooterLayoutConfig {
  showNewsletter: boolean;
  extraLinks: HeaderCustomLink[];
  socialInstagram: string;
  socialLinkedin: string;
  socialYoutube: string;
}

export type BuiltinHomeSectionKey =
  | 'hero'
  | 'trust'
  | 'offers'
  | 'developers'
  | 'gallery'
  | 'search'
  | 'properties'
  | 'recommendations'
  | 'masterplan'
  | 'videos'
  | 'partners'
  | 'about'
  | 'howitworks'
  | 'casestudies'
  | 'testimonials'
  | 'emi'
  | 'faq'
  | 'newsletter'
  | 'related'
  | 'finalcta';

export interface HomeSectionEntry {
  id: string;
  label: string;
  kind: 'builtin' | 'custom';
  visible: boolean;
  builtinKey?: BuiltinHomeSectionKey;
}

export type CustomSectionType =
  | 'hero_banner'
  | 'promo_slider'
  | 'feature_grid'
  | 'split_media_text'
  | 'cta_banner'
  | 'offer_spotlight'
  | 'video_showcase'
  | 'rich_text'
  | 'stats_strip'
  | 'property_spotlight';

export interface CustomSectionItem {
  id: string;
  title: string;
  description: string;
  badge?: string;
  icon?: string;
  imageUrl?: string;
  ctaLabel?: string;
  ctaLink?: string;
}

export interface CustomBuilderSection {
  id: string;
  type: CustomSectionType;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  body?: string;
  imageUrl?: string;
  videoUrl?: string;
  bgColor?: string;
  textColor?: string;
  alignment?: 'left' | 'center' | 'right';
  ctaLabel?: string;
  ctaLink?: string;
  secondaryCtaLabel?: string;
  secondaryCtaLink?: string;
  items?: CustomSectionItem[];
  updatedAt?: string;
}

export interface CustomPageDefinition {
  id: string;
  slug: string;
  title: string;
  navLabel: string;
  showInHeader: boolean;
  isPublished: boolean;
  seoTitle: string;
  seoDescription: string;
  sections: CustomBuilderSection[];
  updatedAt: string;
}

export interface SiteContent {
  announcementText?: string;
  brandName?: string;
  brandTagline?: string;
  brandLogoUrl?: string;
  themeConfig?: SiteThemeConfig;
  headerConfig?: HeaderNavConfig;
  footerConfig?: FooterLayoutConfig;
  homeSectionOrder?: HomeSectionEntry[];
  customSections?: Record<string, CustomBuilderSection>;
  customPages?: CustomPageDefinition[];
  navHomeLabel?: string;
  navProjectsLabel?: string;
  navInsightsLabel?: string;
  navMembershipLabel?: string;
  navResourcesLabel?: string;
  navCorporateLabel?: string;
  headerSignInLabel?: string;
  headerSignUpLabel?: string;
  heroBadge: string;
  heroHeadline: string;
  heroSubtitle: string;
  heroPrimaryCta?: string;
  heroSecondaryCta?: string;
  heroImageUrl?: string;
  groupCardTitle?: string;
  groupCardBadge?: string;
  groupCardDesc?: string;
  cashbackCardTitle?: string;
  cashbackCardBadge?: string;
  cashbackCardDesc?: string;
  savingsBannerText?: string;
  trustEyebrow?: string;
  trustSubtitle?: string;
  stat1Value?: string;
  stat1Label?: string;
  stat1Sublabel?: string;
  stat2Value?: string;
  stat2Label?: string;
  stat2Sublabel?: string;
  stat3Value?: string;
  stat3Label?: string;
  stat3Sublabel?: string;
  readySectionTitle?: string;
  readySectionSubtitle?: string;
  featuredSectionTitle?: string;
  featuredSectionSubtitle?: string;
  preLaunchSectionTitle?: string;
  preLaunchSectionSubtitle?: string;
  zeroRiskTitle?: string;
  zeroRiskBulletsText?: string;
  membershipHeadline?: string;
  membershipSubtitle?: string;
  aboutSectionHeading?: string;
  aboutSectionSubtitle?: string;
  aboutCardTitle?: string;
  aboutSummary: string;
  aboutImageUrl?: string;
  caseStudiesEyebrow?: string;
  caseStudiesTitle?: string;
  footerDescription?: string;
  footerCopyrightText?: string;
  pageBanners?: Record<string, PageBannerOverride>;
  seoPages?: Record<string, SeoPageMeta>;
  officeEmail: string;
  officePhone: string;
  whatsappNumber: string;
  officeAddress: string;
  upiId: string;
  upiName: string;
  upiQrUrl: string;
  updatedAt?: string;
}

export interface CmsVersionSnapshot {
  versionId: string;
  savedAt: string;
  publishedBy: string;
  note: string;
  content: SiteContent;
}

export interface DeveloperAuthUser {
  id: string;
  username: string;
  email: string;
  fullName: string;
  role: 'developer';
  lastLoginAt?: string;
}

export interface AdminAccountSummary {
  id: string;
  username: string;
  email: string;
  fullName: string;
  isActive: boolean;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  lastLoginAt?: string;
}

export interface OfferDiscount {
  id: string;
  title: string;
  code: string;
  badgeText: string;
  discountType: 'percentage' | 'flat' | 'cashback';
  discountValueLabel: string;
  applicableCity: 'All' | 'Noida' | 'Greater Noida' | 'Yamuna Expressway' | 'Delhi';
  applicableScope: 'all' | 'property' | 'membership';
  propertyId?: string;
  description: string;
  validUntil: string;
  isActive: boolean;
  showBanner: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ActivityLogEntry {
  id: string;
  actorRole: 'developer' | 'admin' | 'system';
  actorEmail: string;
  actorName: string;
  action: string;
  detail: string;
  status: 'success' | 'failed';
  createdAt: string;
}

export interface MediaAssetItem {
  filename: string;
  url: string;
  mediaType: 'image' | 'video';
  sizeBytes: number;
  createdAt: string;
}

