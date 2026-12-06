export type PropertyCategory = 'ready-to-move' | 'featured' | 'pre-launch';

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
  city: 'Noida' | 'Gurugram' | 'Delhi' | 'Yamuna Expressway';
  location: string;
  category: PropertyCategory;
  categoryLabel: string;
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
