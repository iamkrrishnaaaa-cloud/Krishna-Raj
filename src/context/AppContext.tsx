import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { SITE_CONFIG } from '../config/siteConfig';
import {
  DEFAULT_TESTIMONIALS,
  DEVELOPER_PARTNERS,
  FAQ_ITEMS,
} from '../data/platformData';
import { SAMPLE_PROPERTIES } from '../data/propertiesData';
import {
  auth,
  googleProvider,
  syncFirebaseUserProfile,
  testFirestoreConnection,
} from '../lib/firebase';
import { storageService } from '../services/storageService';
import type {
  AdminAccountSummary,
  AuthUser,
  DemoUser,
  Developer,
  DeveloperAuthUser,
  EmployeeAccount,
  FAQItem,
  HomeSectionEntry,
  MembershipPaymentOrder,
  MembershipPlan,
  OfferDiscount,
  Property,
  SiteContent,
  SiteThemeConfig,
  TestimonialItem,
} from '../types';

export interface EnquiryModalConfig {
  isOpen: boolean;
  projectInterest: string;
  type: 'enquiry' | 'site-visit' | 'callback';
  heading: string;
}

export interface GroupJoinModalConfig {
  isOpen: boolean;
  preferredProject: string;
  pendingBrochureProperty: Property | null;
}

export interface AuthModalConfig {
  isOpen: boolean;
  mode: 'signin' | 'signup' | 'get-started';
}

export interface MembershipPromoModalConfig {
  isOpen: boolean;
  reason: 'welcome-5s' | 'post-auth';
}

export const DEFAULT_THEME_CONFIG: SiteThemeConfig = {
  primaryColor: '#35208F',
  secondaryColor: '#21165C',
  accentColor: '#7048E8',
  backgroundColor: '#FFFFFF',
  surfaceColor: '#F8F7FF',
  textColor: '#17162B',
  displayFont: 'Poppins',
  bodyFont: 'Manrope',
  buttonRadius: 'rounded',
};

export const DEFAULT_HOME_SECTION_ORDER: HomeSectionEntry[] = [
  { id: 'sec-hero', label: 'Hero & Quick Search', kind: 'builtin', visible: true, builtinKey: 'hero' },
  { id: 'sec-trust', label: 'Trust & Savings Stats', kind: 'builtin', visible: true, builtinKey: 'trust' },
  { id: 'sec-offers', label: 'Active Offers & Discounts', kind: 'builtin', visible: true, builtinKey: 'offers' },
  { id: 'sec-developers', label: 'Developers Marquee', kind: 'builtin', visible: true, builtinKey: 'developers' },
  { id: 'sec-gallery', label: 'Real People Gallery', kind: 'builtin', visible: true, builtinKey: 'gallery' },
  { id: 'sec-search', label: 'Detailed Property Search Bar', kind: 'builtin', visible: true, builtinKey: 'search' },
  { id: 'sec-properties', label: 'Featured, Ready & Pre-Launch Listings', kind: 'builtin', visible: true, builtinKey: 'properties' },
  { id: 'sec-recommendations', label: 'Smart Budget Recommendations', kind: 'builtin', visible: true, builtinKey: 'recommendations' },
  { id: 'sec-masterplan', label: 'Master Plan Audit & Membership Banner', kind: 'builtin', visible: true, builtinKey: 'masterplan' },
  { id: 'sec-videos', label: 'Property Video Tours', kind: 'builtin', visible: true, builtinKey: 'videos' },
  { id: 'sec-partners', label: 'Top Developer Partners Grid', kind: 'builtin', visible: true, builtinKey: 'partners' },
  { id: 'sec-about', label: 'About Property Group Buying', kind: 'builtin', visible: true, builtinKey: 'about' },
  { id: 'sec-howitworks', label: 'How It Works Timeline', kind: 'builtin', visible: true, builtinKey: 'howitworks' },
  { id: 'sec-casestudies', label: 'Case Studies Grid', kind: 'builtin', visible: true, builtinKey: 'casestudies' },
  { id: 'sec-testimonials', label: 'Customer Testimonials', kind: 'builtin', visible: true, builtinKey: 'testimonials' },
  { id: 'sec-emi', label: 'Home Loan EMI Calculator', kind: 'builtin', visible: true, builtinKey: 'emi' },
  { id: 'sec-faq', label: 'FAQ Accordion', kind: 'builtin', visible: true, builtinKey: 'faq' },
  { id: 'sec-newsletter', label: 'Newsletter Subscription', kind: 'builtin', visible: true, builtinKey: 'newsletter' },
  { id: 'sec-related', label: 'Related Property Links', kind: 'builtin', visible: true, builtinKey: 'related' },
  { id: 'sec-finalcta', label: 'Final Twilight CTA Banner', kind: 'builtin', visible: true, builtinKey: 'finalcta' },
];

