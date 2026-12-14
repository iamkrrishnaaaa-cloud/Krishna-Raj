import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import {
  MEMBERSHIP_CURRENCY,
  MEMBERSHIP_PRICE_INR,
  normalizePhoneDigits,
} from './security.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, '..', 'data');
const LEADS_FILE = path.join(DATA_DIR, 'leads.json');
const MEMBERSHIPS_FILE = path.join(DATA_DIR, 'memberships.json');
const SECURITY_LOG_FILE = path.join(DATA_DIR, 'security_events.json');

export type LeadIntentLevel = 'High Intent' | 'Medium Intent' | 'Low Intent';

export interface StoredLead {
  leadId: string;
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
  followUpStatus: 'New – Pending Advisory Review' | 'Contacted' | 'Scheduled Visit';
  createdAt: string;
}

export interface StoredMembershipOrder {
  orderId: string;
  fullName: string;
  email: string;
  phone: string;
  normalizedPhone: string;
  city: string;
  amountInr: number;
  currency: 'INR';
  planLabel: string;
  paymentStatus: 'Verified Pending Payment' | 'Confirmed (Demo)';
  consentAccepted: boolean;
  createdAt: string;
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

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
  }
}

function readJsonArray<T>(filePath: string): T[] {
  try {
    ensureDataDir();
    if (!fs.existsSync(filePath)) return [];
    const raw = fs.readFileSync(filePath, 'utf8');
    if (!raw.trim()) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function writeJsonArrayAtomic<T>(filePath: string, data: T[]): void {
  ensureDataDir();
  const tempPath = `${filePath}.${crypto.randomBytes(4).toString('hex')}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), { mode: 0o600 });
  fs.renameSync(tempPath, filePath);
}

export function hashIp(ip: string): string {
  return crypto.createHash('sha256').update(ip || 'unknown').digest('hex').slice(0, 16);
}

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
  const leads = readJsonArray<StoredLead>(LEADS_FILE);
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
  const leads = readJsonArray<StoredLead>(LEADS_FILE);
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

  writeJsonArrayAtomic(LEADS_FILE, [record, ...leads].slice(0, 5000));
  return record;
}

export function findDuplicateMembership(phone: string, email: string): StoredMembershipOrder | null {
  const orders = readJsonArray<StoredMembershipOrder>(MEMBERSHIPS_FILE);
  const normPhone = normalizePhoneDigits(phone);
  const normEmail = email.trim().toLowerCase();
  const now = Date.now();
  const windowMs = 12 * 60 * 60 * 1000;

  return (
    orders.find((order) => {
      const ageMs = now - Date.parse(order.createdAt);
      if (!Number.isFinite(ageMs) || ageMs > windowMs) return false;
      return order.normalizedPhone === normPhone || order.email.toLowerCase() === normEmail;
    }) || null
  );
}

export function saveMembershipOrder(input: {
  fullName: string;
  email: string;
  phone: string;
  city: string;
  consentAccepted: boolean;
}): StoredMembershipOrder {
  const orders = readJsonArray<StoredMembershipOrder>(MEMBERSHIPS_FILE);
  const record: StoredMembershipOrder = {
    orderId: `MEM-${Date.now().toString(36).toUpperCase()}-${crypto
      .randomBytes(2)
      .toString('hex')
      .toUpperCase()}`,
    fullName: input.fullName,
    email: input.email,
    phone: input.phone,
    normalizedPhone: normalizePhoneDigits(input.phone),
    city: input.city,
    amountInr: MEMBERSHIP_PRICE_INR,
    currency: MEMBERSHIP_CURRENCY,
    planLabel: `Premium Membership (₹${MEMBERSHIP_PRICE_INR.toLocaleString('en-IN')} INR)`,
    paymentStatus: 'Verified Pending Payment',
    consentAccepted: input.consentAccepted,
    createdAt: new Date().toISOString(),
  };
  writeJsonArrayAtomic(MEMBERSHIPS_FILE, [record, ...orders].slice(0, 2000));
  return record;
}

export function recordSecurityEvent(
  type: SecurityEvent['type'],
  route: string,
  ip: string,
  detail: string
): void {
  try {
    const events = readJsonArray<SecurityEvent>(SECURITY_LOG_FILE);
    const entry: SecurityEvent = {
      id: `sec_${crypto.randomBytes(4).toString('hex')}`,
      type,
      route,
      ipHash: hashIp(ip),
      detail: detail.slice(0, 240),
      createdAt: new Date().toISOString(),
    };
    writeJsonArrayAtomic(SECURITY_LOG_FILE, [entry, ...events].slice(0, 2000));
  } catch {
    // Do not interrupt primary request path on log failure
  }
}

export function getPrivateSummaryMetrics() {
  const leads = readJsonArray<StoredLead>(LEADS_FILE);
  const memberships = readJsonArray<StoredMembershipOrder>(MEMBERSHIPS_FILE);
  const events = readJsonArray<SecurityEvent>(SECURITY_LOG_FILE);

  return {
    totalLeads: leads.length,
    highIntentLeads: leads.filter((l) => l.qualificationStatus === 'High Intent').length,
    totalMemberships: memberships.length,
    membershipPriceInr: MEMBERSHIP_PRICE_INR,
    recentSecurityEventsCount: events.length,
  };
}
