import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import { GoogleGenAI } from '@google/genai';
import nodemailer from 'nodemailer';
import QRCode from 'qrcode';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth as getAdminAuth } from 'firebase-admin/auth';
import type {
  CustomBuilderSection,
  CustomPageDefinition,
  CustomSectionItem,
  CustomSectionType,
  Developer,
  EmployeePermissions,
  FAQItem,
  FooterLayoutConfig,
  HeaderCustomLink,
  HeaderNavConfig,
  HomeSectionEntry,
  LeadFollowUpStage,
  OfferDiscount,
  PageBannerOverride,
  Property,
  PropertyListingStatus,
  PropertySegment,
  SeoPageMeta,
  SiteThemeConfig,
  TestimonialItem,
} from './src/types/index.ts';
import {
  MEMBERSHIP_CURRENCY,
  MEMBERSHIP_PRICE_INR,
  createHumanChallenge,
  createRateLimiter,
  escapeCsvCell,
  escapeHtml,
  isSafeMediaUrl,
  isValidEmail,
  isValidPhone,
  sanitizeCssColor,
  sanitizeMultilineText,
  sanitizeText,
  securityHeadersMiddleware,
  signGatewayOrderToken,
  signOtpChallengeToken,
  signSessionToken,
  stripHeaderBreaks,
  verifyGatewayOrderToken,
  verifyHumanChallenge,
  verifyOtpChallengeToken,
  verifyPasswordScrypt,
  verifySessionToken,
  type SignedSessionPayload,
} from './server/security.ts';
import {
  ADMIN_OTP_EMAIL,
  DEFAULT_FOOTER_CONFIG,
  DEFAULT_HEADER_CONFIG,
  DEFAULT_HOME_SECTION_ORDER,
  DEFAULT_THEME_CONFIG,
  DEVELOPER_LOCKED_EMAIL,
  MAX_ADMIN_ACCOUNTS,
  UPLOADS_MEDIA_DIR,
  UPLOADS_SCREENSHOTS_DIR,
  authenticatePasswordUser,
  bootstrapFirstAdminAccount,
  claimDeveloperCredentialOnce,
  createAdminAccountByDeveloper,
  createEmployeeAccount,
  createEmployeeOtpChallenge,
  createPortalOtpChallenge,
  deleteAdminAccount,
  deleteEmployeeAccount,
  deleteEmployeeOtpChallenge,
  deleteMembershipPlan,
  deletePortalOtpChallenge,
  deleteStoredDeveloper,
  deleteStoredFaq,
  deleteStoredOffer,
  deleteStoredProperty,
  deleteStoredTestimonial,
  deleteUploadedMediaFile,
  duplicateStoredProperty,
  ensureStorageDirs,
  findAdminById,
  findAdminByIdentifier,
  findDeveloperByIdentifier,
  findDuplicateLead,
  findDuplicateMembership,
  findEmployeeByEmail,
  findEmployeeById,
  findUserByEmail,
  getActivityLogs,
  getAdminAccountsSafe,
  getAllEmployeesSafe,
  getAllLeads,
  getAllMembershipOrders,
  getAllUsers,
  getCmsDraftAndVersions,
  getDeveloperCredentialRecord,
  getMembershipPlans,
  getPrivateSummaryMetrics,
  getSiteContent,
  getStoredDevelopers,
  getStoredFaqs,
  getStoredOffers,
  getStoredProperties,
  getStoredTestimonials,
  getUserLeads,
  getUserMembershipOrders,
  getUserMembershipSummary,
  hashIp,
  listUploadedMediaFiles,
  publishCmsContent,
  recordActivityLog,
  recordSecurityEvent,
  refreshEmployeeOtpChallenge,
  refreshPortalOtpChallenge,
  registerPasswordUser,
  restoreCmsVersion,
  reviewMembershipOrder,
  saveCmsDraftContent,
  saveLeadRecord,
  saveMembershipOrder,
  toSafeAdmin,
  toSafeDeveloper,
  toSafeEmployee,
  trackSiteVisitor,
  updateAdminAccount,
  updateDeveloperCredentials,
  updateEmployeeAccount,
  updateLeadFollowUpStatus,
  updateSiteContent,
  upsertFirebaseCustomer,
  upsertMembershipPlan,
  upsertStoredDeveloper,
  upsertStoredFaq,
  upsertStoredOffer,
  upsertStoredProperty,
  upsertStoredTestimonial,
  verifyAndActivateGatewayOrder,
  verifyEmployeeOtpChallenge,
  verifyPortalOtpChallenge,
  type StoredAdminAccount,
  type StoredDeveloperAccount,
  type StoredEmployeeAccount,
} from './server/store.ts';
import {
  resolveSafeUploadPath,
  uploadMediaFiles,
  uploadPaymentScreenshot,
} from './server/upload.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isDevMode = process.argv.includes('--dev') || process.env.NODE_ENV === 'development';

const ALLOWED_MODELS = new Set(['gemini-4-hydrogen', 'gemini-3.5-flash-lite']);

const chatRateLimit = createRateLimiter(15 * 60 * 1000, 25);
const leadRateLimit = createRateLimiter(15 * 60 * 1000, 12);
const authRateLimit = createRateLimiter(15 * 60 * 1000, 20);
const challengeRateLimit = createRateLimiter(5 * 60 * 1000, 40);

function getConfiguredFirebaseProjectId(): string | null {
  try {
    const configPath = path.resolve(__dirname, 'firebase-applet-config.json');
    if (!fs.existsSync(configPath)) return null;
    const raw = JSON.parse(fs.readFileSync(configPath, 'utf8')) as { projectId?: string };
    const projectId = raw?.projectId?.trim();
    if (!projectId || projectId === 'remixed-project-id') return null;
    return projectId;
  } catch {
    return null;
  }
}

async function verifyFirebaseToken(idToken: string) {
  const projectId = getConfiguredFirebaseProjectId();
  if (!projectId) {
    throw new Error('Firebase project is not provisioned yet.');
  }
  const firebaseAdminApp = getApps().length
    ? getApp()
    : initializeApp({ projectId });
  return getAdminAuth(firebaseAdminApp).verifyIdToken(idToken);
}

function extractBearerToken(req: Request): string {
  const header = req.headers.authorization || '';
  return header.startsWith('Bearer ') ? header.slice(7).trim() : '';
}

interface AuthedRequest extends Request {
  sessionUser?: SignedSessionPayload;
  employeeAccount?: StoredEmployeeAccount;
  adminAccount?: StoredAdminAccount;
  developerAccount?: StoredDeveloperAccount;
}

const EMPLOYEE_OTP_RECIPIENT =
  process.env.EMPLOYEE_OTP_EMAIL?.trim() || 'info@propertygroupbuying.com';

function requireCustomerOrAdmin(req: AuthedRequest, res: Response, next: NextFunction) {
  const token = extractBearerToken(req);
  const verified = verifySessionToken(token);
  if (!verified) {
    res.status(401).json({ ok: false, error: 'Authentication required.' });
    return;
  }
  req.sessionUser = verified;
  next();
}

function requireEmployee(req: AuthedRequest, res: Response, next: NextFunction) {
  const token = extractBearerToken(req);
  if (!token) {
    recordSecurityEvent('unauthorized_access', req.path, req.ip || 'unknown', 'Missing employee token');
    res.status(401).json({ ok: false, error: 'Employee authentication required.' });
    return;
  }

  const verified = verifySessionToken(token);
  if (!verified || verified.role !== 'employee') {
    recordSecurityEvent('unauthorized_access', req.path, req.ip || 'unknown', 'Invalid employee token');
    res.status(401).json({ ok: false, error: 'Invalid or expired employee session. Please log in again.' });
    return;
  }

  const employee = findEmployeeById(verified.sub);
  if (!employee) {
    recordSecurityEvent('unauthorized_access', req.path, req.ip || 'unknown', 'Employee account removed');
    res.status(401).json({ ok: false, error: 'Employee account is no longer active.' });
    return;
  }

  if (!employee.isActive) {
    recordSecurityEvent('unauthorized_access', req.path, req.ip || 'unknown', 'Disabled employee token');
    res.status(403).json({ ok: false, error: 'Your employee access has been disabled by Admin.' });
    return;
  }

  if ((employee.tokenVersion || 1) !== (verified.tokenVersion || 1)) {
    res.status(401).json({ ok: false, error: 'Employee session has expired. Please sign in with OTP again.' });
    return;
  }

  req.sessionUser = verified;
  req.employeeAccount = employee;
  next();
}

function requireEmployeePermission(permission: keyof EmployeePermissions) {
  return (req: AuthedRequest, res: Response, next: NextFunction) => {
    const employee = req.employeeAccount;
    if (!employee || !employee.permissions[permission]) {
      recordSecurityEvent(
        'unauthorized_access',
        req.path,
        req.ip || 'unknown',
        `Missing employee permission=${permission}`
      );
      res.status(403).json({
        ok: false,
        error: 'You do not have Admin permission for this action.',
      });
      return;
    }
    next();
  };
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction) {
  const token = extractBearerToken(req);
  if (!token) {
    recordSecurityEvent('unauthorized_access', req.path, req.ip || 'unknown', 'Missing admin token');
    res.status(401).json({ ok: false, error: 'Admin authentication required.' });
    return;
  }

  const verified = verifySessionToken(token);
  if (verified && verified.role === 'admin') {
    const admin = findAdminById(verified.sub);
    if (!admin) {
      res.status(401).json({ ok: false, error: 'Admin account is no longer active.' });
      return;
    }
    if (!admin.isActive) {
      res.status(403).json({ ok: false, error: 'This Admin account has been disabled by Developer.' });
      return;
    }
    if ((admin.tokenVersion || 1) !== (verified.tokenVersion || 1)) {
      res.status(401).json({ ok: false, error: 'Admin session expired. Please verify with OTP again.' });
      return;
    }
    req.sessionUser = verified;
    req.adminAccount = admin;
    next();
    return;
  }

  recordSecurityEvent('unauthorized_access', req.path, req.ip || 'unknown', 'Invalid or non-admin token');
  res.status(403).json({ ok: false, error: 'Authorized Admin privileges required.' });
}

function requireDeveloper(req: AuthedRequest, res: Response, next: NextFunction) {
  const token = extractBearerToken(req);
  if (!token) {
    recordSecurityEvent('unauthorized_access', req.path, req.ip || 'unknown', 'Missing developer token');
    res.status(401).json({ ok: false, error: 'Developer owner authentication required.' });
    return;
  }

  const verified = verifySessionToken(token);
  if (!verified || verified.role !== 'developer') {
    recordSecurityEvent('unauthorized_access', req.path, req.ip || 'unknown', 'Non-developer token blocked');
    res.status(403).json({ ok: false, error: 'Private Developer Owner access required.' });
    return;
  }

  if (verified.email.trim().toLowerCase() !== DEVELOPER_LOCKED_EMAIL) {
    recordSecurityEvent('unauthorized_access', req.path, req.ip || 'unknown', 'Developer email mismatch');
    res.status(403).json({ ok: false, error: 'Unauthorized Developer email.' });
    return;
  }

  const dev = getDeveloperCredentialRecord();
  if (!dev || dev.id !== verified.sub || (dev.tokenVersion || 1) !== (verified.tokenVersion || 1)) {
    res.status(401).json({ ok: false, error: 'Developer session expired. Please verify with OTP again.' });
    return;
  }

  req.sessionUser = verified;
  req.developerAccount = dev;
  next();
}

function buildPropertyCatalogContext(userQuery: string): {
  contextText: string;
  matchedListings: Array<{
    id: string;
    name: string;
    slug: string;
    location: string;
    city: string;
    categoryLabel: string;
    startingPriceLabel: string;
    availableInventory: string;
    groupSize: string;
  }>;
} {
  const liveProperties = getStoredProperties();
  const q = userQuery.toLowerCase();
  const tokens = q.split(/\s+/).filter((t) => t.length >= 3);

  const scored = liveProperties.map((prop) => {
    const haystack = [
      prop.name,
      prop.developerName,
      prop.city,
      prop.location,
      prop.categoryLabel,
      prop.propertyType,
      ...prop.configurations,
    ]
      .join(' ')
      .toLowerCase();

    let hits = 0;
    for (const token of tokens) {
      if (haystack.includes(token)) hits += 1;
    }
    return { prop, hits };
  });

  const matched = scored
    .filter((item) => item.hits > 0)
    .sort((a, b) => b.hits - a.hits)
    .slice(0, 4)
    .map((item) => item.prop);

  const summaryList = liveProperties
    .map(
      (p) =>
        `- ${p.name} (${p.developerName}) | Location: ${p.location}, ${p.city} | Stage: ${p.categoryLabel} | Config: ${p.propertyType} | Price*: ${p.startingPriceLabel} (List: ${p.developerListPriceLabel}) | Inventory: ${p.availableInventory} | Group: ${p.currentInterestedBuyers}/${p.groupSizeMax} buyers (min ${p.groupSizeMin}) | Status: ${p.possessionStatus}`
    )
    .join('\n');

  return {
    contextText: summaryList,
    matchedListings: matched.map((p) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      location: p.location,
      city: p.city,
      categoryLabel: p.categoryLabel,
      startingPriceLabel: p.startingPriceLabel,
      availableInventory: p.availableInventory,
      groupSize: `${p.currentInterestedBuyers}/${p.groupSizeMax} Buyers`,
    })),
  };
}

function buildSystemInstruction(catalogContext: string): string {
  return `You are the Property Group Buying AI Assistant ("Shared Dreams. Smart Ownership.").

Follow strict source separation and factual integrity in every response. Distinguish clearly between:
[A] Property Group Buying Verified Business Info:
- Platform Model: 3 to 7 like-minded homebuyers interested in the same residential project form a buyer circle to negotiate directly with developers for institutional pricing and transparent brokerage pass-back, while EVERY member buys and registers their own apartment independently.
- 5-Step Process: (1) Shortlist Project, (2) Express Interest & Site Visit, (3) Join Active Buyer Group (3–7 buyers), (4) Unlock Collective Negotiation / Brokerage Pass-Back, (5) Finalize Individual Purchase directly with the developer.
- Primary Locations Covered: Noida, Greater Noida, Yamuna Expressway, and Delhi.
- Services: Residential collective buying, Master Plan Due Diligence (sanctioned tower setbacks, high-tension line buffers, STP/WTP acoustic buffers, density metrics), Home Loan EMI Calculator (/emi-calculator, ₹1 Lac to ₹13 Cr), and Corporate Employee Circles (/corporate).
- Premium Group Joining Membership: ₹1,100 INR (one-time payment).
- Verified Office & Email: First floor, D-1/177, New Kondli Rd, Block D, Mayur Vihar Phase III, Kondli, New Delhi, Delhi, 110096 | Email: info@propertygroupbuying.com.

[B] Website Property Database (Primary Source of Truth for Platform Listings):
${catalogContext}

[C] Google Search Results (External Public Information):
- Use Google Search grounding ONLY for public Indian real estate market trends, UP-RERA / HRERA / Delhi RERA portals, property registration norms, stamp duty, laws, government authorities, infrastructure updates, and real estate news.
- NEVER let external search modify or override Property Group Buying's inventory, prices, or business details.
- Prefer official government/authority portals (rera.gov.in, up-rera.in, haryanarera.gov.in, noidaauthorityonline.in, yeida) and reputable publications.

[D] General Real Estate Explanations:
- For legal, RERA registration, financial, tax, or investment risk questions, clearly label general guidance and include a concise disclaimer to verify official RERA filings and consult qualified legal/financial advisors before booking.

Strict Anti-Hallucination Rules:
1. NEVER invent property availability, property prices, RERA registration numbers, government approvals, investment returns, legal permissions, or infrastructure completion dates.
2. If specific live RERA numbers, developer inventory, or unverified dates cannot be verified from [B] or [C], state that explicitly.
3. Structure answers cleanly with short labeled headings when combining sources (e.g., "From Website Property Database:", "From Public Market / Official Info:", "Disclaimer:"). Keep replies focused, helpful, and around 90–220 words unless detailed analysis is requested.`;
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function sendSmtpEmail(options: {
  to?: string;
  subject: string;
  replyTo?: string;
  text: string;
  html: string;
  attachments?: Array<{ filename: string; path: string }>;
}): Promise<{ sent: boolean; configured: boolean; error?: string }> {
  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.trim();
  const smtpHost = process.env.SMTP_HOST?.trim() || 'smtp.gmail.com';
  const smtpPort = Number(process.env.SMTP_PORT) || 465;
  const recipientEmail = stripHeaderBreaks(
    options.to || process.env.LEAD_NOTIFY_EMAIL?.trim() || 'jasronrealestate@gmail.com'
  );

  if (!smtpUser || !smtpPass) {
    return { sent: false, configured: false, error: 'SMTP credentials not configured.' };
  }

  const transporter = nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: smtpPort === 465,
    auth: { user: smtpUser, pass: smtpPass },
  });

  await transporter.sendMail({
    from: `"Property Group Buying · Jasron Real Estate" <${stripHeaderBreaks(smtpUser)}>`,
    to: recipientEmail,
    ...(options.replyTo ? { replyTo: stripHeaderBreaks(options.replyTo) } : {}),
    subject: stripHeaderBreaks(options.subject),
    text: options.text,
    html: options.html,
    ...(options.attachments?.length ? { attachments: options.attachments } : {}),
  });

  return { sent: true, configured: true };
}