const DEFAULT_SITE_CONTENT: SiteContent = {
  announcementText: '',
  brandName: 'Property Group Buying',
  brandTagline: 'Shared Dreams. Smart Ownership.',
  brandLogoUrl: '/assets/aistudio/property_group_logo_png_03283e8b.png',
  themeConfig: DEFAULT_THEME_CONFIG,
  headerConfig: {
    showSearchIcon: true,
    showCitySelector: true,
    ctaLabel: 'Sign Up',
    ctaLink: '/membership',
    customLinks: [],
  },
  footerConfig: {
    showNewsletter: true,
    extraLinks: [],
    socialInstagram: '',
    socialLinkedin: '',
    socialYoutube: '',
  },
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
    'Flagship luxury residential samples along the Noida Expressway corridor.',
  preLaunchSectionTitle: 'Pre Launch Properties',
  preLaunchSectionSubtitle:
    'Early priority sample releases for cohesive buyer cohorts.',
  zeroRiskTitle: 'Zero Risk. 100% Value.',
  zeroRiskBulletsText:
    'Lifetime Access — use whenever you are ready to buy\nNew project master plan audits & groups added regularly\nTransparent brokerage terms — no hidden surprises\nVerified ₹1,100 INR one-time Premium Membership',
  membershipHeadline: 'Join the Buyer Circle for Just ₹1,100 INR',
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
    'Helping 3–7 homebuyers come together on the same residential project to negotiate directly with developers while every member purchases their own apartment.',
  footerCopyrightText: '© 2026 Property Group Buying · Shared Dreams. Smart Ownership.',
  pageBanners: {},
  seoPages: {},
  officeEmail: SITE_CONFIG.contact.email,
  officePhone: SITE_CONFIG.contact.isPhoneConfigured ? SITE_CONFIG.contact.phoneDisplay : '',
  whatsappNumber: '',
  officeAddress: SITE_CONFIG.contact.address,
  upiId: 'jasronrealestate@okaxis',
  upiName: 'Jasron Real Estate / Property Group Buying',
  upiQrUrl: '',
};

const DEFAULT_PLANS: MembershipPlan[] = [
  {
    id: 'plan-premium-1100',
    name: 'Premium Group Joining Membership',
    priceInr: SITE_CONFIG.membership.feeAmountInr,
    currency: 'INR',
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
  },
];

export interface OtpChallengeResponse {
  challengeToken: string;
  otpSentTo: string;
  expiresInSeconds: number;
  recipientName?: string;
}

