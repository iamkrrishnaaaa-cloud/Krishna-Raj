import crypto from 'crypto';
import type { Request, Response, NextFunction } from 'express';

const EPHEMERAL_SECRET = crypto.randomBytes(32).toString('hex');

function getSessionSecret(): string {
  return process.env.SESSION_SECRET?.trim() || EPHEMERAL_SECRET;
}

export const MEMBERSHIP_PRICE_INR = 1100;
export const MEMBERSHIP_CURRENCY = 'INR';

export function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

export function sanitizeMultilineText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, ' ')
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, maxLen);
}

export function stripHeaderBreaks(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function normalizePhoneDigits(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length > 10 && digits.startsWith('91')) {
    return digits.slice(-10);
  }
  return digits;
}

export function isValidPhone(phone: string): boolean {
  const trimmed = phone.trim();
  if (!/^[+\d\s()-]{8,20}$/.test(trimmed)) return false;
  const digits = normalizePhoneDigits(trimmed);
  return digits.length >= 10 && digits.length <= 15;
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function isSafeMediaUrl(url: string): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (trimmed.startsWith('/api/media/') || trimmed.startsWith('/assets/') || trimmed.startsWith('/src/assets/')) {
    return !trimmed.includes('..');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function sanitizeCssColor(value: unknown, fallback: string): string {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(trimmed) || /^#[0-9a-fA-F]{3}$/.test(trimmed)) {
    return trimmed;
  }
  return fallback;
}

export function escapeCsvCell(value: unknown): string {
  const raw = value === null || value === undefined ? '' : String(value);
  const cleaned = raw.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, ' ');
  const neutralized = /^[=+\-@\t\r]/.test(cleaned) ? `'${cleaned}` : cleaned;
  if (/[",\r\n]/.test(neutralized)) {
    return `"${neutralized.replace(/"/g, '""')}"`;
  }
  return neutralized;
}

// Sliding-window rate limiter factory
export function createRateLimiter(windowMs: number, maxRequests: number) {
  const bucket = new Map<string, number[]>();

  return function checkLimit(ip: string): { allowed: boolean; remaining: number } {
    const now = Date.now();
    if (bucket.size > 1000) {
      for (const [key, times] of bucket.entries()) {
        const recent = times.filter((t) => now - t < windowMs);
        if (recent.length === 0) bucket.delete(key);
        else bucket.set(key, recent);
      }
    }
    const recent = (bucket.get(ip) || []).filter((t) => now - t < windowMs);
    if (recent.length >= maxRequests) {
      bucket.set(ip, recent);
      return { allowed: false, remaining: 0 };
    }
    recent.push(now);
    bucket.set(ip, recent);
    return { allowed: true, remaining: Math.max(0, maxRequests - recent.length) };
  };
}

// Signed human-verification challenge (server-verified CAPTCHA equivalent without external trackers)
export interface SecurityChallenge {
  question: string;
  token: string;
  expiresAt: number;
}

export function createHumanChallenge(): SecurityChallenge {
  const a = crypto.randomInt(2, 10);
  const b = crypto.randomInt(1, 9);
  const expected = String(a + b);
  const expiresAt = Date.now() + 15 * 60 * 1000;
  const nonce = crypto.randomBytes(8).toString('hex');
  const payload = `${expected}|${expiresAt}|${nonce}`;
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(payload)
    .digest('hex');

  return {
    question: `Security Check: What is ${a} + ${b}?`,
    token: Buffer.from(`${expiresAt}.${nonce}.${sig}`).toString('base64url'),
    expiresAt,
  };
}

export function verifyHumanChallenge(token: string, answer: string): boolean {
  try {
    if (!token || !answer) return false;
    const decoded = Buffer.from(token, 'base64url').toString('utf8');
    const parts = decoded.split('.');
    if (parts.length !== 3) return false;
    const [expStr, nonce, sigHex] = parts;
    const expiresAt = Number(expStr);
    if (!Number.isFinite(expiresAt) || Date.now() > expiresAt) return false;

    const cleanAnswer = answer.trim();
    if (!/^\d{1,3}$/.test(cleanAnswer)) return false;

    const payload = `${cleanAnswer}|${expiresAt}|${nonce}`;
    const expectedSig = crypto
      .createHmac('sha256', getSessionSecret())
      .update(payload)
      .digest('hex');

    const aBuf = Buffer.from(sigHex, 'hex');
    const bBuf = Buffer.from(expectedSig, 'hex');
    if (aBuf.length !== bBuf.length) return false;
    return crypto.timingSafeEqual(aBuf, bBuf);
  } catch {
    return false;
  }
}

export function hashPasswordScrypt(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPasswordScrypt(password: string, stored: string): boolean {
  try {
    const [salt, keyHex] = stored.split(':');
    if (!salt || !keyHex) return false;
    const derived = crypto.scryptSync(password, salt, 64);
    const keyBuf = Buffer.from(keyHex, 'hex');
    if (derived.length !== keyBuf.length) return false;
    return crypto.timingSafeEqual(derived, keyBuf);
  } catch {
    return false;
  }
}

export interface SignedSessionPayload {
  sub: string;
  email: string;
  name: string;
  role: 'customer' | 'admin' | 'employee' | 'developer';
  tokenVersion?: number;
  exp: number;
}

export function signSessionToken(
  data: Omit<SignedSessionPayload, 'exp'>,
  ttlMs = 7 * 24 * 60 * 60 * 1000
): string {
  const payload: SignedSessionPayload = {
    ...data,
    exp: Date.now() + ttlMs,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', getSessionSecret()).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string): SignedSessionPayload | null {
  try {
    if (!token || typeof token !== 'string') return null;
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [encoded, sig] = parts;
    const expectedSig = crypto
      .createHmac('sha256', getSessionSecret())
      .update(encoded)
      .digest('base64url');

    const aBuf = Buffer.from(sig);
    const bBuf = Buffer.from(expectedSig);
    if (aBuf.length !== bBuf.length || !crypto.timingSafeEqual(aBuf, bBuf)) {
      return null;
    }

    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SignedSessionPayload;
    if (!parsed || !parsed.sub || !parsed.role || !parsed.exp || Date.now() > parsed.exp) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export type OtpChallengePurpose = 'employee' | 'admin' | 'developer';

export interface SignedOtpChallengePayload {
  challengeId: string;
  subjectId: string;
  purpose: OtpChallengePurpose;
  employeeId?: string;
  exp: number;
}

export function signOtpChallengeToken(
  data: Omit<SignedOtpChallengePayload, 'exp'>,
  ttlMs = 10 * 60 * 1000
): string {
  const payload: SignedOtpChallengePayload = {
    ...data,
    employeeId: data.employeeId || data.subjectId,
    exp: Date.now() + ttlMs,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', getSessionSecret()).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifyOtpChallengeToken(
  token: string,
  expectedPurpose?: OtpChallengePurpose
): SignedOtpChallengePayload | null {
  try {
    if (!token || typeof token !== 'string') return null;
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [encoded, sig] = parts;
    const expectedSig = crypto
      .createHmac('sha256', getSessionSecret())
      .update(encoded)
      .digest('base64url');

    const aBuf = Buffer.from(sig);
    const bBuf = Buffer.from(expectedSig);
    if (aBuf.length !== bBuf.length || !crypto.timingSafeEqual(aBuf, bBuf)) {
      return null;
    }

    const parsed = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8')
    ) as SignedOtpChallengePayload;
    const subject = parsed?.subjectId || parsed?.employeeId;
    const purpose = parsed?.purpose || 'employee';
    if (
      !parsed ||
      !parsed.challengeId ||
      !subject ||
      !parsed.exp ||
      Date.now() > parsed.exp ||
      (expectedPurpose && purpose !== expectedPurpose)
    ) {
      return null;
    }
    return {
      ...parsed,
      subjectId: subject,
      purpose,
    };
  } catch {
    return null;
  }
}

export interface SignedGatewayOrderPayload {
  orderId: string;
  gatewayOrderId: string;
  planId: string;
  amountInr: number;
  email: string;
  exp: number;
}

export function signGatewayOrderToken(
  data: Omit<SignedGatewayOrderPayload, 'exp'>,
  ttlMs = 30 * 60 * 1000
): string {
  const payload: SignedGatewayOrderPayload = {
    ...data,
    exp: Date.now() + ttlMs,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', getSessionSecret()).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifyGatewayOrderToken(token: string): SignedGatewayOrderPayload | null {
  try {
    if (!token || typeof token !== 'string') return null;
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [encoded, sig] = parts;
    const expectedSig = crypto
      .createHmac('sha256', getSessionSecret())
      .update(encoded)
      .digest('base64url');

    const aBuf = Buffer.from(sig);
    const bBuf = Buffer.from(expectedSig);
    if (aBuf.length !== bBuf.length || !crypto.timingSafeEqual(aBuf, bBuf)) {
      return null;
    }

    const parsed = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8')
    ) as SignedGatewayOrderPayload;
    if (
      !parsed ||
      !parsed.orderId ||
      !parsed.gatewayOrderId ||
      !parsed.planId ||
      !Number.isFinite(parsed.amountInr) ||
      !parsed.email ||
      !parsed.exp ||
      Date.now() > parsed.exp
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

// Production HTTP Security Headers Middleware
export function securityHeadersMiddleware(isProduction: boolean) {
  return (req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader(
      'Permissions-Policy',
      'camera=(), microphone=(), geolocation=(), payment=(), usb=()'
    );
    res.setHeader('X-DNS-Prefetch-Control', 'off');
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');

    if (isProduction || req.secure || req.headers['x-forwarded-proto'] === 'https') {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }

    const csp = [
      "default-src 'self'",
      "base-uri 'self'",
      "form-action 'self'",
      "object-src 'none'",
      "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://connect.facebook.net https://apis.google.com https://checkout.razorpay.com",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com data:",
      "img-src 'self' data: blob: https:",
      "media-src 'self' data: blob:",
      "frame-src 'self' https://*.firebaseapp.com https://accounts.google.com https://maps.google.com https://www.google.com https://api.razorpay.com https://checkout.razorpay.com",
      "connect-src 'self' https://*.googleapis.com https://*.firebaseio.com https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://www.google-analytics.com https://region1.google-analytics.com https://api.razorpay.com https://lumberjack.razorpay.com",
      "frame-ancestors 'self' https://aistudio.google.com https://*.google.com",
    ].join('; ');

    res.setHeader('Content-Security-Policy', csp);
    next();
  };
}