async function sendWhatsAppCloudNotification(messageText: string): Promise<boolean> {
  const token = process.env.WHATSAPP_CLOUD_API_TOKEN?.trim();
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim();
  const recipient = (
    process.env.WHATSAPP_NOTIFY_TO?.trim() ||
    getSiteContent().whatsappNumber ||
    process.env.VITE_WHATSAPP_NUMBER ||
    ''
  ).replace(/\D/g, '');

  if (!token || !phoneNumberId || !recipient) {
    return false;
  }

  try {
    const res = await fetch(`https://graph.facebook.com/v20.0/${encodeURIComponent(phoneNumberId)}/messages`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: recipient,
        type: 'text',
        text: { body: messageText.slice(0, 1000) },
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

interface IncomingHistoryItem {
  role: 'user' | 'model';
  text: string;
}

async function createApp() {
  ensureStorageDirs();
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(securityHeadersMiddleware(!isDevMode));
  app.use(express.json({ limit: '512kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    const aiConfigured = Boolean(
      process.env.GEMINI_API_KEY?.trim() && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'
    );
    res.json({
      ok: true,
      service: 'property-group-buying',
      aiConfigured,
      googleSearchGroundingEnabled: aiConfigured,
      emailConfigured: Boolean(process.env.SMTP_USER?.trim() && process.env.SMTP_PASS?.trim()),
      membershipPriceInr: MEMBERSHIP_PRICE_INR,
      membershipCurrency: MEMBERSHIP_CURRENCY,
    });
  });

  // ---------- PUBLIC CATALOG, CMS & PLANS ----------

  app.get('/api/properties', (req: Request, res: Response) => {
    const full = req.query.full === 'true';
    const city = sanitizeText(req.query.city, 60).toLowerCase();
    const category = sanitizeText(req.query.category, 40).toLowerCase();
    const segment = sanitizeText(req.query.segment, 40).toLowerCase();
    const q = sanitizeText(req.query.q, 100).toLowerCase();

    const items = getStoredProperties().filter((p) => {
      if (p.isPublished === false) return false;
      if (city && p.city.toLowerCase() !== city) return false;
      if (category && p.category.toLowerCase() !== category) return false;
      if (segment && (p.segment || 'Residential').toLowerCase() !== segment) return false;
      if (
        q &&
        !`${p.name} ${p.location} ${p.developerName} ${p.propertyType} ${p.segment || 'Residential'}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });

    if (full) {
      res.json({ count: items.length, properties: items });
      return;
    }

    res.json({
      count: items.length,
      properties: items.map((p) => ({
        id: p.id,
        slug: p.slug,
        name: p.name,
        developerName: p.developerName,
        city: p.city,
        location: p.location,
        category: p.category,
        categoryLabel: p.categoryLabel,
        segment: p.segment || 'Residential',
        sizeLabel: p.sizeLabel || '',
        listingStatus: p.listingStatus || (p.isFeatured ? 'Featured' : 'Available'),
        isFeatured: Boolean(p.isFeatured || p.listingStatus === 'Featured'),
        isPublished: p.isPublished !== false,
        googleMapsUrl: p.googleMapsUrl || '',
        propertyType: p.propertyType,
        configurations: p.configurations,
        startingPriceCr: p.startingPriceCr,
        startingPriceLabel: p.startingPriceLabel,
        developerListPriceLabel: p.developerListPriceLabel,
        availableInventory: p.availableInventory,
        groupSizeMin: p.groupSizeMin,
        groupSizeMax: p.groupSizeMax,
        currentInterestedBuyers: p.currentInterestedBuyers,
        membershipFeeInr: MEMBERSHIP_PRICE_INR,
        possessionStatus: p.possessionStatus,
        isDemoData: p.isDemoData,
      })),
    });
  });

  app.get('/api/site-content', (req: Request, res: Response) => {
    if (req.query.preview === 'draft') {
      const token = extractBearerToken(req);
      const verified = verifySessionToken(token);
      if (
        verified &&
        verified.role === 'developer' &&
        verified.email.trim().toLowerCase() === DEVELOPER_LOCKED_EMAIL
      ) {
        const state = getCmsDraftAndVersions();
        res.json({ ok: true, content: state.draft, isDraftPreview: true });
        return;
      }
    }
    res.json({ ok: true, content: getSiteContent(), isDraftPreview: false });
  });

  app.get('/api/offers', (_req: Request, res: Response) => {
    const active = getStoredOffers().filter((o) => o.isActive);
    res.json({ ok: true, offers: active });
  });

  app.post('/api/track-visitor', (req: Request, res: Response) => {
    const visitors = trackSiteVisitor(hashIp(req.ip || 'unknown'));
    res.json({ ok: true, visitors });
  });

  app.get('/api/developers', (_req: Request, res: Response) => {
    res.json({ ok: true, developers: getStoredDevelopers() });
  });

  app.get('/api/testimonials', (_req: Request, res: Response) => {
    res.json({ ok: true, testimonials: getStoredTestimonials() });
  });

  app.post('/api/testimonials', (req: Request, res: Response) => {
    const ip = req.ip || 'unknown';
    if (!leadRateLimit(ip).allowed) {
      res.status(429).json({ ok: false, error: 'Too many submissions. Please try again later.' });
      return;
    }
    const body = req.body as Record<string, unknown>;
    const customerName = sanitizeText(body?.customerName, 120);
    const projectName = sanitizeText(body?.projectName, 140) || 'Verified Project';
    const city = sanitizeText(body?.city, 80) || 'Noida';
    const reviewText = sanitizeMultilineText(body?.reviewText, 800);
    const rating = Math.min(5, Math.max(1, Number(body?.rating) || 5));
    if (customerName.length < 2 || reviewText.length < 10) {
      res.status(400).json({ ok: false, error: 'Name and a brief review are required.' });
      return;
    }
    const initials = customerName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((s) => s[0]?.toUpperCase() || '')
      .join('');
    const saved = upsertStoredTestimonial({
      id: `test-${crypto.randomBytes(4).toString('hex')}`,
      customerName,
      initials: initials || 'PB',
      projectName,
      city,
      reviewText,
      rating,
      isPlaceholderTemplate: false,
      submittedAt: new Date().toISOString(),
    });
    res.status(201).json({ ok: true, testimonial: saved });
  });

  app.get('/api/faqs', (_req: Request, res: Response) => {
    res.json({ ok: true, faqs: getStoredFaqs() });
  });

  app.get('/api/membership-plans', (_req: Request, res: Response) => {
    const plans = getMembershipPlans().filter((p) => p.isActive);
    res.json({ ok: true, plans });
  });

  app.get('/api/upi-qr', async (req: Request, res: Response) => {
    try {
      const planId = sanitizeText(req.query.planId, 80);
      const plans = getMembershipPlans();
      const selectedPlan = plans.find((p) => p.id === planId && p.isActive) || plans[0];
      const content = getSiteContent();
      const upiId = content.upiId || 'jasronrealestate@okaxis';
      const upiName = content.upiName || 'Property Group Buying';
      const amount = selectedPlan?.priceInr ?? MEMBERSHIP_PRICE_INR;
      const upiUri = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(upiName)}&am=${amount.toFixed(2)}&cu=INR&tn=${encodeURIComponent(selectedPlan?.name || 'Membership')}`;

      const qrDataUrl = await QRCode.toDataURL(upiUri, {
        margin: 1,
        width: 240,
        color: { dark: '#21165C', light: '#FFFFFF' },
      });

      res.json({
        ok: true,
        upiId,
        upiName,
        upiQrUrl: content.upiQrUrl || '',
        upiUri,
        amountInr: amount,
        qrDataUrl,
      });
    } catch {
      res.status(500).json({ ok: false, error: 'Unable to generate UPI QR code.' });
    }
  });

  // Safe static media delivery for uploaded property images/videos and UPI QR image
  app.get('/api/media/:filename', (req: Request, res: Response) => {
    const resolved = resolveSafeUploadPath(UPLOADS_MEDIA_DIR, req.params.filename);
    if (!resolved) {
      res.status(404).json({ error: 'Media file not found.' });
      return;
    }
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.sendFile(resolved);
  });

  app.get('/api/security/challenge', (req: Request, res: Response) => {
    const ip = req.ip || 'unknown';
    const limit = challengeRateLimit(ip);
    if (!limit.allowed) {
      recordSecurityEvent('rate_limit_exceeded', '/api/security/challenge', ip, 'Challenge rate limit hit');
      res.status(429).json({ error: 'Too many verification requests. Please wait a moment.' });
      return;
    }
    res.json(createHumanChallenge());
  });

  // ---------- CUSTOMER AUTHENTICATION ----------

  app.post('/api/auth/register', (req: Request, res: Response) => {
    const ip = req.ip || 'unknown';
    const limit = authRateLimit(ip);
    if (!limit.allowed) {
      res.status(429).json({ ok: false, error: 'Too many authentication attempts. Please wait a few minutes.' });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const fullName = sanitizeText(body?.fullName, 120);
    const email = sanitizeText(body?.email, 160).toLowerCase();
    const phone = sanitizeText(body?.phone, 24);
    const city = sanitizeText(body?.city, 80) || 'Noida';
    const password = typeof body?.password === 'string' ? body.password : '';

    if (fullName.length < 2) {
      res.status(400).json({ ok: false, error: 'Please enter your full name.' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ ok: false, error: 'Please enter a valid email address.' });
      return;
    }
    if (!isValidPhone(phone)) {
      res.status(400).json({ ok: false, error: 'Please enter a valid 10-digit mobile number.' });
      return;
    }
    if (password.length < 6 || password.length > 128) {
      res.status(400).json({ ok: false, error: 'Password must be at least 6 characters.' });
      return;
    }

    try {
      const user = registerPasswordUser({ fullName, email, phone, city, password });
      const summary = getUserMembershipSummary(user.email, user.id);
      const token = signSessionToken({
        sub: user.id,
        email: user.email,
        name: user.fullName,
        role: 'customer',
      });
      res.status(201).json({
        ok: true,
        token,
        user: {
          id: user.id,
          fullName: user.fullName,
          email: user.email,
          phone: user.phone,
          city: user.city,
          authProvider: user.authProvider,
          role: 'customer',
          membershipStatus: summary.membershipStatus,
          isPremiumMember: summary.isPremiumMember,
          membershipOrderId: summary.activeOrder?.orderId || summary.latestOrder?.orderId,
          membershipActivatedAt: summary.activeOrder?.activatedAt || user.membershipActivatedAt,
          createdAt: user.createdAt,
        },
      });
    } catch (err) {
      if (err instanceof Error && err.message === 'EMAIL_EXISTS') {
        res.status(409).json({ ok: false, error: 'An account with this email already exists. Please sign in instead.' });
        return;
      }
      res.status(500).json({ ok: false, error: 'Unable to create account right now.' });
    }
  });

  app.post('/api/auth/login', (req: Request, res: Response) => {
    const ip = req.ip || 'unknown';
    const limit = authRateLimit(ip);
    if (!limit.allowed) {
      res.status(429).json({ ok: false, error: 'Too many login attempts. Please wait a few minutes.' });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const email = sanitizeText(body?.email, 160).toLowerCase();
    const password = typeof body?.password === 'string' ? body.password : '';

    if (!isValidEmail(email) || !password) {
      res.status(400).json({ ok: false, error: 'Email and password are required.' });
      return;
    }

    const user = authenticatePasswordUser(email, password);
    if (!user) {
      recordSecurityEvent('unauthorized_access', '/api/auth/login', ip, 'Invalid customer credentials');
      res.status(401).json({ ok: false, error: 'Invalid email or password.' });
      return;
    }

    const summary = getUserMembershipSummary(user.email, user.id);
    const token = signSessionToken({
      sub: user.id,
      email: user.email,
      name: user.fullName,
      role: 'customer',
    });

    res.json({
      ok: true,
      token,
      user: {
        id: user.id,
        uid: user.uid,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        city: user.city,
        authProvider: user.authProvider,
        role: 'customer',
        membershipStatus: summary.membershipStatus,
        isPremiumMember: summary.isPremiumMember,
        membershipOrderId: summary.activeOrder?.orderId || summary.latestOrder?.orderId,
        membershipActivatedAt: summary.activeOrder?.activatedAt || user.membershipActivatedAt,
        createdAt: user.createdAt,
      },
    });
  });

  app.post('/api/auth/firebase', async (req: Request, res: Response) => {
    const ip = req.ip || 'unknown';
    const limit = authRateLimit(ip);
    if (!limit.allowed) {
      res.status(429).json({ ok: false, error: 'Too many authentication attempts. Please try again shortly.' });
      return;
    }

    try {
      const body = req.body as { idToken?: unknown; city?: unknown; phone?: unknown };
      if (typeof body?.idToken !== 'string' || !body.idToken) {
        res.status(400).json({ ok: false, error: 'Firebase ID token is required.' });
        return;
      }

      const decoded = await verifyFirebaseToken(body.idToken);
      if (!decoded.email || decoded.email_verified !== true) {
        res.status(403).json({ ok: false, error: 'Please sign in with a verified Google email address.' });
        return;
      }

      const { user, isNewUser } = upsertFirebaseCustomer({
        uid: decoded.uid,
        fullName: sanitizeText(decoded.name || decoded.email.split('@')[0], 120),
        email: decoded.email,
        phone: sanitizeText(body.phone, 24),
        city: sanitizeText(body.city, 80) || 'Noida',
      });

      const summary = getUserMembershipSummary(user.email, user.id);
      const token = signSessionToken({
        sub: user.id,
        email: user.email,
        name: user.fullName,
        role: 'customer',
      });

      res.json({
        ok: true,
        token,
        isNewUser,
        user: {
          id: user.id,
          uid: user.uid,
          fullName: user.fullName,
          email: user.email,
          phone: user.phone,
          city: user.city,
          authProvider: 'google',
          role: 'customer',
          membershipStatus: summary.membershipStatus,
          isPremiumMember: summary.isPremiumMember,
          membershipOrderId: summary.activeOrder?.orderId || summary.latestOrder?.orderId,
          membershipActivatedAt: summary.activeOrder?.activatedAt || user.membershipActivatedAt,
          createdAt: user.createdAt,
        },
      });
    } catch {
      res.status(401).json({ ok: false, error: 'Could not verify Google authentication token.' });
    }
  });

  app.get('/api/auth/me', requireCustomerOrAdmin, (req: AuthedRequest, res: Response) => {
    const session = req.sessionUser!;
    const userRecord = session.email ? findUserByEmail(session.email) : null;
    const summary = getUserMembershipSummary(session.email, session.sub);
    const memberships = getUserMembershipOrders(session.email, session.sub).map(
      ({ screenshotFilename: _sf, ...safe }) => safe
    );
    const enquiries = getUserLeads(session.email, session.sub);

    res.json({
      ok: true,
      user: {
        id: session.sub,
        fullName: userRecord?.fullName || session.name,
        email: session.email,
        phone: userRecord?.phone || '',
        city: userRecord?.city || 'Noida',
        role: session.role,
        membershipStatus: summary.membershipStatus,
        isPremiumMember: summary.isPremiumMember,
        membershipOrderId: summary.activeOrder?.orderId || summary.latestOrder?.orderId,
        membershipActivatedAt: summary.activeOrder?.activatedAt || userRecord?.membershipActivatedAt,
      },
      membershipSummary: summary,
      memberships,
      enquiries,
    });
  });

  app.post('/api/auth/logout', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  // ---------- AI ASSISTANT ----------

  app.post('/api/chat', async (req: Request, res: Response) => {
    const ip = req.ip || 'unknown';
    try {
      const limit = chatRateLimit(ip);
      if (!limit.allowed) {
        recordSecurityEvent('rate_limit_exceeded', '/api/chat', ip, 'AI chat rate limit hit');
        res.status(429).json({
          error: 'Too many AI requests from your connection. Please wait a few minutes and try again.',
        });
        return;
      }

      const body = req.body as {
        message?: unknown;
        history?: unknown;
        mode?: unknown;
      };

      if (typeof body?.message !== 'string') {
        res.status(400).json({ error: 'Please provide a text message.' });
        return;
      }

      const trimmedMessage = sanitizeText(body.message, 2000);
      if (!trimmedMessage) {
        res.status(400).json({ error: 'Message cannot be empty.' });
        return;
      }

      const requestedModel =
        body.mode === 'quick' ? 'gemini-3.5-flash-lite' : 'gemini-4-hydrogen';
      const model = ALLOWED_MODELS.has(requestedModel) ? requestedModel : 'gemini-4-hydrogen';

      const sanitizedHistory: IncomingHistoryItem[] = [];
      if (Array.isArray(body.history)) {
        const recent = body.history.slice(-16);
        for (const item of recent) {
          if (
            item &&
            typeof item === 'object' &&
            ((item as { role?: unknown }).role === 'user' ||
              (item as { role?: unknown }).role === 'model') &&
            typeof (item as { text?: unknown }).text === 'string'
          ) {
            const text = sanitizeText((item as { text: string }).text, 4000);
            if (text.length > 0) {
              sanitizedHistory.push({
                role: (item as { role: 'user' | 'model' }).role,
                text,
              });
            }
          }
        }
      }

      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error:
            'AI assistant is awaiting a valid GEMINI_API_KEY environment configuration on the server.',
        });
        return;
      }

      const { contextText, matchedListings } = buildPropertyCatalogContext(trimmedMessage);
      const contents = [
        ...sanitizedHistory.map((turn) => ({
          role: turn.role,
          parts: [{ text: turn.text }],
        })),
        { role: 'user', parts: [{ text: trimmedMessage }] },
      ];

      const response = await ai.models.generateContent({
        model,
        contents,
        config: {
          systemInstruction: buildSystemInstruction(contextText),
          tools: [{ googleSearch: {} }],
        },
      });

      const reply = response.text?.trim();
      if (!reply) {
        res.status(502).json({
          error: 'The AI assistant returned an empty response. Please try rephrasing your question.',
        });
        return;
      }

      const rawChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
      const seenUrls = new Set<string>();
      const groundingSources: Array<{ title: string; uri: string; domain: string }> = [];

      if (Array.isArray(rawChunks)) {
        for (const chunk of rawChunks) {
          const uri = chunk?.web?.uri;
          if (typeof uri === 'string' && /^https?:\/\//i.test(uri) && !seenUrls.has(uri)) {
            seenUrls.add(uri);
            let domain = '';
            try {
              domain = new URL(uri).hostname.replace(/^www\./, '');
            } catch {
              domain = 'web';
            }
            groundingSources.push({
              title: sanitizeText(chunk?.web?.title || domain, 140) || domain,
              uri,
              domain,
            });
          }
        }
      }

      res.json({
        reply,
        model,
        retrievedAt: new Date().toISOString(),
        matchedListings,
        groundingSources: groundingSources.slice(0, 6),
      });
    } catch (err: unknown) {
      const status =
        typeof err === 'object' &&
        err !== null &&
        'status' in err &&
        typeof (err as { status: unknown }).status === 'number'
          ? (err as { status: number }).status
          : 500;
      const rawMessage = err instanceof Error ? err.message : 'Unexpected AI service error.';
      recordSecurityEvent('ai_quota_or_error', '/api/chat', ip, `status=${status}`);

      if (status === 403 || rawMessage.includes('PERMISSION_DENIED') || rawMessage.includes('API_KEY_INVALID')) {
        res.status(403).json({
          error:
            'Gemini API key was rejected or lacks permission. Please verify GEMINI_API_KEY in Settings > Secrets (or Hostinger Environment Variables).',
        });
        return;
      }
      if (status === 429 || rawMessage.includes('RESOURCE_EXHAUSTED')) {
        res.status(429).json({
          error: 'AI quota temporarily reached. Please try again shortly.',
        });
        return;
      }

      res.status(500).json({
        error: 'Unable to reach the AI advisor right now. Please try again in a moment.',
      });
    }
  });

  // ---------- LEADS & GROUP PROPERTY BUYING ENQUIRIES ----------

  app.post('/api/leads', async (req: Request, res: Response) => {
    const ip = req.ip || 'unknown';
    try {
      const limit = leadRateLimit(ip);
      if (!limit.allowed) {
        recordSecurityEvent('rate_limit_exceeded', '/api/leads', ip, 'Lead submission rate limit');
        res.status(429).json({
          ok: false,
          error: 'Too many submissions from your connection. Please wait a few minutes and try again.',
        });
        return;
      }

      const body = req.body as Record<string, unknown>;
      const honeypot = sanitizeText(body?.websiteUrl, 80);
      if (honeypot) {
        recordSecurityEvent('honeypot_triggered', '/api/leads', ip, 'Honeypot field filled');
        res.status(400).json({ ok: false, error: 'Unable to process submission.' });
        return;
      }

      const challengeToken = typeof body?.challengeToken === 'string' ? body.challengeToken : '';
      const challengeAnswer = sanitizeText(body?.challengeAnswer, 12);
      if (!verifyHumanChallenge(challengeToken, challengeAnswer)) {
        recordSecurityEvent('bot_challenge_failed', '/api/leads', ip, 'Failed human challenge');
        res.status(400).json({
          ok: false,
          error: 'Please complete the security check calculation accurately.',
        });
        return;
      }

      const consentAccepted = body?.consentAccepted === true;
      if (!consentAccepted) {
        res.status(400).json({
          ok: false,
          error: 'Please confirm consent for advisory follow-up before submitting.',
        });
        return;
      }

      const fullName = sanitizeText(body?.fullName, 120);
      const mobileNumber = sanitizeText(body?.mobileNumber, 24);
      const email = sanitizeText(body?.email, 160);
      const preferredLocation = sanitizeText(body?.preferredLocation, 80) || 'Noida';
      const propertyType = sanitizeText(body?.propertyType, 80) || 'Residential Apartment';
      const preferredProject = sanitizeText(body?.preferredProject, 160) || 'General Group Buying Advisory';
      const budget = sanitizeText(body?.budget, 80) || '₹2 Cr – ₹5 Cr';
      const purposeOfInvestment = sanitizeText(body?.purposeOfInvestment, 80) || 'Self-Use Home';
      const purchaseTimeline = sanitizeText(body?.purchaseTimeline, 80) || '3–6 Months';
      const groupBuyingInterest = body?.groupBuyingInterest !== false;
      const membershipInterest = body?.membershipInterest === true;
      const preferredContactMethod = sanitizeText(body?.preferredContactMethod, 40) || 'Phone Call';
      const additionalRequirements = sanitizeText(body?.additionalRequirements, 1000);
      const leadSource = sanitizeText(body?.leadSource, 60) || 'website-form';

      if (fullName.length < 2) {
        recordSecurityEvent('validation_error', '/api/leads', ip, 'Invalid fullName');
        res.status(400).json({ ok: false, error: 'Full name is required.' });
        return;
      }
      if (!isValidPhone(mobileNumber)) {
        recordSecurityEvent('validation_error', '/api/leads', ip, 'Invalid phone');
        res.status(400).json({ ok: false, error: 'Valid 10-digit mobile number is required.' });
        return;
      }
      if (email && !isValidEmail(email)) {
        recordSecurityEvent('validation_error', '/api/leads', ip, 'Invalid optional email');
        res.status(400).json({ ok: false, error: 'Please enter a valid email address.' });
        return;
      }

      const existing = findDuplicateLead(mobileNumber, email, preferredProject);
      if (existing) {
        recordSecurityEvent('duplicate_lead_blocked', '/api/leads', ip, `Duplicate of ${existing.leadId}`);
        res.status(409).json({
          ok: false,
          duplicate: true,
          existingLeadId: existing.leadId,
          error: `An active enquiry (${existing.leadId}) from these contact details was already registered recently. Our team will reach out shortly.`,
        });
        return;
      }

      const session = verifySessionToken(extractBearerToken(req));
      const saved = saveLeadRecord({
        ...(session?.sub ? { userId: session.sub } : {}),
        fullName,
        mobileNumber,
        email,
        preferredLocation,
        propertyType,
        preferredProject,
        budget,
        purposeOfInvestment,
        purchaseTimeline,
        groupBuyingInterest,
        membershipInterest,
        preferredContactMethod,
        additionalRequirements,
        leadSource,
        consentAccepted: true,
      });

      let emailSent = false;
      try {
        const emailResult = await sendSmtpEmail({
          subject: `New ${saved.qualificationStatus} Lead (${saved.leadId}): ${preferredProject} - ${fullName}`,
          replyTo: email || undefined,
          text: [
            `Lead ID: ${saved.leadId}`,
            `Qualification: ${saved.qualificationStatus}`,
            `Source: ${saved.leadSource}`,
            `Full Name: ${saved.fullName}`,
            `Mobile: ${saved.mobileNumber}`,
            `Email: ${saved.email || 'Not provided'}`,
            `Location: ${saved.preferredLocation}`,
            `Property Type: ${saved.propertyType}`,
            `Project Interest: ${saved.preferredProject}`,
            `Budget: ${saved.budget}`,
            `Purpose: ${saved.purposeOfInvestment}`,
            `Timeline: ${saved.purchaseTimeline}`,
            `Preferred Contact: ${saved.preferredContactMethod}`,
            `Investment / Requirement Details: ${saved.additionalRequirements || 'None'}`,
            `Created At: ${saved.createdAt}`,
          ].join('\n'),
          html: `
            <div style="font-family: Arial, sans-serif; color: #17162B; max-width: 640px; border: 1px solid #EAE8F2; border-radius: 12px; overflow: hidden;">
              <div style="background: linear-gradient(135deg, #21165C, #35208F); color: #ffffff; padding: 18px 22px;">
                <h2 style="margin: 0; font-size: 18px;">New Qualified Lead · ${escapeHtml(saved.qualificationStatus)}</h2>
                <p style="margin: 4px 0 0; font-size: 12px; opacity: 0.9;">Lead ID: ${escapeHtml(saved.leadId)} · Source: ${escapeHtml(saved.leadSource)}</p>
              </div>
              <div style="padding: 20px 22px; background: #ffffff;">
                <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
                  <tr><td style="padding: 6px 0; font-weight: bold; width: 40%;">Full Name</td><td>${escapeHtml(saved.fullName)}</td></tr>
                  <tr><td style="padding: 6px 0; font-weight: bold;">Mobile Number</td><td>${escapeHtml(saved.mobileNumber)}</td></tr>
                  <tr><td style="padding: 6px 0; font-weight: bold;">Email</td><td>${escapeHtml(saved.email || 'Not provided')}</td></tr>
                  <tr><td style="padding: 6px 0; font-weight: bold;">Preferred Location</td><td>${escapeHtml(saved.preferredLocation)}</td></tr>
                  <tr><td style="padding: 6px 0; font-weight: bold;">Property Type</td><td>${escapeHtml(saved.propertyType)}</td></tr>
                  <tr><td style="padding: 6px 0; font-weight: bold;">Project</td><td>${escapeHtml(saved.preferredProject)}</td></tr>
                  <tr><td style="padding: 6px 0; font-weight: bold;">Budget</td><td>${escapeHtml(saved.budget)}</td></tr>
                  <tr><td style="padding: 6px 0; font-weight: bold;">Purpose / Timeline</td><td>${escapeHtml(saved.purposeOfInvestment)} · ${escapeHtml(saved.purchaseTimeline)}</td></tr>
                  <tr><td style="padding: 6px 0; font-weight: bold;">Contact Method</td><td>${escapeHtml(saved.preferredContactMethod)}</td></tr>
                  <tr><td style="padding: 6px 0; font-weight: bold;">Investment Details</td><td>${escapeHtml(saved.additionalRequirements || 'None')}</td></tr>
                </table>
              </div>
            </div>
          `,
        });
        emailSent = emailResult.sent;
      } catch {
        emailSent = false;
      }

      res.status(201).json({
        ok: true,
        leadId: saved.leadId,
        qualificationStatus: saved.qualificationStatus,
        followUpStatus: saved.followUpStatus,
        emailSent,
        createdAt: saved.createdAt,
      });
    } catch {
      res.status(500).json({ ok: false, error: 'Unable to process your enquiry right now.' });
    }
  });

  // ---------- MEMBERSHIP UPI PAYMENT SUBMISSION ----------

  app.post(
    '/api/membership/submit-payment',
    (req: Request, res: Response, next: NextFunction) => {
      uploadPaymentScreenshot.single('screenshot')(req, res, (err: unknown) => {
        if (err) {
          const msg = err instanceof Error ? err.message : 'Invalid payment screenshot file.';
          res.status(400).json({ ok: false, error: msg });
          return;
        }
        next();
      });
    },
    async (req: Request, res: Response) => {
      const ip = req.ip || 'unknown';
      const uploadedFile = (req as Request & { file?: Express.Multer.File }).file;
      try {
        const limit = leadRateLimit(ip);
        if (!limit.allowed) {
          recordSecurityEvent('rate_limit_exceeded', '/api/membership/submit-payment', ip, 'Membership rate limit');
          res.status(429).json({ ok: false, error: 'Too many requests. Please wait a few minutes.' });
          return;
        }

        const body = req.body as Record<string, unknown>;
        const honeypot = sanitizeText(body?.websiteUrl, 80);
        if (honeypot) {
          recordSecurityEvent('honeypot_triggered', '/api/membership/submit-payment', ip, 'Honeypot triggered');
          res.status(400).json({ ok: false, error: 'Invalid submission.' });
          return;
        }

        const challengeToken = typeof body?.challengeToken === 'string' ? body.challengeToken : '';
        const challengeAnswer = sanitizeText(body?.challengeAnswer, 12);
        if (!verifyHumanChallenge(challengeToken, challengeAnswer)) {
          recordSecurityEvent('bot_challenge_failed', '/api/membership/submit-payment', ip, 'Failed challenge');
          res.status(400).json({ ok: false, error: 'Please answer the security check accurately.' });
          return;
        }

        const consentAccepted = body?.consentAccepted === true || body?.consentAccepted === 'true';
        if (!consentAccepted) {
          res.status(400).json({ ok: false, error: 'Please accept terms and follow-up consent.' });
          return;
        }

        const planId = sanitizeText(body?.planId, 80) || 'plan-premium-1100';
        const plans = getMembershipPlans().filter((p) => p.isActive);
        const selectedPlan =
          plans.find((p) => p.id === planId) ||
          (planId === 'plan-premium-1000' ? plans.find((p) => p.isDefault) : undefined);
        if (!selectedPlan) {
          res.status(400).json({ ok: false, error: 'Selected membership plan is unavailable.' });
          return;
        }

        const submittedAmount = Number(body?.amountInr);
        if (submittedAmount !== selectedPlan.priceInr) {
          recordSecurityEvent(
            'amount_tampering_blocked',
            '/api/membership/submit-payment',
            ip,
            `Attempted amount=${String(body?.amountInr)} expected=${selectedPlan.priceInr}`
          );
          res.status(400).json({
            ok: false,
            error: `Membership fee must match the verified ₹${selectedPlan.priceInr.toLocaleString('en-IN')} INR plan price.`,
          });
          return;
        }

        const fullName = sanitizeText(body?.fullName, 120);
        const email = sanitizeText(body?.email, 160);
        const phone = sanitizeText(body?.phone, 24);
        const city = sanitizeText(body?.city, 60) || 'Noida';
        const transactionId = sanitizeText(body?.transactionId, 100);

        if (fullName.length < 2 || !isValidEmail(email) || !isValidPhone(phone)) {
          res.status(400).json({
            ok: false,
            error: 'Valid full name, email address, and 10-digit phone number are required.',
          });
          return;
        }

        if (transactionId.length < 4) {
          res.status(400).json({
            ok: false,
            error: 'Please enter a valid UPI Transaction ID / UTR reference number.',
          });
          return;
        }

        if (!uploadedFile) {
          res.status(400).json({
            ok: false,
            error: 'Please upload your UPI payment screenshot for verification.',
          });
          return;
        }

        const session = verifySessionToken(extractBearerToken(req));
        const order = saveMembershipOrder({
          ...(session?.sub ? { userId: session.sub } : {}),
          fullName,
          email,
          phone,
          city,
          planId: selectedPlan.id,
          planLabel: `${selectedPlan.name} (₹${selectedPlan.priceInr.toLocaleString('en-IN')} INR)`,
          amountInr: selectedPlan.priceInr,
          transactionId,
          screenshotFilename: uploadedFile.filename,
          consentAccepted: true,
        });

        saveLeadRecord({
          ...(session?.sub ? { userId: session.sub } : {}),
          fullName,
          mobileNumber: phone,
          email,
          preferredLocation: city,
          propertyType: selectedPlan.name,
          preferredProject: `${selectedPlan.name} (₹${selectedPlan.priceInr.toLocaleString('en-IN')} INR)`,
          budget: '₹2 Cr – ₹5 Cr',
          purposeOfInvestment: 'Group Buying Membership',
          purchaseTimeline: 'Immediate (0–3 Months)',
          groupBuyingInterest: true,
          membershipInterest: true,
          preferredContactMethod: 'WhatsApp',
          additionalRequirements: `Order ${order.orderId} · UTR/Txn ID: ${transactionId} · Screenshot attached`,
          leadSource: 'membership-upi-payment',
          consentAccepted: true,
        });

        const notifySummaryText = [
          `New Membership Payment Submitted (${order.orderId})`,
          `Plan: ${order.planLabel}`,
          `Amount: ₹${order.amountInr.toLocaleString('en-IN')} INR`,
          `Transaction ID / UTR: ${transactionId}`,
          `Customer Name: ${fullName}`,
          `Email: ${email}`,
          `Phone: ${phone}`,
          `City: ${city}`,
          `Status: Pending Manual Admin Verification`,
          `Submitted At: ${order.createdAt}`,
        ].join('\n');

        let emailSent = false;
        try {
          const mail = await sendSmtpEmail({
            subject: `UPI Membership Payment (${order.orderId}): ₹${order.amountInr.toLocaleString('en-IN')} INR - ${fullName}`,
            replyTo: email,
            text: notifySummaryText,
            html: `
              <div style="font-family: Arial, sans-serif; color: #17162B; max-width: 640px; border: 1px solid #EAE8F2; border-radius: 12px; overflow: hidden;">
                <div style="background: linear-gradient(135deg, #21165C, #35208F); color: #ffffff; padding: 18px 22px;">
                  <h2 style="margin: 0; font-size: 18px;">New Membership UPI Payment Verification</h2>
                  <p style="margin: 4px 0 0; font-size: 12px; opacity: 0.9;">Order ID: ${escapeHtml(order.orderId)} · Status: Pending Admin Review</p>
                </div>
                <div style="padding: 20px 22px; background: #ffffff;">
                  <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
                    <tr><td style="padding: 6px 0; font-weight: bold; width: 42%;">Membership Plan</td><td>${escapeHtml(order.planLabel)}</td></tr>
                    <tr><td style="padding: 6px 0; font-weight: bold;">Amount Paid</td><td>₹${order.amountInr.toLocaleString('en-IN')} INR</td></tr>
                    <tr><td style="padding: 6px 0; font-weight: bold;">UPI Transaction / UTR</td><td><strong>${escapeHtml(transactionId)}</strong></td></tr>
                    <tr><td style="padding: 6px 0; font-weight: bold;">Customer Name</td><td>${escapeHtml(fullName)}</td></tr>
                    <tr><td style="padding: 6px 0; font-weight: bold;">Email</td><td>${escapeHtml(email)}</td></tr>
                    <tr><td style="padding: 6px 0; font-weight: bold;">Phone</td><td>${escapeHtml(phone)}</td></tr>
                    <tr><td style="padding: 6px 0; font-weight: bold;">City</td><td>${escapeHtml(city)}</td></tr>
                  </table>
                  <p style="margin-top: 14px; font-size: 12px; color: #666579;">Payment screenshot is attached to this email and stored securely in your Admin Dashboard for approval or rejection.</p>
                </div>
              </div>
            `,
            attachments: [
              {
                filename: uploadedFile.filename,
                path: uploadedFile.path,
              },
            ],
          });
          emailSent = mail.sent;
        } catch {
          emailSent = false;
        }

        const whatsappAutoSent = await sendWhatsAppCloudNotification(notifySummaryText);
        const siteContent = getSiteContent();
        const whatsappTargetDigits = (
          siteContent.whatsappNumber ||
          process.env.VITE_WHATSAPP_NUMBER ||
          '910000000000'
        ).replace(/\D/g, '') || '910000000000';
        const whatsappNotifyUrl = `https://wa.me/${whatsappTargetDigits}?text=${encodeURIComponent(
          `Hello Property Group Buying, I have paid ₹${order.amountInr.toLocaleString('en-IN')} INR for ${selectedPlan.name}.\nOrder ID: ${order.orderId}\nUPI Transaction ID: ${transactionId}\nName: ${fullName}\nPhone: ${phone}\nEmail: ${email}`
        )}`;

        res.status(201).json({
          ok: true,
          orderId: order.orderId,
          planName: selectedPlan.name,
          amountInr: order.amountInr,
          currency: MEMBERSHIP_CURRENCY,
          transactionId,
          status: order.status,
          paymentStatus: order.paymentStatus,
          emailSent,
          whatsappAutoSent,
          whatsappNotifyUrl,
          createdAt: order.createdAt,
        });
      } catch {
        res.status(500).json({ ok: false, error: 'Unable to submit membership payment.' });
      }
    }
  );

  // Backwards-compatible JSON membership checkout route
  app.post('/api/membership', async (req: Request, res: Response) => {
    const ip = req.ip || 'unknown';
    try {
      const limit = leadRateLimit(ip);
      if (!limit.allowed) {
        recordSecurityEvent('rate_limit_exceeded', '/api/membership', ip, 'Membership rate limit');
        res.status(429).json({ ok: false, error: 'Too many requests. Please wait a few minutes.' });
        return;
      }

      const body = req.body as Record<string, unknown>;
      const honeypot = sanitizeText(body?.websiteUrl, 80);
      if (honeypot) {
        recordSecurityEvent('honeypot_triggered', '/api/membership', ip, 'Honeypot triggered');
        res.status(400).json({ ok: false, error: 'Invalid submission.' });
        return;
      }

      const challengeToken = typeof body?.challengeToken === 'string' ? body.challengeToken : '';
      const challengeAnswer = sanitizeText(body?.challengeAnswer, 12);
      if (!verifyHumanChallenge(challengeToken, challengeAnswer)) {
        recordSecurityEvent('bot_challenge_failed', '/api/membership', ip, 'Failed challenge');
        res.status(400).json({ ok: false, error: 'Please answer the security check accurately.' });
        return;
      }

      if (body?.consentAccepted !== true) {
        res.status(400).json({ ok: false, error: 'Please accept terms and follow-up consent.' });
        return;
      }

      const submittedAmount = Number(body?.amountInr);
      if (submittedAmount !== MEMBERSHIP_PRICE_INR) {
        recordSecurityEvent(
          'amount_tampering_blocked',
          '/api/membership',
          ip,
          `Attempted amount=${String(body?.amountInr)}`
        );
        res.status(400).json({
          ok: false,
          error: `Membership fee must match the verified ₹${MEMBERSHIP_PRICE_INR.toLocaleString('en-IN')} INR tier.`,
        });
        return;
      }

      const fullName = sanitizeText(body?.fullName, 120);
      const email = sanitizeText(body?.email, 160);
      const phone = sanitizeText(body?.phone, 24);
      const city = sanitizeText(body?.city, 60) || 'Noida';

      if (fullName.length < 2 || !isValidEmail(email) || !isValidPhone(phone)) {
        res.status(400).json({
          ok: false,
          error: 'Valid full name, email address, and 10-digit phone number are required.',
        });
        return;
      }

      const dup = findDuplicateMembership(phone, email);
      if (dup) {
        res.status(409).json({
          ok: false,
          duplicate: true,
          orderId: dup.orderId,
          error: `Membership registration ${dup.orderId} is already recorded for your contact details.`,
        });
        return;
      }

      const order = saveMembershipOrder({
        fullName,
        email,
        phone,
        city,
        consentAccepted: true,
      });

      saveLeadRecord({
        fullName,
        mobileNumber: phone,
        email,
        preferredLocation: city,
        propertyType: `Premium Membership (₹${MEMBERSHIP_PRICE_INR.toLocaleString('en-IN')} INR)`,
        preferredProject: 'Premium Group Joining Membership',
        budget: '₹2 Cr – ₹5 Cr',
        purposeOfInvestment: 'Group Buying Access',
        purchaseTimeline: 'Immediate (0–3 Months)',
        groupBuyingInterest: true,
        membershipInterest: true,
        preferredContactMethod: 'Phone Call',
        additionalRequirements: `Membership Checkout Order ${order.orderId} (₹${MEMBERSHIP_PRICE_INR} INR)`,
        leadSource: 'membership',
        consentAccepted: true,
      });

      let emailSent = false;
      try {
        const mail = await sendSmtpEmail({
          subject: `New ₹${MEMBERSHIP_PRICE_INR} INR Membership Registration: ${fullName} (${order.orderId})`,
          replyTo: email,
          text: `Order ID: ${order.orderId}\nAmount: ₹${MEMBERSHIP_PRICE_INR} INR\nName: ${fullName}\nEmail: ${email}\nPhone: ${phone}\nCity: ${city}\nDate: ${order.createdAt}`,
          html: `<p><strong>Order ID:</strong> ${escapeHtml(order.orderId)}</p><p><strong>Verified Amount:</strong> ₹${MEMBERSHIP_PRICE_INR.toLocaleString('en-IN')} INR</p><p><strong>Name:</strong> ${escapeHtml(fullName)}</p><p><strong>Email:</strong> ${escapeHtml(email)}</p><p><strong>Phone:</strong> ${escapeHtml(phone)}</p><p><strong>City:</strong> ${escapeHtml(city)}</p>`,
        });
        emailSent = mail.sent;
      } catch {
        emailSent = false;
      }

      res.status(201).json({
        ok: true,
        orderId: order.orderId,
        amountInr: MEMBERSHIP_PRICE_INR,
        currency: MEMBERSHIP_CURRENCY,
        paymentStatus: order.paymentStatus,
        emailSent,
        createdAt: order.createdAt,
      });
    } catch {
      res.status(500).json({ ok: false, error: 'Unable to process membership registration.' });
    }
  });

  // ---------- SECURE ONLINE PAYMENT GATEWAY (RAZORPAY + HMAC-VERIFIED INSTANT ACTIVATION) ----------

  app.post('/api/membership/gateway/create-order', async (req: Request, res: Response) => {
    const ip = req.ip || 'unknown';
    try {
      const limit = leadRateLimit(ip);
      if (!limit.allowed) {
        recordSecurityEvent('rate_limit_exceeded', '/api/membership/gateway/create-order', ip, 'Gateway create-order limit');
        res.status(429).json({ ok: false, error: 'Too many checkout requests. Please wait a few minutes.' });
        return;
      }

      const body = req.body as Record<string, unknown>;
      const honeypot = sanitizeText(body?.websiteUrl, 80);
      if (honeypot) {
        recordSecurityEvent('honeypot_triggered', '/api/membership/gateway/create-order', ip, 'Honeypot triggered');
        res.status(400).json({ ok: false, error: 'Invalid submission.' });
        return;
      }

      if (body?.consentAccepted !== true && body?.consentAccepted !== 'true') {
        res.status(400).json({ ok: false, error: 'Please accept terms and privacy consent to continue.' });
        return;
      }

      const planId = sanitizeText(body?.planId, 80) || 'plan-premium-1100';
      const plans = getMembershipPlans().filter((p) => p.isActive);
      const selectedPlan =
        plans.find((p) => p.id === planId) ||
        (planId === 'plan-premium-1000' ? plans.find((p) => p.isDefault) : undefined) ||
        plans.find((p) => p.isDefault) ||
        plans[0];

      if (!selectedPlan) {
        res.status(400).json({ ok: false, error: 'Selected membership plan is currently unavailable.' });
        return;
      }

      const fullName = sanitizeText(body?.fullName, 120);
      const email = sanitizeText(body?.email, 160).toLowerCase();
      const phone = sanitizeText(body?.phone, 24);
      const city = sanitizeText(body?.city, 60) || 'Noida';
      const rawChannel = sanitizeText(body?.paymentChannel, 40);
      const paymentChannel = ['UPI Instant', 'Card', 'NetBanking'].includes(rawChannel)
        ? rawChannel
        : 'UPI Instant';

      if (fullName.length < 2 || !isValidEmail(email) || !isValidPhone(phone)) {
        res.status(400).json({
          ok: false,
          error: 'Valid full name, email address, and 10-digit mobile number are required.',
        });
        return;
      }

      // Server-enforced authoritative pricing
      const authoritativeAmount = selectedPlan.priceInr;
      const session = verifySessionToken(extractBearerToken(req));
      const rzpKeyId = process.env.RAZORPAY_KEY_ID?.trim();
      const rzpKeySecret = process.env.RAZORPAY_KEY_SECRET?.trim();

      let mode: 'razorpay' | 'instant-gateway' = 'instant-gateway';
      let gatewayOrderId = `GW-ORD-${crypto.randomBytes(5).toString('hex').toUpperCase()}`;

      if (rzpKeyId && rzpKeySecret) {
        const authHeader = Buffer.from(`${rzpKeyId}:${rzpKeySecret}`).toString('base64');
        const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
          method: 'POST',
          headers: {
            Authorization: `Basic ${authHeader}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            amount: authoritativeAmount * 100,
            currency: MEMBERSHIP_CURRENCY,
            receipt: `pgb_${Date.now().toString(36)}`,
            notes: {
              planId: selectedPlan.id,
              planName: selectedPlan.name,
              customerEmail: email,
              city,
            },
          }),
        });

        if (!rzpRes.ok) {
          res.status(502).json({
            ok: false,
            error: 'Online payment gateway could not initialize the order. Please try again or use UPI QR payment.',
          });
          return;
        }
        const rzpData = (await rzpRes.json()) as { id?: string };
        if (!rzpData?.id) {
          res.status(502).json({ ok: false, error: 'Invalid response from payment gateway.' });
          return;
        }
        mode = 'razorpay';
        gatewayOrderId = rzpData.id;
      }

      const order = saveMembershipOrder({
        ...(session?.sub ? { userId: session.sub } : {}),
        fullName,
        email,
        phone,
        city,
        planId: selectedPlan.id,
        planLabel: `${selectedPlan.name} (₹${authoritativeAmount.toLocaleString('en-IN')} INR)`,
        amountInr: authoritativeAmount,
        paymentMethod: 'online_gateway',
        gatewayProvider: mode,
        gatewayOrderId,
        paymentChannel,
        consentAccepted: true,
      });

      const checkoutToken = signGatewayOrderToken({
        orderId: order.orderId,
        gatewayOrderId,
        planId: selectedPlan.id,
        amountInr: authoritativeAmount,
        email,
      });

      res.status(201).json({
        ok: true,
        mode,
        ...(mode === 'razorpay' ? { keyId: rzpKeyId, razorpayOrderId: gatewayOrderId } : {}),
        orderId: order.orderId,
        gatewayOrderId,
        paymentChannel,
        planId: selectedPlan.id,
        planName: selectedPlan.name,
        amountInr: authoritativeAmount,
        currency: MEMBERSHIP_CURRENCY,
        checkoutToken,
      });
    } catch {
      res.status(500).json({ ok: false, error: 'Unable to initialize online payment gateway.' });
    }
  });

  app.post('/api/membership/gateway/verify', async (req: Request, res: Response) => {
    const ip = req.ip || 'unknown';
    try {
      const limit = leadRateLimit(ip);
      if (!limit.allowed) {
        recordSecurityEvent('rate_limit_exceeded', '/api/membership/gateway/verify', ip, 'Gateway verify limit');
        res.status(429).json({ ok: false, error: 'Too many verification attempts. Please wait a moment.' });
        return;
      }

      const body = req.body as Record<string, unknown>;
      const checkoutToken = typeof body?.checkoutToken === 'string' ? body.checkoutToken : '';
      const verifiedToken = verifyGatewayOrderToken(checkoutToken);
      if (!verifiedToken) {
        recordSecurityEvent('unauthorized_access', '/api/membership/gateway/verify', ip, 'Invalid gateway checkout token');
        res.status(401).json({ ok: false, error: 'Payment session expired or invalid. Please initiate checkout again.' });
        return;
      }

      const existingOrder = getAllMembershipOrders().find((o) => o.orderId === verifiedToken.orderId);
      if (!existingOrder) {
        res.status(404).json({ ok: false, error: 'Membership order not found.' });
        return;
      }

      const session = verifySessionToken(extractBearerToken(req));
      if (existingOrder.status === 'approved') {
        const { screenshotFilename: _sf, ...safeOrder } = existingOrder;
        res.json({
          ok: true,
          activated: true,
          order: safeOrder,
          membershipSummary: getUserMembershipSummary(existingOrder.email, session?.sub || existingOrder.userId),
        });
        return;
      }

      let gatewayPaymentId = `PAY-${crypto.randomBytes(5).toString('hex').toUpperCase()}`;
      const provider = existingOrder.gatewayProvider || 'instant-gateway';

      if (provider === 'razorpay') {
        const rzpOrderId = sanitizeText(body?.razorpay_order_id, 120);
        const rzpPaymentId = sanitizeText(body?.razorpay_payment_id, 120);
        const rzpSignature = sanitizeText(body?.razorpay_signature, 200);
        const rzpKeySecret = process.env.RAZORPAY_KEY_SECRET?.trim() || '';

        if (!rzpOrderId || !rzpPaymentId || !rzpSignature || rzpOrderId !== verifiedToken.gatewayOrderId || !rzpKeySecret) {
          recordSecurityEvent('amount_tampering_blocked', '/api/membership/gateway/verify', ip, 'Missing or mismatched Razorpay fields');
          res.status(400).json({ ok: false, error: 'Unable to verify Razorpay payment signature.' });
          return;
        }

        const expectedSig = crypto
          .createHmac('sha256', rzpKeySecret)
          .update(`${rzpOrderId}|${rzpPaymentId}`)
          .digest('hex');

        const sigBuf = Buffer.from(rzpSignature, 'hex');
        const expBuf = Buffer.from(expectedSig, 'hex');
        if (sigBuf.length === 0 || sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
          recordSecurityEvent('amount_tampering_blocked', '/api/membership/gateway/verify', ip, 'Invalid Razorpay HMAC signature');
          res.status(403).json({ ok: false, error: 'Payment signature verification failed.' });
          return;
        }
        gatewayPaymentId = rzpPaymentId;
      } else {
        const submittedGatewayOrderId = sanitizeText(body?.gatewayOrderId, 120);
        if (submittedGatewayOrderId && submittedGatewayOrderId !== verifiedToken.gatewayOrderId) {
          recordSecurityEvent('amount_tampering_blocked', '/api/membership/gateway/verify', ip, 'Mismatched instant gateway order ID');
          res.status(400).json({ ok: false, error: 'Gateway order reference mismatch.' });
          return;
        }
      }

      const activatedOrder = verifyAndActivateGatewayOrder({
        orderId: verifiedToken.orderId,
        gatewayProvider: provider,
        gatewayOrderId: verifiedToken.gatewayOrderId,
        gatewayPaymentId,
        userId: session?.sub,
      });

      if (!activatedOrder) {
        res.status(500).json({ ok: false, error: 'Unable to activate membership.' });
        return;
      }

      saveLeadRecord({
        ...(session?.sub ? { userId: session.sub } : {}),
        fullName: activatedOrder.fullName,
        mobileNumber: activatedOrder.phone,
        email: activatedOrder.email,
        preferredLocation: activatedOrder.city,
        propertyType: activatedOrder.planLabel,
        preferredProject: activatedOrder.planLabel,
        budget: '₹2 Cr – ₹5 Cr',
        purposeOfInvestment: 'Group Buying Membership (Paid Online)',
        purchaseTimeline: 'Immediate (0–3 Months)',
        groupBuyingInterest: true,
        membershipInterest: true,
        preferredContactMethod: 'WhatsApp',
        additionalRequirements: `Order ${activatedOrder.orderId} · Payment ID: ${gatewayPaymentId} · Auto-Activated via ${provider}`,
        leadSource: 'membership-online-gateway',
        consentAccepted: true,
      });

      const summaryText = [
        `Premium Membership Auto-Activated (${activatedOrder.orderId})`,
        `Plan: ${activatedOrder.planLabel}`,
        `Amount Paid: ₹${activatedOrder.amountInr.toLocaleString('en-IN')} INR`,
        `Payment ID: ${gatewayPaymentId}`,
        `Gateway: ${provider} (${activatedOrder.paymentChannel || 'Online'})`,
        `Customer: ${activatedOrder.fullName} (${activatedOrder.email} / ${activatedOrder.phone})`,
        `Location: ${activatedOrder.city}`,
        `Activated At: ${activatedOrder.activatedAt}`,
      ].join('\n');

      try {
        await sendSmtpEmail({
          subject: `Membership Activated (${activatedOrder.orderId}): ₹${activatedOrder.amountInr.toLocaleString('en-IN')} INR - ${activatedOrder.fullName}`,
          replyTo: activatedOrder.email,
          text: summaryText,
          html: `<p><strong>Membership Auto-Activated!</strong></p><p>Order ID: ${escapeHtml(activatedOrder.orderId)}<br/>Plan: ${escapeHtml(activatedOrder.planLabel)}<br/>Amount: ₹${activatedOrder.amountInr.toLocaleString('en-IN')} INR<br/>Payment ID: ${escapeHtml(gatewayPaymentId)}<br/>Customer: ${escapeHtml(activatedOrder.fullName)} (${escapeHtml(activatedOrder.email)})<br/>City: ${escapeHtml(activatedOrder.city)}</p>`,
        });
        await sendSmtpEmail({
          to: activatedOrder.email,
          subject: `Welcome to Premium Group Joining Membership (${activatedOrder.orderId})`,
          text: `Hello ${activatedOrder.fullName},\n\nYour ₹${activatedOrder.amountInr.toLocaleString('en-IN')} INR Premium Membership is now ACTIVE.\nOrder ID: ${activatedOrder.orderId}\nPayment ID: ${gatewayPaymentId}\n\nLog into your Member Dashboard at any time to view your active membership status.\n\nRegards,\nProperty Group Buying`,
          html: `<p>Hello ${escapeHtml(activatedOrder.fullName)},</p><p>Your <strong>Premium Group Joining Membership (₹${activatedOrder.amountInr.toLocaleString('en-IN')} INR)</strong> is now <strong>ACTIVE</strong>.</p><p><strong>Order ID:</strong> ${escapeHtml(activatedOrder.orderId)}<br/><strong>Payment ID:</strong> ${escapeHtml(gatewayPaymentId)}</p><p>You can view your active status anytime in your Member Dashboard.</p>`,
        });
      } catch {
        // Non-fatal if SMTP is unconfigured
      }

      await sendWhatsAppCloudNotification(summaryText);

      const { screenshotFilename: _sf, ...safeOrder } = activatedOrder;
      res.json({
        ok: true,
        activated: true,
        order: safeOrder,
        membershipSummary: getUserMembershipSummary(activatedOrder.email, session?.sub || activatedOrder.userId),
      });
    } catch {
      res.status(500).json({ ok: false, error: 'Unable to verify online payment right now.' });
    }
  });

  // Preserved existing Property PDF Brochure Lead Notification endpoint
  app.post('/api/notify-lead', async (req: Request, res: Response) => {
    const ip = req.ip || 'unknown';
    try {
      const limit = leadRateLimit(ip);
      if (!limit.allowed) {
        recordSecurityEvent('rate_limit_exceeded', '/api/notify-lead', ip, 'PDF notify rate limit');
        res.status(429).json({
          sent: false,
          error: 'Too many submissions. Please wait a few minutes and try again.',
        });
        return;
      }

      const body = req.body as Record<string, unknown>;
      const fullName = sanitizeText(body?.fullName, 120);
      const mobileNumber = sanitizeText(body?.mobileNumber, 24);
      const email = sanitizeText(body?.email, 160);
      const preferredProject = sanitizeText(body?.preferredProject, 160);
      const budget = sanitizeText(body?.budget, 80);
      const preferredConfiguration = sanitizeText(body?.preferredConfiguration, 80);
      const propertyPdfName = sanitizeText(body?.propertyPdfName, 200);
      const rawSubmittedAt = sanitizeText(body?.submittedAt, 64);

      if (fullName.length < 2) {
        res.status(400).json({ sent: false, error: 'Full name is required.' });
        return;
      }
      if (!isValidPhone(mobileNumber)) {
        res.status(400).json({ sent: false, error: 'Valid mobile number is required.' });
        return;
      }
      if (!isValidEmail(email)) {
        res.status(400).json({ sent: false, error: 'Valid email address is required.' });
        return;
      }
      if (!preferredProject || !budget || !preferredConfiguration || !propertyPdfName) {
        res.status(400).json({
          sent: false,
          error: 'Project, budget, configuration, and PDF name are required.',
        });
        return;
      }

      let leadId = '';
      const existing = findDuplicateLead(mobileNumber, email, preferredProject);
      if (!existing) {
        const stored = saveLeadRecord({
          fullName,
          mobileNumber,
          email,
          preferredLocation: 'Noida',
          propertyType: preferredConfiguration,
          preferredProject,
          budget,
          purposeOfInvestment: 'Property Brochure & Group Buying',
          purchaseTimeline: '3–6 Months',
          groupBuyingInterest: true,
          membershipInterest: false,
          preferredContactMethod: 'Phone Call',
          additionalRequirements: `Requested Brochure PDF: ${propertyPdfName}`,
          leadSource: 'property-pdf-download',
          consentAccepted: true,
        });
        leadId = stored.leadId;
      } else {
        leadId = existing.leadId;
      }

      const parsedDate =
        rawSubmittedAt && !Number.isNaN(Date.parse(rawSubmittedAt))
          ? new Date(rawSubmittedAt)
          : new Date();
      const formattedIst = parsedDate.toLocaleString('en-IN', {
        timeZone: 'Asia/Kolkata',
        dateStyle: 'medium',
        timeStyle: 'medium',
      });
      const submittedAtDisplay = `${formattedIst} IST (${parsedDate.toISOString()})`;

      const textBody = [
        'New Property PDF Download Lead - Jasron Real Estate / Property Group Buying',
        '------------------------------------------------------------------------',
        `Lead ID: ${leadId}`,
        `Full Name: ${fullName}`,
        `Mobile Number: ${mobileNumber}`,
        `Email Address: ${email}`,
        `Preferred Project: ${preferredProject}`,
        `Budget Range: ${budget}`,
        `Preferred Configuration: ${preferredConfiguration}`,
        `Property / PDF Name: ${propertyPdfName}`,
        `Submission Date and Time: ${submittedAtDisplay}`,
      ].join('\n');

      const htmlBody = `
        <div style="font-family: Arial, sans-serif; color: #17162B; max-width: 640px; margin: 0 auto; border: 1px solid #EAE8F2; border-radius: 10px; overflow: hidden;">
          <div style="background: #21165C; color: #ffffff; padding: 18px 22px;">
            <h2 style="margin: 0; font-size: 18px;">New Property PDF Download Lead</h2>
            <p style="margin: 4px 0 0; font-size: 12px; opacity: 0.85;">Lead ID: ${escapeHtml(leadId)} · Existing Group Registration Form</p>
          </div>
          <div style="padding: 20px 22px; background: #ffffff;">
            <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
              <tr><td style="padding: 8px 0; font-weight: bold; width: 42%;">Full Name</td><td style="padding: 8px 0;">${escapeHtml(fullName)}</td></tr>
              <tr><td style="padding: 8px 0; font-weight: bold;">Mobile Number</td><td style="padding: 8px 0;">${escapeHtml(mobileNumber)}</td></tr>
              <tr><td style="padding: 8px 0; font-weight: bold;">Email Address</td><td style="padding: 8px 0;">${escapeHtml(email)}</td></tr>
              <tr><td style="padding: 8px 0; font-weight: bold;">Preferred Project</td><td style="padding: 8px 0;">${escapeHtml(preferredProject)}</td></tr>
              <tr><td style="padding: 8px 0; font-weight: bold;">Budget Range</td><td style="padding: 8px 0;">${escapeHtml(budget)}</td></tr>
              <tr><td style="padding: 8px 0; font-weight: bold;">Preferred Configuration</td><td style="padding: 8px 0;">${escapeHtml(preferredConfiguration)}</td></tr>
              <tr><td style="padding: 8px 0; font-weight: bold;">Property / PDF Name</td><td style="padding: 8px 0;">${escapeHtml(propertyPdfName)}</td></tr>
              <tr><td style="padding: 8px 0; font-weight: bold;">Submission Date &amp; Time</td><td style="padding: 8px 0;">${escapeHtml(submittedAtDisplay)}</td></tr>
            </table>
          </div>
        </div>
      `;

      const mailResult = await sendSmtpEmail({
        subject: `Property PDF Lead: ${propertyPdfName} - ${fullName}`,
        replyTo: email,
        text: textBody,
        html: htmlBody,
      });

      if (!mailResult.configured) {
        res.status(503).json({
          sent: false,
          configured: false,
          leadId,
          error: 'SMTP credentials (SMTP_USER / SMTP_PASS) are not configured on the server.',
        });
        return;
      }

      res.json({ sent: true, configured: true, leadId });
    } catch (err) {
      console.error('Failed to send lead email notification:', err);
      res.status(502).json({
        sent: false,
        configured: true,
        error: 'Unable to send email notification right now.',
      });
    }
  });

  // ---------- SHARED PORTAL OTP EMAIL HELPER (ADMIN & DEVELOPER) ----------

  const pendingDeveloperSetups = new Map<
    string,
    { username: string; fullName: string; password: string; expiresAt: number }
  >();
  const pendingAdminBootstraps = new Map<
    string,
    { username: string; email: string; fullName: string; password: string; expiresAt: number }
  >();

  async function dispatchPortalOtpEmail(params: {
    to: string;
    portalTitle: string;
    actorLabel: string;
    actorIdentifier: string;
    otp: string;
    ip: string;
  }): Promise<{ sent: boolean; configured: boolean; error?: string }> {
    const requestedAt = new Date().toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      dateStyle: 'medium',
      timeStyle: 'medium',
    });

    try {
      return await sendSmtpEmail({
        to: params.to,
        subject: `${params.portalTitle} OTP Verification: ${params.otp}`,
        text: [
          `Property Group Buying — ${params.portalTitle}`,
          '---------------------------------------------------------------',
          `Verification OTP: ${params.otp}`,
          'Valid For: 10 minutes (single use)',
          `Account: ${params.actorLabel} (${params.actorIdentifier})`,
          `Requested At: ${requestedAt} IST`,
          `Connection Hash: ${hashIp(params.ip)}`,
          '',
          'If you did not initiate this sign-in, ignore this email and review your security logs.',
        ].join('\n'),
        html: `
          <div style="font-family: Arial, sans-serif; color: #0f172a; max-width: 580px; border: 1px solid #e2e8f0; border-radius: 14px; overflow: hidden;">
            <div style="background: linear-gradient(135deg, #1a2744, #312e81); color: #ffffff; padding: 18px 22px;">
              <h2 style="margin: 0; font-size: 18px;">${escapeHtml(params.portalTitle)}</h2>
              <p style="margin: 4px 0 0; font-size: 12px; opacity: 0.9;">Property Group Buying · Verification Security</p>
            </div>
            <div style="padding: 22px; background: #ffffff;">
              <p style="margin: 0 0 12px; font-size: 14px; color: #334155;">
                A login or security verification request was initiated for <strong>${escapeHtml(params.actorLabel)}</strong> (${escapeHtml(params.actorIdentifier)}).
              </p>
              <div style="margin: 16px 0; padding: 16px; border-radius: 12px; background: #f8fafc; border: 1px solid #cbd5e1; text-align: center;">
                <div style="font-size: 11px; text-transform: uppercase; letter-spacing: 1px; color: #4338ca; font-weight: bold;">6-Digit Verification OTP</div>
                <div style="margin-top: 6px; font-family: monospace; font-size: 32px; font-weight: bold; letter-spacing: 6px; color: #0f172a;">${escapeHtml(params.otp)}</div>
                <div style="margin-top: 6px; font-size: 12px; color: #64748b;">Expires in 10 minutes · Single use only</div>
              </div>
              <p style="margin: 0; font-size: 12px; color: #64748b;">Requested Time: ${escapeHtml(requestedAt)} IST · Session Hash: ${escapeHtml(hashIp(params.ip))}</p>
            </div>
          </div>
        `,
      });
    } catch (err) {
      return {
        sent: false,
        configured: true,
        error: err instanceof Error ? err.message : 'SMTP delivery failed.',
      };
    }
  }

  // ---------- PRIVATE DEVELOPER OWNER AUTH (LOCKED TO krishuuuboss776@gmail.com) ----------

  app.get('/api/developer/status', (_req: Request, res: Response) => {
    const dev = getDeveloperCredentialRecord();
    res.json({
      ok: true,
      needsSetup: !dev,
      lockedEmail: DEVELOPER_LOCKED_EMAIL,
      claimedUsernameMasked: dev?.username ? `${dev.username.slice(0, 2)}***` : null,
    });
  });

  app.post('/api/developer/setup', async (req: Request, res: Response) => {
    const ip = req.ip || 'unknown';
    const limit = authRateLimit(ip);
    if (!limit.allowed) {
      res.status(429).json({ ok: false, error: 'Too many requests. Please wait a few minutes.' });
      return;
    }

    if (getDeveloperCredentialRecord()) {
      res.status(409).json({ ok: false, error: 'Developer owner account is already configured.' });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const email = sanitizeText(body?.email, 160).toLowerCase();
    const username = sanitizeText(body?.username, 60).toLowerCase().replace(/[^a-z0-9._-]/g, '');
    const fullName = sanitizeText(body?.fullName, 120) || 'Platform Owner';
    const password = typeof body?.password === 'string' ? body.password : '';

    if (email !== DEVELOPER_LOCKED_EMAIL) {
      recordSecurityEvent('unauthorized_access', '/api/developer/setup', ip, `Rejected developer email=${email}`);
      res.status(403).json({
        ok: false,
        error: `Developer access is locked exclusively to ${DEVELOPER_LOCKED_EMAIL}.`,
      });
      return;
    }
    if (username.length < 3) {
      res.status(400).json({ ok: false, error: 'Developer username must be at least 3 characters.' });
      return;
    }
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ ok: false, error: 'Password must be at least 8 characters long.' });
      return;
    }

    const pendingId = 'dev_pending_setup';
    const otp = String(crypto.randomInt(100000, 1000000));
    const challenge = createPortalOtpChallenge(pendingId, 'developer', otp, 10 * 60 * 1000);
    pendingDeveloperSetups.set(challenge.challengeId, {
      username,
      fullName,
      password,
      expiresAt: Date.now() + 10 * 60 * 1000,
    });

    const mailResult = await dispatchPortalOtpEmail({
      to: DEVELOPER_LOCKED_EMAIL,
      portalTitle: 'Developer Owner Setup OTP',
      actorLabel: fullName,
      actorIdentifier: `${username} (${DEVELOPER_LOCKED_EMAIL})`,
      otp,
      ip,
    });

    if (!mailResult.sent) {
      deletePortalOtpChallenge(challenge.challengeId);
      pendingDeveloperSetups.delete(challenge.challengeId);
      res.status(mailResult.configured ? 502 : 503).json({
        ok: false,
        error: mailResult.configured
          ? `Unable to deliver verification OTP email to ${DEVELOPER_LOCKED_EMAIL}.`
          : `Email OTP delivery to ${DEVELOPER_LOCKED_EMAIL} requires server SMTP configuration (SMTP_USER / SMTP_PASS).`,
      });
      return;
    }

    const challengeToken = signOtpChallengeToken({
      challengeId: challenge.challengeId,
      subjectId: pendingId,
      purpose: 'developer',
    });

    res.json({
      ok: true,
      otpRequired: true,
      isSetup: true,
      challengeToken,
      otpSentTo: DEVELOPER_LOCKED_EMAIL,
      expiresInSeconds: 600,
    });
  });

  app.post('/api/developer/login', async (req: Request, res: Response) => {
    const ip = req.ip || 'unknown';
    const limit = authRateLimit(ip);
    if (!limit.allowed) {
      recordSecurityEvent('rate_limit_exceeded', '/api/developer/login', ip, 'Developer login rate limit');
      res.status(429).json({ ok: false, error: 'Too many login attempts. Please wait a few minutes.' });
      return;
    }

    const dev = getDeveloperCredentialRecord();
    if (!dev) {
      res.status(403).json({ ok: false, needsSetup: true, error: 'Developer owner account needs initial setup.' });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const identifier = sanitizeText(body?.identifier || body?.email || body?.username, 160).toLowerCase();
    const password = typeof body?.password === 'string' ? body.password : '';

    const matched = findDeveloperByIdentifier(identifier);
    if (!matched || !password || !verifyPasswordScrypt(password, matched.passwordHash)) {
      recordActivityLog({
        actorRole: 'developer',
        actorEmail: DEVELOPER_LOCKED_EMAIL,
        actorName: 'Developer Login Attempt',
        action: 'Developer Login Failed',
        detail: `Invalid credentials submitted for identifier "${identifier || 'empty'}"`,
        status: 'failed',
      });
      recordSecurityEvent('unauthorized_access', '/api/developer/login', ip, 'Invalid developer credentials');
      res.status(401).json({ ok: false, error: 'Invalid developer username/email or password.' });
      return;
    }

    const otp = String(crypto.randomInt(100000, 1000000));
    const challenge = createPortalOtpChallenge(matched.id, 'developer', otp, 10 * 60 * 1000);
    const mailResult = await dispatchPortalOtpEmail({
      to: DEVELOPER_LOCKED_EMAIL,
      portalTitle: 'Developer Dashboard Login OTP',
      actorLabel: matched.fullName,
      actorIdentifier: `${matched.username} (${DEVELOPER_LOCKED_EMAIL})`,
      otp,
      ip,
    });

    if (!mailResult.sent) {
      deletePortalOtpChallenge(challenge.challengeId);
      res.status(mailResult.configured ? 502 : 503).json({
        ok: false,
        error: mailResult.configured
          ? `Unable to deliver verification OTP email to ${DEVELOPER_LOCKED_EMAIL}.`
          : `Email OTP delivery to ${DEVELOPER_LOCKED_EMAIL} requires server SMTP configuration (SMTP_USER / SMTP_PASS).`,
      });
      return;
    }

    const challengeToken = signOtpChallengeToken({
      challengeId: challenge.challengeId,
      subjectId: matched.id,
      purpose: 'developer',
    });

    res.json({
      ok: true,
      otpRequired: true,
      challengeToken,
      otpSentTo: DEVELOPER_LOCKED_EMAIL,
      expiresInSeconds: 600,
    });
  });

  app.post('/api/developer/resend-otp', async (req: Request, res: Response) => {
    const ip = req.ip || 'unknown';
    if (!authRateLimit(ip).allowed) {
      res.status(429).json({ ok: false, error: 'Too many OTP requests. Please wait a few minutes.' });
      return;
    }
    const body = req.body as Record<string, unknown>;
    const challengeToken = typeof body?.challengeToken === 'string' ? body.challengeToken : '';
    const verifiedChallenge = verifyOtpChallengeToken(challengeToken, 'developer');
    if (!verifiedChallenge) {
      res.status(401).json({ ok: false, error: 'Developer OTP session expired. Please sign in again.' });
      return;
    }

    const otp = String(crypto.randomInt(100000, 1000000));
    const refreshed = refreshPortalOtpChallenge(
      verifiedChallenge.challengeId,
      verifiedChallenge.subjectId,
      'developer',
      otp,
      10 * 60 * 1000
    );
    if (!refreshed.ok) {
      const retryError = 'error' in refreshed ? refreshed.error : 'Unable to resend OTP.';
      res.status(429).json({ ok: false, error: retryError });
      return;
    }

    const dev = getDeveloperCredentialRecord();
    const mailResult = await dispatchPortalOtpEmail({
      to: DEVELOPER_LOCKED_EMAIL,
      portalTitle: 'Developer Dashboard OTP Resend',
      actorLabel: dev?.fullName || 'Platform Owner',
      actorIdentifier: DEVELOPER_LOCKED_EMAIL,
      otp,
      ip,
    });
    if (!mailResult.sent) {
      res.status(mailResult.configured ? 502 : 503).json({
        ok: false,
        error: `Unable to send OTP email to ${DEVELOPER_LOCKED_EMAIL}.`,
      });
      return;
    }

    res.json({ ok: true, otpSentTo: DEVELOPER_LOCKED_EMAIL, expiresInSeconds: 600 });
  });

  app.post('/api/developer/verify-otp', (req: Request, res: Response) => {
    const ip = req.ip || 'unknown';
    if (!authRateLimit(ip).allowed) {
      res.status(429).json({ ok: false, error: 'Too many OTP verification attempts.' });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const challengeToken = typeof body?.challengeToken === 'string' ? body.challengeToken : '';
    const otp = sanitizeText(body?.otp, 12);
    const verifiedChallenge = verifyOtpChallengeToken(challengeToken, 'developer');
    if (!verifiedChallenge) {
      res.status(401).json({ ok: false, error: 'Developer OTP session expired. Please sign in again.' });
      return;
    }

    const otpCheck = verifyPortalOtpChallenge(
      verifiedChallenge.challengeId,
      verifiedChallenge.subjectId,
      'developer',
      otp
    );
    if (!otpCheck.ok) {
      const errMsg = 'error' in otpCheck ? otpCheck.error : 'Invalid OTP.';
      recordSecurityEvent('unauthorized_access', '/api/developer/verify-otp', ip, errMsg);
      res.status(401).json({ ok: false, error: errMsg });
      return;
    }

    let dev: StoredDeveloperAccount | null = null;
    if (verifiedChallenge.subjectId === 'dev_pending_setup') {
      const pending = pendingDeveloperSetups.get(verifiedChallenge.challengeId);
      pendingDeveloperSetups.delete(verifiedChallenge.challengeId);
      if (!pending || Date.now() > pending.expiresAt || getDeveloperCredentialRecord()) {
        res.status(409).json({ ok: false, error: 'Developer setup window expired or already claimed.' });
        return;
      }
      dev = claimDeveloperCredentialOnce({
        username: pending.username,
        password: pending.password,
        fullName: pending.fullName,
      });
      recordActivityLog({
        actorRole: 'developer',
        actorEmail: DEVELOPER_LOCKED_EMAIL,
        actorName: dev.fullName,
        action: 'Developer Account Activated',
        detail: `Private developer owner account claimed for username "${dev.username}"`,
      });
    } else {
      dev = getDeveloperCredentialRecord();
      if (!dev || dev.id !== verifiedChallenge.subjectId) {
        res.status(401).json({ ok: false, error: 'Developer account unavailable.' });
        return;
      }
      dev =
        updateDeveloperCredentials({ lastLoginAt: new Date().toISOString() }) || dev;
      recordActivityLog({
        actorRole: 'developer',
        actorEmail: DEVELOPER_LOCKED_EMAIL,
        actorName: dev.fullName,
        action: 'Developer Login Verified',
        detail: `OTP verified via ${DEVELOPER_LOCKED_EMAIL}`,
      });
    }

    const token = signSessionToken(
      {
        sub: dev.id,
        email: DEVELOPER_LOCKED_EMAIL,
        name: dev.fullName,
        role: 'developer',
        tokenVersion: dev.tokenVersion || 1,
      },
      12 * 60 * 60 * 1000
    );

    res.json({ ok: true, token, developer: toSafeDeveloper(dev) });
  });

  app.get('/api/developer/me', requireDeveloper, (req: AuthedRequest, res: Response) => {
    res.json({ ok: true, developer: toSafeDeveloper(req.developerAccount!) });
  });

  app.post('/api/developer/logout', (req: AuthedRequest, res: Response) => {
    const token = extractBearerToken(req);
    const verified = verifySessionToken(token);
    if (
      verified &&
      verified.role === 'developer' &&
      verified.email.trim().toLowerCase() === DEVELOPER_LOCKED_EMAIL
    ) {
      updateDeveloperCredentials({ bumpTokenVersion: true });
    }
    res.json({ ok: true });
  });

  app.patch('/api/developer/credentials', requireDeveloper, (req: AuthedRequest, res: Response) => {
    const body = req.body as Record<string, unknown>;
    const currentPassword = typeof body?.currentPassword === 'string' ? body.currentPassword : '';
    const dev = req.developerAccount!;
    if (!currentPassword || !verifyPasswordScrypt(currentPassword, dev.passwordHash)) {
      res.status(401).json({ ok: false, error: 'Current developer password is incorrect.' });
      return;
    }
    if (
      typeof body?.email === 'string' &&
      body.email.trim().toLowerCase() !== DEVELOPER_LOCKED_EMAIL
    ) {
      res.status(403).json({
        ok: false,
        error: `Developer email is permanently locked to ${DEVELOPER_LOCKED_EMAIL} and cannot be changed.`,
      });
      return;
    }
    const username = typeof body?.username === 'string' ? sanitizeText(body.username, 60) : undefined;
    const fullName = typeof body?.fullName === 'string' ? sanitizeText(body.fullName, 120) : undefined;
    const newPassword = typeof body?.newPassword === 'string' ? body.newPassword : '';
    if (newPassword && (newPassword.length < 8 || newPassword.length > 128)) {
      res.status(400).json({ ok: false, error: 'New password must be between 8 and 128 characters.' });
      return;
    }

    const updated = updateDeveloperCredentials({
      ...(username && username.length >= 3 ? { username } : {}),
      ...(fullName && fullName.length >= 2 ? { fullName } : {}),
      ...(newPassword ? { newPassword } : {}),
    });
    if (!updated) {
      res.status(500).json({ ok: false, error: 'Unable to update developer credentials.' });
      return;
    }
    recordActivityLog({
      actorRole: 'developer',
      actorEmail: DEVELOPER_LOCKED_EMAIL,
      actorName: updated.fullName,
      action: 'Developer Credentials Updated',
      detail: newPassword ? 'Updated developer username/password' : 'Updated developer profile details',
    });
    const nextToken = signSessionToken(
      {
        sub: updated.id,
        email: DEVELOPER_LOCKED_EMAIL,
        name: updated.fullName,
        role: 'developer',
        tokenVersion: updated.tokenVersion,
      },
      12 * 60 * 60 * 1000
    );
    res.json({ ok: true, token: nextToken, developer: toSafeDeveloper(updated) });
  });

  // ---------- ADMIN AUTHENTICATION (1–2 PRE-AUTHORIZED ACCOUNTS, MANDATORY OTP TO jasronrealestate@gmail.com) ----------

  app.get('/api/admin/status', (_req: Request, res: Response) => {
    const admins = getAdminAccountsSafe();
    res.json({
      ok: true,
      needsSetup: admins.length === 0,
      adminCount: admins.length,
      maxAdmins: MAX_ADMIN_ACCOUNTS,
      otpRecipient: ADMIN_OTP_EMAIL,
    });
  });

  app.post('/api/admin/setup', async (req: Request, res: Response) => {
    const ip = req.ip || 'unknown';
    if (!authRateLimit(ip).allowed) {
      res.status(429).json({ ok: false, error: 'Too many requests. Please wait a few minutes.' });
      return;
    }
    const existing = getAdminAccountsSafe();
    if (existing.length > 0) {
      recordSecurityEvent('unauthorized_access', '/api/admin/setup', ip, 'Admin bootstrap blocked when admins exist');
      res.status(403).json({
        ok: false,
        error: 'Public Admin registration is disabled. Only the Developer Owner can add a second Admin (max 2).',
      });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const fullName = sanitizeText(body?.fullName, 120) || 'Primary Administrator';
    const username = sanitizeText(body?.username, 60).toLowerCase().replace(/[^a-z0-9._-]/g, '');
    const email = sanitizeText(body?.email, 160).toLowerCase();
    const password = typeof body?.password === 'string' ? body.password : '';

    if (!isValidEmail(email) || email === DEVELOPER_LOCKED_EMAIL) {
      res.status(400).json({ ok: false, error: 'Please enter a valid Admin email address.' });
      return;
    }
    if (username.length < 3) {
      res.status(400).json({ ok: false, error: 'Admin username must be at least 3 characters.' });
      return;
    }
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ ok: false, error: 'Admin password must be at least 8 characters long.' });
      return;
    }

    const pendingId = 'adm_pending_bootstrap';
    const otp = String(crypto.randomInt(100000, 1000000));
    const challenge = createPortalOtpChallenge(pendingId, 'admin', otp, 10 * 60 * 1000);
    pendingAdminBootstraps.set(challenge.challengeId, {
      username,
      email,
      fullName,
      password,
      expiresAt: Date.now() + 10 * 60 * 1000,
    });

    const mailResult = await dispatchPortalOtpEmail({
      to: ADMIN_OTP_EMAIL,
      portalTitle: 'Admin Account Activation OTP',
      actorLabel: fullName,
      actorIdentifier: `${username} (${email})`,
      otp,
      ip,
    });

    if (!mailResult.sent) {
      deletePortalOtpChallenge(challenge.challengeId);
      pendingAdminBootstraps.delete(challenge.challengeId);
      res.status(mailResult.configured ? 502 : 503).json({
        ok: false,
        error: mailResult.configured
          ? `Unable to deliver verification OTP email to ${ADMIN_OTP_EMAIL}.`
          : `Admin OTP delivery to ${ADMIN_OTP_EMAIL} requires server SMTP configuration (SMTP_USER / SMTP_PASS).`,
      });
      return;
    }

    const challengeToken = signOtpChallengeToken({
      challengeId: challenge.challengeId,
      subjectId: pendingId,
      purpose: 'admin',
    });

    res.json({
      ok: true,
      otpRequired: true,
      isSetup: true,
      challengeToken,
      otpSentTo: ADMIN_OTP_EMAIL,
      expiresInSeconds: 600,
      adminName: fullName,
    });
  });

  app.post('/api/admin/login', async (req: Request, res: Response) => {
    const ip = req.ip || 'unknown';
    const limit = authRateLimit(ip);
    if (!limit.allowed) {
      res.status(429).json({ ok: false, error: 'Too many admin login attempts. Please wait a few minutes.' });
      return;
    }

    const admins = getAdminAccountsSafe();
    if (admins.length === 0) {
      res.status(403).json({ ok: false, needsSetup: true, error: 'Primary Admin account is not activated yet.' });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const identifier = sanitizeText(body?.identifier || body?.email || body?.username, 160).toLowerCase();
    const password = typeof body?.password === 'string' ? body.password : '';

    const admin = findAdminByIdentifier(identifier);
    if (!admin || !password || !verifyPasswordScrypt(password, admin.passwordHash)) {
      recordActivityLog({
        actorRole: 'admin',
        actorEmail: identifier || 'unknown',
        actorName: 'Admin Login Attempt',
        action: 'Admin Login Failed',
        detail: `Invalid Admin username/email or password for "${identifier || 'empty'}"`,
        status: 'failed',
      });
      recordSecurityEvent('unauthorized_access', '/api/admin/login', ip, 'Invalid admin credentials');
      res.status(401).json({ ok: false, error: 'Invalid administrator username/email or password.' });
      return;
    }

    if (!admin.isActive) {
      recordSecurityEvent('unauthorized_access', '/api/admin/login', ip, 'Disabled admin login blocked');
      res.status(403).json({ ok: false, error: 'This Admin account has been disabled by the Developer Owner.' });
      return;
    }

    const otp = String(crypto.randomInt(100000, 1000000));
    const challenge = createPortalOtpChallenge(admin.id, 'admin', otp, 10 * 60 * 1000);
    const mailResult = await dispatchPortalOtpEmail({
      to: ADMIN_OTP_EMAIL,
      portalTitle: 'Admin Dashboard Login OTP',
      actorLabel: admin.fullName,
      actorIdentifier: `${admin.username} (${admin.email})`,
      otp,
      ip,
    });

    if (!mailResult.sent) {
      deletePortalOtpChallenge(challenge.challengeId);
      res.status(mailResult.configured ? 502 : 503).json({
        ok: false,
        error: mailResult.configured
          ? `Unable to deliver verification OTP email to ${ADMIN_OTP_EMAIL}.`
          : `Admin OTP delivery to ${ADMIN_OTP_EMAIL} requires server SMTP configuration (SMTP_USER / SMTP_PASS).`,
      });
      return;
    }

    const challengeToken = signOtpChallengeToken({
      challengeId: challenge.challengeId,
      subjectId: admin.id,
      purpose: 'admin',
    });

    res.json({
      ok: true,
      otpRequired: true,
      challengeToken,
      otpSentTo: ADMIN_OTP_EMAIL,
      expiresInSeconds: 600,
      adminName: admin.fullName,
    });
  });

  app.post('/api/admin/resend-otp', async (req: Request, res: Response) => {
    const ip = req.ip || 'unknown';
    if (!authRateLimit(ip).allowed) {
      res.status(429).json({ ok: false, error: 'Too many OTP requests. Please wait a few minutes.' });
      return;
    }
    const body = req.body as Record<string, unknown>;
    const challengeToken = typeof body?.challengeToken === 'string' ? body.challengeToken : '';
    const verifiedChallenge = verifyOtpChallengeToken(challengeToken, 'admin');
    if (!verifiedChallenge) {
      res.status(401).json({ ok: false, error: 'Admin OTP session expired. Please sign in again.' });
      return;
    }

    const admin =
      verifiedChallenge.subjectId === 'adm_pending_bootstrap'
        ? null
        : findAdminById(verifiedChallenge.subjectId);
    if (verifiedChallenge.subjectId !== 'adm_pending_bootstrap' && (!admin || !admin.isActive)) {
      res.status(403).json({ ok: false, error: 'Admin account is inactive or unavailable.' });
      return;
    }

    const otp = String(crypto.randomInt(100000, 1000000));
    const refreshed = refreshPortalOtpChallenge(
      verifiedChallenge.challengeId,
      verifiedChallenge.subjectId,
      'admin',
      otp,
      10 * 60 * 1000
    );
    if (!refreshed.ok) {
      const retryError = 'error' in refreshed ? refreshed.error : 'Unable to resend OTP.';
      res.status(429).json({ ok: false, error: retryError });
      return;
    }

    const mailResult = await dispatchPortalOtpEmail({
      to: ADMIN_OTP_EMAIL,
      portalTitle: 'Admin Dashboard OTP Resend',
      actorLabel: admin?.fullName || 'Primary Administrator',
      actorIdentifier: admin ? `${admin.username} (${admin.email})` : ADMIN_OTP_EMAIL,
      otp,
      ip,
    });
    if (!mailResult.sent) {
      res.status(mailResult.configured ? 502 : 503).json({
        ok: false,
        error: `Unable to send OTP email to ${ADMIN_OTP_EMAIL}.`,
      });
      return;
    }

    res.json({ ok: true, otpSentTo: ADMIN_OTP_EMAIL, expiresInSeconds: 600 });
  });

  app.post('/api/admin/verify-otp', (req: Request, res: Response) => {
    const ip = req.ip || 'unknown';
    if (!authRateLimit(ip).allowed) {
      res.status(429).json({ ok: false, error: 'Too many OTP verification attempts.' });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const challengeToken = typeof body?.challengeToken === 'string' ? body.challengeToken : '';
    const otp = sanitizeText(body?.otp, 12);
    const verifiedChallenge = verifyOtpChallengeToken(challengeToken, 'admin');
    if (!verifiedChallenge) {
      res.status(401).json({ ok: false, error: 'Admin OTP session expired. Please sign in again.' });
      return;
    }

    const otpCheck = verifyPortalOtpChallenge(
      verifiedChallenge.challengeId,
      verifiedChallenge.subjectId,
      'admin',
      otp
    );
    if (!otpCheck.ok) {
      const errMsg = 'error' in otpCheck ? otpCheck.error : 'Invalid OTP.';
      recordSecurityEvent('unauthorized_access', '/api/admin/verify-otp', ip, errMsg);
      res.status(401).json({ ok: false, error: errMsg });
      return;
    }

    let admin: StoredAdminAccount | null = null;
    if (verifiedChallenge.subjectId === 'adm_pending_bootstrap') {
      const pending = pendingAdminBootstraps.get(verifiedChallenge.challengeId);
      pendingAdminBootstraps.delete(verifiedChallenge.challengeId);
      if (!pending || Date.now() > pending.expiresAt || getAdminAccountsSafe().length > 0) {
        res.status(409).json({ ok: false, error: 'Admin bootstrap expired or already completed.' });
        return;
      }
      admin = bootstrapFirstAdminAccount({
        username: pending.username,
        email: pending.email,
        fullName: pending.fullName,
        password: pending.password,
      });
      recordActivityLog({
        actorRole: 'admin',
        actorEmail: admin.email,
        actorName: admin.fullName,
        action: 'Primary Admin Activated',
        detail: `First authorized Admin account activated (${admin.username}) via OTP to ${ADMIN_OTP_EMAIL}`,
      });
    } else {
      admin = findAdminById(verifiedChallenge.subjectId);
      if (!admin || !admin.isActive) {
        res.status(403).json({ ok: false, error: 'Admin account is disabled or unavailable.' });
        return;
      }
      admin =
        updateAdminAccount(admin.id, { lastLoginAt: new Date().toISOString() }) || admin;
      recordActivityLog({
        actorRole: 'admin',
        actorEmail: admin.email,
        actorName: admin.fullName,
        action: 'Admin Login Verified',
        detail: `Signed in with OTP sent to ${ADMIN_OTP_EMAIL}`,
      });
    }

    const token = signSessionToken(
      {
        sub: admin.id,
        email: admin.email,
        name: admin.fullName,
        role: 'admin',
        tokenVersion: admin.tokenVersion || 1,
      },
      12 * 60 * 60 * 1000
    );

    res.json({ ok: true, token, admin: toSafeAdmin(admin) });
  });

  app.get('/api/admin/me', requireAdmin, (req: AuthedRequest, res: Response) => {
    res.json({ ok: true, admin: toSafeAdmin(req.adminAccount!) });
  });

  app.post('/api/admin/logout', (req: AuthedRequest, res: Response) => {
    const token = extractBearerToken(req);
    const verified = verifySessionToken(token);
    if (verified && verified.role === 'admin') {
      updateAdminAccount(verified.sub, { bumpTokenVersion: true });
    }
    res.json({ ok: true });
  });

  app.get('/api/admin/overview', requireAdmin, (_req: AuthedRequest, res: Response) => {
    res.json(getPrivateSummaryMetrics());
  });

  // Admin Media Upload (Property images, videos & UPI QR image)
  app.post(
    '/api/admin/upload/media',
    requireAdmin,
    (req: Request, res: Response, next: NextFunction) => {
      uploadMediaFiles.array('files', 10)(req, res, (err: unknown) => {
        if (err) {
          const msg = err instanceof Error ? err.message : 'File upload failed.';
          res.status(400).json({ ok: false, error: msg });
          return;
        }
        next();
      });
    },
    (req: Request, res: Response) => {
      const files = (req as Request & { files?: Express.Multer.File[] }).files || [];
      if (files.length === 0) {
        res.status(400).json({ ok: false, error: 'Please select at least one image or video file.' });
        return;
      }
      const uploaded = files.map((file) => ({
        filename: file.filename,
        url: `/api/media/${file.filename}`,
        mimeType: file.mimetype,
        kind: file.mimetype.startsWith('video/') ? 'video' : 'image',
        size: file.size,
      }));
      res.status(201).json({ ok: true, files: uploaded });
    }
  );

  // Shared sanitization helpers for Admin and authorized Employee property mutations
  function buildNewPropertyFromBody(
    body: Partial<Property>
  ): { ok: true; property: Property } | { ok: false; error: string } {
    const name = sanitizeText(body?.name, 180);
    const developerName = sanitizeText(body?.developerName, 120);
    const city = sanitizeText(body?.city, 80) as Property['city'];
    const location = sanitizeText(body?.location, 160);

    if (name.length < 2 || developerName.length < 2 || !location) {
      return { ok: false, error: 'Project name, developer name, and location are required.' };
    }

    const validCities: Property['city'][] = ['Noida', 'Greater Noida', 'Yamuna Expressway', 'Delhi'];
    const safeCity = validCities.includes(city) ? city : 'Noida';
    const validCategories: Property['category'][] = ['ready-to-move', 'featured', 'pre-launch'];
    const safeCategory = validCategories.includes(body?.category as Property['category'])
      ? (body.category as Property['category'])
      : 'featured';
    const validSegments: PropertySegment[] = ['Residential', 'Commercial', 'Industrial'];
    const safeSegment: PropertySegment = validSegments.includes(body?.segment as PropertySegment)
      ? (body.segment as PropertySegment)
      : 'Residential';
    const validListingStatuses: PropertyListingStatus[] = ['Available', 'Sold', 'Featured'];
    const safeListingStatus: PropertyListingStatus = validListingStatuses.includes(
      body?.listingStatus as PropertyListingStatus
    )
      ? (body.listingStatus as PropertyListingStatus)
      : safeCategory === 'featured' || body?.isFeatured
        ? 'Featured'
        : 'Available';
    const googleMapsRaw = typeof body?.googleMapsUrl === 'string' ? body.googleMapsUrl.trim() : '';
    const googleMapsUrl = googleMapsRaw && isSafeMediaUrl(googleMapsRaw) ? googleMapsRaw : '';

    const categoryLabelMap: Record<Property['category'], string> = {
      'ready-to-move': 'Ready to Move',
      featured: 'Featured',
      'pre-launch': 'Pre Launch',
    };

    const slugBase =
      name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || `property-${Date.now()}`;
    const id = sanitizeText(body?.id, 80) || `prop-${slugBase}-${crypto.randomBytes(2).toString('hex')}`;
    const slug = sanitizeText(body?.slug, 140) || slugBase;

    const images = Array.isArray(body?.images)
      ? body.images.filter((u): u is string => typeof u === 'string' && isSafeMediaUrl(u)).slice(0, 20)
      : ['/src/assets/images/property_tower_facade_1796213402013.jpg'];
    const videos = Array.isArray(body?.videos)
      ? body.videos.filter((u): u is string => typeof u === 'string' && isSafeMediaUrl(u)).slice(0, 10)
      : [];
    const amenities = Array.isArray(body?.amenities)
      ? body.amenities.map((a) => sanitizeText(a, 120)).filter(Boolean).slice(0, 30)
      : ['Clubhouse', '24x7 Security', 'Landscaped Podium'];
    const configurations = Array.isArray(body?.configurations)
      ? body.configurations.map((c) => sanitizeText(c, 60)).filter(Boolean).slice(0, 10)
      : ['3 BHK', '4 BHK'];
    const masterPlanNotes = Array.isArray(body?.masterPlanNotes)
      ? body.masterPlanNotes.map((n) => sanitizeText(n, 240)).filter(Boolean).slice(0, 15)
      : ['RERA registration & sanctioned tower plan verified at onboarding.'];

    const startingPriceCr = Math.max(0.1, Number(body?.startingPriceCr) || 2.5);
    const property: Property = {
      id,
      slug,
      name,
      developerId:
        sanitizeText(body?.developerId, 60) || developerName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      developerName,
      city: safeCity,
      location,
      category: safeCategory,
      categoryLabel: sanitizeText(body?.categoryLabel, 60) || categoryLabelMap[safeCategory],
      segment: safeSegment,
      sizeLabel: sanitizeText(body?.sizeLabel, 80),
      listingStatus: safeListingStatus,
      isFeatured: Boolean(body?.isFeatured ?? safeListingStatus === 'Featured'),
      isPublished: body?.isPublished !== false,
      googleMapsUrl,
      propertyType: sanitizeText(body?.propertyType, 100) || configurations.join(' / '),
      configurations,
      startingPriceCr,
      startingPriceLabel:
        sanitizeText(body?.startingPriceLabel, 60) || `₹${startingPriceCr.toFixed(2)} Cr*`,
      developerListPriceLabel:
        sanitizeText(body?.developerListPriceLabel, 60) || `₹${(startingPriceCr * 1.1).toFixed(2)} Cr`,
      availableInventory: sanitizeText(body?.availableInventory, 80) || '5–8 Units Available',
      groupSizeMin: Math.max(2, Number(body?.groupSizeMin) || 3),
      groupSizeMax: Math.max(3, Number(body?.groupSizeMax) || 7),
      currentInterestedBuyers: Math.max(0, Number(body?.currentInterestedBuyers) || 1),
      groupBenefitSummary:
        sanitizeText(body?.groupBenefitSummary, 240) ||
        'Target 5–10% Collective Discount + 3–5% Cashback* (Subject to Developer Confirmation)',
      cashbackBenefit:
        sanitizeText(body?.cashbackBenefit, 180) || 'Up to 3–5% Cashback* via Brokerage Pass-Back',
      possessionStatus: sanitizeText(body?.possessionStatus, 120) || categoryLabelMap[safeCategory],
      reraNote:
        sanitizeText(body?.reraNote, 240) ||
        'Official UP-RERA / HRERA filing verified before unit allotment.',
      isDemoData: Boolean(body?.isDemoData),
      overview:
        sanitizeMultilineText(body?.overview, 2500) ||
        `${name} by ${developerName} in ${location}, ${safeCity}.`,
      amenities,
      floorPlans:
        Array.isArray(body?.floorPlans) && body.floorPlans.length > 0
          ? body.floorPlans
          : [
              {
                id: `${id}-fp-1`,
                label: `${configurations[0] || '3 BHK'} Residence`,
                areaSqFt: 2150,
                illustrativePrice:
                  sanitizeText(body?.startingPriceLabel, 60) || `₹${startingPriceCr.toFixed(2)} Cr*`,
                bedrooms: 3,
                bathrooms: 3,
              },
            ],
      images:
        images.length > 0 ? images : ['/src/assets/images/property_tower_facade_1796213402013.jpg'],
      videos,
      masterPlanNotes,
    };

    return { ok: true, property };
  }

  function applyPropertyUpdate(existing: Property, body: Partial<Property>): Property {
    const validCategories: Property['category'][] = ['ready-to-move', 'featured', 'pre-launch'];
    const category = validCategories.includes(body?.category as Property['category'])
      ? (body.category as Property['category'])
      : existing.category;
    const validSegments: PropertySegment[] = ['Residential', 'Commercial', 'Industrial'];
    const segment = validSegments.includes(body?.segment as PropertySegment)
      ? (body.segment as PropertySegment)
      : existing.segment || 'Residential';
    const validListingStatuses: PropertyListingStatus[] = ['Available', 'Sold', 'Featured'];
    const listingStatus = validListingStatuses.includes(body?.listingStatus as PropertyListingStatus)
      ? (body.listingStatus as PropertyListingStatus)
      : existing.listingStatus || (existing.isFeatured ? 'Featured' : 'Available');

    let googleMapsUrl = existing.googleMapsUrl || '';
    if (typeof body?.googleMapsUrl === 'string') {
      const trimmed = body.googleMapsUrl.trim();
      if (trimmed === '' || isSafeMediaUrl(trimmed)) {
        googleMapsUrl = trimmed;
      }
    }

    const categoryLabelMap: Record<Property['category'], string> = {
      'ready-to-move': 'Ready to Move',
      featured: 'Featured',
      'pre-launch': 'Pre Launch',
    };

    return {
      ...existing,
      name: sanitizeText(body?.name, 180) || existing.name,
      developerName: sanitizeText(body?.developerName, 120) || existing.developerName,
      city: (['Noida', 'Greater Noida', 'Yamuna Expressway', 'Delhi'].includes(String(body?.city))
        ? body.city
        : existing.city) as Property['city'],
      location: sanitizeText(body?.location, 160) || existing.location,
      category,
      categoryLabel: sanitizeText(body?.categoryLabel, 60) || categoryLabelMap[category],
      segment,
      sizeLabel:
        body?.sizeLabel !== undefined ? sanitizeText(body.sizeLabel, 80) : existing.sizeLabel || '',
      listingStatus,
      isFeatured:
        typeof body?.isFeatured === 'boolean' ? body.isFeatured : listingStatus === 'Featured',
      isPublished:
        typeof body?.isPublished === 'boolean' ? body.isPublished : existing.isPublished !== false,
      googleMapsUrl,
      propertyType: sanitizeText(body?.propertyType, 100) || existing.propertyType,
      configurations: Array.isArray(body?.configurations)
        ? body.configurations.map((c) => sanitizeText(c, 60)).filter(Boolean)
        : existing.configurations,
      startingPriceCr:
        typeof body?.startingPriceCr === 'number' && body.startingPriceCr > 0
          ? body.startingPriceCr
          : existing.startingPriceCr,
      startingPriceLabel: sanitizeText(body?.startingPriceLabel, 60) || existing.startingPriceLabel,
      developerListPriceLabel:
        sanitizeText(body?.developerListPriceLabel, 60) || existing.developerListPriceLabel,
      availableInventory: sanitizeText(body?.availableInventory, 80) || existing.availableInventory,
      groupSizeMin:
        typeof body?.groupSizeMin === 'number' ? Math.max(2, body.groupSizeMin) : existing.groupSizeMin,
      groupSizeMax:
        typeof body?.groupSizeMax === 'number' ? Math.max(3, body.groupSizeMax) : existing.groupSizeMax,
      currentInterestedBuyers:
        typeof body?.currentInterestedBuyers === 'number'
          ? Math.max(0, body.currentInterestedBuyers)
          : existing.currentInterestedBuyers,
      groupBenefitSummary:
        sanitizeText(body?.groupBenefitSummary, 240) || existing.groupBenefitSummary,
      cashbackBenefit: sanitizeText(body?.cashbackBenefit, 180) || existing.cashbackBenefit,
      possessionStatus: sanitizeText(body?.possessionStatus, 120) || existing.possessionStatus,
      reraNote: sanitizeText(body?.reraNote, 240) || existing.reraNote,
      overview: sanitizeMultilineText(body?.overview, 2500) || existing.overview,
      amenities: Array.isArray(body?.amenities)
        ? body.amenities.map((a) => sanitizeText(a, 120)).filter(Boolean)
        : existing.amenities,
      images: Array.isArray(body?.images)
        ? body.images.filter((u): u is string => typeof u === 'string' && isSafeMediaUrl(u))
        : existing.images,
      videos: Array.isArray(body?.videos)
        ? body.videos.filter((u): u is string => typeof u === 'string' && isSafeMediaUrl(u))
        : existing.videos || [],
      masterPlanNotes: Array.isArray(body?.masterPlanNotes)
        ? body.masterPlanNotes.map((n) => sanitizeText(n, 240)).filter(Boolean)
        : existing.masterPlanNotes,
    };
  }

  // Admin Property CRUD
  app.get('/api/admin/properties', requireAdmin, (_req: AuthedRequest, res: Response) => {
    res.json({ ok: true, properties: getStoredProperties() });
  });

  app.post('/api/admin/properties', requireAdmin, (req: AuthedRequest, res: Response) => {
    const built = buildNewPropertyFromBody(req.body as Partial<Property>);
    if (!built.ok) {
      res.status(400).json({ ok: false, error: built.error });
      return;
    }
    const saved = upsertStoredProperty(built.property);
    res.status(201).json({ ok: true, property: saved });
  });

  app.post('/api/admin/properties/:id/duplicate', requireAdmin, (req: AuthedRequest, res: Response) => {
    const duplicated = duplicateStoredProperty(req.params.id);
    if (!duplicated) {
      res.status(404).json({ ok: false, error: 'Property not found.' });
      return;
    }
    res.status(201).json({ ok: true, property: duplicated });
  });

  app.put('/api/admin/properties/:id', requireAdmin, (req: AuthedRequest, res: Response) => {
    const existingList = getStoredProperties();
    const existing = existingList.find((p) => p.id === req.params.id);
    if (!existing) {
      res.status(404).json({ ok: false, error: 'Property not found.' });
      return;
    }
    const updated = applyPropertyUpdate(existing, req.body as Partial<Property>);
    const saved = upsertStoredProperty(updated);
    res.json({ ok: true, property: saved });
  });

  app.delete('/api/admin/properties/:id', requireAdmin, (req: AuthedRequest, res: Response) => {
    const deleted = deleteStoredProperty(req.params.id);
    if (!deleted) {
      res.status(404).json({ ok: false, error: 'Property not found.' });
      return;
    }
    res.json({ ok: true });
  });

  // ---------- ADMIN EMPLOYEE MANAGEMENT ----------

  app.get('/api/admin/employees', requireAdmin, (_req: AuthedRequest, res: Response) => {
    res.json({ ok: true, employees: getAllEmployeesSafe() });
  });

  app.post('/api/admin/employees', requireAdmin, (req: AuthedRequest, res: Response) => {
    const body = req.body as Record<string, unknown>;
    const fullName = sanitizeText(body?.fullName, 120);
    const email = sanitizeText(body?.email, 160).toLowerCase();
    const designation = sanitizeText(body?.designation, 80) || 'Property Listing Specialist';
    const password = typeof body?.password === 'string' ? body.password : '';
    const isActive = body?.isActive !== false;
    const rawPerms = (body?.permissions || {}) as Record<string, unknown>;

    if (fullName.length < 2) {
      res.status(400).json({ ok: false, error: 'Employee full name is required.' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ ok: false, error: 'Please enter a valid employee email address.' });
      return;
    }
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({
        ok: false,
        error: 'Employee login password must be at least 8 characters long.',
      });
      return;
    }

    try {
      const created = createEmployeeAccount({
        fullName,
        email,
        password,
        designation,
        isActive,
        permissions: {
          canAddProperties: rawPerms.canAddProperties !== false,
          canEditProperties: rawPerms.canEditProperties !== false,
          canDeleteProperties: rawPerms.canDeleteProperties === true,
          canUploadMedia: rawPerms.canUploadMedia !== false,
        },
        createdBy: req.sessionUser?.email || 'Administrator',
      });
      res.status(201).json({ ok: true, employee: toSafeEmployee(created) });
    } catch (err) {
      if (err instanceof Error && err.message === 'EMPLOYEE_EMAIL_EXISTS') {
        res.status(409).json({
          ok: false,
          error: 'An employee account with this email already exists.',
        });
        return;
      }
      res.status(500).json({ ok: false, error: 'Unable to create employee account.' });
    }
  });

  app.patch('/api/admin/employees/:id', requireAdmin, (req: AuthedRequest, res: Response) => {
    const body = req.body as Record<string, unknown>;
    const fullName = typeof body?.fullName === 'string' ? sanitizeText(body.fullName, 120) : undefined;
    const designation =
      typeof body?.designation === 'string' ? sanitizeText(body.designation, 80) : undefined;
    const isActive = typeof body?.isActive === 'boolean' ? body.isActive : undefined;
    const newPassword = typeof body?.newPassword === 'string' ? body.newPassword : '';
    const rawPerms =
      body?.permissions && typeof body.permissions === 'object'
        ? (body.permissions as Record<string, unknown>)
        : undefined;

    if (fullName !== undefined && fullName.length < 2) {
      res.status(400).json({ ok: false, error: 'Employee name must be at least 2 characters.' });
      return;
    }
    if (newPassword && (newPassword.length < 8 || newPassword.length > 128)) {
      res.status(400).json({
        ok: false,
        error: 'New password must be between 8 and 128 characters.',
      });
      return;
    }

    const updated = updateEmployeeAccount(req.params.id, {
      ...(fullName ? { fullName } : {}),
      ...(designation !== undefined ? { designation } : {}),
      ...(typeof isActive === 'boolean' ? { isActive } : {}),
      ...(rawPerms
        ? {
            permissions: {
              ...(typeof rawPerms.canAddProperties === 'boolean'
                ? { canAddProperties: rawPerms.canAddProperties }
                : {}),
              ...(typeof rawPerms.canEditProperties === 'boolean'
                ? { canEditProperties: rawPerms.canEditProperties }
                : {}),
              ...(typeof rawPerms.canDeleteProperties === 'boolean'
                ? { canDeleteProperties: rawPerms.canDeleteProperties }
                : {}),
              ...(typeof rawPerms.canUploadMedia === 'boolean'
                ? { canUploadMedia: rawPerms.canUploadMedia }
                : {}),
            },
          }
        : {}),
      ...(newPassword ? { newPassword } : {}),
    });

    if (!updated) {
      res.status(404).json({ ok: false, error: 'Employee account not found.' });
      return;
    }
    res.json({ ok: true, employee: toSafeEmployee(updated) });
  });

  app.delete('/api/admin/employees/:id', requireAdmin, (req: AuthedRequest, res: Response) => {
    const deleted = deleteEmployeeAccount(req.params.id);
    if (!deleted) {
      res.status(404).json({ ok: false, error: 'Employee account not found.' });
      return;
    }
    res.json({ ok: true });
  });

  // ---------- EMPLOYEE AUTHENTICATION (REAL EMAIL OTP TO info@propertygroupbuying.com) ----------

  async function dispatchEmployeeOtpEmail(params: {
    employee: StoredEmployeeAccount;
    otp: string;
    ip: string;
  }): Promise<{ sent: boolean; configured: boolean; error?: string }> {
    const { employee, otp, ip } = params;
    const requestedAt = new Date().toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      dateStyle: 'medium',
      timeStyle: 'medium',
    });

    try {
      return await sendSmtpEmail({
        to: EMPLOYEE_OTP_RECIPIENT,
        subject: `Employee Login Verification OTP: ${otp} (${employee.fullName})`,
        text: [
          'Property Group Buying — Employee Portal Login OTP Verification',
          '---------------------------------------------------------------',
          `Verification OTP: ${otp}`,
          `Valid For: 10 minutes (single use)`,
          `Employee Name: ${employee.fullName}`,
          `Employee Email: ${employee.email}`,
          `Designation: ${employee.designation}`,
          `Requested At: ${requestedAt} IST`,
          `Connection Hash: ${hashIp(ip)}`,
          '',
          'Share this OTP only with the authorized employee signing into the Employee Dashboard.',
        ].join('\n'),
        html: `
          <div style="font-family: Arial, sans-serif; color: #17162B; max-width: 580px; border: 1px solid #EAE8F2; border-radius: 14px; overflow: hidden;">
            <div style="background: linear-gradient(135deg, #21165C, #35208F); color: #ffffff; padding: 18px 22px;">
              <h2 style="margin: 0; font-size: 18px;">Employee Dashboard Login Verification OTP</h2>
              <p style="margin: 4px 0 0; font-size: 12px; opacity: 0.9;">Property Group Buying · Staff Access Security</p>
            </div>
            <div style="padding: 22px; background: #ffffff;">
              <p style="margin: 0 0 12px; font-size: 14px; color: #44425B;">
                An authorized employee has submitted valid credentials and requested a login verification code:
              </p>
              <div style="margin: 16px 0; padding: 16px; border-radius: 12px; background: #F7F5FF; border: 1px solid #E6DFFF; text-align: center;">
                <div style="font-size: 11px; text-transform: uppercase; letter-spacing: 1px; color: #7048E8; font-weight: bold;">6-Digit Verification OTP</div>
                <div style="margin-top: 6px; font-family: monospace; font-size: 32px; font-weight: bold; letter-spacing: 6px; color: #21165C;">${escapeHtml(otp)}</div>
                <div style="margin-top: 6px; font-size: 12px; color: #666579;">Expires in 10 minutes · Single use only</div>
              </div>
              <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
                <tr><td style="padding: 6px 0; font-weight: bold; width: 38%;">Employee Name</td><td>${escapeHtml(employee.fullName)}</td></tr>
                <tr><td style="padding: 6px 0; font-weight: bold;">Employee Email</td><td>${escapeHtml(employee.email)}</td></tr>
                <tr><td style="padding: 6px 0; font-weight: bold;">Designation</td><td>${escapeHtml(employee.designation)}</td></tr>
                <tr><td style="padding: 6px 0; font-weight: bold;">Requested Time</td><td>${escapeHtml(requestedAt)} IST</td></tr>
              </table>
            </div>
          </div>
        `,
      });
    } catch (err) {
      return {
        sent: false,
        configured: true,
        error: err instanceof Error ? err.message : 'SMTP delivery failed.',
      };
    }
  }

  app.post('/api/employee/login', async (req: Request, res: Response) => {
    const ip = req.ip || 'unknown';
    const limit = authRateLimit(ip);
    if (!limit.allowed) {
      recordSecurityEvent('rate_limit_exceeded', '/api/employee/login', ip, 'Employee login rate limit');
      res.status(429).json({ ok: false, error: 'Too many login attempts. Please wait a few minutes.' });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const email = sanitizeText(body?.email, 160).toLowerCase();
    const password = typeof body?.password === 'string' ? body.password : '';

    if (!isValidEmail(email) || !password) {
      res.status(400).json({ ok: false, error: 'Employee email and password are required.' });
      return;
    }

    const employee = findEmployeeByEmail(email);
    if (!employee || !verifyPasswordScrypt(password, employee.passwordHash)) {
      recordSecurityEvent('unauthorized_access', '/api/employee/login', ip, 'Invalid employee credentials');
      res.status(401).json({ ok: false, error: 'Invalid employee email or password.' });
      return;
    }

    if (!employee.isActive) {
      recordSecurityEvent('unauthorized_access', '/api/employee/login', ip, 'Disabled employee login blocked');
      res.status(403).json({
        ok: false,
        error: 'This employee account is currently disabled. Contact your Administrator.',
      });
      return;
    }

    const otp = String(crypto.randomInt(100000, 1000000));
    const challenge = createEmployeeOtpChallenge(employee.id, otp, 10 * 60 * 1000);
    const mailResult = await dispatchEmployeeOtpEmail({ employee, otp, ip });

    if (!mailResult.sent) {
      deleteEmployeeOtpChallenge(challenge.challengeId);
      const statusCode = mailResult.configured ? 502 : 503;
      res.status(statusCode).json({
        ok: false,
        error: mailResult.configured
          ? `Unable to deliver verification OTP email to ${EMPLOYEE_OTP_RECIPIENT}. Please check server SMTP connectivity.`
          : `Email OTP delivery to ${EMPLOYEE_OTP_RECIPIENT} requires server SMTP configuration (SMTP_USER / SMTP_PASS).`,
      });
      return;
    }

    const challengeToken = signOtpChallengeToken({
      challengeId: challenge.challengeId,
      employeeId: employee.id,
    });

    res.json({
      ok: true,
      otpRequired: true,
      challengeToken,
      otpSentTo: EMPLOYEE_OTP_RECIPIENT,
      expiresInSeconds: 600,
      employeeName: employee.fullName,
    });
  });

  app.post('/api/employee/resend-otp', async (req: Request, res: Response) => {
    const ip = req.ip || 'unknown';
    const limit = authRateLimit(ip);
    if (!limit.allowed) {
      res.status(429).json({ ok: false, error: 'Too many OTP requests. Please wait a few minutes.' });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const challengeToken = typeof body?.challengeToken === 'string' ? body.challengeToken : '';
    const verifiedChallenge = verifyOtpChallengeToken(challengeToken);
    if (!verifiedChallenge) {
      res.status(401).json({ ok: false, error: 'OTP session expired. Please sign in again.' });
      return;
    }

    const employee = findEmployeeById(verifiedChallenge.employeeId);
    if (!employee || !employee.isActive) {
      res.status(403).json({ ok: false, error: 'Employee account is inactive or unavailable.' });
      return;
    }

    const otp = String(crypto.randomInt(100000, 1000000));
    const refreshed = refreshEmployeeOtpChallenge(
      verifiedChallenge.challengeId,
      employee.id,
      otp,
      10 * 60 * 1000
    );
    if (!refreshed.ok) {
      const retryError = 'error' in refreshed ? refreshed.error : 'Unable to resend OTP.';
      res.status(429).json({ ok: false, error: retryError });
      return;
    }

    const mailResult = await dispatchEmployeeOtpEmail({ employee, otp, ip });
    if (!mailResult.sent) {
      res.status(mailResult.configured ? 502 : 503).json({
        ok: false,
        error: `Unable to send OTP email to ${EMPLOYEE_OTP_RECIPIENT}. Please verify SMTP settings.`,
      });
      return;
    }

    res.json({
      ok: true,
      otpSentTo: EMPLOYEE_OTP_RECIPIENT,
      expiresInSeconds: 600,
    });
  });

  app.post('/api/employee/verify-otp', (req: Request, res: Response) => {
    const ip = req.ip || 'unknown';
    const limit = authRateLimit(ip);
    if (!limit.allowed) {
      recordSecurityEvent('rate_limit_exceeded', '/api/employee/verify-otp', ip, 'OTP verify rate limit');
      res.status(429).json({ ok: false, error: 'Too many OTP verification attempts. Please wait a few minutes.' });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const challengeToken = typeof body?.challengeToken === 'string' ? body.challengeToken : '';
    const otp = sanitizeText(body?.otp, 12);

    const verifiedChallenge = verifyOtpChallengeToken(challengeToken);
    if (!verifiedChallenge) {
      res.status(401).json({ ok: false, error: 'OTP session has expired. Please sign in again.' });
      return;
    }

    const employee = findEmployeeById(verifiedChallenge.employeeId);
    if (!employee || !employee.isActive) {
      res.status(403).json({ ok: false, error: 'Employee account is disabled or unavailable.' });
      return;
    }

    const otpCheck = verifyEmployeeOtpChallenge(
      verifiedChallenge.challengeId,
      employee.id,
      otp
    );
    if (!otpCheck.ok) {
      const otpErr = 'error' in otpCheck ? otpCheck.error : 'Invalid OTP.';
      recordSecurityEvent('unauthorized_access', '/api/employee/verify-otp', ip, otpErr);
      res.status(401).json({ ok: false, error: otpErr });
      return;
    }

    const updated =
      updateEmployeeAccount(employee.id, { lastLoginAt: new Date().toISOString() }) || employee;
    const token = signSessionToken(
      {
        sub: updated.id,
        email: updated.email,
        name: updated.fullName,
        role: 'employee',
        tokenVersion: updated.tokenVersion || 1,
      },
      12 * 60 * 60 * 1000
    );

    res.json({
      ok: true,
      token,
      employee: toSafeEmployee(updated),
    });
  });

  app.get('/api/employee/me', requireEmployee, (req: AuthedRequest, res: Response) => {
    res.json({
      ok: true,
      employee: toSafeEmployee(req.employeeAccount!),
    });
  });

  app.post('/api/employee/logout', (req: AuthedRequest, res: Response) => {
    const token = extractBearerToken(req);
    const verified = verifySessionToken(token);
    if (verified && verified.role === 'employee') {
      updateEmployeeAccount(verified.sub, { bumpTokenVersion: true });
    }
    res.json({ ok: true });
  });

  // ---------- EMPLOYEE PROPERTY & MEDIA OPERATIONS (PERMISSION-GATED) ----------

  app.get('/api/employee/properties', requireEmployee, (_req: AuthedRequest, res: Response) => {
    res.json({ ok: true, properties: getStoredProperties() });
  });

  app.post(
    '/api/employee/upload/media',
    requireEmployee,
    requireEmployeePermission('canUploadMedia'),
    (req: Request, res: Response, next: NextFunction) => {
      uploadMediaFiles.array('files', 10)(req, res, (err: unknown) => {
        if (err) {
          const msg = err instanceof Error ? err.message : 'File upload failed.';
          res.status(400).json({ ok: false, error: msg });
          return;
        }
        next();
      });
    },
    (req: Request, res: Response) => {
      const files = (req as Request & { files?: Express.Multer.File[] }).files || [];
      if (files.length === 0) {
        res.status(400).json({ ok: false, error: 'Please select at least one image or video file.' });
        return;
      }
      const uploaded = files.map((file) => ({
        filename: file.filename,
        url: `/api/media/${file.filename}`,
        mimeType: file.mimetype,
        kind: file.mimetype.startsWith('video/') ? 'video' : 'image',
        size: file.size,
      }));
      res.status(201).json({ ok: true, files: uploaded });
    }
  );

  app.post(
    '/api/employee/properties',
    requireEmployee,
    requireEmployeePermission('canAddProperties'),
    (req: AuthedRequest, res: Response) => {
      const built = buildNewPropertyFromBody(req.body as Partial<Property>);
      if (!built.ok) {
        res.status(400).json({ ok: false, error: built.error });
        return;
      }
      const saved = upsertStoredProperty(built.property);
      res.status(201).json({ ok: true, property: saved });
    }
  );

  app.post(
    '/api/employee/properties/:id/duplicate',
    requireEmployee,
    requireEmployeePermission('canAddProperties'),
    (req: AuthedRequest, res: Response) => {
      const duplicated = duplicateStoredProperty(req.params.id);
      if (!duplicated) {
        res.status(404).json({ ok: false, error: 'Property not found.' });
        return;
      }
      res.status(201).json({ ok: true, property: duplicated });
    }
  );

  app.put(
    '/api/employee/properties/:id',
    requireEmployee,
    requireEmployeePermission('canEditProperties'),
    (req: AuthedRequest, res: Response) => {
      const existingList = getStoredProperties();
      const existing = existingList.find((p) => p.id === req.params.id);
      if (!existing) {
        res.status(404).json({ ok: false, error: 'Property not found.' });
        return;
      }
      const updated = applyPropertyUpdate(existing, req.body as Partial<Property>);
      const saved = upsertStoredProperty(updated);
      res.json({ ok: true, property: saved });
    }
  );

  app.delete(
    '/api/employee/properties/:id',
    requireEmployee,
    requireEmployeePermission('canDeleteProperties'),
    (req: AuthedRequest, res: Response) => {
      const deleted = deleteStoredProperty(req.params.id);
      if (!deleted) {
        res.status(404).json({ ok: false, error: 'Property not found.' });
        return;
      }
      res.json({ ok: true });
    }
  );

  // Admin Users, Leads, Membership Payments, Plans, Site Content
  app.get('/api/admin/users', requireAdmin, (_req: AuthedRequest, res: Response) => {
    res.json({ ok: true, users: getAllUsers() });
  });

  app.get('/api/admin/leads', requireAdmin, (_req: AuthedRequest, res: Response) => {
    res.json({ ok: true, leads: getAllLeads() });
  });

  app.patch('/api/admin/leads/:leadId', requireAdmin, (req: AuthedRequest, res: Response) => {
    const body = req.body as {
      followUpStatus?: unknown;
      dealValueInr?: unknown;
      advisoryNotes?: unknown;
    };
    const status = sanitizeText(body?.followUpStatus, 60);
    const allowed: LeadFollowUpStage[] = [
      'New – Pending Advisory Review',
      'Qualified Lead',
      'Contacted',
      'Follow-up',
      'Scheduled Visit',
      'Booking',
      'Revenue',
      'Closed',
    ];
    if (!allowed.includes(status as LeadFollowUpStage)) {
      res.status(400).json({ ok: false, error: 'Invalid funnel stage.' });
      return;
    }
    const dealValueInr =
      typeof body?.dealValueInr === 'number' && Number.isFinite(body.dealValueInr)
        ? body.dealValueInr
        : undefined;
    const advisoryNotes =
      typeof body?.advisoryNotes === 'string'
        ? sanitizeMultilineText(body.advisoryNotes, 600)
        : undefined;

    const updated = updateLeadFollowUpStatus(req.params.leadId, status as LeadFollowUpStage, {
      dealValueInr,
      advisoryNotes,
    });
    if (!updated) {
      res.status(404).json({ ok: false, error: 'Lead not found.' });
      return;
    }
    res.json({ ok: true, lead: updated });
  });

  app.get('/api/admin/memberships', requireAdmin, (_req: AuthedRequest, res: Response) => {
    res.json({ ok: true, orders: getAllMembershipOrders() });
  });

  app.get('/api/admin/screenshots/:filename', requireAdmin, (req: AuthedRequest, res: Response) => {
    const resolved = resolveSafeUploadPath(UPLOADS_SCREENSHOTS_DIR, req.params.filename);
    if (!resolved) {
      res.status(404).json({ error: 'Screenshot not found.' });
      return;
    }
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.sendFile(resolved);
  });

  app.patch('/api/admin/memberships/:orderId', requireAdmin, async (req: AuthedRequest, res: Response) => {
    const body = req.body as { status?: unknown; adminNote?: unknown };
    const status = body?.status === 'approved' || body?.status === 'rejected' ? body.status : null;
    if (!status) {
      res.status(400).json({ ok: false, error: 'Status must be approved or rejected.' });
      return;
    }
    const adminNote = sanitizeText(body?.adminNote, 400);
    const updated = reviewMembershipOrder(
      req.params.orderId,
      status,
      adminNote,
      req.sessionUser?.email || 'Administrator'
    );
    if (!updated) {
      res.status(404).json({ ok: false, error: 'Membership order not found.' });
      return;
    }

    // Best-effort status email to member
    try {
      await sendSmtpEmail({
        to: updated.email,
        subject: `Membership Payment ${status === 'approved' ? 'Approved' : 'Update'} (${updated.orderId}) - Property Group Buying`,
        text: `Hello ${updated.fullName},\n\nYour ${updated.planLabel} payment (UTR: ${updated.transactionId || 'N/A'}) has been ${status.toUpperCase()}.\n${adminNote ? `Admin Note: ${adminNote}\n` : ''}\nRegards,\nProperty Group Buying Advisory Desk`,
        html: `<p>Hello ${escapeHtml(updated.fullName)},</p><p>Your <strong>${escapeHtml(updated.planLabel)}</strong> payment (Order: ${escapeHtml(updated.orderId)}, UTR: ${escapeHtml(updated.transactionId || 'N/A')}) has been marked as <strong>${escapeHtml(status.toUpperCase())}</strong>.</p>${adminNote ? `<p><strong>Admin Note:</strong> ${escapeHtml(adminNote)}</p>` : ''}<p>Regards,<br/>Property Group Buying Advisory Desk</p>`,
      });
    } catch {
      // Non-fatal if SMTP isn't configured
    }

    res.json({ ok: true, order: updated });
  });

  app.get('/api/admin/membership-plans', requireAdmin, (_req: AuthedRequest, res: Response) => {
    res.json({ ok: true, plans: getMembershipPlans() });
  });

  app.post('/api/admin/membership-plans', requireAdmin, (req: AuthedRequest, res: Response) => {
    const body = req.body as Record<string, unknown>;
    const name = sanitizeText(body?.name, 120);
    const priceInr = Number(body?.priceInr);
    const durationLabel = sanitizeText(body?.durationLabel, 80) || 'One-Time Payment';
    if (name.length < 2 || !Number.isFinite(priceInr) || priceInr <= 0) {
      res.status(400).json({ ok: false, error: 'Plan name and valid INR price are required.' });
      return;
    }
    const id = sanitizeText(body?.id, 80) || `plan-${crypto.randomBytes(4).toString('hex')}`;
    const existing = getMembershipPlans().find((p) => p.id === id);
    const plan = upsertMembershipPlan({
      id,
      name,
      priceInr: Math.round(priceInr),
      currency: MEMBERSHIP_CURRENCY,
      durationLabel,
      badge: sanitizeText(body?.badge, 40),
      description: sanitizeText(body?.description, 320),
      features: Array.isArray(body?.features)
        ? body.features.map((f) => sanitizeText(f, 180)).filter(Boolean).slice(0, 15)
        : existing?.features || [],
      isActive: body?.isActive !== false,
      isDefault: existing?.isDefault || id === 'plan-premium-1100' || id === 'plan-premium-1000',
      updatedAt: new Date().toISOString(),
    });
    res.status(201).json({ ok: true, plan });
  });

  app.delete('/api/admin/membership-plans/:id', requireAdmin, (req: AuthedRequest, res: Response) => {
    const deleted = deleteMembershipPlan(req.params.id);
    if (!deleted) {
      res.status(400).json({ ok: false, error: 'Default ₹1,100 plan cannot be deleted.' });
      return;
    }
    res.json({ ok: true });
  });

  const ALLOWED_THEME_FONTS = new Set([
    'Poppins',
    'Manrope',
    'Plus Jakarta Sans',
    'Playfair Display',
    'DM Sans',
    'Outfit',
    'Inter',
  ]);
  const ALLOWED_SECTION_TYPES = new Set<CustomSectionType>([
    'hero_banner',
    'promo_slider',
    'feature_grid',
    'split_media_text',
    'cta_banner',
    'offer_spotlight',
    'video_showcase',
    'rich_text',
    'stats_strip',
    'property_spotlight',
  ]);

  function sanitizeBuilderLinkUrl(val: unknown): string {
    if (typeof val !== 'string') return '';
    const trimmed = val.trim();
    if (!trimmed) return '';
    if (trimmed.startsWith('/') && !trimmed.startsWith('//') && !trimmed.includes('..')) {
      return trimmed.slice(0, 200);
    }
    if (isSafeMediaUrl(trimmed)) return trimmed.slice(0, 300);
    return '';
  }

  function sanitizeCustomSection(raw: unknown, fallbackId: string): CustomBuilderSection | null {
    if (!raw || typeof raw !== 'object') return null;
    const obj = raw as Record<string, unknown>;
    const id = sanitizeText(obj.id, 60) || fallbackId;
    const rawType = sanitizeText(obj.type, 40) as CustomSectionType;
    const type: CustomSectionType = ALLOWED_SECTION_TYPES.has(rawType) ? rawType : 'feature_grid';
    const rawItems = Array.isArray(obj.items) ? obj.items.slice(0, 12) : [];
    const items: CustomSectionItem[] = rawItems
      .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
      .map((item, idx) => ({
        id: sanitizeText(item.id, 60) || `${id}-item-${idx + 1}`,
        title: sanitizeText(item.title, 160),
        description: sanitizeMultilineText(item.description, 500),
        badge: sanitizeText(item.badge, 60),
        icon: sanitizeText(item.icon, 40),
        imageUrl: typeof item.imageUrl === 'string' && isSafeMediaUrl(item.imageUrl.trim()) ? item.imageUrl.trim() : '',
        ctaLabel: sanitizeText(item.ctaLabel, 60),
        ctaLink: sanitizeBuilderLinkUrl(item.ctaLink),
      }));

    return {
      id,
      type,
      eyebrow: sanitizeText(obj.eyebrow, 120),
      title: sanitizeText(obj.title, 200) || 'Custom Section',
      subtitle: sanitizeMultilineText(obj.subtitle, 450),
      body: sanitizeMultilineText(obj.body, 3000),
      imageUrl: typeof obj.imageUrl === 'string' && isSafeMediaUrl(obj.imageUrl.trim()) ? obj.imageUrl.trim() : '',
      videoUrl: typeof obj.videoUrl === 'string' && isSafeMediaUrl(obj.videoUrl.trim()) ? obj.videoUrl.trim() : '',
      bgColor: typeof obj.bgColor === 'string' && obj.bgColor.trim() ? sanitizeCssColor(obj.bgColor, '#ffffff') : '',
      textColor: typeof obj.textColor === 'string' && obj.textColor.trim() ? sanitizeCssColor(obj.textColor, '#0f172a') : '',
      alignment: obj.alignment === 'center' || obj.alignment === 'right' ? obj.alignment : 'left',
      ctaLabel: sanitizeText(obj.ctaLabel, 80),
      ctaLink: sanitizeBuilderLinkUrl(obj.ctaLink),
      secondaryCtaLabel: sanitizeText(obj.secondaryCtaLabel, 80),
      secondaryCtaLink: sanitizeBuilderLinkUrl(obj.secondaryCtaLink),
      items,
      updatedAt: new Date().toISOString(),
    };
  }

  function sanitizeSiteContentPatch(body: Record<string, unknown>) {
    const patch: Record<string, unknown> = {};

    const singleLineFields: Array<[string, number]> = [
      ['announcementText', 240],
      ['brandName', 120],
      ['brandTagline', 180],
      ['navHomeLabel', 40],
      ['navProjectsLabel', 40],
      ['navInsightsLabel', 40],
      ['navMembershipLabel', 40],
      ['navResourcesLabel', 40],
      ['navCorporateLabel', 40],
      ['headerSignInLabel', 40],
      ['headerSignUpLabel', 40],
      ['heroBadge', 140],
      ['heroHeadline', 240],
      ['heroPrimaryCta', 80],
      ['heroSecondaryCta', 80],
      ['groupCardTitle', 120],
      ['groupCardBadge', 120],
      ['cashbackCardTitle', 120],
      ['cashbackCardBadge', 120],
      ['savingsBannerText', 300],
      ['trustEyebrow', 180],
      ['stat1Value', 40],
      ['stat1Label', 100],
      ['stat1Sublabel', 140],
      ['stat2Value', 40],
      ['stat2Label', 100],
      ['stat2Sublabel', 140],
      ['stat3Value', 40],
      ['stat3Label', 100],
      ['stat3Sublabel', 140],
      ['readySectionTitle', 180],
      ['featuredSectionTitle', 180],
      ['preLaunchSectionTitle', 180],
      ['zeroRiskTitle', 180],
      ['membershipHeadline', 240],
      ['aboutSectionHeading', 240],
      ['aboutCardTitle', 180],
      ['caseStudiesEyebrow', 160],
      ['caseStudiesTitle', 240],
      ['footerCopyrightText', 240],
      ['officePhone', 40],
      ['whatsappNumber', 30],
      ['officeAddress', 300],
      ['upiId', 120],
      ['upiName', 120],
    ];

    for (const [key, maxLen] of singleLineFields) {
      if (typeof body[key] === 'string') {
        patch[key] = sanitizeText(body[key], maxLen);
      }
    }

    const multiLineFields: Array<[string, number]> = [
      ['heroSubtitle', 600],
      ['groupCardDesc', 600],
      ['cashbackCardDesc', 600],
      ['trustSubtitle', 600],
      ['readySectionSubtitle', 400],
      ['featuredSectionSubtitle', 400],
      ['preLaunchSectionSubtitle', 400],
      ['zeroRiskBulletsText', 1000],
      ['membershipSubtitle', 600],
      ['aboutSectionSubtitle', 400],
      ['aboutSummary', 1200],
      ['footerDescription', 600],
    ];

    for (const [key, maxLen] of multiLineFields) {
      if (typeof body[key] === 'string') {
        patch[key] = sanitizeMultilineText(body[key], maxLen);
      }
    }

    if (typeof body.officeEmail === 'string' && isValidEmail(body.officeEmail)) {
      patch.officeEmail = sanitizeText(body.officeEmail, 160);
    }

    for (const imgField of ['upiQrUrl', 'heroImageUrl', 'aboutImageUrl', 'brandLogoUrl'] as const) {
      if (typeof body[imgField] === 'string') {
        const val = body[imgField].trim();
        if (val === '' || isSafeMediaUrl(val)) {
          patch[imgField] = val;
        }
      }
    }

    if (body.themeConfig && typeof body.themeConfig === 'object') {
      const t = body.themeConfig as Record<string, unknown>;
      const theme: SiteThemeConfig = {
        primaryColor: sanitizeCssColor(t.primaryColor, DEFAULT_THEME_CONFIG.primaryColor),
        secondaryColor: sanitizeCssColor(t.secondaryColor, DEFAULT_THEME_CONFIG.secondaryColor),
        accentColor: sanitizeCssColor(t.accentColor, DEFAULT_THEME_CONFIG.accentColor),
        backgroundColor: sanitizeCssColor(t.backgroundColor, DEFAULT_THEME_CONFIG.backgroundColor),
        surfaceColor: sanitizeCssColor(t.surfaceColor, DEFAULT_THEME_CONFIG.surfaceColor),
        textColor: sanitizeCssColor(t.textColor, DEFAULT_THEME_CONFIG.textColor),
        displayFont: ALLOWED_THEME_FONTS.has(String(t.displayFont))
          ? String(t.displayFont)
          : DEFAULT_THEME_CONFIG.displayFont,
        bodyFont: ALLOWED_THEME_FONTS.has(String(t.bodyFont))
          ? String(t.bodyFont)
          : DEFAULT_THEME_CONFIG.bodyFont,
        buttonRadius:
          t.buttonRadius === 'sharp' || t.buttonRadius === 'soft' ? t.buttonRadius : 'rounded',
      };
      patch.themeConfig = theme;
    }

    if (body.headerConfig && typeof body.headerConfig === 'object') {
      const h = body.headerConfig as Record<string, unknown>;
      const customLinks: HeaderCustomLink[] = Array.isArray(h.customLinks)
        ? h.customLinks
            .slice(0, 12)
            .filter((l): l is Record<string, unknown> => Boolean(l && typeof l === 'object'))
            .map((l, idx) => ({
              id: sanitizeText(l.id, 60) || `hlink-${idx + 1}`,
              label: sanitizeText(l.label, 50),
              url: sanitizeBuilderLinkUrl(l.url),
              openInNewTab: Boolean(l.openInNewTab),
            }))
            .filter((l) => l.label && l.url)
        : [];
      const headerConfig: HeaderNavConfig = {
        showSearchIcon: Boolean(h.showSearchIcon),
        showCitySelector: Boolean(h.showCitySelector),
        ctaLabel: sanitizeText(h.ctaLabel, 60) || DEFAULT_HEADER_CONFIG.ctaLabel,
        ctaLink: sanitizeBuilderLinkUrl(h.ctaLink) || DEFAULT_HEADER_CONFIG.ctaLink,
        customLinks,
      };
      patch.headerConfig = headerConfig;
    }

    if (body.footerConfig && typeof body.footerConfig === 'object') {
      const f = body.footerConfig as Record<string, unknown>;
      const extraLinks: HeaderCustomLink[] = Array.isArray(f.extraLinks)
        ? f.extraLinks
            .slice(0, 16)
            .filter((l): l is Record<string, unknown> => Boolean(l && typeof l === 'object'))
            .map((l, idx) => ({
              id: sanitizeText(l.id, 60) || `flink-${idx + 1}`,
              label: sanitizeText(l.label, 60),
              url: sanitizeBuilderLinkUrl(l.url),
              openInNewTab: Boolean(l.openInNewTab),
            }))
            .filter((l) => l.label && l.url)
        : [];
      const footerConfig: FooterLayoutConfig = {
        showNewsletter: f.showNewsletter !== false,
        extraLinks,
        socialInstagram: sanitizeBuilderLinkUrl(f.socialInstagram),
        socialLinkedin: sanitizeBuilderLinkUrl(f.socialLinkedin),
        socialYoutube: sanitizeBuilderLinkUrl(f.socialYoutube),
      };
      patch.footerConfig = footerConfig;
    }

    if (Array.isArray(body.homeSectionOrder)) {
      const validBuiltinKeys = new Set(DEFAULT_HOME_SECTION_ORDER.map((s) => s.builtinKey));
      const sanitizedOrder: HomeSectionEntry[] = body.homeSectionOrder
        .slice(0, 60)
        .filter((s): s is Record<string, unknown> => Boolean(s && typeof s === 'object'))
        .map((s, idx) => {
          const kind = s.kind === 'custom' ? 'custom' : 'builtin';
          const builtinKey =
            kind === 'builtin' && validBuiltinKeys.has(s.builtinKey as HomeSectionEntry['builtinKey'])
              ? (s.builtinKey as HomeSectionEntry['builtinKey'])
              : undefined;
          return {
            id: sanitizeText(s.id, 80) || `section-${idx + 1}`,
            label: sanitizeText(s.label, 120) || 'Section',
            kind,
            visible: s.visible !== false,
            ...(builtinKey ? { builtinKey } : {}),
          };
        });
      patch.homeSectionOrder = sanitizedOrder;
    }

    if (body.customSections && typeof body.customSections === 'object') {
      const nextSections: Record<string, CustomBuilderSection> = {};
      for (const [secKey, secVal] of Object.entries(body.customSections as Record<string, unknown>).slice(0, 40)) {
        const cleanId = sanitizeText(secKey, 80);
        if (!cleanId) continue;
        const sanitized = sanitizeCustomSection(secVal, cleanId);
        if (sanitized) nextSections[cleanId] = sanitized;
      }
      patch.customSections = nextSections;
    }

    if (Array.isArray(body.customPages)) {
      const pages: CustomPageDefinition[] = body.customPages
        .slice(0, 30)
        .filter((p): p is Record<string, unknown> => Boolean(p && typeof p === 'object'))
        .map((p, idx) => {
          const rawSlug = sanitizeText(p.slug || p.title, 80)
            .toLowerCase()
            .replace(/[^a-z0-9-]+/g, '-')
            .replace(/^-|-$/g, '');
          const slug = rawSlug || `page-${idx + 1}`;
          const sections = Array.isArray(p.sections)
            ? p.sections
                .slice(0, 25)
                .map((sec, sIdx) => sanitizeCustomSection(sec, `${slug}-sec-${sIdx + 1}`))
                .filter((sec): sec is CustomBuilderSection => Boolean(sec))
            : [];
          return {
            id: sanitizeText(p.id, 60) || `pg-${slug}`,
            slug,
            title: sanitizeText(p.title, 160) || 'Landing Page',
            navLabel: sanitizeText(p.navLabel, 50) || sanitizeText(p.title, 50) || 'Page',
            showInHeader: Boolean(p.showInHeader),
            isPublished: p.isPublished !== false,
            seoTitle: sanitizeText(p.seoTitle, 180) || `${sanitizeText(p.title, 120)} | Property Group Buying`,
            seoDescription: sanitizeMultilineText(p.seoDescription, 320),
            sections,
            updatedAt: new Date().toISOString(),
          };
        });
      patch.customPages = pages;
    }

    if (body.pageBanners && typeof body.pageBanners === 'object') {
      const sanitizedBanners: Record<string, PageBannerOverride> = {};
      for (const [pageKey, val] of Object.entries(body.pageBanners as Record<string, unknown>)) {
        const cleanKey = sanitizeText(pageKey, 40);
        if (cleanKey && val && typeof val === 'object') {
          const obj = val as Record<string, unknown>;
          sanitizedBanners[cleanKey] = {
            eyebrow: sanitizeText(obj.eyebrow, 160),
            title: sanitizeText(obj.title, 200),
            subtitle: sanitizeMultilineText(obj.subtitle, 450),
          };
        }
      }
      patch.pageBanners = sanitizedBanners;
    }

    if (body.seoPages && typeof body.seoPages === 'object') {
      const sanitizedSeo: Record<string, SeoPageMeta> = {};
      for (const [routeKey, val] of Object.entries(body.seoPages as Record<string, unknown>)) {
        const cleanRoute = sanitizeText(routeKey, 80);
        if (cleanRoute && val && typeof val === 'object') {
          const obj = val as Record<string, unknown>;
          sanitizedSeo[cleanRoute] = {
            title: sanitizeText(obj.title, 180),
            description: sanitizeMultilineText(obj.description, 320),
          };
        }
      }
      patch.seoPages = sanitizedSeo;
    }

    return patch;
  }

  // ---------- ADMIN UPI SETTINGS, OFFERS & DISCOUNTS, EXPORTS & ACTIVITY LOGS ----------

  app.put('/api/admin/upi-settings', requireAdmin, (req: AuthedRequest, res: Response) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const patch: Record<string, unknown> = {};
    if (typeof body.upiId === 'string') patch.upiId = sanitizeText(body.upiId, 120);
    if (typeof body.upiName === 'string') patch.upiName = sanitizeText(body.upiName, 120);
    if (typeof body.upiQrUrl === 'string') {
      const val = body.upiQrUrl.trim();
      if (val === '' || isSafeMediaUrl(val)) {
        patch.upiQrUrl = val;
      }
    }
    const updated = updateSiteContent(patch, req.adminAccount?.email || 'Administrator');
    recordActivityLog({
      actorRole: 'admin',
      actorEmail: req.adminAccount?.email || 'admin',
      actorName: req.adminAccount?.fullName || 'Administrator',
      action: 'Updated UPI Payment Settings',
      detail: `UPI ID: ${updated.upiId}`,
    });
    res.json({ ok: true, content: updated });
  });

  app.get('/api/admin/offers', requireAdmin, (_req: AuthedRequest, res: Response) => {
    res.json({ ok: true, offers: getStoredOffers() });
  });

  app.post('/api/admin/offers', requireAdmin, (req: AuthedRequest, res: Response) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const title = sanitizeText(body.title, 160);
    const discountValueLabel = sanitizeText(body.discountValueLabel, 80);
    if (title.length < 3 || !discountValueLabel) {
      res.status(400).json({ ok: false, error: 'Offer title and discount value label are required.' });
      return;
    }
    const validCities = new Set(['All', 'Noida', 'Greater Noida', 'Yamuna Expressway', 'Delhi']);
    const city = validCities.has(String(body.applicableCity))
      ? (String(body.applicableCity) as OfferDiscount['applicableCity'])
      : 'All';
    const discountType: OfferDiscount['discountType'] =
      body.discountType === 'flat' || body.discountType === 'cashback' ? body.discountType : 'percentage';
    const applicableScope: OfferDiscount['applicableScope'] =
      body.applicableScope === 'property' || body.applicableScope === 'membership'
        ? body.applicableScope
        : 'all';
    const now = new Date().toISOString();
    const offer: OfferDiscount = {
      id: `off_${crypto.randomBytes(4).toString('hex')}`,
      title,
      code: sanitizeText(body.code, 40).toUpperCase(),
      badgeText: sanitizeText(body.badgeText, 50) || 'Limited Offer',
      discountType,
      discountValueLabel,
      applicableCity: city,
      applicableScope,
      propertyId: sanitizeText(body.propertyId, 80) || undefined,
      description: sanitizeMultilineText(body.description, 450),
      validUntil: sanitizeText(body.validUntil, 40),
      isActive: body.isActive !== false,
      showBanner: body.showBanner !== false,
      createdAt: now,
      updatedAt: now,
    };
    const saved = upsertStoredOffer(offer);
    recordActivityLog({
      actorRole: 'admin',
      actorEmail: req.adminAccount?.email || 'admin',
      actorName: req.adminAccount?.fullName || 'Administrator',
      action: 'Created Offer / Discount',
      detail: `${saved.title} (${saved.discountValueLabel})`,
    });
    res.status(201).json({ ok: true, offer: saved });
  });

  app.put('/api/admin/offers/:id', requireAdmin, (req: AuthedRequest, res: Response) => {
    const existing = getStoredOffers().find((o) => o.id === req.params.id);
    if (!existing) {
      res.status(404).json({ ok: false, error: 'Offer not found.' });
      return;
    }
    const body = (req.body || {}) as Record<string, unknown>;
    const validCities = new Set(['All', 'Noida', 'Greater Noida', 'Yamuna Expressway', 'Delhi']);
    const updated: OfferDiscount = {
      ...existing,
      title: sanitizeText(body.title, 160) || existing.title,
      code: typeof body.code === 'string' ? sanitizeText(body.code, 40).toUpperCase() : existing.code,
      badgeText: typeof body.badgeText === 'string' ? sanitizeText(body.badgeText, 50) : existing.badgeText,
      discountType:
        body.discountType === 'flat' || body.discountType === 'cashback' || body.discountType === 'percentage'
          ? body.discountType
          : existing.discountType,
      discountValueLabel: sanitizeText(body.discountValueLabel, 80) || existing.discountValueLabel,
      applicableCity: validCities.has(String(body.applicableCity))
        ? (String(body.applicableCity) as OfferDiscount['applicableCity'])
        : existing.applicableCity,
      applicableScope:
        body.applicableScope === 'property' || body.applicableScope === 'membership' || body.applicableScope === 'all'
          ? body.applicableScope
          : existing.applicableScope,
      propertyId:
        typeof body.propertyId === 'string' ? sanitizeText(body.propertyId, 80) || undefined : existing.propertyId,
      description:
        typeof body.description === 'string' ? sanitizeMultilineText(body.description, 450) : existing.description,
      validUntil: typeof body.validUntil === 'string' ? sanitizeText(body.validUntil, 40) : existing.validUntil,
      isActive: typeof body.isActive === 'boolean' ? body.isActive : existing.isActive,
      showBanner: typeof body.showBanner === 'boolean' ? body.showBanner : existing.showBanner,
      updatedAt: new Date().toISOString(),
    };
    const saved = upsertStoredOffer(updated);
    res.json({ ok: true, offer: saved });
  });

  app.delete('/api/admin/offers/:id', requireAdmin, (req: AuthedRequest, res: Response) => {
    if (!deleteStoredOffer(req.params.id)) {
      res.status(404).json({ ok: false, error: 'Offer not found.' });
      return;
    }
    res.json({ ok: true });
  });

  app.get('/api/admin/export/:type', requireAdmin, (req: AuthedRequest, res: Response) => {
    const exportType = sanitizeText(req.params.type, 30);
    const format = req.query.format === 'json' ? 'json' : 'csv';
    const stamp = new Date().toISOString().slice(0, 10);

    let rows: Array<Record<string, unknown>> = [];
    if (exportType === 'leads') {
      rows = getAllLeads().map((l) => ({
        leadId: l.leadId,
        fullName: l.fullName,
        mobileNumber: l.mobileNumber,
        email: l.email,
        preferredLocation: l.preferredLocation,
        preferredProject: l.preferredProject,
        budget: l.budget,
        qualificationStatus: l.qualificationStatus,
        followUpStatus: l.followUpStatus,
        dealValueInr: l.dealValueInr || 0,
        leadSource: l.leadSource,
        createdAt: l.createdAt,
      }));
    } else if (exportType === 'memberships') {
      rows = getAllMembershipOrders().map((m) => ({
        orderId: m.orderId,
        fullName: m.fullName,
        email: m.email,
        phone: m.phone,
        city: m.city,
        planLabel: m.planLabel,
        amountInr: m.amountInr,
        paymentMethod: m.paymentMethod || 'upi_qr',
        transactionId: m.transactionId || '',
        status: m.status,
        paymentStatus: m.paymentStatus,
        createdAt: m.createdAt,
      }));
    } else if (exportType === 'users') {
      rows = getAllUsers().map((u) => ({
        id: u.id,
        fullName: u.fullName,
        email: u.email,
        phone: u.phone,
        city: u.city,
        authProvider: u.authProvider,
        membershipStatus: u.membershipStatus || 'none',
        createdAt: u.createdAt,
      }));
    } else if (exportType === 'offers') {
      rows = getStoredOffers().map((o) => ({
        id: o.id,
        title: o.title,
        code: o.code,
        discountValueLabel: o.discountValueLabel,
        applicableCity: o.applicableCity,
        applicableScope: o.applicableScope,
        validUntil: o.validUntil,
        isActive: o.isActive,
      }));
    } else {
      res.status(400).json({ ok: false, error: 'Unsupported export report type.' });
      return;
    }

    recordActivityLog({
      actorRole: 'admin',
      actorEmail: req.adminAccount?.email || 'admin',
      actorName: req.adminAccount?.fullName || 'Administrator',
      action: `Exported ${exportType} (${format.toUpperCase()})`,
      detail: `Exported ${rows.length} record(s)`,
    });

    if (format === 'json') {
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="pgb-${exportType}-${stamp}.json"`);
      res.send(JSON.stringify(rows, null, 2));
      return;
    }

    const headers = rows.length > 0 ? Object.keys(rows[0]) : ['no_records'];
    const csvLines = [
      headers.map((h) => escapeCsvCell(h)).join(','),
      ...rows.map((row) => headers.map((h) => escapeCsvCell(row[h])).join(',')),
    ];
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="pgb-${exportType}-${stamp}.csv"`);
    res.send('\uFEFF' + csvLines.join('\r\n'));
  });

  app.get('/api/admin/activity-logs', requireAdmin, (_req: AuthedRequest, res: Response) => {
    res.json({ ok: true, logs: getActivityLogs({ includeDeveloper: false, limit: 150 }) });
  });

  // Explicitly block Admin access to Website Builder / CMS / Theme controls (Developer Owner only)
  app.use('/api/admin/cms', requireAdmin, (_req: AuthedRequest, res: Response) => {
    res.status(403).json({
      ok: false,
      error: 'No-Code Website Editor, Theme & SEO controls are restricted exclusively to the Private Developer Dashboard.',
    });
  });
  app.put('/api/admin/site-content', requireAdmin, (_req: AuthedRequest, res: Response) => {
    res.status(403).json({
      ok: false,
      error: 'Website content & layout editing is restricted exclusively to the Private Developer Dashboard.',
    });
  });

  // ---------- DEVELOPER OWNER DASHBOARD: NO-CODE WEBSITE BUILDER, MEDIA, 1-2 ADMIN PROVISIONING & AUDIT LOGS ----------

  app.get('/api/developer/cms', requireDeveloper, (_req: AuthedRequest, res: Response) => {
    const state = getCmsDraftAndVersions();
    res.json({ ok: true, ...state });
  });

  app.put('/api/developer/cms/draft', requireDeveloper, (req: AuthedRequest, res: Response) => {
    const patch = sanitizeSiteContentPatch((req.body || {}) as Record<string, unknown>);
    const state = saveCmsDraftContent(patch);
    res.json({ ok: true, ...state });
  });

  app.post('/api/developer/cms/publish', requireDeveloper, (req: AuthedRequest, res: Response) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const note = sanitizeText(body.note, 140) || 'Published live website update';
    const hasFields = Object.keys(body).some((k) => k !== 'note');
    const patch = hasFields ? sanitizeSiteContentPatch(body) : undefined;
    const state = publishCmsContent(DEVELOPER_LOCKED_EMAIL, note, patch);
    recordActivityLog({
      actorRole: 'developer',
      actorEmail: DEVELOPER_LOCKED_EMAIL,
      actorName: req.developerAccount?.fullName || 'Platform Owner',
      action: 'Published Live Website Version',
      detail: note,
    });
    res.json({ ok: true, ...state });
  });

  app.post('/api/developer/cms/restore/:versionId', requireDeveloper, (req: AuthedRequest, res: Response) => {
    const state = restoreCmsVersion(req.params.versionId, DEVELOPER_LOCKED_EMAIL);
    if (!state) {
      res.status(404).json({ ok: false, error: 'Website version snapshot not found.' });
      return;
    }
    recordActivityLog({
      actorRole: 'developer',
      actorEmail: DEVELOPER_LOCKED_EMAIL,
      actorName: req.developerAccount?.fullName || 'Platform Owner',
      action: 'Restored Website Version',
      detail: `Restored version ID ${req.params.versionId}`,
    });
    res.json({ ok: true, ...state });
  });

  app.get('/api/developer/media', requireDeveloper, (_req: AuthedRequest, res: Response) => {
    res.json({ ok: true, files: listUploadedMediaFiles() });
  });

  app.post(
    '/api/developer/upload/media',
    requireDeveloper,
    (req: Request, res: Response, next: NextFunction) => {
      uploadMediaFiles.array('files', 10)(req, res, (err: unknown) => {
        if (err) {
          const msg = err instanceof Error ? err.message : 'File upload failed.';
          res.status(400).json({ ok: false, error: msg });
          return;
        }
        next();
      });
    },
    (req: AuthedRequest, res: Response) => {
      const files = (req as Request & { files?: Express.Multer.File[] }).files || [];
      if (files.length === 0) {
        res.status(400).json({ ok: false, error: 'Please select at least one image or video file.' });
        return;
      }
      const uploaded = files.map((file) => ({
        filename: file.filename,
        url: `/api/media/${file.filename}`,
        mimeType: file.mimetype,
        kind: file.mimetype.startsWith('video/') ? 'video' : 'image',
        size: file.size,
      }));
      recordActivityLog({
        actorRole: 'developer',
        actorEmail: DEVELOPER_LOCKED_EMAIL,
        actorName: req.developerAccount?.fullName || 'Platform Owner',
        action: 'Uploaded Media Asset(s)',
        detail: uploaded.map((u) => u.filename).join(', '),
      });
      res.status(201).json({ ok: true, files: uploaded });
    }
  );

  app.delete('/api/developer/media/:filename', requireDeveloper, (req: AuthedRequest, res: Response) => {
    if (!deleteUploadedMediaFile(req.params.filename)) {
      res.status(404).json({ ok: false, error: 'Media asset not found.' });
      return;
    }
    recordActivityLog({
      actorRole: 'developer',
      actorEmail: DEVELOPER_LOCKED_EMAIL,
      actorName: req.developerAccount?.fullName || 'Platform Owner',
      action: 'Deleted Media Asset',
      detail: req.params.filename,
    });
    res.json({ ok: true });
  });

  // Strict 1–2 Admin Account Management (Developer Owner Exclusive)
  app.get('/api/developer/admins', requireDeveloper, (_req: AuthedRequest, res: Response) => {
    res.json({
      ok: true,
      admins: getAdminAccountsSafe(),
      maxAdmins: MAX_ADMIN_ACCOUNTS,
      otpEmail: ADMIN_OTP_EMAIL,
    });
  });

  app.post('/api/developer/admins', requireDeveloper, (req: AuthedRequest, res: Response) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const fullName = sanitizeText(body.fullName, 120) || 'Authorized Admin';
    const username = sanitizeText(body.username, 60).toLowerCase().replace(/[^a-z0-9._-]/g, '');
    const email = sanitizeText(body.email, 160).toLowerCase();
    const password = typeof body.password === 'string' ? body.password : '';
    const isActive = body.isActive !== false;

    if (!isValidEmail(email)) {
      res.status(400).json({ ok: false, error: 'Please enter a valid Admin email address.' });
      return;
    }
    if (username.length < 3) {
      res.status(400).json({ ok: false, error: 'Username must be at least 3 characters.' });
      return;
    }
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ ok: false, error: 'Admin password must be at least 8 characters long.' });
      return;
    }

    try {
      const created = createAdminAccountByDeveloper({
        fullName,
        username,
        email,
        password,
        isActive,
        createdBy: DEVELOPER_LOCKED_EMAIL,
      });
      recordActivityLog({
        actorRole: 'developer',
        actorEmail: DEVELOPER_LOCKED_EMAIL,
        actorName: req.developerAccount?.fullName || 'Platform Owner',
        action: 'Created Authorized Admin',
        detail: `${created.username} (${created.email})`,
      });
      res.status(201).json({ ok: true, admin: toSafeAdmin(created) });
    } catch (err) {
      const code = err instanceof Error ? err.message : '';
      if (code === 'ADMIN_LIMIT_REACHED') {
        res.status(409).json({
          ok: false,
          error: `Strict security cap: Only ${MAX_ADMIN_ACCOUNTS} Admin accounts are permitted.`,
        });
        return;
      }
      if (code === 'ADMIN_ALREADY_EXISTS') {
        res.status(409).json({ ok: false, error: 'An Admin account with this username or email already exists.' });
        return;
      }
      if (code === 'RESERVED_DEVELOPER_EMAIL') {
        res.status(400).json({ ok: false, error: 'Cannot assign the private Developer email to an Admin.' });
        return;
      }
      res.status(500).json({ ok: false, error: 'Unable to create Admin account.' });
    }
  });

  app.patch('/api/developer/admins/:id', requireDeveloper, (req: AuthedRequest, res: Response) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const fullName = typeof body.fullName === 'string' ? sanitizeText(body.fullName, 120) : undefined;
    const username = typeof body.username === 'string' ? sanitizeText(body.username, 60) : undefined;
    const email = typeof body.email === 'string' ? sanitizeText(body.email, 160) : undefined;
    const isActive = typeof body.isActive === 'boolean' ? body.isActive : undefined;
    const newPassword = typeof body.newPassword === 'string' ? body.newPassword : '';

    if (newPassword && (newPassword.length < 8 || newPassword.length > 128)) {
      res.status(400).json({ ok: false, error: 'New password must be between 8 and 128 characters.' });
      return;
    }
    try {
      const updated = updateAdminAccount(req.params.id, {
        ...(fullName ? { fullName } : {}),
        ...(username && username.length >= 3 ? { username } : {}),
        ...(email && isValidEmail(email) ? { email } : {}),
        ...(typeof isActive === 'boolean' ? { isActive } : {}),
        ...(newPassword ? { newPassword } : {}),
      });
      if (!updated) {
        res.status(404).json({ ok: false, error: 'Admin account not found.' });
        return;
      }
      recordActivityLog({
        actorRole: 'developer',
        actorEmail: DEVELOPER_LOCKED_EMAIL,
        actorName: req.developerAccount?.fullName || 'Platform Owner',
        action: 'Updated Authorized Admin',
        detail: `${updated.username} (active=${updated.isActive})`,
      });
      res.json({ ok: true, admin: toSafeAdmin(updated) });
    } catch (err) {
      const code = err instanceof Error ? err.message : '';
      res.status(400).json({ ok: false, error: code || 'Unable to update Admin account.' });
    }
  });

  app.delete('/api/developer/admins/:id', requireDeveloper, (req: AuthedRequest, res: Response) => {
    const target = findAdminById(req.params.id);
    if (!target || !deleteAdminAccount(req.params.id)) {
      res.status(404).json({ ok: false, error: 'Admin account not found.' });
      return;
    }
    recordActivityLog({
      actorRole: 'developer',
      actorEmail: DEVELOPER_LOCKED_EMAIL,
      actorName: req.developerAccount?.fullName || 'Platform Owner',
      action: 'Deleted Authorized Admin',
      detail: `${target.username} (${target.email})`,
    });
    res.json({ ok: true });
  });

  app.get('/api/developer/activity-logs', requireDeveloper, (_req: AuthedRequest, res: Response) => {
    res.json({ ok: true, logs: getActivityLogs({ includeDeveloper: true, limit: 300 }) });
  });

  // Developer & Admin shared directory CRUD (Developers / Testimonials / FAQs)
  app.post('/api/developer/developers', requireDeveloper, (req: AuthedRequest, res: Response) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const name = sanitizeText(body.name, 120);
    const shortCode = sanitizeText(body.shortCode, 20) || name.slice(0, 6).toUpperCase();
    const headquarters = sanitizeText(body.headquarters, 120) || 'Noida';
    if (name.length < 2) {
      res.status(400).json({ ok: false, error: 'Developer name is required.' });
      return;
    }
    const rawLogo = typeof body.logoUrl === 'string' ? body.logoUrl.trim() : '';
    const logoUrl = rawLogo && isSafeMediaUrl(rawLogo) ? rawLogo : '';
    const rawWeb = typeof body.websiteUrl === 'string' ? body.websiteUrl.trim() : '';
    const websiteUrl = rawWeb && isSafeMediaUrl(rawWeb) ? rawWeb : '';
    const focusAreas = Array.isArray(body.focusAreas)
      ? body.focusAreas.map((a) => sanitizeText(a, 80)).filter(Boolean).slice(0, 12)
      : sanitizeText(body.focusAreas, 240)
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);

    const dev: Developer = {
      id: sanitizeText(body.id, 60) || `dev-${crypto.randomBytes(4).toString('hex')}`,
      name,
      shortCode,
      headquarters,
      focusAreas: focusAreas.length > 0 ? focusAreas : ['Noida', 'Greater Noida'],
      verifiedProjectCountNote:
        sanitizeText(body.verifiedProjectCountNote, 180) ||
        'Verified active group buying developer partner',
      description:
        sanitizeMultilineText(body.description, 600) ||
        `${name} residential and commercial developments across Noida, Greater Noida, Yamuna Expressway & Delhi.`,
      isReferenceSample: Boolean(body.isReferenceSample),
      logoUrl,
      websiteUrl,
    };
    const saved = upsertStoredDeveloper(dev);
    res.status(201).json({ ok: true, developer: saved });
  });

  app.delete('/api/developer/developers/:id', requireDeveloper, (req: AuthedRequest, res: Response) => {
    if (!deleteStoredDeveloper(req.params.id)) {
      res.status(404).json({ ok: false, error: 'Developer partner not found.' });
      return;
    }
    res.json({ ok: true });
  });

  app.post('/api/developer/testimonials', requireDeveloper, (req: AuthedRequest, res: Response) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const customerName = sanitizeText(body.customerName, 120);
    const reviewText = sanitizeMultilineText(body.reviewText, 800);
    if (customerName.length < 2 || reviewText.length < 5) {
      res.status(400).json({ ok: false, error: 'Customer name and testimonial text are required.' });
      return;
    }
    const initials =
      sanitizeText(body.initials, 4) ||
      customerName
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((s) => s[0]?.toUpperCase() || '')
        .join('') ||
      'PB';
    const saved = upsertStoredTestimonial({
      id: sanitizeText(body.id, 60) || `test-${crypto.randomBytes(4).toString('hex')}`,
      customerName,
      initials,
      projectName: sanitizeText(body.projectName, 140) || 'Noida Project',
      city: sanitizeText(body.city, 80) || 'Noida',
      reviewText,
      rating: Math.min(5, Math.max(1, Number(body.rating) || 5)),
      isPlaceholderTemplate: Boolean(body.isPlaceholderTemplate),
      submittedAt: new Date().toISOString(),
    });
    res.status(201).json({ ok: true, testimonial: saved });
  });

  app.delete('/api/developer/testimonials/:id', requireDeveloper, (req: AuthedRequest, res: Response) => {
    if (!deleteStoredTestimonial(req.params.id)) {
      res.status(404).json({ ok: false, error: 'Testimonial not found.' });
      return;
    }
    res.json({ ok: true });
  });

  app.post('/api/developer/faqs', requireDeveloper, (req: AuthedRequest, res: Response) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const question = sanitizeText(body.question, 240);
    const answer = sanitizeMultilineText(body.answer, 1200);
    const allowedCategories: FAQItem['category'][] = [
      'About Property Group Buying',
      'Joining a Group and Key Benefits',
      'Membership and Subscription Fees',
      'Our Clients and Success Stories',
    ];
    const category = allowedCategories.includes(body.category as FAQItem['category'])
      ? (body.category as FAQItem['category'])
      : 'About Property Group Buying';
    if (question.length < 4 || answer.length < 6) {
      res.status(400).json({ ok: false, error: 'FAQ question and answer are required.' });
      return;
    }
    const saved = upsertStoredFaq({
      id: sanitizeText(body.id, 60) || `faq-${crypto.randomBytes(4).toString('hex')}`,
      category,
      question,
      answer,
    });
    res.status(201).json({ ok: true, faq: saved });
  });

  app.delete('/api/developer/faqs/:id', requireDeveloper, (req: AuthedRequest, res: Response) => {
    if (!deleteStoredFaq(req.params.id)) {
      res.status(404).json({ ok: false, error: 'FAQ item not found.' });
      return;
    }
    res.json({ ok: true });
  });


  const distDir = path.resolve(__dirname, 'dist');
  const shouldServeBuiltDist = !isDevMode && fs.existsSync(path.join(distDir, 'index.html'));

  if (shouldServeBuiltDist) {
    app.use(express.static(distDir, { maxAge: '1h' }));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Property Group Buying server running on http://0.0.0.0:${PORT}`);
  });
}

createApp().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
