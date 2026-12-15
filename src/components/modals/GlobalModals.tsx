import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { X, CheckCircle2, AlertCircle, Download, Crown, ShieldCheck, ArrowRight } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { SITE_CONFIG } from '../../config/siteConfig';
import { useAppContext } from '../../context/AppContext';
import { SAMPLE_PROPERTIES } from '../../data/propertiesData';
import { storageService } from '../../services/storageService';
import type { Property } from '../../types';
import {
  downloadPropertyBrochurePdf,
  getPropertyPdfDisplayName,
} from '../../utils/propertyBrochureDownload';
import { LeadCaptureForm } from '../common/LeadCaptureForm';

export function GlobalModals() {
  const {
    enquiryModal,
    closeEnquiryModal,
    groupJoinModal,
    closeGroupJoinModal,
    authModal,
    closeAuthModal,
    membershipPromoModal,
    closeMembershipPromoModal,
  } = useAppContext();

  // Close on Escape
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (enquiryModal.isOpen) closeEnquiryModal();
        if (groupJoinModal.isOpen) closeGroupJoinModal();
        if (authModal.isOpen) closeAuthModal();
        if (membershipPromoModal.isOpen) closeMembershipPromoModal();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    enquiryModal.isOpen,
    groupJoinModal.isOpen,
    authModal.isOpen,
    membershipPromoModal.isOpen,
    closeEnquiryModal,
    closeGroupJoinModal,
    closeAuthModal,
    closeMembershipPromoModal,
  ]);

  return (
    <>
      <EnquiryModal />
      <GroupJoinModal />
      <AuthModal
        isOpen={authModal.isOpen}
        mode={authModal.mode}
        onClose={closeAuthModal}
      />
      <MembershipPromoModal
        isOpen={membershipPromoModal.isOpen}
        reason={membershipPromoModal.reason}
        onClose={closeMembershipPromoModal}
      />
    </>
  );
}