interface AppContextValue {
  favorites: string[];
  toggleFavorite: (id: string) => void;
  // Customer Auth (Bearer tokens held strictly in React memory)
  authReady: boolean;
  currentUser: AuthUser | null;
  authToken: string | null;
  signInWithPassword: (email: string, password: string) => Promise<void>;
  signUpWithPassword: (input: {
    fullName: string;
    email: string;
    phone: string;
    city: string;
    password: string;
  }) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  // Private Developer Owner Auth (exclusively krishuuuboss776@gmail.com + OTP)
  developerUser: DeveloperAuthUser | null;
  developerToken: string | null;
  developerStartLogin: (identifier: string, password: string) => Promise<OtpChallengeResponse>;
  developerSetupStart: (input: {
    username: string;
    fullName: string;
    email: string;
    password: string;
  }) => Promise<OtpChallengeResponse>;
  developerVerifyOtp: (challengeToken: string, otp: string) => Promise<void>;
  developerResendOtp: (challengeToken: string) => Promise<{ otpSentTo: string; expiresInSeconds: number }>;
  refreshDeveloperProfile: () => Promise<void>;
  developerLogout: () => Promise<void>;
  // Admin Auth (1–2 authorized accounts + OTP sent exclusively to jasronrealestate@gmail.com)
  adminUser: AdminAccountSummary | null;
  adminToken: string | null;
  adminStartLogin: (identifier: string, password: string) => Promise<OtpChallengeResponse>;
  adminBootstrapStart: (input: {
    fullName: string;
    username: string;
    email: string;
    password: string;
  }) => Promise<OtpChallengeResponse>;
  adminVerifyOtp: (challengeToken: string, otp: string) => Promise<void>;
  adminResendOtp: (challengeToken: string) => Promise<{ otpSentTo: string; expiresInSeconds: number }>;
  refreshAdminProfile: () => Promise<void>;
  adminLogout: () => Promise<void>;
  // Employee Auth (separate staff portal with email OTP verification)
  employeeUser: EmployeeAccount | null;
  employeeToken: string | null;
  employeeStartLogin: (
    email: string,
    password: string
  ) => Promise<{
    challengeToken: string;
    otpSentTo: string;
    expiresInSeconds: number;
    employeeName: string;
  }>;
  employeeVerifyOtp: (challengeToken: string, otp: string) => Promise<void>;
  employeeResendOtp: (challengeToken: string) => Promise<{ otpSentTo: string; expiresInSeconds: number }>;
  refreshEmployeeProfile: () => Promise<void>;
  employeeLogout: () => Promise<void>;
  // Website Editor-only live visual editing & CMS draft preview state (Developer only)
  editorQuickEdit: boolean;
  setEditorQuickEdit: (enabled: boolean) => void;
  editorSectionDrawer: string | null;
  openEditorSectionDrawer: (sectionId: string | null) => void;
  cmsPreviewMode: boolean;
  setCmsPreviewMode: (enabled: boolean) => void;
  // Live Database Catalog, Offers & CMS
  properties: Property[];
  developers: Developer[];
  testimonials: TestimonialItem[];
  faqs: FAQItem[];
  offers: OfferDiscount[];
  siteContent: SiteContent;
  membershipPlans: MembershipPlan[];
  refreshProperties: () => Promise<void>;
  refreshDevelopers: () => Promise<void>;
  refreshTestimonials: () => Promise<void>;
  refreshFaqs: () => Promise<void>;
  refreshOffers: () => Promise<void>;
  refreshSiteContent: (previewDraft?: boolean) => Promise<void>;
  refreshMembershipPlans: () => Promise<void>;
  // Legacy alias kept for full compatibility
  demoUser: DemoUser | null;
  signInDemo: (user: Omit<DemoUser, 'signedInAt'>) => void;
  signOutDemo: () => void;
  // Global Modals & Popup Lifecycle
  enquiryModal: EnquiryModalConfig;
  openEnquiryModal: (opts?: Partial<Omit<EnquiryModalConfig, 'isOpen'>>) => void;
  closeEnquiryModal: () => void;
  groupJoinModal: GroupJoinModalConfig;
  openGroupJoinModal: (
    preferredProject?: string,
    opts?: { pendingBrochureProperty?: Property | null }
  ) => void;
  closeGroupJoinModal: () => void;
  authModal: AuthModalConfig;
  openAuthModal: (mode?: 'signin' | 'signup' | 'get-started') => void;
  closeAuthModal: () => void;
  membershipPromoModal: MembershipPromoModalConfig;
  openMembershipPromoModal: (reason: 'welcome-5s' | 'post-auth') => void;
  closeMembershipPromoModal: () => void;
  lastCustomerAuthAt: number | null;
  clearLastCustomerAuth: () => void;
  // Membership Status & Orders (User Dashboard)
  isPremiumMember: boolean;
  membershipStatus: 'active' | 'pending' | 'none';
  userMemberships: MembershipPaymentOrder[];
  activeMembershipOrder: MembershipPaymentOrder | null;
  refreshMembershipStatus: (tokenOverride?: string) => Promise<void>;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [favorites, setFavorites] = useState<string[]>(() => storageService.getFavorites());
  const [authReady, setAuthReady] = useState(false);
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [adminUser, setAdminUser] = useState<{ email: string; name?: string } | null>(null);
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [employeeUser, setEmployeeUser] = useState<EmployeeAccount | null>(null);
  const [employeeToken, setEmployeeToken] = useState<string | null>(null);
  const [editorQuickEdit, setEditorQuickEdit] = useState(false);
  const [editorSectionDrawer, setEditorSectionDrawer] = useState<string | null>(null);
  const [cmsPreviewMode, setCmsPreviewMode] = useState(false);
  const [lastCustomerAuthAt, setLastCustomerAuthAt] = useState<number | null>(null);
  const [userMemberships, setUserMemberships] = useState<MembershipPaymentOrder[]>([]);

