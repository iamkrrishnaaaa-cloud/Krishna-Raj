import type { DemoUser, EnquiryPayload, GroupJoinPayload, TestimonialItem } from '../types';

const KEYS = {
  ENQUIRIES: 'pgb_demo_enquiries_v1',
  GROUP_JOINS: 'pgb_demo_group_joins_v1',
  NEWSLETTER: 'pgb_demo_newsletter_v1',
  FAVORITES: 'pgb_demo_favorites_v1',
  MEMBERSHIPS: 'pgb_demo_memberships_v1',
  DEMO_USER: 'pgb_demo_user_v1',
  COOKIE_CONSENT: 'pgb_cookie_consent_v1',
  TESTIMONIALS: 'pgb_demo_testimonials_v1',
} as const;

function readList<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeList<T>(key: string, items: T[]): void {
  try {
    localStorage.setItem(key, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors in restricted browsing contexts
  }
}

/**
 * Local demonstration persistence service.
 * Replace each method with real REST/GraphQL API calls when connecting a CRM or database backend.
 */
export const storageService = {
  saveEnquiry(payload: Omit<EnquiryPayload, 'id' | 'createdAt'>): EnquiryPayload {
    const record: EnquiryPayload = {
      ...payload,
      id: `enq_${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    const existing = readList<EnquiryPayload>(KEYS.ENQUIRIES);
    writeList(KEYS.ENQUIRIES, [record, ...existing]);
    return record;
  },

  getEnquiries(): EnquiryPayload[] {
    return readList<EnquiryPayload>(KEYS.ENQUIRIES);
  },

  saveGroupJoin(payload: Omit<GroupJoinPayload, 'id' | 'createdAt'>): GroupJoinPayload {
    const record: GroupJoinPayload = {
      ...payload,
      id: `grp_${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    const existing = readList<GroupJoinPayload>(KEYS.GROUP_JOINS);
    writeList(KEYS.GROUP_JOINS, [record, ...existing]);
    return record;
  },

  getGroupJoins(): GroupJoinPayload[] {
    return readList<GroupJoinPayload>(KEYS.GROUP_JOINS);
  },

  saveNewsletterEmail(email: string): { status: 'saved' | 'duplicate' } {
    const normalized = email.trim().toLowerCase();
    const existing = readList<{ email: string; subscribedAt: string }>(KEYS.NEWSLETTER);
    if (existing.some((item) => item.email === normalized)) {
      return { status: 'duplicate' };
    }
    writeList(KEYS.NEWSLETTER, [
      { email: normalized, subscribedAt: new Date().toISOString() },
      ...existing,
    ]);
    return { status: 'saved' };
  },

  getFavorites(): string[] {
    return readList<string>(KEYS.FAVORITES);
  },

  toggleFavorite(propertyId: string): string[] {
    const current = readList<string>(KEYS.FAVORITES);
    const updated = current.includes(propertyId)
      ? current.filter((id) => id !== propertyId)
      : [...current, propertyId];
    writeList(KEYS.FAVORITES, updated);
    return updated;
  },

  saveMembershipInterest(payload: {
    fullName: string;
    email: string;
    phone: string;
    city: string;
    plan: string;
  }) {
    const existing = readList<Record<string, string>>(KEYS.MEMBERSHIPS);
    const entry = {
      ...payload,
      id: `mem_${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    writeList(KEYS.MEMBERSHIPS, [entry, ...existing]);
    return entry;
  },

  getDemoUser(): DemoUser | null {
    try {
      const raw = localStorage.getItem(KEYS.DEMO_USER);
      return raw ? (JSON.parse(raw) as DemoUser) : null;
    } catch {
      return null;
    }
  },

  signInDemoUser(user: Omit<DemoUser, 'signedInAt'>): DemoUser {
    const record: DemoUser = { ...user, signedInAt: new Date().toISOString() };
    try {
      localStorage.setItem(KEYS.DEMO_USER, JSON.stringify(record));
    } catch {
      // Ignore
    }
    return record;
  },

  signOutDemoUser(): void {
    try {
      localStorage.removeItem(KEYS.DEMO_USER);
    } catch {
      // Ignore
    }
  },

  getCookieConsent(): 'accepted' | 'rejected' | null {
    try {
      const val = localStorage.getItem(KEYS.COOKIE_CONSENT);
      return val === 'accepted' || val === 'rejected' ? val : null;
    } catch {
      return null;
    }
  },

  setCookieConsent(choice: 'accepted' | 'rejected'): void {
    try {
      localStorage.setItem(KEYS.COOKIE_CONSENT, choice);
    } catch {
      // Ignore
    }
  },

  getUserTestimonials(): TestimonialItem[] {
    return readList<TestimonialItem>(KEYS.TESTIMONIALS);
  },

  saveUserTestimonial(item: Omit<TestimonialItem, 'id' | 'initials' | 'isPlaceholderTemplate' | 'submittedAt'>): TestimonialItem {
    const parts = item.customerName.trim().split(/\s+/);
    const initials = parts
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() || '')
      .join('') || 'PB';
    const record: TestimonialItem = {
      ...item,
      id: `rev_${Date.now()}`,
      initials,
      isPlaceholderTemplate: false,
      submittedAt: new Date().toISOString(),
    };
    const existing = readList<TestimonialItem>(KEYS.TESTIMONIALS);
    writeList(KEYS.TESTIMONIALS, [record, ...existing]);
    return record;
  },
};
