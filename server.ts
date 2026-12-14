import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import express from 'express';
import type { Request, Response } from 'express';
import { GoogleGenAI } from '@google/genai';
import nodemailer from 'nodemailer';
import { SAMPLE_PROPERTIES } from './src/data/propertiesData.ts';
import {
  MEMBERSHIP_CURRENCY,
  MEMBERSHIP_PRICE_INR,
  createHumanChallenge,
  createRateLimiter,
  escapeHtml,
  isValidEmail,
  isValidPhone,
  sanitizeText,
  securityHeadersMiddleware,
  stripHeaderBreaks,
  verifyHumanChallenge,
} from './server/security.ts';
import {
  findDuplicateLead,
  findDuplicateMembership,
  getPrivateSummaryMetrics,
  recordSecurityEvent,
  saveLeadRecord,
  saveMembershipOrder,
} from './server/store.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isDevMode = process.argv.includes('--dev') || process.env.NODE_ENV === 'development';

const ALLOWED_MODELS = new Set(['gemini-4-hydrogen', 'gemini-3.5-flash-lite']);

const chatRateLimit = createRateLimiter(15 * 60 * 1000, 25);
const leadRateLimit = createRateLimiter(15 * 60 * 1000, 12);
const challengeRateLimit = createRateLimiter(5 * 60 * 1000, 40);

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
  const q = userQuery.toLowerCase();
  const tokens = q.split(/\s+/).filter((t) => t.length >= 3);

  const scored = SAMPLE_PROPERTIES.map((prop) => {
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

  const summaryList = SAMPLE_PROPERTIES.map(
    (p) =>
      `- ${p.name} (${p.developerName}) | Location: ${p.location}, ${p.city} | Stage: ${p.categoryLabel} | Config: ${p.propertyType} | Price*: ${p.startingPriceLabel} (List: ${p.developerListPriceLabel}) | Inventory: ${p.availableInventory} | Group: ${p.currentInterestedBuyers}/${p.groupSizeMax} buyers (min ${p.groupSizeMin}) | Status: ${p.possessionStatus}`
  ).join('\n');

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
- Services: Residential collective buying, Master Plan Due Diligence (sanctioned tower setbacks, high-tension line buffers, STP/WTP acoustic buffers, density metrics), Home Loan EMI Calculator (/emi-calculator, ₹1 Lac to ₹13 Cr), and Corporate Employee Circles (/corporate).
- Premium Membership: ₹1,000 INR (one-time fee).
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
  subject: string;
  replyTo?: string;
  text: string;
  html: string;
}): Promise<{ sent: boolean; configured: boolean; error?: string }> {
  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.trim();
  const smtpHost = process.env.SMTP_HOST?.trim() || 'smtp.gmail.com';
  const smtpPort = Number(process.env.SMTP_PORT) || 465;
  const recipientEmail = stripHeaderBreaks(
    process.env.LEAD_NOTIFY_EMAIL?.trim() || 'jasronrealestate@gmail.com'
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
    from: `"Jasron Real Estate Leads" <${stripHeaderBreaks(smtpUser)}>`,
    to: recipientEmail,
    ...(options.replyTo ? { replyTo: stripHeaderBreaks(options.replyTo) } : {}),
    subject: stripHeaderBreaks(options.subject),
    text: options.text,
    html: options.html,
  });

  return { sent: true, configured: true };
}

interface IncomingHistoryItem {
  role: 'user' | 'model';
  text: string;
}