function EnquiryModal() {
  const { enquiryModal, closeEnquiryModal, properties } = useAppContext();
  const catalog = properties.length > 0 ? properties : SAMPLE_PROPERTIES;

  const leadSource =
    enquiryModal.type === 'site-visit'
      ? 'site-visit-modal'
      : enquiryModal.type === 'callback'
        ? 'callback-modal'
        : 'enquiry-modal';

  return (
    <AnimatePresence>
      {enquiryModal.isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="enquiry-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeEnquiryModal}
            className="fixed inset-0 bg-[#21165C]/45 backdrop-blur-xs"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            className="glass-surface relative z-10 w-full max-w-xl p-5 sm:p-7 shadow-[0_28px_60px_-14px_rgba(33,22,92,0.32)] max-h-[92vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#EAE8F2]/80">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#7048E8]">
                  Property Group Buying Advisory
                </p>
                <h2
                  id="enquiry-modal-title"
                  className="mt-1 font-display text-xl sm:text-2xl font-bold text-[#21165C]"
                >
                  {enquiryModal.heading}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeEnquiryModal}
                aria-label="Close modal"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[#666579] hover:bg-[#F7F5FF] hover:text-[#35208F] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5">
              <LeadCaptureForm
                leadSource={leadSource}
                defaultProject={enquiryModal.projectInterest || catalog[0]?.name || SAMPLE_PROPERTIES[0].name}
                emailRequired={true}
                compact={true}
                submitLabel="Submit Property Enquiry"
              />
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

function GroupJoinModal() {
  const { groupJoinModal, closeGroupJoinModal, properties } = useAppContext();
  const catalog = properties.length > 0 ? properties : SAMPLE_PROPERTIES;
  const [fullName, setFullName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [email, setEmail] = useState('');
  const [preferredProject, setPreferredProject] = useState(
    groupJoinModal.preferredProject || catalog[0]?.name || SAMPLE_PROPERTIES[0].name
  );
  const [budget, setBudget] = useState('₹2 Cr – ₹5 Cr');
  const [preferredConfiguration, setPreferredConfiguration] = useState('3 BHK');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [downloadedFile, setDownloadedFile] = useState<string | null>(null);
  const [downloadedProperty, setDownloadedProperty] = useState<Property | null>(null);
  const [emailStatus, setEmailStatus] = useState<'idle' | 'sent' | 'not-configured' | 'failed'>('idle');

  useEffect(() => {
    if (groupJoinModal.isOpen) {
      setPreferredProject(
        groupJoinModal.preferredProject || catalog[0]?.name || SAMPLE_PROPERTIES[0].name
      );
      setError('');
      setSubmitted(false);
      setSubmitting(false);
      setDownloadedFile(null);
      setDownloadedProperty(null);
      setEmailStatus('idle');
    }
  }, [groupJoinModal.isOpen, groupJoinModal.preferredProject, catalog]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError('');

    const trimmedName = fullName.trim();
    const trimmedMobile = mobileNumber.trim();
    const trimmedEmail = email.trim();

    if (trimmedName.length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[+\d\s-]{8,16}$/.test(trimmedMobile)) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    storageService.saveGroupJoin({
      fullName: trimmedName,
      mobileNumber: trimmedMobile,
      email: trimmedEmail,
      preferredProject,
      budget,
      preferredConfiguration,
    });

    const pendingProperty = groupJoinModal.pendingBrochureProperty;
    if (pendingProperty) {
      const targetProperty =
        catalog.find((p) => p.name === preferredProject) || pendingProperty;

      const filename = downloadPropertyBrochurePdf(targetProperty);
      setDownloadedProperty(targetProperty);
      setDownloadedFile(filename);
      setSubmitting(true);

      try {
        const res = await fetch('/api/notify-lead', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fullName: trimmedName,
            mobileNumber: trimmedMobile,
            email: trimmedEmail,
            preferredProject,
            budget,
            preferredConfiguration,
            propertyPdfName: getPropertyPdfDisplayName(targetProperty),
            submittedAt: new Date().toISOString(),
            source: 'property-pdf-download',
          }),
        });
        const data = (await res.json().catch(() => ({}))) as {
          sent?: boolean;
          configured?: boolean;
        };
        if (res.ok && data.sent) {
          setEmailStatus('sent');
        } else if (res.status === 503 || data.configured === false) {
          setEmailStatus('not-configured');
        } else {
          setEmailStatus('failed');
        }
      } catch {
        setEmailStatus('failed');
      } finally {
        setSubmitting(false);
      }
    }

    setSubmitted(true);
    setFullName('');
    setMobileNumber('');
    setEmail('');
  };

  return (
    <AnimatePresence>
      {groupJoinModal.isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="group-join-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeGroupJoinModal}
            className="fixed inset-0 bg-[#21165C]/45 backdrop-blur-xs"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            className="glass-surface relative z-10 w-full max-w-lg p-5 sm:p-8 shadow-[0_28px_60px_-14px_rgba(33,22,92,0.32)] max-h-[92vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#7048E8]">
                  3–7 Buyers · Individual Unit Ownership
                </p>
                <h2
                  id="group-join-modal-title"
                  className="mt-1 font-display text-2xl font-bold text-[#21165C]"
                >
                  Express Group Interest
                </h2>
              </div>
              <button
                type="button"
                onClick={closeGroupJoinModal}
                aria-label="Close modal"
                className="flex h-10 w-10 items-center justify-center rounded-xl text-[#666579] hover:bg-[#F7F5FF] hover:text-[#35208F] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {submitted ? (
              <div className="mt-6 rounded-xl border border-[#7048E8]/25 bg-[#F7F5FF] p-5 space-y-3">
                <div className="flex items-center gap-2.5 text-[#21165C]">
                  <CheckCircle2 className="h-5 w-5 text-[#7048E8]" />
                  <span className="font-semibold">
                    {downloadedFile
                      ? 'Registration Complete & Property PDF Downloaded'
                      : 'Demo Registration Recorded Locally'}
                  </span>
                </div>
                {downloadedFile ? (
                  <>
                    <p className="text-sm leading-relaxed text-[#666579]">
                      Your requested brochure <strong className="text-[#17162B]">{downloadedFile}</strong> for{' '}
                      <strong className="text-[#17162B]">
                        {downloadedProperty?.name || preferredProject}
                      </strong>{' '}
                      has started downloading automatically.
                    </p>
                    {emailStatus === 'sent' && (
                      <p className="text-xs text-[#35208F] font-semibold">
                        Your enquiry details have been sent to jasronrealestate@gmail.com.
                      </p>
                    )}
                    {emailStatus === 'not-configured' && (
                      <p className="text-xs text-[#666579]">
                        Email dispatch to jasronrealestate@gmail.com is pending server SMTP configuration (SMTP_USER / SMTP_PASS).
                      </p>
                    )}
                    {emailStatus === 'failed' && (
                      <p className="text-xs text-amber-800">
                        Your PDF downloaded successfully, though the server email notification could not be delivered right now.
                      </p>
                    )}
                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      {downloadedProperty && (
                        <button
                          type="button"
                          onClick={() => downloadPropertyBrochurePdf(downloadedProperty)}
                          className="inline-flex items-center gap-2 rounded-xl border border-[#EAE8F2] bg-white px-4 py-2.5 text-sm font-semibold text-[#35208F] hover:bg-[#F0EDFF] cursor-pointer"
                        >
                          <Download className="h-4 w-4" />
                          <span>Download PDF Again</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={closeGroupJoinModal}
                        className="rounded-xl bg-purple-gradient px-5 py-2.5 text-sm font-semibold text-white hover:opacity-95 cursor-pointer"
                      >
                        Close
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <p className="text-sm leading-relaxed text-[#666579]">
                      Your interest for <strong className="text-[#17162B]">{preferredProject}</strong> has been saved locally in demonstration storage. Group membership is only confirmed once verified by our relationship manager and developer cohort onboarding backend.
                    </p>
                    <button
                      type="button"
                      onClick={closeGroupJoinModal}
                      className="mt-2 rounded-xl bg-purple-gradient px-5 py-2.5 text-sm font-semibold text-white hover:opacity-95 cursor-pointer"
                    >
                      Close
                    </button>
                  </>
                )}
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
                {error && (
                  <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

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
                    className="w-full rounded-xl border border-[#EAE8F2] bg-white px-3.5 py-2.5 text-sm text-[#17162B] placeholder:text-[#85839A] focus:border-[#7048E8] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-[#17162B] mb-1">
                      Mobile Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={mobileNumber}
                      onChange={(e) => setMobileNumber(e.target.value)}
                      placeholder="+91 98XXXXXXXX"
                      className="w-full rounded-xl border border-[#EAE8F2] bg-white px-3.5 py-2.5 text-sm text-[#17162B] placeholder:text-[#85839A] focus:border-[#7048E8] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#17162B] mb-1">
                      Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full rounded-xl border border-[#EAE8F2] bg-white px-3.5 py-2.5 text-sm text-[#17162B] placeholder:text-[#85839A] focus:border-[#7048E8] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#17162B] mb-1">
                    Preferred Project *
                  </label>
                  <select
                    value={preferredProject}
                    onChange={(e) => setPreferredProject(e.target.value)}
                    className="w-full rounded-xl border border-[#EAE8F2] bg-white px-3.5 py-2.5 text-sm text-[#17162B] focus:border-[#7048E8] focus:outline-none"
                  >
                    {catalog.map((prop) => (
                      <option key={prop.id} value={prop.name}>
                        {prop.name} — {prop.location}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-[#17162B] mb-1">
                      Budget Range *
                    </label>
                    <select
                      value={budget}
                      onChange={(e) => setBudget(e.target.value)}
                      className="w-full rounded-xl border border-[#EAE8F2] bg-white px-3.5 py-2.5 text-sm text-[#17162B] focus:border-[#7048E8] focus:outline-none"
                    >
                      <option value="₹1 Cr – ₹2 Cr">₹1 Cr – ₹2 Cr</option>
                      <option value="₹2 Cr – ₹5 Cr">₹2 Cr – ₹5 Cr</option>
                      <option value="₹5 Cr – ₹10 Cr">₹5 Cr – ₹10 Cr</option>
                      <option value="₹10 Cr+">₹10 Cr+</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#17162B] mb-1">
                      Preferred Configuration *
                    </label>
                    <select
                      value={preferredConfiguration}
                      onChange={(e) => setPreferredConfiguration(e.target.value)}
                      className="w-full rounded-xl border border-[#EAE8F2] bg-white px-3.5 py-2.5 text-sm text-[#17162B] focus:border-[#7048E8] focus:outline-none"
                    >
                      <option value="3 BHK">3 BHK</option>
                      <option value="4 BHK">4 BHK</option>
                      <option value="5 BHK">5 BHK</option>
                      <option value="Duplex / Penthouse">Duplex / Penthouse</option>
                    </select>
                  </div>
                </div>

                <p className="text-[11px] leading-relaxed text-[#85839A]">
                  Demo note: This form validates and saves locally. Joining a real buyer cohort requires verification and backend confirmation.
                </p>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={closeGroupJoinModal}
                    className="rounded-xl border border-[#EAE8F2] px-4 py-2.5 text-sm font-medium text-[#17162B] hover:bg-[#F7F5FF] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="rounded-xl bg-purple-gradient px-5 py-2.5 text-sm font-semibold text-white hover:opacity-95 shadow-sm disabled:opacity-60 cursor-pointer"
                  >
                    {submitting ? 'Submitting...' : 'Save Group Interest'}
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

function AuthModal({
  isOpen,
  mode,
  onClose,
}: {
  isOpen: boolean;
  mode: 'signin' | 'signup' | 'get-started';
  onClose: () => void;
}) {
  const { signInWithPassword, signUpWithPassword, signInWithGoogle } = useAppContext();
  const normalizedMode: 'signin' | 'signup' = mode === 'signin' ? 'signin' : 'signup';
  const [activeTab, setActiveTab] = useState<'signin' | 'signup'>(normalizedMode);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Noida');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setActiveTab(mode === 'signin' ? 'signin' : 'signup');
      setError('');
      setSubmitting(false);
      setConfirmPassword('');
    }
  }, [isOpen, mode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError('');

    const trimmedEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (activeTab === 'signup') {
      if (fullName.trim().length < 2) {
        setError('Please enter your full name.');
        return;
      }
      if (!/^[+\d\s()-]{8,16}$/.test(phone.trim())) {
        setError('Please enter a valid 10-digit mobile number.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
    }

    setSubmitting(true);
    try {
      if (activeTab === 'signin') {
        await signInWithPassword(trimmedEmail, password);
      } else {
        await signUpWithPassword({
          fullName: fullName.trim(),
          email: trimmedEmail,
          phone: phone.trim(),
          city,
          password,
        });
      }
      setPassword('');
      setConfirmPassword('');
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    if (submitting) return;
    setError('');
    setSubmitting(true);
    try {
      await signInWithGoogle();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google sign-in failed or was cancelled.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="auth-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#21165C]/45 backdrop-blur-xs"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            className="glass-surface relative z-10 w-full max-w-md p-5 sm:p-8 shadow-[0_28px_60px_-14px_rgba(33,22,92,0.32)] max-h-[92vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#7048E8]">
                  Priority Access · Collective Deals
                </p>
                <h2
                  id="auth-modal-title"
                  className="mt-1 font-display text-2xl font-bold text-[#21165C]"
                >
                  {activeTab === 'signin' ? 'Login to Your Account' : 'Create New Account'}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="flex h-10 w-10 items-center justify-center rounded-xl text-[#666579] hover:bg-[#F7F5FF] hover:text-[#35208F] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Separate Customer Login / Create New Account Switch */}
            <div className="mt-4 grid grid-cols-2 gap-1.5 rounded-xl bg-[#F0EDFF] p-1">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('signin');
                  setError('');
                }}
                className={`rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  activeTab === 'signin'
                    ? 'bg-white text-[#21165C] shadow-xs'
                    : 'text-[#666579] hover:text-[#35208F]'
                }`}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('signup');
                  setError('');
                }}
                className={`rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  activeTab === 'signup'
                    ? 'bg-white text-[#21165C] shadow-xs'
                    : 'text-[#666579] hover:text-[#35208F]'
                }`}
              >
                Create New Account
              </button>
            </div>

            <button
              type="button"
              onClick={() => void handleGoogleSignIn()}
              disabled={submitting}
              className="mt-4 flex w-full min-h-[44px] items-center justify-center gap-2.5 rounded-xl border border-[#EAE8F2] bg-white px-4 py-2.5 text-sm font-semibold text-[#17162B] hover:bg-[#F7F5FF] cursor-pointer disabled:opacity-60"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                />
              </svg>
              <span>{activeTab === 'signin' ? 'Sign In with Google' : 'Sign Up with Google'}</span>
            </button>

            <div className="my-4 flex items-center gap-3 text-[11px] uppercase tracking-wider text-[#85839A]">
              <div className="h-px flex-1 bg-[#EAE8F2]" />
              <span>{activeTab === 'signin' ? 'or sign in with email' : 'or sign up with email'}</span>
              <div className="h-px flex-1 bg-[#EAE8F2]" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
              {error && (
                <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {activeTab === 'signup' && (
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
                    className="w-full min-h-[42px] rounded-xl border border-[#EAE8F2] bg-white px-3.5 py-2 text-sm text-[#17162B] placeholder:text-[#85839A] focus:border-[#7048E8] focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#17162B] mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="buyer@example.com"
                  className="w-full min-h-[42px] rounded-xl border border-[#EAE8F2] bg-white px-3.5 py-2 text-sm text-[#17162B] placeholder:text-[#85839A] focus:border-[#7048E8] focus:outline-none"
                />
              </div>

              {activeTab === 'signup' && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-[#17162B] mb-1">
                      Mobile Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98XXXXXXXX"
                      className="w-full min-h-[42px] rounded-xl border border-[#EAE8F2] bg-white px-3.5 py-2 text-sm text-[#17162B] focus:border-[#7048E8] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#17162B] mb-1">
                      Preferred City
                    </label>
                    <select
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full min-h-[42px] rounded-xl border border-[#EAE8F2] bg-white px-3.5 py-2 text-sm text-[#17162B] focus:border-[#7048E8] focus:outline-none"
                    >
                      <option value="Noida">Noida</option>
                      <option value="Greater Noida">Greater Noida</option>
                      <option value="Yamuna Expressway">Yamuna Expressway</option>
                      <option value="Delhi">Delhi</option>
                    </select>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#17162B] mb-1">
                  Password *
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full min-h-[42px] rounded-xl border border-[#EAE8F2] bg-white px-3.5 py-2 text-sm text-[#17162B] placeholder:text-[#85839A] focus:border-[#7048E8] focus:outline-none"
                />
              </div>

              {activeTab === 'signup' && (
                <div>
                  <label className="block text-xs font-semibold text-[#17162B] mb-1">
                    Confirm Password *
                  </label>
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your password"
                    className="w-full min-h-[42px] rounded-xl border border-[#EAE8F2] bg-white px-3.5 py-2 text-sm text-[#17162B] placeholder:text-[#85839A] focus:border-[#7048E8] focus:outline-none"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[44px] rounded-xl bg-purple-gradient py-2.5 text-sm font-semibold text-white hover:opacity-95 shadow-sm disabled:opacity-60 cursor-pointer"
              >
                {submitting
                  ? 'Please wait...'
                  : activeTab === 'signin'
                    ? 'Sign In'
                    : 'Sign Up & Create Account'}
              </button>

              <p className="text-center text-xs text-[#666579]">
                {activeTab === 'signin' ? (
                  <>
                    New to Property Group Buying?{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('signup');
                        setError('');
                      }}
                      className="font-semibold text-[#35208F] hover:underline cursor-pointer"
                    >
                      Create an Account
                    </button>
                  </>
                ) : (
                  <>
                    Already have an account?{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('signin');
                        setError('');
                      }}
                      className="font-semibold text-[#35208F] hover:underline cursor-pointer"
                    >
                      Sign In
                    </button>
                  </>
                )}
              </p>

              <div className="pt-2 border-t border-[#EAE8F2] flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-center">
                <Link
                  to="/employee/login"
                  onClick={onClose}
                  className="text-xs font-medium text-[#666579] hover:text-[#35208F] underline underline-offset-4"
                >
                  Employee OTP Login →
                </Link>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

function MembershipPromoModal({
  isOpen,
  reason,
  onClose,
}: {
  isOpen: boolean;
  reason: 'welcome-5s' | 'post-auth';
  onClose: () => void;
}) {
  const navigate = useNavigate();
  const { membershipPlans, currentUser } = useAppContext();

  const defaultPlan =
    membershipPlans.find((p) => p.isDefault && p.isActive) ||
    membershipPlans.find((p) => p.isActive) ||
    membershipPlans[0];

  const feeAmount = defaultPlan?.priceInr ?? SITE_CONFIG.membership.feeAmountInr;
  const formattedFee = `₹${feeAmount.toLocaleString('en-IN')}`;
  const benefits =
    defaultPlan?.features && defaultPlan.features.length > 0
      ? defaultPlan.features.slice(0, 4)
      : [
          'Priority matching into active 3–7 buyer project groups',
          'Sanctioned master plan & setback audit briefing before booking',
          'Dedicated relationship manager coordination for site visits',
          'Transparent written breakdown of group terms & brokerage pass-back',
        ];

  const isPostAuth = reason === 'post-auth';
  const greetingName = currentUser?.fullName?.split(' ')[0];

  const handleJoinNow = () => {
    onClose();
    navigate('/membership#payment-gateway');
  };

  const handleViewBenefits = () => {
    onClose();
    navigate('/membership#benefits');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="membership-promo-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#21165C]/50 backdrop-blur-xs"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            className="relative z-10 w-full max-w-lg overflow-hidden rounded-3xl border border-[#EAE8F2] bg-white shadow-[0_32px_70px_-16px_rgba(33,22,92,0.42)] max-h-[92vh] overflow-y-auto"
          >
            {/* Luxury Purple Header Band */}
            <div className="relative bg-gradient-to-br from-[#21165C] via-[#35208F] to-[#7048E8] px-6 py-6 text-white">
              <button
                type="button"
                onClick={onClose}
                aria-label="Close membership popup"
                className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-white/85 hover:bg-white/20 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#F0EDFF]">
                <Crown className="h-3.5 w-3.5 text-[#E6DFFF]" />
                <span>
                  {isPostAuth
                    ? 'Premium Group Joining Membership'
                    : 'Premium Buyer Circle'}
                </span>
              </div>

              <h2
                id="membership-promo-modal-title"
                className="mt-3 pr-8 font-display text-2xl sm:text-[26px] font-bold leading-snug text-white"
              >
                {isPostAuth
                  ? `${greetingName ? `Welcome, ${greetingName}! ` : ''}Unlock Premium Group Joining Membership`
                  : 'Unlock 5–10% Extra Group Discount on Luxury Homes'}
              </h2>
              <p className="mt-1.5 text-xs sm:text-sm text-[#E6DFFF]/90 leading-relaxed">
                {`Team up with 3–7 verified homebuyers across Noida, Greater Noida, Yamuna Expressway & Delhi. One-time ${formattedFee} payment for instant Premium Membership activation.`}
              </p>
            </div>

            <div className="p-6 space-y-5">
              {/* Price Highlight Card */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#7048E8]/20 bg-[#F7F5FF] px-4 py-3.5">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#7048E8]">
                    {defaultPlan?.name || 'Premium Group Joining Membership'}
                  </p>
                  <p className="text-xs text-[#666579]">
                    {defaultPlan?.durationLabel || 'One-Time Payment'}
                  </p>
                </div>
                <div className="text-right">
                  <span className="font-display text-2xl font-bold text-[#21165C]">
                    {formattedFee}
                  </span>
                  <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#7048E8]">
                    One-Time Payment
                  </span>
                </div>
              </div>

              {/* Benefits */}
              <ul className="space-y-2.5">
                {benefits.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#17162B]">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#7048E8]" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              <div className="flex items-center gap-2 rounded-xl border border-[#EAE8F2] bg-[#F8F7FF] px-3.5 py-2.5 text-[11px] text-[#666579]">
                <ShieldCheck className="h-4 w-4 shrink-0 text-[#35208F]" />
                <span>Secure online payment gateway — instant membership activation after payment.</span>
              </div>

              {/* Actions: Join Now & View Membership Benefits */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleJoinNow}
                  className="flex flex-1 min-h-[46px] items-center justify-center gap-2 rounded-xl bg-purple-gradient px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-95 cursor-pointer"
                >
                  <span>Join Now — {formattedFee}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={handleViewBenefits}
                  className="min-h-[46px] rounded-xl border border-[#35208F]/25 bg-[#F7F5FF] px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#35208F] hover:bg-[#EFEAFF] cursor-pointer"
                >
                  View Membership Benefits
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
