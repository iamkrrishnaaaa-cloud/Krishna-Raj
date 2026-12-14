import React, { useEffect, useState } from 'react';
import { X, CheckCircle2, AlertCircle, Download } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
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
    signInDemo,
  } = useAppContext();

  // Close on Escape
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (enquiryModal.isOpen) closeEnquiryModal();
        if (groupJoinModal.isOpen) closeGroupJoinModal();
        if (authModal.isOpen) closeAuthModal();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    enquiryModal.isOpen,
    groupJoinModal.isOpen,
    authModal.isOpen,
    closeEnquiryModal,
    closeGroupJoinModal,
    closeAuthModal,
  ]);

  return (
    <>
      <EnquiryModal />
      <GroupJoinModal />
      <AuthModal
        isOpen={authModal.isOpen}
        mode={authModal.mode}
        onClose={closeAuthModal}
        onSuccess={signInDemo}
      />
    </>
  );
}

function EnquiryModal() {
  const { enquiryModal, closeEnquiryModal } = useAppContext();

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
                defaultProject={enquiryModal.projectInterest || SAMPLE_PROPERTIES[0].name}
                compact={true}
                submitLabel="Submit Advisory Request"
              />
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

function GroupJoinModal() {
  const { groupJoinModal, closeGroupJoinModal } = useAppContext();
  const [fullName, setFullName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [email, setEmail] = useState('');
  const [preferredProject, setPreferredProject] = useState(
    groupJoinModal.preferredProject || SAMPLE_PROPERTIES[0].name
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
      setPreferredProject(groupJoinModal.preferredProject || SAMPLE_PROPERTIES[0].name);
      setError('');
      setSubmitted(false);
      setSubmitting(false);
      setDownloadedFile(null);
      setDownloadedProperty(null);
      setEmailStatus('idle');
    }
  }, [groupJoinModal.isOpen, groupJoinModal.preferredProject]);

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
        SAMPLE_PROPERTIES.find((p) => p.name === preferredProject) || pendingProperty;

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
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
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
            className="relative z-10 w-full max-w-lg rounded-2xl border border-[#EAE8F2] bg-white p-6 sm:p-8 shadow-[0_28px_60px_-14px_rgba(33,22,92,0.32)] max-h-[92vh] overflow-y-auto"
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
                    {SAMPLE_PROPERTIES.map((prop) => (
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
  onSuccess,
}: {
  isOpen: boolean;
  mode: 'signin' | 'get-started';
  onClose: () => void;
  onSuccess: (user: { name: string; email: string; city: string }) => void;
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('Noida');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) setError('');
  }, [isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (mode === 'get-started' && name.trim().length < 2) {
      setError('Please enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    onSuccess({
      name: name.trim() || email.split('@')[0],
      email: email.trim(),
      city,
    });
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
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
            className="relative z-10 w-full max-w-md rounded-2xl border border-[#EAE8F2] bg-white p-6 sm:p-8 shadow-[0_28px_60px_-14px_rgba(33,22,92,0.32)]"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#7048E8]">
                  Demo Member Access
                </p>
                <h2
                  id="auth-modal-title"
                  className="mt-1 font-display text-2xl font-bold text-[#21165C]"
                >
                  {mode === 'signin' ? 'Sign In to Your Profile' : 'Get Started with Group Buying'}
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

            <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
              {error && (
                <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {mode === 'get-started' && (
                <div>
                  <label className="block text-xs font-semibold text-[#17162B] mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full rounded-xl border border-[#EAE8F2] px-3.5 py-2.5 text-sm text-[#17162B] placeholder:text-[#85839A] focus:border-[#7048E8] focus:outline-none"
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
                  className="w-full rounded-xl border border-[#EAE8F2] px-3.5 py-2.5 text-sm text-[#17162B] placeholder:text-[#85839A] focus:border-[#7048E8] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#17162B] mb-1">
                  Preferred City
                </label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full rounded-xl border border-[#EAE8F2] px-3.5 py-2.5 text-sm text-[#17162B] focus:border-[#7048E8] focus:outline-none"
                >
                  <option value="Noida">Noida</option>
                  <option value="Gurugram">Gurugram</option>
                  <option value="Delhi">Delhi</option>
                  <option value="Yamuna Expressway">Yamuna Expressway</option>
                </select>
              </div>

              <p className="text-[11px] text-[#85839A]">
                Local demonstration session only. Production authentication requires connecting an identity provider.
              </p>

              <button
                type="submit"
                className="w-full rounded-xl bg-purple-gradient py-2.5 text-sm font-semibold text-white hover:opacity-95 shadow-sm cursor-pointer"
              >
                {mode === 'signin' ? 'Continue (Demo Session)' : 'Create Demo Profile'}
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