async function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(securityHeadersMiddleware(!isDevMode));
  app.use(express.json({ limit: '64kb' }));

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

  app.get('/api/properties', (req: Request, res: Response) => {
    const city = sanitizeText(req.query.city, 60).toLowerCase();
    const category = sanitizeText(req.query.category, 40).toLowerCase();
    const q = sanitizeText(req.query.q, 100).toLowerCase();

    const items = SAMPLE_PROPERTIES.filter((p) => {
      if (city && p.city.toLowerCase() !== city) return false;
      if (category && p.category.toLowerCase() !== category) return false;
      if (
        q &&
        !`${p.name} ${p.location} ${p.developerName} ${p.propertyType}`.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    }).map((p) => ({
      id: p.id,
      slug: p.slug,
      name: p.name,
      developerName: p.developerName,
      city: p.city,
      location: p.location,
      category: p.category,
      categoryLabel: p.categoryLabel,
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
    }));

    res.json({ count: items.length, properties: items });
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
      const preferredLocation = sanitizeText(body?.preferredLocation, 80) || 'Delhi NCR';
      const propertyType = sanitizeText(body?.propertyType, 80) || 'Residential Apartment';
      const preferredProject = sanitizeText(body?.preferredProject, 160) || 'General Group Buying Advisory';
      const budget = sanitizeText(body?.budget, 80) || '₹2 Cr – ₹5 Cr';
      const purposeOfInvestment = sanitizeText(body?.purposeOfInvestment, 80) || 'Self-Use Home';
      const purchaseTimeline = sanitizeText(body?.purchaseTimeline, 80) || '3–6 Months';
      const groupBuyingInterest = body?.groupBuyingInterest !== false;
      const membershipInterest = body?.membershipInterest === true;
      const preferredContactMethod = sanitizeText(body?.preferredContactMethod, 40) || 'Phone Call';
      const additionalRequirements = sanitizeText(body?.additionalRequirements, 800);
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

      const saved = saveLeadRecord({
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
            `Notes: ${saved.additionalRequirements || 'None'}`,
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
                  <tr><td style="padding: 6px 0; font-weight: bold;">Location</td><td>${escapeHtml(saved.preferredLocation)}</td></tr>
                  <tr><td style="padding: 6px 0; font-weight: bold;">Property Type</td><td>${escapeHtml(saved.propertyType)}</td></tr>
                  <tr><td style="padding: 6px 0; font-weight: bold;">Project</td><td>${escapeHtml(saved.preferredProject)}</td></tr>
                  <tr><td style="padding: 6px 0; font-weight: bold;">Budget</td><td>${escapeHtml(saved.budget)}</td></tr>
                  <tr><td style="padding: 6px 0; font-weight: bold;">Purpose / Timeline</td><td>${escapeHtml(saved.purposeOfInvestment)} · ${escapeHtml(saved.purchaseTimeline)}</td></tr>
                  <tr><td style="padding: 6px 0; font-weight: bold;">Contact Method</td><td>${escapeHtml(saved.preferredContactMethod)}</td></tr>
                  <tr><td style="padding: 6px 0; font-weight: bold;">Requirements</td><td>${escapeHtml(saved.additionalRequirements || 'None')}</td></tr>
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
        propertyType: 'Premium Membership (₹1,000 INR)',
        preferredProject: 'Premium Membership',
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

  // Preserved existing Property PDF Brochure Lead Notification endpoint (connected to GroupJoinModal)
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

      // Persist in server lead database unless already recorded in active duplicate window
      let leadId = '';
      const existing = findDuplicateLead(mobileNumber, email, preferredProject);
      if (!existing) {
        const stored = saveLeadRecord({
          fullName,
          mobileNumber,
          email,
          preferredLocation: 'NCR Corridor',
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

  // Protected Private Admin Summary Endpoint (never exposes public leads or security logs without ADMIN_ACCESS_KEY)
  app.get('/api/admin/overview', (req: Request, res: Response) => {
    const adminKey = process.env.ADMIN_ACCESS_KEY?.trim();
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

    if (!adminKey || !token) {
      recordSecurityEvent('unauthorized_access', '/api/admin/overview', req.ip || 'unknown', 'Missing key');
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }

    const aBuf = Buffer.from(token);
    const bBuf = Buffer.from(adminKey);
    if (aBuf.length !== bBuf.length || !crypto.timingSafeEqual(aBuf, bBuf)) {
      recordSecurityEvent('unauthorized_access', '/api/admin/overview', req.ip || 'unknown', 'Invalid key');
      res.status(403).json({ error: 'Forbidden.' });
      return;
    }

    res.json(getPrivateSummaryMetrics());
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
