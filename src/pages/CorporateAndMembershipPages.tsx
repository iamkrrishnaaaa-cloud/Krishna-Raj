import React, { useCallback, useEffect, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Users,
  ShieldCheck,
  AlertCircle,
  RefreshCw,
  MessageCircle,
  Lock,
} from 'lucide-react';
import { EMICalculatorWidget } from '../components/common/EMICalculatorWidget';
import { LeadCaptureForm } from '../components/common/LeadCaptureForm';
import { SITE_CONFIG, getWhatsAppEnquiryUrl } from '../config/siteConfig';
import { storageService } from '../services/storageService';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { trackConversionEvent } from '../utils/analytics';

export function CorporatePage() {
  useDocumentTitle(
    'Corporate Homebuying Circles',
    'Organize employee and alumni residential group-buying cohorts with dedicated master plan due diligence and developer negotiation.',
    {
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Corporate', path: '/corporate' },
      ],
    }
  );

  return (
    <main className="py-12 lg:py-16 bg-[#F8F7FF]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-6 space-y-6">
            <p className="text-xs font-semibold tracking-wider text-[#7048E8] uppercase">
              Corporate &amp; Institutional Circles
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#21165C] leading-tight">
              Empower Employees to Buy Homes Together
            </h1>
            <p className="text-base leading-relaxed text-[#666579]">
              Colleagues working in the same technology park or corporate campus already share commute corridors. By forming an internal cohort of 3–7+ buyers, employees unlock collective developer negotiation while retaining complete individual ownership.
            </p>

            <div className="space-y-4 pt-2">
              {[
                {
                  icon: Users,
                  title: 'Zero Co-Ownership Complexity',
                  desc: 'Each employee selects their own unit, loan provider, and registration schedule directly with the builder.',
                },
                {
                  icon: ShieldCheck,
                  title: 'Master Plan & RERA Pre-Screening',
                  desc: 'We present comparative corridor briefs, setback audits, and infrastructure checklists during an on-site or virtual briefing.',
                },
                {
                  icon: Building2,
                  title: 'Dedicated Relationship Desk',
                  desc: 'Coordinated weekend site visits and consolidated commercial proposals without individual broker spam.',
                },
              ].map((item) => (
                <div key={item.title} className="glass-card flex items-start gap-3.5 p-5">
                  <item.icon className="h-5 w-5 shrink-0 text-[#7048E8] mt-0.5" />
                  <div>
                    <h2 className="font-display text-lg font-bold text-[#21165C]">
                      {item.title}
                    </h2>
                    <p className="mt-1 text-sm text-[#666579]">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="glass-card p-6 sm:p-8 shadow-[0_14px_38px_-16px_rgba(33,22,92,0.12)]">
              <h2 className="font-display text-2xl font-bold text-[#21165C]">
                Request a Corporate Briefing
              </h2>
              <p className="mt-1 mb-5 text-sm text-[#666579]">
                For HR teams, employee welfare associations, or colleague groups exploring a residential corridor together.
              </p>

              <LeadCaptureForm
                leadSource="corporate-circle"
                emailRequired={true}
                defaultRequirements="Corporate Homebuying Circle briefing request (5–10 colleagues)"
                submitLabel="Submit Corporate Enquiry"
              />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

interface ChallengeState {
  token: string;
  question: string;
}

export function MembershipPage() {
  useDocumentTitle(
    'Membership – Collective Homebuying Access (₹1,000 INR)',
    'Join Property Group Buying Premium Membership for ₹1,000 INR — master plan audit support, active buyer group priority, and advisory guidance.',
    {
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Membership', path: '/membership' },
      ],
    }
  );

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Noida');
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [challenge, setChallenge] = useState<ChallengeState | null>(null);
  const [challengeAnswer, setChallengeAnswer] = useState('');
  const [loadingChallenge, setLoadingChallenge] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [orderConfirmation, setOrderConfirmation] = useState<{
    orderId: string;
    amountInr: number;
    currency: string;
    paymentStatus: string;
    emailSent: boolean;
  } | null>(null);

  const fetchChallenge = useCallback(async () => {
    setLoadingChallenge(true);
    try {
      const res = await fetch('/api/security/challenge');
      if (res.ok) {
        const data = (await res.json()) as ChallengeState;
        setChallenge(data);
        setChallengeAnswer('');
      }
    } catch {
      // Allow manual retry
    } finally {
      setLoadingChallenge(false);
    }
  }, []);

  useEffect(() => {
    void fetchChallenge();
  }, [fetchChallenge]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError('');

    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();

    if (trimmedName.length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!/^[+\d\s-]{8,16}$/.test(trimmedPhone)) {
      setError('Please enter a valid 10-digit phone number.');
      return;
    }
    if (!consentAccepted) {
      setError('Please confirm consent to proceed with the ₹1,000 INR membership registration.');
      return;
    }
    if (!challenge?.token || !challengeAnswer.trim()) {
      setError('Please answer the security verification question.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/membership', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: trimmedName,
          email: trimmedEmail,
          phone: trimmedPhone,
          city,
          amountInr: SITE_CONFIG.membership.feeAmountInr,
          consentAccepted,
          websiteUrl,
          challengeToken: challenge.token,
          challengeAnswer: challengeAnswer.trim(),
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        orderId?: string;
        amountInr?: number;
        currency?: string;
        paymentStatus?: string;
        emailSent?: boolean;
        error?: string;
      };

      if (!res.ok || !data.ok) {
        setError(data.error || 'Could not process membership registration.');
        void fetchChallenge();
        return;
      }

      storageService.saveMembershipInterest({
        fullName: trimmedName,
        email: trimmedEmail,
        phone: trimmedPhone,
        city,
        plan: `Premium Membership (${SITE_CONFIG.membership.illustrativeFeeLabel} INR) — ${data.orderId}`,
      });

      trackConversionEvent('membership_submit', data.orderId || '1000-INR');

      setOrderConfirmation({
        orderId: data.orderId || 'PGB-MEM',
        amountInr: data.amountInr || SITE_CONFIG.membership.feeAmountInr,
        currency: data.currency || SITE_CONFIG.membership.feeCurrency,
        paymentStatus: data.paymentStatus || 'awaiting-gateway-settlement',
        emailSent: Boolean(data.emailSent),
      });

      setFullName('');
      setEmail('');
      setPhone('');
      setConsentAccepted(false);
      void fetchChallenge();
    } catch {
      setError('Network error while completing membership registration. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="py-12 lg:py-16 bg-[#F8F7FF]">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-xs font-semibold tracking-wider text-[#7048E8] uppercase">
            Premium Buyer Membership
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-5xl font-bold text-[#21165C]">
            Transparent {SITE_CONFIG.membership.illustrativeFeeLabel} INR Membership. Buyer-First Support.
          </h1>
          <p className="mt-3 text-base text-[#666579]">
            Unlock priority buyer cohort access and master plan due diligence at our unified {SITE_CONFIG.membership.illustrativeFeeLabel} INR one-time membership fee.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
          <div className="lg:col-span-6 rounded-2xl bg-gradient-to-br from-[#21165C] via-[#35208F] to-[#4F32C8] p-8 text-white shadow-[0_20px_48px_-16px_rgba(53,32,143,0.4)]">
            <div className="text-xs font-semibold text-[#C4B5FD] uppercase">
              Premium Access Tier
            </div>
            <div className="mt-3 flex items-baseline gap-3">
              <span className="font-mono text-4xl font-bold text-white tabular-nums">
                {SITE_CONFIG.membership.illustrativeFeeLabel}
              </span>
              <span className="text-xs text-[#E6DFFF]/80">
                {SITE_CONFIG.membership.feeFrequencyNote}
              </span>
            </div>

            <ul className="mt-6 space-y-3.5 text-sm text-[#E6DFFF]/90">
              {[
                'Priority matching into active 3–7 buyer project groups',
                'Sanctioned master plan & setback audit briefing before booking',
                'Dedicated relationship manager coordination for site visits',
                'Transparent written breakdown of group terms & brokerage pass-back',
                'Zero pressure to purchase—walk away freely if terms do not fit',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#C4B5FD] mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="mt-6 rounded-xl border border-white/20 bg-white/10 p-4 text-xs text-[#E6DFFF]">
              <div className="flex items-center justify-between font-semibold text-white">
                <span>Checkout Summary</span>
                <span className="font-mono">{SITE_CONFIG.membership.illustrativeFeeLabel} INR</span>
              </div>
              <p className="mt-1 text-[11px] text-[#E6DFFF]/80">
                Server-validated {SITE_CONFIG.membership.illustrativeFeeLabel} INR fee. Payment amount is strictly verified on our server to prevent tampering.
              </p>
            </div>
          </div>

          <div className="glass-card lg:col-span-6 p-6 sm:p-8 shadow-2xs">
            <h2 className="font-display text-2xl font-bold text-[#21165C]">
              Register Premium Membership ({SITE_CONFIG.membership.illustrativeFeeLabel})
            </h2>
            <p className="mt-1 text-xs text-[#666579]">
              Complete your verified registration for the ₹1,000 INR Premium Membership plan.
            </p>

            {orderConfirmation ? (
              <div className="mt-6 rounded-xl border border-[#7048E8]/25 bg-[#F7F5FF] p-5 space-y-3">
                <div className="flex items-center gap-2 font-semibold text-[#21165C]">
                  <CheckCircle2 className="h-5 w-5 text-[#7048E8]" />
                  <span>Membership Order Registered ({orderConfirmation.orderId})</span>
                </div>
                <div className="rounded-lg border border-[#EAE8F2] bg-white p-3 text-xs space-y-1">
                  <div className="flex justify-between">
                    <span className="text-[#666579]">Verified Membership Fee:</span>
                    <span className="font-mono font-bold text-[#21165C]">
                      ₹{orderConfirmation.amountInr.toLocaleString('en-IN')} {orderConfirmation.currency}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#666579]">Order Status:</span>
                    <span className="font-semibold text-[#35208F]">Confirmed for Advisory Onboarding</span>
                  </div>
                </div>
                <p className="text-sm text-[#666579]">
                  Thank you! Your {SITE_CONFIG.membership.illustrativeFeeLabel} INR membership onboarding request is recorded. Our team will reach out with payment settlement &amp; active group allocation details.
                </p>
                <div className="flex flex-wrap gap-2.5 pt-1">
                  <a
                    href={getWhatsAppEnquiryUrl(`Premium Membership (${orderConfirmation.orderId} - ₹1,000 INR)`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#1DB954]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>Confirm via WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setOrderConfirmation(null)}
                    className="rounded-xl border border-[#EAE8F2] bg-white px-4 py-2.5 text-xs font-semibold text-[#35208F] hover:bg-[#F0EDFF] cursor-pointer"
                  >
                    Register Another
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
                {error && (
                  <div className="flex items-start gap-2 rounded-xl bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="sr-only" aria-hidden="true">
                  <label htmlFor="membership-website-url">Website</label>
                  <input
                    id="membership-website-url"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={websiteUrl}
                    onChange={(e) => setWebsiteUrl(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#17162B] mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full min-h-[44px] rounded-xl border border-[#EAE8F2] bg-white px-3.5 py-2.5 text-sm text-[#17162B] focus:border-[#7048E8] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#17162B] mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full min-h-[44px] rounded-xl border border-[#EAE8F2] bg-white px-3.5 py-2.5 text-sm text-[#17162B] focus:border-[#7048E8] focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-[#17162B] mb-1">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98XXXXXXXX"
                      className="w-full min-h-[44px] rounded-xl border border-[#EAE8F2] bg-white px-3.5 py-2.5 text-sm text-[#17162B] focus:border-[#7048E8] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#17162B] mb-1">
                      Target City
                    </label>
                    <select
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full min-h-[44px] rounded-xl border border-[#EAE8F2] bg-white px-3.5 py-2.5 text-sm text-[#17162B] focus:border-[#7048E8] focus:outline-none"
                    >
                      <option value="Noida">Noida</option>
                      <option value="Greater Noida">Greater Noida</option>
                      <option value="Yamuna Expressway">Yamuna Expressway</option>
                      <option value="Gurugram">Gurugram</option>
                      <option value="Delhi">Delhi</option>
                    </select>
                  </div>
                </div>

                {/* Human Check */}
                <div className="rounded-xl border border-[#EAE8F2] bg-[#F8F7FF] p-3">
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#35208F]">
                      <Lock className="h-3.5 w-3.5 text-[#7048E8]" />
                      <span>Security Check: {challenge?.question || 'Loading...'}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => void fetchChallenge()}
                      disabled={loadingChallenge}
                      aria-label="Refresh security challenge"
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-[#7048E8] hover:underline cursor-pointer"
                    >
                      <RefreshCw className={`h-3 w-3 ${loadingChallenge ? 'animate-spin' : ''}`} />
                      <span>New</span>
                    </button>
                  </div>
                  <input
                    type="text"
                    inputMode="numeric"
                    required
                    value={challengeAnswer}
                    onChange={(e) => setChallengeAnswer(e.target.value)}
                    placeholder="Enter answer"
                    className="w-full min-h-[40px] rounded-lg border border-[#EAE8F2] bg-white px-3 py-1.5 text-sm text-[#17162B] focus:border-[#7048E8] focus:outline-none"
                  />
                </div>

                <label className="flex items-start gap-2.5 text-xs text-[#666579] cursor-pointer">
                  <input
                    type="checkbox"
                    required
                    checked={consentAccepted}
                    onChange={(e) => setConsentAccepted(e.target.checked)}
                    className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#EAE8F2] accent-[#7048E8]"
                  />
                  <span>
                    I confirm my {SITE_CONFIG.membership.illustrativeFeeLabel} INR Premium Membership registration and authorize advisory follow-up.
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full min-h-[48px] rounded-xl bg-purple-gradient py-3 text-sm font-semibold text-white hover:opacity-95 shadow-sm disabled:opacity-60 cursor-pointer"
                >
                  {submitting
                    ? 'Processing Registration...'
                    : `Join Premium Membership (${SITE_CONFIG.membership.illustrativeFeeLabel} INR)`}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

export function EMICalculatorPage() {
  useDocumentTitle(
    'Home Loan EMI Calculator',
    'Calculate monthly home loan EMI, total interest payable, and principal breakdown from ₹1 Lakh to ₹13 Crore.',
    {
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'EMI Calculator', path: '/emi-calculator' },
      ],
    }
  );

  return (
    <main className="py-12 lg:py-16 bg-[#F8F7FF] min-h-[75vh]">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-xs font-semibold tracking-wider text-[#7048E8] uppercase">
            Financial Planning Tool
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-5xl font-bold text-[#21165C]">
            EMI Calculator
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#666579]">
            Plan your home purchase budget accurately before joining a 3–7 buyer collective circle.
          </p>
        </div>

        <EMICalculatorWidget />

        <div className="rounded-2xl border border-[#EAE8F2] bg-white p-6 text-xs leading-relaxed text-[#666579]">
          <strong className="text-[#21165C]">Formula Reference:</strong> Standard reducing-balance EMI = P × R × (1+R)^N / ((1+R)^N − 1), where P is principal loan amount, R is monthly interest rate, and N is total monthly instalments. Figures are illustrative estimates; actual bank sanction terms vary.
        </div>
      </div>
    </main>
  );
}