  const [properties, setProperties] = useState<Property[]>(SAMPLE_PROPERTIES);
  const [developers, setDevelopers] = useState<Developer[]>(DEVELOPER_PARTNERS);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>(DEFAULT_TESTIMONIALS);
  const [faqs, setFaqs] = useState<FAQItem[]>(FAQ_ITEMS);
  const [siteContent, setSiteContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT);
  const [membershipPlans, setMembershipPlans] = useState<MembershipPlan[]>(DEFAULT_PLANS);

  const [enquiryModal, setEnquiryModal] = useState<EnquiryModalConfig>({
    isOpen: false,
    projectInterest: '',
    type: 'enquiry',
    heading: 'Speak with an Advisory Expert',
  });

  const [groupJoinModal, setGroupJoinModal] = useState<GroupJoinModalConfig>({
    isOpen: false,
    preferredProject: '',
    pendingBrochureProperty: null,
  });

  const [authModal, setAuthModal] = useState<AuthModalConfig>({
    isOpen: false,
    mode: 'signin',
  });

  const [membershipPromoModal, setMembershipPromoModal] = useState<MembershipPromoModalConfig>({
    isOpen: false,
    reason: 'welcome-5s',
  });

  const refreshProperties = useCallback(async () => {
    try {
      const res = await fetch('/api/properties?full=true');
      if (res.ok) {
        const data = (await res.json()) as { properties?: Property[] };
        if (Array.isArray(data.properties) && data.properties.length > 0) {
          setProperties(data.properties);
        }
      }
    } catch {
      // Keep bundled catalog as resilient fallback
    }
  }, []);

  const refreshDevelopers = useCallback(async () => {
    try {
      const res = await fetch('/api/developers');
      if (res.ok) {
        const data = (await res.json()) as { ok?: boolean; developers?: Developer[] };
        if (data.ok && Array.isArray(data.developers) && data.developers.length > 0) {
          setDevelopers(data.developers);
        }
      }
    } catch {
      // Keep defaults on transient offline state
    }
  }, []);

  const refreshTestimonials = useCallback(async () => {
    try {
      const res = await fetch('/api/testimonials');
      if (res.ok) {
        const data = (await res.json()) as { ok?: boolean; testimonials?: TestimonialItem[] };
        if (data.ok && Array.isArray(data.testimonials)) {
          setTestimonials(data.testimonials);
        }
      }
    } catch {
      // Keep defaults on transient offline state
    }
  }, []);

  const refreshFaqs = useCallback(async () => {
    try {
      const res = await fetch('/api/faqs');
      if (res.ok) {
        const data = (await res.json()) as { ok?: boolean; faqs?: FAQItem[] };
        if (data.ok && Array.isArray(data.faqs) && data.faqs.length > 0) {
          setFaqs(data.faqs);
        }
      }
    } catch {
      // Keep defaults on transient offline state
    }
  }, []);

