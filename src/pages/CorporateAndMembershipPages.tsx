import React, { useCallback, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Building2,
  CheckCircle2,
  Users,
  ShieldCheck,
  AlertCircle,
  RefreshCw,
  MessageCircle,
  Lock,
  Upload,
  Copy,
  Check,
  QrCode,
  ExternalLink,
  CreditCard,
  Crown,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { EMICalculatorWidget } from '../components/common/EMICalculatorWidget';
import { LeadCaptureForm } from '../components/common/LeadCaptureForm';
import { SITE_CONFIG, getWhatsAppEnquiryUrl } from '../config/siteConfig';
import { useAppContext } from '../context/AppContext';
import { storageService } from '../services/storageService';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { trackConversionEvent } from '../utils/analytics';
import type { MembershipPaymentOrder } from '../types';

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

  const { siteContent } = useAppContext();
  const corporateBanner = siteContent.pageBanners?.corporate;

  return (
    <main className="py-12 lg:py-16 bg-[#F8F7FF]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-6 space-y-6">
            <p className="text-xs font-semibold tracking-wider text-[#7048E8] uppercase">
              {corporateBanner?.eyebrow || 'Corporate & Institutional Circles'}
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#21165C] leading-tight">
              {corporateBanner?.title || 'Empower Employees to Buy Homes Together'}
            </h1>
            <p className="text-base leading-relaxed text-[#666579]">
              {corporateBanner?.subtitle ||
                'Colleagues working in the same technology park or corporate campus already share commute corridors. By forming an internal cohort of 3–7+ buyers, employees unlock collective developer negotiation while retaining complete individual ownership.'}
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

interface UpiQrState {
  upiId: string;
  upiName: string;
  upiQrUrl: string;
  upiUri: string;
  amountInr: number;
  qrDataUrl?: string;
}

interface PendingGatewaySession {
  mode: 'razorpay' | 'instant-gateway';
  orderId: string;
  gatewayOrderId: string;
  razorpayOrderId?: string;
  keyId?: string;
  paymentChannel: 'UPI Instant' | 'Card' | 'NetBanking';
  planId: string;
  planName: string;
  amountInr: number;
  currency: string;
  checkoutToken: string;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
}

async function loadRazorpayCheckoutScript(): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  if (window.Razorpay) return true;
  return new Promise((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );
    if (existing) {
      existing.addEventListener('load', () => resolve(Boolean(window.Razorpay)), { once: true });
      existing.addEventListener('error', () => resolve(false), { once: true });
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function MembershipPage() {
  useDocumentTitle(
    'Membership – Premium Group Joining Membership (₹1,100 INR)',
    'Join Property Group Buying Premium Membership for ₹1,100 INR — master plan audit support, active buyer group priority, and instant online activation.',
    {
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Membership', path: '/membership' },
      ],
    }
  );

  const location = useLocation();
  const {
    membershipPlans,
    siteContent,
    currentUser,
    authToken,
    isPremiumMember,
    activeMembershipOrder,
    refreshMembershipStatus,
  } = useAppContext();
  const activePlans = membershipPlans.filter((p) => p.isActive);
  const [selectedPlanId, setSelectedPlanId] = useState<string>(
    activePlans.find((p) => p.isDefault)?.id || activePlans[0]?.id || 'plan-premium-1100'
  );

  const selectedPlan =
    activePlans.find((p) => p.id === selectedPlanId) || activePlans[0];
  const activePriceInr = selectedPlan?.priceInr ?? SITE_CONFIG.membership.feeAmountInr;
  const activePriceLabel = `₹${activePriceInr.toLocaleString('en-IN')}`;

  const [checkoutTab, setCheckoutTab] = useState<'gateway' | 'upi_qr'>('gateway');
  const [paymentChannel, setPaymentChannel] = useState<'UPI Instant' | 'Card' | 'NetBanking'>(
    'UPI Instant'
  );
  const [fullName, setFullName] = useState(currentUser?.fullName || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [city, setCity] = useState(
    ['Noida', 'Greater Noida', 'Yamuna Expressway', 'Delhi'].includes(currentUser?.city || '')
      ? (currentUser?.city as string)
      : 'Noida'
  );
  const [transactionId, setTransactionId] = useState('');
  const [screenshotFile, setScreenshotFile] = useState<File | null>(null);
  const [screenshotPreview, setScreenshotPreview] = useState<string>('');
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [challenge, setChallenge] = useState<ChallengeState | null>(null);
  const [challengeAnswer, setChallengeAnswer] = useState('');
  const [loadingChallenge, setLoadingChallenge] = useState(false);
  const [upiQr, setUpiQr] = useState<UpiQrState | null>(null);
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [verifyingGateway, setVerifyingGateway] = useState(false);
  const [pendingGatewaySession, setPendingGatewaySession] =
    useState<PendingGatewaySession | null>(null);
  const [error, setError] = useState('');
  const [orderConfirmation, setOrderConfirmation] = useState<{
    orderId: string;
    planName: string;
    amountInr: number;
    currency: string;
    transactionId: string;
    paymentStatus: string;
    activated?: boolean;
    paymentMethod?: 'online_gateway' | 'upi_qr';
    emailSent: boolean;
    whatsappAutoSent: boolean;
    whatsappNotifyUrl: string;
  } | null>(null);

  useEffect(() => {
    if (location.hash === '#benefits' || location.hash === '#payment-gateway') {
      const targetId = location.hash.slice(1);
      window.setTimeout(() => {
        document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
    }
  }, [location.hash]);

  useEffect(() => {
    if (currentUser) {
      setFullName((prev) => prev || currentUser.fullName);
      setEmail((prev) => prev || currentUser.email);
      setPhone((prev) => prev || currentUser.phone || '');
      if (
        currentUser.city &&
        ['Noida', 'Greater Noida', 'Yamuna Expressway', 'Delhi'].includes(currentUser.city)
      ) {
        setCity(currentUser.city);
      }
    }
  }, [currentUser]);

  useEffect(() => {
    if (activePlans.length > 0 && !activePlans.some((p) => p.id === selectedPlanId)) {
      setSelectedPlanId(activePlans.find((p) => p.isDefault)?.id || activePlans[0].id);
    }
  }, [activePlans, selectedPlanId]);

  useEffect(() => {
    let active = true;
    fetch(`/api/upi-qr?planId=${encodeURIComponent(selectedPlan?.id || 'plan-premium-1100')}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.ok) {
          setUpiQr(data as UpiQrState);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [selectedPlan?.id]);

  useEffect(() => {
    return () => {
      if (screenshotPreview) URL.revokeObjectURL(screenshotPreview);
    };
  }, [screenshotPreview]);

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

  const handleScreenshotSelect = (files: FileList | null) => {
    const file = files?.[0];
    if (!file) {
      setScreenshotFile(null);
      if (screenshotPreview) URL.revokeObjectURL(screenshotPreview);
      setScreenshotPreview('');
      return;
    }
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Payment screenshot must be a JPG, PNG, or WEBP image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Payment screenshot must be under 5 MB.');
      return;
    }
    setError('');
    if (screenshotPreview) URL.revokeObjectURL(screenshotPreview);
    setScreenshotFile(file);
    setScreenshotPreview(URL.createObjectURL(file));
  };

  const handleCopyUpi = () => {
    const upiText = upiQr?.upiId || siteContent.upiId;
    if (!upiText) return;
    navigator.clipboard?.writeText(upiText).then(() => {
      setCopiedUpi(true);
      window.setTimeout(() => setCopiedUpi(false), 2000);
    }).catch(() => {});
  };

  const verifyGatewayCheckout = useCallback(
    async (
      session: PendingGatewaySession,
      razorpayFields?: {
        razorpay_order_id: string;
        razorpay_payment_id: string;
        razorpay_signature: string;
      }
    ) => {
      setVerifyingGateway(true);
      setError('');
      try {
        const headers: Record<string, string> = { 'Content-Type': 'application/json' };
        if (authToken) headers.Authorization = `Bearer ${authToken}`;

        const res = await fetch('/api/membership/gateway/verify', {
          method: 'POST',
          headers,
          body: JSON.stringify({
            checkoutToken: session.checkoutToken,
            gatewayOrderId: session.gatewayOrderId,
            ...(razorpayFields || {}),
          }),
        });
        const data = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          activated?: boolean;
          order?: MembershipPaymentOrder;
          error?: string;
        };

        if (!res.ok || !data.ok || !data.activated || !data.order) {
          setError(data.error || 'Could not verify online payment. Please try again.');
          return;
        }

        storageService.saveMembershipInterest({
          fullName: data.order.fullName,
          email: data.order.email,
          phone: data.order.phone,
          city: data.order.city,
          plan: `${session.planName} (₹${data.order.amountInr.toLocaleString('en-IN')} INR) — ${data.order.orderId}`,
        });

        trackConversionEvent('membership_submit', data.order.orderId);
        await refreshMembershipStatus();

        setPendingGatewaySession(null);
        setConsentAccepted(false);
        setOrderConfirmation({
          orderId: data.order.orderId,
          planName: session.planName,
          amountInr: data.order.amountInr,
          currency: data.order.currency || 'INR',
          transactionId: data.order.gatewayPaymentId || data.order.gatewayOrderId || data.order.orderId,
          paymentStatus: data.order.paymentStatus || 'Active – Online Payment Verified',
          activated: true,
          paymentMethod: 'online_gateway',
          emailSent: true,
          whatsappAutoSent: false,
          whatsappNotifyUrl: getWhatsAppEnquiryUrl(
            `Premium Membership Activated (${data.order.orderId} - ₹${data.order.amountInr.toLocaleString('en-IN')} INR - Payment ID: ${data.order.gatewayPaymentId || data.order.orderId})`
          ),
        });
      } catch {
        setError('Network error verifying online payment. Please try again.');
      } finally {
        setVerifyingGateway(false);
      }
    },
    [authToken, refreshMembershipStatus]
  );

  const handleStartGatewayPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || verifyingGateway) return;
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
    if (!/^[+\d\s()-]{8,16}$/.test(trimmedPhone)) {
      setError('Please enter a valid 10-digit phone number.');
      return;
    }
    if (!consentAccepted) {
      setError(
        `Please confirm consent to proceed with the ${activePriceLabel} INR one-time online payment.`
      );
      return;
    }

    setSubmitting(true);
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (authToken) headers.Authorization = `Bearer ${authToken}`;

      const res = await fetch('/api/membership/gateway/create-order', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          planId: selectedPlan?.id || 'plan-premium-1100',
          fullName: trimmedName,
          email: trimmedEmail,
          phone: trimmedPhone,
          city,
          paymentChannel,
          consentAccepted: true,
          websiteUrl,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as Partial<PendingGatewaySession> & {
        ok?: boolean;
        error?: string;
      };

      if (!res.ok || !data.ok || !data.checkoutToken || !data.orderId || !data.gatewayOrderId) {
        setError(data.error || 'Could not start online payment gateway.');
        return;
      }

      const gatewaySession: PendingGatewaySession = {
        mode: data.mode === 'razorpay' ? 'razorpay' : 'instant-gateway',
        orderId: data.orderId,
        gatewayOrderId: data.gatewayOrderId,
        razorpayOrderId: data.razorpayOrderId,
        keyId: data.keyId,
        paymentChannel: (data.paymentChannel as PendingGatewaySession['paymentChannel']) || paymentChannel,
        planId: data.planId || selectedPlan?.id || 'plan-premium-1100',
        planName: data.planName || selectedPlan?.name || 'Premium Group Joining Membership',
        amountInr: data.amountInr || activePriceInr,
        currency: data.currency || 'INR',
        checkoutToken: data.checkoutToken,
      };

      if (gatewaySession.mode === 'razorpay' && gatewaySession.keyId && gatewaySession.razorpayOrderId) {
        const sdkLoaded = await loadRazorpayCheckoutScript();
        if (sdkLoaded && window.Razorpay) {
          const rzp = new window.Razorpay({
            key: gatewaySession.keyId,
            amount: gatewaySession.amountInr * 100,
            currency: gatewaySession.currency,
            name: 'Property Group Buying',
            description: `${gatewaySession.planName} (One-Time Payment)`,
            order_id: gatewaySession.razorpayOrderId,
            prefill: {
              name: trimmedName,
              email: trimmedEmail,
              contact: trimmedPhone,
            },
            theme: { color: '#35208F' },
            handler: (response: {
              razorpay_order_id: string;
              razorpay_payment_id: string;
              razorpay_signature: string;
            }) => {
              void verifyGatewayCheckout(gatewaySession, response);
            },
            modal: {
              ondismiss: () => {
                setError('Payment window closed before completion. You can retry anytime.');
              },
            },
          });
          rzp.open();
          return;
        }
      }

      setPendingGatewaySession(gatewaySession);
    } catch {
      setError('Network error initializing online payment gateway. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError('');

    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();
    const trimmedTxnId = transactionId.trim();

    if (trimmedName.length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!/^[+\d\s()-]{8,16}$/.test(trimmedPhone)) {
      setError('Please enter a valid 10-digit phone number.');
      return;
    }
    if (trimmedTxnId.length < 4) {
      setError('Please enter your UPI Transaction ID / UTR reference number.');
      return;
    }
    if (!screenshotFile) {
      setError('Please upload your UPI payment screenshot for admin verification.');
      return;
    }
    if (!consentAccepted) {
      setError(`Please confirm consent to proceed with the ${activePriceLabel} INR membership registration.`);
      return;
    }
    if (!challenge?.token || !challengeAnswer.trim()) {
      setError('Please answer the security verification question.');
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('planId', selectedPlan?.id || 'plan-premium-1100');
      formData.append('amountInr', String(activePriceInr));
      formData.append('fullName', trimmedName);
      formData.append('email', trimmedEmail);
      formData.append('phone', trimmedPhone);
      formData.append('city', city);
      formData.append('transactionId', trimmedTxnId);
      formData.append('consentAccepted', 'true');
      formData.append('websiteUrl', websiteUrl);
      formData.append('challengeToken', challenge.token);
      formData.append('challengeAnswer', challengeAnswer.trim());
      formData.append('screenshot', screenshotFile);

      const headers: Record<string, string> = {};
      if (authToken) {
        headers.Authorization = `Bearer ${authToken}`;
      }

      const res = await fetch('/api/membership/submit-payment', {
        method: 'POST',
        headers,
        body: formData,
      });

      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        orderId?: string;
        planName?: string;
        amountInr?: number;
        currency?: string;
        transactionId?: string;
        paymentStatus?: string;
        emailSent?: boolean;
        whatsappAutoSent?: boolean;
        whatsappNotifyUrl?: string;
        error?: string;
      };

      if (!res.ok || !data.ok) {
        setError(data.error || 'Could not process membership payment submission.');
        void fetchChallenge();
        return;
      }

      storageService.saveMembershipInterest({
        fullName: trimmedName,
        email: trimmedEmail,
        phone: trimmedPhone,
        city,
        plan: `${data.planName || selectedPlan?.name || 'Premium Membership'} (${activePriceLabel} INR) — ${data.orderId}`,
      });

      trackConversionEvent('membership_submit', data.orderId || String(activePriceInr));
      await refreshMembershipStatus();

      setOrderConfirmation({
        orderId: data.orderId || 'PGB-MEM',
        planName: data.planName || selectedPlan?.name || 'Premium Group Joining Membership',
        amountInr: data.amountInr || activePriceInr,
        currency: data.currency || SITE_CONFIG.membership.feeCurrency,
        transactionId: data.transactionId || trimmedTxnId,
        paymentStatus: data.paymentStatus || 'Pending Admin Verification',
        activated: false,
        paymentMethod: 'upi_qr',
        emailSent: Boolean(data.emailSent),
        whatsappAutoSent: Boolean(data.whatsappAutoSent),
        whatsappNotifyUrl:
          data.whatsappNotifyUrl ||
          getWhatsAppEnquiryUrl(`Membership (${data.orderId} - ${activePriceLabel} INR - UTR: ${trimmedTxnId})`),
      });

      setTransactionId('');
      setScreenshotFile(null);
      if (screenshotPreview) URL.revokeObjectURL(screenshotPreview);
      setScreenshotPreview('');
      setConsentAccepted(false);
      void fetchChallenge();
    } catch {
      setError('Network error while submitting membership payment. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const displayQrSrc = upiQr?.upiQrUrl || upiQr?.qrDataUrl || '';
  const membershipBanner = siteContent.pageBanners?.membership;

  return (
    <main className="py-12 lg:py-16 bg-[#F8F7FF]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-xs font-semibold tracking-wider text-[#7048E8] uppercase">
            {membershipBanner?.eyebrow || 'Premium Group Joining Membership'}
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-5xl font-bold text-[#21165C]">
            {membershipBanner?.title
              ? membershipBanner.title
              : siteContent.membershipHeadline &&
                  siteContent.membershipHeadline !== 'Join the Buyer Circle for Just ₹1,000 INR' &&
                  siteContent.membershipHeadline !== 'Join the Buyer Circle for Just ₹1,100 INR'
                ? siteContent.membershipHeadline
                : `Premium Membership (${SITE_CONFIG.membership.illustrativeFeeLabel} One-Time)`}
          </h1>
          <p className="mt-3 text-base text-[#666579]">
            {membershipBanner?.subtitle
              ? membershipBanner.subtitle
              : siteContent.membershipSubtitle &&
                  siteContent.membershipSubtitle !==
                    'A transparent one-time ₹1,000 INR registration unlocks priority project cohort matching, master plan audit briefings, and collective developer negotiations.' &&
                  siteContent.membershipSubtitle !==
                    'A transparent one-time ₹1,100 INR registration unlocks priority project cohort matching, master plan audit briefings, and collective developer negotiations.'
                ? siteContent.membershipSubtitle
                : `Unlock priority buyer cohort access and master plan due diligence across Noida, Greater Noida, Yamuna Expressway & Delhi for a one-time ${SITE_CONFIG.membership.illustrativeFeeLabel} payment.`}
          </p>
        </div>

        {isPremiumMember && (
          <div className="mt-8 rounded-2xl border border-emerald-200 bg-emerald-50/90 p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
                <Crown className="h-5 w-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-emerald-900">
                  Your Premium Membership is Active
                </div>
                <p className="text-xs text-emerald-800 mt-0.5">
                  {activeMembershipOrder
                    ? `Order ${activeMembershipOrder.orderId} · ${activeMembershipOrder.planLabel}`
                    : 'Your account has active Premium Group Joining Membership access.'}
                </p>
              </div>
            </div>
            <Link
              to="/account"
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 self-start sm:self-center"
            >
              <span>View Status in Dashboard</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}

        {/* Plan Selector (shows when admin adds additional membership plans) */}
        {activePlans.length > 1 && (
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {activePlans.map((plan) => (
              <button
                key={plan.id}
                type="button"
                onClick={() => setSelectedPlanId(plan.id)}
                className={`rounded-2xl px-5 py-3 text-left border transition-all cursor-pointer ${
                  plan.id === selectedPlan?.id
                    ? 'border-[#7048E8] bg-[#21165C] text-white shadow-md'
                    : 'border-[#EAE8F2] bg-white text-[#21165C] hover:border-[#7048E8]/50'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="font-display text-sm font-bold">{plan.name}</span>
                  {plan.badge && (
                    <span className="rounded-full bg-[#7048E8] px-2 py-0.5 text-[10px] font-semibold text-white">
                      {plan.badge}
                    </span>
                  )}
                </div>
                <div className="mt-0.5 font-mono text-base font-bold">
                  ₹{plan.priceInr.toLocaleString('en-IN')} INR
                </div>
              </button>
            ))}
          </div>
        )}

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
          {/* Left Column: Plan Details + Benefits + UPI QR Code Box */}
          <div className="lg:col-span-5 space-y-6">
            <div
              id="benefits"
              className="scroll-mt-24 rounded-2xl bg-gradient-to-br from-[#21165C] via-[#35208F] to-[#4F32C8] p-7 sm:p-8 text-white shadow-[0_20px_48px_-16px_rgba(53,32,143,0.4)]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#C4B5FD] uppercase">
                  {selectedPlan?.name || 'Premium Group Joining Membership'}
                </span>
                {selectedPlan?.badge && (
                  <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-semibold text-[#E6DFFF]">
                    {selectedPlan.badge}
                  </span>
                )}
              </div>
              <div className="mt-3 flex items-baseline gap-3">
                <span className="font-mono text-4xl font-bold text-white tabular-nums">
                  {activePriceLabel}
                </span>
                <span className="text-xs text-[#E6DFFF]/80">
                  {selectedPlan?.durationLabel || SITE_CONFIG.membership.feeFrequencyNote}
                </span>
              </div>

              <ul className="mt-6 space-y-3 text-sm text-[#E6DFFF]/90">
                {(selectedPlan?.features?.length
                  ? selectedPlan.features
                  : [
                      'Priority matching into active 3–7 buyer project groups',
                      'Sanctioned master plan & setback audit briefing before booking',
                      'Dedicated relationship manager coordination for site visits',
                      'Transparent written breakdown of group terms & brokerage pass-back',
                      'Zero pressure to purchase—walk away freely if terms do not fit',
                    ]
                ).map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#C4B5FD] mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-6 rounded-xl border border-white/20 bg-white/10 p-4 text-xs text-[#E6DFFF]">
                <div className="flex items-center justify-between font-semibold text-white">
                  <span>Checkout Summary</span>
                  <span className="font-mono">{activePriceLabel} INR (One-Time)</span>
                </div>
                <p className="mt-1 text-[11px] text-[#E6DFFF]/80">
                  Server-verified {activePriceLabel} INR fee. Pay instantly via our Online Payment Gateway for automatic activation, or upload a UPI QR receipt.
                </p>
              </div>
            </div>

            {/* Scannable UPI QR Code Card */}
            <div className="glass-card p-6 text-center space-y-4 shadow-2xs">
              <div className="flex items-center justify-center gap-2 text-[#21165C]">
                <QrCode className="h-5 w-5 text-[#7048E8]" />
                <h2 className="font-display text-lg font-bold">
                  Alternate Option: Pay {activePriceLabel} via UPI QR
                </h2>
              </div>

              <div className="mx-auto inline-flex items-center justify-center rounded-2xl border border-[#EAE8F2] bg-white p-3 shadow-xs">
                {displayQrSrc ? (
                  <img
                    src={displayQrSrc}
                    alt={`UPI Payment QR Code for ${activePriceLabel} INR`}
                    className="h-48 w-48 object-contain"
                  />
                ) : (
                  <div className="h-48 w-48 flex items-center justify-center text-xs text-[#666579]">
                    Loading UPI QR...
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-[#EAE8F2] bg-[#F8F7FF] p-3 text-xs space-y-1.5">
                <div className="font-semibold text-[#21165C]">
                  {upiQr?.upiName || siteContent.upiName}
                </div>
                <div className="flex items-center justify-center gap-2">
                  <span className="font-mono font-bold text-[#35208F]">
                    {upiQr?.upiId || siteContent.upiId}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyUpi}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#EAE8F2] bg-white px-2 py-1 text-[11px] font-semibold text-[#35208F] hover:bg-[#F0EDFF] cursor-pointer"
                  >
                    {copiedUpi ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                    <span>{copiedUpi ? 'Copied' : 'Copy UPI ID'}</span>
                  </button>
                </div>
                {upiQr?.upiUri && (
                  <a
                    href={upiQr.upiUri}
                    className="mt-1 inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#7048E8] hover:underline"
                  >
                    <ExternalLink className="h-3 w-3" />
                    <span>Open in UPI App ({activePriceLabel})</span>
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Online Payment Gateway & UPI Receipt Verification */}
          <div id="payment-gateway" className="scroll-mt-24 glass-card lg:col-span-7 p-6 sm:p-8 shadow-2xs">
            <h2 className="font-display text-2xl font-bold text-[#21165C]">
              Activate Premium Membership ({activePriceLabel})
            </h2>
            <p className="mt-1 text-xs text-[#666579]">
              Choose instant online payment for immediate activation or upload a UPI QR screenshot for manual review.
            </p>

            {/* Payment Mode Switcher */}
            {!orderConfirmation && !pendingGatewaySession && (
              <div className="mt-5 grid grid-cols-2 gap-2 rounded-xl bg-[#F0EDFF] p-1">
                <button
                  type="button"
                  onClick={() => {
                    setCheckoutTab('gateway');
                    setError('');
                  }}
                  className={`flex items-center justify-center gap-1.5 rounded-lg py-2.5 px-3 text-xs font-semibold transition-all cursor-pointer ${
                    checkoutTab === 'gateway'
                      ? 'bg-white text-[#21165C] shadow-xs'
                      : 'text-[#666579] hover:text-[#35208F]'
                  }`}
                >
                  <CreditCard className="h-3.5 w-3.5 text-[#7048E8]" />
                  <span>Online Payment Gateway</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCheckoutTab('upi_qr');
                    setError('');
                  }}
                  className={`flex items-center justify-center gap-1.5 rounded-lg py-2.5 px-3 text-xs font-semibold transition-all cursor-pointer ${
                    checkoutTab === 'upi_qr'
                      ? 'bg-white text-[#21165C] shadow-xs'
                      : 'text-[#666579] hover:text-[#35208F]'
                  }`}
                >
                  <QrCode className="h-3.5 w-3.5 text-[#7048E8]" />
                  <span>UPI QR &amp; Receipt Upload</span>
                </button>
              </div>
            )}

            {orderConfirmation ? (
              <div className="mt-6 rounded-xl border border-[#7048E8]/25 bg-[#F7F5FF] p-5 space-y-3.5">
                <div className="flex items-center gap-2 font-semibold text-[#21165C]">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                  <span>
                    {orderConfirmation.activated
                      ? `Premium Membership Activated (${orderConfirmation.orderId})`
                      : `Payment Submitted (${orderConfirmation.orderId})`}
                  </span>
                </div>
                <div className="rounded-lg border border-[#EAE8F2] bg-white p-3.5 text-xs space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-[#666579]">Plan Selected:</span>
                    <span className="font-semibold text-[#21165C]">{orderConfirmation.planName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#666579]">Verified Amount:</span>
                    <span className="font-mono font-bold text-[#21165C]">
                      ₹{orderConfirmation.amountInr.toLocaleString('en-IN')} {orderConfirmation.currency}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#666579]">
                      {orderConfirmation.paymentMethod === 'online_gateway'
                        ? 'Gateway Payment ID:'
                        : 'UPI Transaction / UTR:'}
                    </span>
                    <span className="font-mono font-semibold text-[#35208F]">
                      {orderConfirmation.transactionId}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#666579]">Membership Status:</span>
                    <span
                      className={`font-semibold ${
                        orderConfirmation.activated ? 'text-emerald-700' : 'text-amber-700'
                      }`}
                    >
                      {orderConfirmation.paymentStatus}
                    </span>
                  </div>
                </div>
                <p className="text-sm text-[#666579]">
                  {orderConfirmation.activated
                    ? 'Your ₹1,100 INR Premium Group Joining Membership is now ACTIVE and synced with your dashboard!'
                    : `Thank you! Your UPI payment screenshot and transaction reference have been logged for admin approval${
                        orderConfirmation.emailSent ? ' and emailed to jasronrealestate@gmail.com.' : '.'
                      }`}
                </p>
                <div className="flex flex-wrap gap-2.5 pt-1">
                  {currentUser && (
                    <Link
                      to="/account"
                      className="inline-flex items-center gap-2 rounded-xl bg-purple-gradient px-4 py-2.5 text-xs font-semibold text-white hover:opacity-95"
                    >
                      <Crown className="h-4 w-4" />
                      <span>View Status in Dashboard</span>
                    </Link>
                  )}
                  <a
                    href={orderConfirmation.whatsappNotifyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#1DB954]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>Confirm on WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setOrderConfirmation(null)}
                    className="rounded-xl border border-[#EAE8F2] bg-white px-4 py-2.5 text-xs font-semibold text-[#35208F] hover:bg-[#F0EDFF] cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : pendingGatewaySession ? (
              <div className="mt-6 rounded-2xl border border-[#7048E8]/30 bg-[#F7F5FF] p-5 sm:p-6 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-[#21165C]">
                    <Lock className="h-5 w-5 text-[#7048E8]" />
                    <h3 className="font-display text-lg font-bold">
                      Secure Online Payment Authorization
                    </h3>
                  </div>
                  <span className="rounded-full bg-[#35208F] px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-white">
                    HMAC-SHA256 Verified
                  </span>
                </div>

                {error && (
                  <div className="flex items-start gap-2 rounded-xl bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="rounded-xl border border-[#EAE8F2] bg-white p-4 text-xs space-y-2">
                  <div className="flex justify-between">
                    <span className="text-[#666579]">Plan:</span>
                    <span className="font-semibold text-[#21165C]">{pendingGatewaySession.planName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#666579]">Payment Channel:</span>
                    <span className="font-semibold text-[#35208F]">{pendingGatewaySession.paymentChannel}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#666579]">Order Reference:</span>
                    <span className="font-mono font-semibold text-[#21165C]">{pendingGatewaySession.orderId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#666579]">Gateway Session ID:</span>
                    <span className="font-mono text-[#666579]">{pendingGatewaySession.gatewayOrderId}</span>
                  </div>
                  <div className="flex justify-between border-t border-[#EAE8F2] pt-2">
                    <span className="font-semibold text-[#21165C]">Payable One-Time Fee:</span>
                    <span className="font-mono text-base font-bold text-[#35208F]">
                      ₹{pendingGatewaySession.amountInr.toLocaleString('en-IN')} {pendingGatewaySession.currency}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5">
                  <button
                    type="button"
                    disabled={verifyingGateway}
                    onClick={() => void verifyGatewayCheckout(pendingGatewaySession)}
                    className="flex flex-1 min-h-[48px] items-center justify-center gap-2 rounded-xl bg-purple-gradient px-5 py-3 text-sm font-semibold text-white shadow-sm hover:opacity-95 disabled:opacity-60 cursor-pointer"
                  >
                    <Sparkles className="h-4 w-4" />
                    <span>
                      {verifyingGateway
                        ? 'Verifying & Activating Membership...'
                        : `Authorize & Complete ₹${pendingGatewaySession.amountInr.toLocaleString('en-IN')} Payment`}
                    </span>
                  </button>
                  <button
                    type="button"
                    disabled={verifyingGateway}
                    onClick={() => setPendingGatewaySession(null)}
                    className="min-h-[48px] rounded-xl border border-[#EAE8F2] bg-white px-4 py-3 text-xs font-semibold text-[#666579] hover:text-[#21165C] cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : checkoutTab === 'gateway' ? (
              <form onSubmit={handleStartGatewayPayment} className="mt-5 space-y-4" noValidate>
                {error && (
                  <div className="flex items-start gap-2 rounded-xl bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="sr-only" aria-hidden="true">
                  <label htmlFor="membership-gateway-website-url">Website</label>
                  <input
                    id="membership-gateway-website-url"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={websiteUrl}
                    onChange={(e) => setWebsiteUrl(e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
                      <option value="Delhi">Delhi</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#17162B] mb-2">
                    Select Payment Channel
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['UPI Instant', 'Card', 'NetBanking'] as const).map((channel) => (
                      <button
                        key={channel}
                        type="button"
                        onClick={() => setPaymentChannel(channel)}
                        className={`min-h-[42px] rounded-xl border px-3 py-2 text-xs font-semibold transition-all cursor-pointer ${
                          paymentChannel === channel
                            ? 'border-[#7048E8] bg-[#F0EDFF] text-[#21165C] shadow-2xs'
                            : 'border-[#EAE8F2] bg-white text-[#666579] hover:border-[#7048E8]/40'
                        }`}
                      >
                        {channel}
                      </button>
                    ))}
                  </div>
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
                    I authorize a one-time payment of {activePriceLabel} INR for immediate Premium Group Joining Membership activation.
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={submitting}
                  className="flex w-full min-h-[48px] items-center justify-center gap-2 rounded-xl bg-purple-gradient py-3 text-sm font-semibold text-white hover:opacity-95 shadow-sm disabled:opacity-60 cursor-pointer"
                >
                  <Lock className="h-4 w-4" />
                  <span>
                    {submitting
                      ? 'Initializing Secure Gateway...'
                      : `Pay ${activePriceLabel} Online & Activate Now`}
                  </span>
                </button>
              </form>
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

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
                      <option value="Delhi">Delhi</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#17162B] mb-1">
                    UPI Transaction ID / UTR Number *
                  </label>
                  <input
                    type="text"
                    required
                    value={transactionId}
                    onChange={(e) => setTransactionId(e.target.value)}
                    placeholder="e.g. 412345678901 or UPI Ref ID"
                    className="w-full min-h-[44px] rounded-xl border border-[#EAE8F2] bg-white px-3.5 py-2.5 text-sm font-mono text-[#17162B] focus:border-[#7048E8] focus:outline-none"
                  />
                </div>

                {/* Payment Screenshot Upload */}
                <div className="rounded-xl border border-dashed border-[#7048E8]/40 bg-[#F8F7FF] p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="text-xs font-semibold text-[#21165C]">
                        Upload Payment Screenshot *
                      </div>
                      <p className="text-[11px] text-[#666579]">
                        JPG, PNG, or WEBP up to 5MB showing your ₹{activePriceInr.toLocaleString('en-IN')} UPI payment receipt.
                      </p>
                    </div>
                    <label className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[#EAE8F2] bg-white px-4 py-2 text-xs font-semibold text-[#35208F] hover:bg-[#F0EDFF] cursor-pointer">
                      <Upload className="h-4 w-4 text-[#7048E8]" />
                      <span>{screenshotFile ? 'Change Screenshot' : 'Select Screenshot'}</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="sr-only"
                        onChange={(e) => handleScreenshotSelect(e.target.files)}
                      />
                    </label>
                  </div>

                  {screenshotPreview && (
                    <div className="flex items-center gap-3 rounded-lg border border-[#EAE8F2] bg-white p-2.5">
                      <img
                        src={screenshotPreview}
                        alt="Selected UPI screenshot preview"
                        className="h-16 w-16 rounded-lg object-cover border border-[#EAE8F2]"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-xs font-semibold text-[#21165C]">
                          {screenshotFile?.name}
                        </div>
                        <div className="text-[11px] text-[#666579]">
                          Ready for secure admin verification
                        </div>
                      </div>
                    </div>
                  )}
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
                    I confirm my {activePriceLabel} INR membership payment submission and authorize verification via email &amp; WhatsApp.
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full min-h-[48px] rounded-xl bg-purple-gradient py-3 text-sm font-semibold text-white hover:opacity-95 shadow-sm disabled:opacity-60 cursor-pointer"
                >
                  {submitting
                    ? 'Uploading Receipt & Submitting...'
                    : `Submit Payment Verification (${activePriceLabel} INR)`}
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
