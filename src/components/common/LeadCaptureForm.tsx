import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  MessageCircle,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { SAMPLE_PROPERTIES } from '../../data/propertiesData';
import { SITE_CONFIG, getWhatsAppEnquiryUrl } from '../../config/siteConfig';
import { useAppContext } from '../../context/AppContext';
import { storageService } from '../../services/storageService';
import { trackConversionEvent } from '../../utils/analytics';

interface ChallengePayload {
  token: string;
  question: string;
}

export interface LeadCaptureFormProps {
  leadSource?: string;
  defaultProject?: string;
  defaultLocation?: string;
  defaultBudget?: string;
  defaultPropertyType?: string;
  defaultMembershipInterest?: boolean;
  defaultRequirements?: string;
  emailRequired?: boolean;
  compact?: boolean;
  submitLabel?: string;
  onSuccess?: (result: { leadId: string; qualificationStatus: string }) => void;
}

export function LeadCaptureForm({
  leadSource = 'website-form',
  defaultProject = SAMPLE_PROPERTIES[0].name,
  defaultLocation = 'Noida',
  defaultBudget = '₹2 Cr – ₹5 Cr',
  defaultPropertyType = '3 BHK',
  defaultMembershipInterest = false,
  defaultRequirements = '',
  emailRequired = false,
  compact = false,
  submitLabel = 'Submit Advisory Enquiry',
  onSuccess,
}: LeadCaptureFormProps) {
  const { properties, currentUser, authToken } = useAppContext();
  const projectList = properties.length > 0 ? properties : SAMPLE_PROPERTIES;

  const [fullName, setFullName] = useState(currentUser?.fullName || '');
  const [mobileNumber, setMobileNumber] = useState(currentUser?.phone || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [preferredLocation, setPreferredLocation] = useState(defaultLocation);
  const [propertyType, setPropertyType] = useState(defaultPropertyType);
  const [preferredProject, setPreferredProject] = useState(defaultProject);
  const [budget, setBudget] = useState(defaultBudget);
  const [purposeOfInvestment, setPurposeOfInvestment] = useState('Self-Use Home');
  const [purchaseTimeline, setPurchaseTimeline] = useState('Immediate (0–3 Months)');
  const [preferredContactMethod, setPreferredContactMethod] = useState('Phone Call');
  const [groupBuyingInterest, setGroupBuyingInterest] = useState(true);
  const [membershipInterest, setMembershipInterest] = useState(defaultMembershipInterest);
  const [additionalRequirements, setAdditionalRequirements] = useState(defaultRequirements);
  const [consentAccepted, setConsentAccepted] = useState(false);

  useEffect(() => {
    if (currentUser) {
      setFullName((prev) => prev || currentUser.fullName);
      setEmail((prev) => prev || currentUser.email);
      setMobileNumber((prev) => prev || currentUser.phone || '');
    }
  }, [currentUser]);

  // Bot & spam defense
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [challenge, setChallenge] = useState<ChallengePayload | null>(null);
  const [challengeAnswer, setChallengeAnswer] = useState('');
  const [loadingChallenge, setLoadingChallenge] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<{
    leadId: string;
    qualificationStatus: string;
    project: string;
  } | null>(null);

  const fetchChallenge = useCallback(async () => {
    setLoadingChallenge(true);
    try {
      const res = await fetch('/api/security/challenge');
      if (res.ok) {
        const data = (await res.json()) as ChallengePayload;
        setChallenge(data);
        setChallengeAnswer('');
      }
    } catch {
      // Challenge retry remains available via button
    } finally {
      setLoadingChallenge(false);
    }
  }, []);

  useEffect(() => {
    void fetchChallenge();
  }, [fetchChallenge]);

  useEffect(() => {
    if (defaultProject) setPreferredProject(defaultProject);
  }, [defaultProject]);

  useEffect(() => {
    if (defaultRequirements) setAdditionalRequirements(defaultRequirements);
  }, [defaultRequirements]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError('');

    const trimmedName = fullName.trim();
    const trimmedPhone = mobileNumber.trim();
    const trimmedEmail = email.trim();

    if (trimmedName.length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[+\d\s-]{8,16}$/.test(trimmedPhone)) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if ((emailRequired || trimmedEmail) && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!consentAccepted) {
      setError('Please confirm consent for advisory follow-up before submitting.');
      return;
    }
    if (!challenge?.token || !challengeAnswer.trim()) {
      setError('Please answer the security verification question.');
      return;
    }

    setSubmitting(true);
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (authToken) {
        headers.Authorization = `Bearer ${authToken}`;
      }
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          fullName: trimmedName,
          mobileNumber: trimmedPhone,
          email: trimmedEmail,
          preferredLocation,
          propertyType,
          preferredProject,
          budget,
          purposeOfInvestment,
          purchaseTimeline,
          groupBuyingInterest,
          membershipInterest,
          preferredContactMethod,
          additionalRequirements: additionalRequirements.trim(),
          leadSource,
          consentAccepted,
          websiteUrl,
          challengeToken: challenge.token,
          challengeAnswer: challengeAnswer.trim(),
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        leadId?: string;
        qualificationStatus?: string;
        duplicate?: boolean;
        existingLeadId?: string;
        error?: string;
      };

      if (!res.ok || !data.ok) {
        setError(data.error || 'Could not submit your enquiry. Please check your details.');
        void fetchChallenge();
        return;
      }

      storageService.saveEnquiry({
        fullName: trimmedName,
        phone: trimmedPhone,
        email: trimmedEmail || 'not-provided@client',
        city: preferredLocation,
        projectInterest: preferredProject,
        configuration: propertyType,
        message: additionalRequirements.trim() || `${purposeOfInvestment} (${budget})`,
        type: leadSource === 'corporate-circle' ? 'corporate' : 'enquiry',
      });

      trackConversionEvent('lead_submit', `${leadSource}:${preferredProject}`);

      const leadId = data.leadId || 'PGB-LEAD';
      const qualificationStatus = data.qualificationStatus || 'Qualified';
      setResult({
        leadId,
        qualificationStatus,
        project: preferredProject,
      });

      setFullName('');
      setMobileNumber('');
      setEmail('');
      setAdditionalRequirements('');
      setConsentAccepted(false);
      void fetchChallenge();
      onSuccess?.({ leadId, qualificationStatus });
    } catch {
      setError('Network error while submitting your enquiry. Please try again or reach us on WhatsApp.');
    } finally {
      setSubmitting(false);
    }
  };

  if (result) {
    return (
      <div className="rounded-2xl border border-[#7048E8]/25 bg-[#F7F5FF] p-5 sm:p-6 space-y-3">
        <div className="flex items-center gap-2.5 text-[#21165C]">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-[#7048E8]" />
          <span className="font-semibold">
            Enquiry Registered ({result.leadId})
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-lg bg-white px-2.5 py-1 font-semibold text-[#35208F] border border-[#E6DFFF]">
            Priority: {result.qualificationStatus}
          </span>
          <span className="text-[#666579]">Project: {result.project}</span>
        </div>
        <p className="text-sm leading-relaxed text-[#666579]">
          Our advisory team has logged your request and will connect via your preferred contact method. Need faster coordination?
        </p>
        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <a
            href={getWhatsAppEnquiryUrl(result.project)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackConversionEvent('whatsapp_click', `lead-success:${result.project}`)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#1DB954]"
          >
            <MessageCircle className="h-4 w-4" />
            <span>Continue on WhatsApp</span>
          </a>
          <button
            type="button"
            onClick={() => setResult(null)}
            className="rounded-xl border border-[#EAE8F2] bg-white px-4 py-2.5 text-xs font-semibold text-[#35208F] hover:bg-[#F0EDFF] cursor-pointer"
          >
            Submit Another Enquiry
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Honeypot trap */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor={`website-url-${leadSource}`}>Website</label>
        <input
          id={`website-url-${leadSource}`}
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={websiteUrl}
          onChange={(e) => setWebsiteUrl(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="min-w-0">
          <label className="block text-xs font-semibold text-[#17162B] mb-1">
            Full Name *
          </label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your full name"
            className="w-full min-h-[44px] rounded-xl border border-[#EAE8F2] bg-white px-3.5 py-2 text-sm text-[#17162B] placeholder:text-[#85839A] focus:border-[#7048E8] focus:outline-none"
          />
        </div>
        <div className="min-w-0">
          <label className="block text-xs font-semibold text-[#17162B] mb-1">
            Mobile Number *
          </label>
          <input
            type="tel"
            required
            value={mobileNumber}
            onChange={(e) => setMobileNumber(e.target.value)}
            placeholder="+91 98XXXXXXXX"
            className="w-full min-h-[44px] rounded-xl border border-[#EAE8F2] bg-white px-3.5 py-2 text-sm text-[#17162B] placeholder:text-[#85839A] focus:border-[#7048E8] focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="min-w-0">
          <label className="block text-xs font-semibold text-[#17162B] mb-1">
            Email Address {emailRequired ? '*' : '(Optional)'}
          </label>
          <input
            type="email"
            required={emailRequired}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
            className="w-full min-h-[44px] rounded-xl border border-[#EAE8F2] bg-white px-3.5 py-2 text-sm text-[#17162B] placeholder:text-[#85839A] focus:border-[#7048E8] focus:outline-none"
          />
        </div>
        <div className="min-w-0">
          <label className="block text-xs font-semibold text-[#17162B] mb-1">
            Preferred Location
          </label>
          <select
            value={preferredLocation}
            onChange={(e) => setPreferredLocation(e.target.value)}
            className="w-full min-h-[44px] rounded-xl border border-[#EAE8F2] bg-white px-3.5 py-2 text-sm text-[#17162B] focus:border-[#7048E8] focus:outline-none"
          >
            <option value="Noida">Noida</option>
            <option value="Greater Noida">Greater Noida</option>
            <option value="Yamuna Expressway">Yamuna Expressway</option>
            <option value="Delhi">Delhi</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="min-w-0">
          <label className="block text-xs font-semibold text-[#17162B] mb-1">
            Property Type
          </label>
          <select
            value={propertyType}
            onChange={(e) => setPropertyType(e.target.value)}
            className="w-full min-h-[44px] rounded-xl border border-[#EAE8F2] bg-white px-3.5 py-2 text-sm text-[#17162B] focus:border-[#7048E8] focus:outline-none"
          >
            <option value="3 BHK">Residential · 3 BHK Apartment</option>
            <option value="4 BHK">Residential · 4 BHK Luxury</option>
            <option value="5 BHK">Residential · 5 BHK Sky Suite</option>
            <option value="Penthouse / Duplex">Residential · Penthouse / Duplex</option>
            <option value="Residential Plot / Villa">Residential Plot / Villa</option>
            <option value="Commercial Property">Commercial Space / Office / Retail</option>
            <option value="Industrial Property">Industrial Land / Warehouse / Factory</option>
          </select>
        </div>
        <div className="min-w-0">
          <label className="block text-xs font-semibold text-[#17162B] mb-1">
            Investment Budget
          </label>
          <select
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            className="w-full min-h-[44px] rounded-xl border border-[#EAE8F2] bg-white px-3.5 py-2 text-sm text-[#17162B] focus:border-[#7048E8] focus:outline-none"
          >
            <option value="Under ₹2 Cr">Under ₹2 Cr</option>
            <option value="₹2 Cr – ₹5 Cr">₹2 Cr – ₹5 Cr</option>
            <option value="₹5 Cr – ₹10 Cr">₹5 Cr – ₹10 Cr</option>
            <option value="₹10 Cr+">₹10 Cr+</option>
          </select>
        </div>
      </div>

      {!compact && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="min-w-0">
            <label className="block text-xs font-semibold text-[#17162B] mb-1">
              Purpose of Investment
            </label>
            <select
              value={purposeOfInvestment}
              onChange={(e) => setPurposeOfInvestment(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-[#EAE8F2] bg-white px-3.5 py-2 text-sm text-[#17162B] focus:border-[#7048E8] focus:outline-none"
            >
              <option value="Self-Use Home">Self-Use Family Home</option>
              <option value="Capital Appreciation">Capital Appreciation</option>
              <option value="Rental Yield">Rental Yield</option>
              <option value="Corporate Employee Cohort">Corporate Employee Cohort</option>
            </select>
          </div>
          <div className="min-w-0">
            <label className="block text-xs font-semibold text-[#17162B] mb-1">
              Purchase Timeline
            </label>
            <select
              value={purchaseTimeline}
              onChange={(e) => setPurchaseTimeline(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-[#EAE8F2] bg-white px-3.5 py-2 text-sm text-[#17162B] focus:border-[#7048E8] focus:outline-none"
            >
              <option value="Immediate (0–3 Months)">Immediate (0–3 Months)</option>
              <option value="3–6 Months">3–6 Months</option>
              <option value="6–12 Months">6–12 Months</option>
              <option value="Exploring Options">Exploring Options</option>
            </select>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="min-w-0">
          <label className="block text-xs font-semibold text-[#17162B] mb-1">
            Project Interest
          </label>
          <select
            value={preferredProject}
            onChange={(e) => setPreferredProject(e.target.value)}
            className="w-full min-h-[44px] rounded-xl border border-[#EAE8F2] bg-white px-3.5 py-2 text-sm text-[#17162B] focus:border-[#7048E8] focus:outline-none"
          >
            {projectList.map((prop) => (
              <option key={prop.id} value={prop.name}>
                {prop.name} ({prop.location})
              </option>
            ))}
            <option value="General Group Buying Advisory">General Group Buying Advisory</option>
          </select>
        </div>
        <div className="min-w-0">
          <label className="block text-xs font-semibold text-[#17162B] mb-1">
            Preferred Contact Method
          </label>
          <select
            value={preferredContactMethod}
            onChange={(e) => setPreferredContactMethod(e.target.value)}
            className="w-full min-h-[44px] rounded-xl border border-[#EAE8F2] bg-white px-3.5 py-2 text-sm text-[#17162B] focus:border-[#7048E8] focus:outline-none"
          >
            <option value="Phone Call">Phone Call</option>
            <option value="WhatsApp">WhatsApp</option>
            <option value="Email">Email</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-[#17162B] mb-1">
          Additional Requirements / Notes
        </label>
        <textarea
          rows={compact ? 2 : 3}
          value={additionalRequirements}
          onChange={(e) => setAdditionalRequirements(e.target.value)}
          placeholder="Preferred floor, possession timeline, or site visit date..."
          className="w-full rounded-xl border border-[#EAE8F2] bg-white px-3.5 py-2 text-sm text-[#17162B] placeholder:text-[#85839A] focus:border-[#7048E8] focus:outline-none"
        />
      </div>

      {/* Group & ₹1,100 Membership Checkboxes */}
      <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#666579]">
        <label className="inline-flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={groupBuyingInterest}
            onChange={(e) => setGroupBuyingInterest(e.target.checked)}
            className="h-4 w-4 rounded border-[#EAE8F2] accent-[#7048E8]"
          />
          <span>Interested in 3–7 buyer group circle</span>
        </label>
        <label className="inline-flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={membershipInterest}
            onChange={(e) => setMembershipInterest(e.target.checked)}
            className="h-4 w-4 rounded border-[#EAE8F2] accent-[#7048E8]"
          />
          <span>
            Interested in {SITE_CONFIG.membership.illustrativeFeeLabel} INR Premium Membership
          </span>
        </label>
      </div>

      {/* Server-Signed Human Security Verification */}
      <div className="rounded-xl border border-[#EAE8F2] bg-[#F8F7FF] p-3">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#35208F]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#7048E8]" />
            <span>Quick Security Check: {challenge?.question || 'Loading...'}</span>
          </span>
          <button
            type="button"
            onClick={() => void fetchChallenge()}
            disabled={loadingChallenge}
            aria-label="Refresh security verification"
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
          placeholder="Enter answer (e.g. 9)"
          className="w-full min-h-[40px] rounded-lg border border-[#EAE8F2] bg-white px-3 py-1.5 text-sm text-[#17162B] focus:border-[#7048E8] focus:outline-none"
        />
      </div>

      {/* Consent Checkbox */}
      <label className="flex items-start gap-2.5 text-xs text-[#666579] cursor-pointer">
        <input
          type="checkbox"
          required
          checked={consentAccepted}
          onChange={(e) => setConsentAccepted(e.target.checked)}
          className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#EAE8F2] accent-[#7048E8]"
        />
        <span>
          I authorize Property Group Buying to contact me via {preferredContactMethod} / SMS / Email regarding project cohorts and advisory services.
        </span>
      </label>

      <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
        <button
          type="submit"
          disabled={submitting}
          className="flex-1 min-h-[46px] rounded-xl bg-purple-gradient px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-95 disabled:opacity-60 cursor-pointer"
        >
          {submitting ? 'Submitting Enquiry...' : submitLabel}
        </button>
        <a
          href={getWhatsAppEnquiryUrl(preferredProject)}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackConversionEvent('whatsapp_click', `${leadSource}:${preferredProject}`)}
          className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#25D366]/40 bg-[#25D366]/10 px-4 py-2.5 text-xs font-semibold text-[#15803D] hover:bg-[#25D366]/20 whitespace-nowrap"
        >
          <MessageCircle className="h-4 w-4 text-[#25D366]" />
          <span>WhatsApp Advisor</span>
        </a>
      </div>
    </form>
  );
}