  const refreshSiteContent = useCallback(
    async (previewDraft?: boolean) => {
      const usePreview = (previewDraft ?? cmsPreviewMode) && Boolean(adminToken);
      try {
        const res = await fetch(usePreview ? '/api/site-content?preview=draft' : '/api/site-content', {
          headers: usePreview && adminToken ? { Authorization: `Bearer ${adminToken}` } : undefined,
        });
        if (res.ok) {
          const data = (await res.json()) as { ok?: boolean; content?: SiteContent };
          if (data.ok && data.content) {
            setSiteContent(data.content);
          }
        }
      } catch {
        // Keep defaults on transient offline state
      }
    },
    [adminToken, cmsPreviewMode]
  );

  const refreshMembershipPlans = useCallback(async () => {
    try {
      const res = await fetch('/api/membership-plans');
      if (res.ok) {
        const data = (await res.json()) as { ok?: boolean; plans?: MembershipPlan[] };
        if (data.ok && Array.isArray(data.plans) && data.plans.length > 0) {
          setMembershipPlans(data.plans);
        }
      }
    } catch {
      // Keep default ₹1,100 plan as fallback
    }
  }, []);

  const refreshMembershipStatus = useCallback(
    async (tokenOverride?: string) => {
      const token = tokenOverride || authToken;
      if (!token) {
        setUserMemberships([]);
        return;
      }
      try {
        const res = await fetch('/api/auth/me', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) return;
        const data = (await res.json()) as {
          ok?: boolean;
          user?: AuthUser;
          memberships?: MembershipPaymentOrder[];
        };
        if (data.ok) {
          if (Array.isArray(data.memberships)) {
            setUserMemberships(data.memberships);
          }
          if (data.user) {
            setCurrentUser((prev) => (prev ? { ...prev, ...data.user } : data.user!));
          }
        }
      } catch {
        // Ignore transient network failures
      }
    },
    [authToken]
  );

  useEffect(() => {
    if (authToken) {
      void refreshMembershipStatus(authToken);
    } else {
      setUserMemberships([]);
    }
  }, [authToken, refreshMembershipStatus]);

  useEffect(() => {
    void testFirestoreConnection();
    void refreshProperties();
    void refreshDevelopers();
    void refreshTestimonials();
    void refreshFaqs();
    void refreshSiteContent();
    void refreshMembershipPlans();
    try {
      if (!sessionStorage.getItem('pgb_visit_recorded')) {
        sessionStorage.setItem('pgb_visit_recorded', '1');
        void fetch('/api/track-visitor', { method: 'POST' }).catch(() => {});
      }
    } catch {
      // Ignore storage error
    }
  }, [
    refreshProperties,
    refreshDevelopers,
    refreshTestimonials,
    refreshFaqs,
    refreshSiteContent,
    refreshMembershipPlans,
  ]);

  // Listen to Firebase Auth state for seamless Google Sign-In persistence
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      try {
        if (fbUser && fbUser.emailVerified && fbUser.email) {
          const idToken = await fbUser.getIdToken();
          const res = await fetch('/api/auth/firebase', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ idToken }),
          });
          if (res.ok) {
            const data = (await res.json()) as { token: string; user: AuthUser };
            setAuthToken(data.token);
            setCurrentUser(data.user);
            void syncFirebaseUserProfile({
              uid: fbUser.uid,
              fullName: data.user.fullName,
              email: data.user.email,
              phone: data.user.phone,
              city: data.user.city,
            });
          }
          // If this verified Google account is an authorized website editor, unlock Editor session
          const adminRes = await fetch('/api/admin/firebase-login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ idToken }),
          }).catch(() => null);
          if (adminRes && adminRes.ok) {
            const adminData = (await adminRes.json()) as {
              ok?: boolean;
              token?: string;
              admin?: { email: string; name?: string };
            };
            if (adminData.ok && adminData.token && adminData.admin) {
              setAdminToken(adminData.token);
              setAdminUser(adminData.admin);
            }
          }
        }
      } catch {
        // Ignore silent session restore failures
      } finally {
        setAuthReady(true);
      }
    });
    return unsubscribe;
  }, []);

  const toggleFavorite = useCallback((id: string) => {
    setFavorites(storageService.toggleFavorite(id));
  }, []);

  const signInWithPassword = useCallback(async (email: string, password: string) => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      token?: string;
      user?: AuthUser;
      error?: string;
    };
    if (!res.ok || !data.ok || !data.token || !data.user) {
      throw new Error(data.error || 'Invalid email or password.');
    }
    setAuthToken(data.token);
    setCurrentUser(data.user);
    if (!data.user.isPremiumMember && data.user.membershipStatus !== 'active') {
      setLastCustomerAuthAt(Date.now());
    }
  }, []);

  const signUpWithPassword = useCallback(
    async (input: {
      fullName: string;
      email: string;
      phone: string;
      city: string;
      password: string;
    }) => {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        token?: string;
        user?: AuthUser;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.token || !data.user) {
        throw new Error(data.error || 'Unable to create account.');
      }
      setAuthToken(data.token);
      setCurrentUser(data.user);
      if (!data.user.isPremiumMember && data.user.membershipStatus !== 'active') {
        setLastCustomerAuthAt(Date.now());
      }
    },
    []
  );

  const signInWithGoogle = useCallback(async () => {
    const credential = await signInWithPopup(auth, googleProvider);
    const idToken = await credential.user.getIdToken();
    const res = await fetch('/api/auth/firebase', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken }),
    });
    const data = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      token?: string;
      isNewUser?: boolean;
      user?: AuthUser;
      error?: string;
    };
    if (!res.ok || !data.ok || !data.token || !data.user) {
      throw new Error(data.error || 'Google sign-in failed.');
    }
    setAuthToken(data.token);
    setCurrentUser(data.user);
    if (!data.user.isPremiumMember && data.user.membershipStatus !== 'active') {
      setLastCustomerAuthAt(Date.now());
    }
    void syncFirebaseUserProfile({
      uid: credential.user.uid,
      fullName: data.user.fullName,
      email: data.user.email,
      phone: data.user.phone,
      city: data.user.city,
    });
    const adminRes = await fetch('/api/admin/firebase-login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken }),
    }).catch(() => null);
    if (adminRes && adminRes.ok) {
      const adminData = (await adminRes.json()) as {
        ok?: boolean;
        token?: string;
        admin?: { email: string; name?: string };
      };
      if (adminData.ok && adminData.token && adminData.admin) {
        setAdminToken(adminData.token);
        setAdminUser(adminData.admin);
      }
    }
  }, []);

  const signOutUser = useCallback(async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // ignore
    }
    if (auth.currentUser) {
      await signOut(auth).catch(() => {});
    }
    setAuthToken(null);
    setCurrentUser(null);
    setUserMemberships([]);
    setLastCustomerAuthAt(null);
    setAdminToken(null);
    setAdminUser(null);
    setEditorQuickEdit(false);
    setEditorSectionDrawer(null);
  }, []);

  const adminLoginWithPassword = useCallback(async (email: string, password: string) => {
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      token?: string;
      admin?: { email: string; name?: string };
      error?: string;
    };
    if (!res.ok || !data.ok || !data.token || !data.admin) {
      throw new Error(data.error || 'Invalid administrator credentials.');
    }
    setAdminToken(data.token);
    setAdminUser(data.admin);
  }, []);

  const adminSetupFirstRun = useCallback(async (email: string, password: string) => {
    const res = await fetch('/api/admin/setup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      token?: string;
      admin?: { email: string; name?: string };
      error?: string;
    };
    if (!res.ok || !data.ok || !data.token || !data.admin) {
      throw new Error(data.error || 'Unable to set up administrator account.');
    }
    setAdminToken(data.token);
    setAdminUser(data.admin);
  }, []);

  const adminLoginWithGoogle = useCallback(async () => {
    const credential = await signInWithPopup(auth, googleProvider);
    const idToken = await credential.user.getIdToken();
    const res = await fetch('/api/admin/firebase-login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken }),
    });
    const data = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      token?: string;
      admin?: { email: string; name?: string };
      error?: string;
    };
    if (!res.ok || !data.ok || !data.token || !data.admin) {
      throw new Error(data.error || 'Google account is not authorized for Admin access.');
    }
    setAdminToken(data.token);
    setAdminUser(data.admin);
  }, []);

  const adminLogout = useCallback(async () => {
    setAdminToken(null);
    setAdminUser(null);
    setEditorQuickEdit(false);
    setEditorSectionDrawer(null);
  }, []);

  const employeeStartLogin = useCallback(async (email: string, password: string) => {
    const res = await fetch('/api/employee/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      challengeToken?: string;
      otpSentTo?: string;
      expiresInSeconds?: number;
      employeeName?: string;
      error?: string;
    };
    if (!res.ok || !data.ok || !data.challengeToken) {
      throw new Error(data.error || 'Invalid employee credentials.');
    }
    return {
      challengeToken: data.challengeToken,
      otpSentTo: data.otpSentTo || 'info@propertygroupbuying.com',
      expiresInSeconds: data.expiresInSeconds || 600,
      employeeName: data.employeeName || 'Employee',
    };
  }, []);

  const employeeVerifyOtp = useCallback(async (challengeToken: string, otp: string) => {
    const res = await fetch('/api/employee/verify-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ challengeToken, otp }),
    });
    const data = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      token?: string;
      employee?: EmployeeAccount;
      error?: string;
    };
    if (!res.ok || !data.ok || !data.token || !data.employee) {
      throw new Error(data.error || 'Invalid or expired OTP.');
    }
    setEmployeeToken(data.token);
    setEmployeeUser(data.employee);
  }, []);

  const employeeResendOtp = useCallback(async (challengeToken: string) => {
    const res = await fetch('/api/employee/resend-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ challengeToken }),
    });
    const data = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      otpSentTo?: string;
      expiresInSeconds?: number;
      error?: string;
    };
    if (!res.ok || !data.ok) {
      throw new Error(data.error || 'Could not resend OTP.');
    }
    return {
      otpSentTo: data.otpSentTo || 'info@propertygroupbuying.com',
      expiresInSeconds: data.expiresInSeconds || 600,
    };
  }, []);

  const employeeLogout = useCallback(async () => {
    if (employeeToken) {
      try {
        await fetch('/api/employee/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${employeeToken}` },
        });
      } catch {
        // Ignore network errors on logout
      }
    }
    setEmployeeToken(null);
    setEmployeeUser(null);
  }, [employeeToken]);

  const refreshEmployeeProfile = useCallback(async () => {
    if (!employeeToken) return;
    try {
      const res = await fetch('/api/employee/me', {
        headers: { Authorization: `Bearer ${employeeToken}` },
      });
      if (res.status === 401 || res.status === 403) {
        setEmployeeToken(null);
        setEmployeeUser(null);
        return;
      }
      if (res.ok) {
        const data = (await res.json()) as { ok?: boolean; employee?: EmployeeAccount };
        if (data.ok && data.employee) {
          setEmployeeUser(data.employee);
        }
      }
    } catch {
      // Ignore transient refresh failures
    }
  }, [employeeToken]);

  const openEditorSectionDrawer = useCallback((sectionId: string | null) => {
    setEditorSectionDrawer(sectionId);
  }, []);

  // Legacy demoUser compatibility mapping
  const demoUser: DemoUser | null = currentUser
    ? {
        name: currentUser.fullName,
        email: currentUser.email,
        city: currentUser.city,
        signedInAt: currentUser.createdAt || new Date().toISOString(),
      }
    : null;

  const signInDemo = useCallback((user: Omit<DemoUser, 'signedInAt'>) => {
    setCurrentUser({
      id: `usr-${Date.now()}`,
      fullName: user.name,
      email: user.email,
      phone: '',
      city: user.city,
      authProvider: 'password',
      role: 'customer',
      createdAt: new Date().toISOString(),
    });
  }, []);

  const signOutDemo = useCallback(() => {
    void signOutUser();
  }, [signOutUser]);

  const openEnquiryModal = useCallback((opts?: Partial<Omit<EnquiryModalConfig, 'isOpen'>>) => {
    setEnquiryModal({
      isOpen: true,
      projectInterest: opts?.projectInterest || '',
      type: opts?.type || 'enquiry',
      heading:
        opts?.heading ||
        (opts?.type === 'site-visit'
          ? 'Schedule a Guided Site Visit'
          : opts?.type === 'callback'
            ? 'Request Advisory Callback'
            : 'Talk to a Group Buying Expert'),
    });
  }, []);

  const closeEnquiryModal = useCallback(
    () => setEnquiryModal((prev) => ({ ...prev, isOpen: false })),
    []
  );

  const openGroupJoinModal = useCallback(
    (preferredProject = '', opts?: { pendingBrochureProperty?: Property | null }) => {
      setGroupJoinModal({
        isOpen: true,
        preferredProject,
        pendingBrochureProperty: opts?.pendingBrochureProperty ?? null,
      });
    },
    []
  );

  const closeGroupJoinModal = useCallback(
    () => setGroupJoinModal((prev) => ({ ...prev, isOpen: false, pendingBrochureProperty: null })),
    []
  );

  const openAuthModal = useCallback((mode: 'signin' | 'signup' | 'get-started' = 'signin') => {
    setAuthModal({ isOpen: true, mode });
  }, []);

  const closeAuthModal = useCallback(
    () => setAuthModal((prev) => ({ ...prev, isOpen: false })),
    []
  );

  const openMembershipPromoModal = useCallback((reason: 'welcome-5s' | 'post-auth') => {
    setMembershipPromoModal({ isOpen: true, reason });
  }, []);

  const closeMembershipPromoModal = useCallback(
    () => setMembershipPromoModal((prev) => ({ ...prev, isOpen: false })),
    []
  );

  const clearLastCustomerAuth = useCallback(() => {
    setLastCustomerAuthAt(null);
  }, []);

  const activeMembershipOrder =
    userMemberships.find((m) => m.status === 'approved') || null;
  const isPremiumMember = Boolean(
    currentUser?.isPremiumMember ||
      currentUser?.membershipStatus === 'active' ||
      activeMembershipOrder
  );
  const membershipStatus: 'active' | 'pending' | 'none' = isPremiumMember
    ? 'active'
    : currentUser?.membershipStatus === 'pending' ||
        userMemberships.some((m) => m.status === 'pending')
      ? 'pending'
      : 'none';

  return (
    <AppContext.Provider
      value={{
        favorites,
        toggleFavorite,
        authReady,
        currentUser,
        authToken,
        signInWithPassword,
        signUpWithPassword,
        signInWithGoogle,
        signOutUser,
        adminUser,
        adminToken,
        adminLoginWithPassword,
        adminSetupFirstRun,
        adminLoginWithGoogle,
        adminLogout,
        employeeUser,
        employeeToken,
        employeeStartLogin,
        employeeVerifyOtp,
        employeeResendOtp,
        refreshEmployeeProfile,
        employeeLogout,
        editorQuickEdit,
        setEditorQuickEdit,
        editorSectionDrawer,
        openEditorSectionDrawer,
        cmsPreviewMode,
        setCmsPreviewMode,
        properties,
        developers,
        testimonials,
        faqs,
        siteContent,
        membershipPlans,
        refreshProperties,
        refreshDevelopers,
        refreshTestimonials,
        refreshFaqs,
        refreshSiteContent,
        refreshMembershipPlans,
        demoUser,
        signInDemo,
        signOutDemo,
        enquiryModal,
        openEnquiryModal,
        closeEnquiryModal,
        groupJoinModal,
        openGroupJoinModal,
        closeGroupJoinModal,
        authModal,
        openAuthModal,
        closeAuthModal,
        membershipPromoModal,
        openMembershipPromoModal,
        closeMembershipPromoModal,
        lastCustomerAuthAt,
        clearLastCustomerAuth,
        isPremiumMember,
        membershipStatus,
        userMemberships,
        activeMembershipOrder,
        refreshMembershipStatus,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppContext must be used inside AppProvider');
  return ctx;
}
