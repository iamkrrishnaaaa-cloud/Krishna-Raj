import React, { useEffect, useState } from 'react';
import { X, CheckCircle2, AlertCircle } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useAppContext } from '../../context/AppContext';
import { SAMPLE_PROPERTIES } from '../../data/propertiesData';
import { storageService } from '../../services/storageService';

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
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [projectInterest, setProjectInterest] = useState(enquiryModal.projectInterest);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (enquiryModal.isOpen) {
      setProjectInterest(enquiryModal.projectInterest || SAMPLE_PROPERTIES[0].name);
      setError('');
      setSubmitted(false);
    }
  }, [enquiryModal.isOpen, enquiryModal.projectInterest]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[+\d\s-]{8,16}$/.test(phone.trim())) {
      setError('Please enter a valid phone number.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    storageService.saveEnquiry({
      fullName: fullName.trim(),
      phone: phone.trim(),
      email: email.trim(),
      projectInterest: projectInterest.trim() || 'General Advisory',
      message: message.trim() || `Requested ${enquiryModal.type}`,
      type: enquiryModal.type,
    });

    setSubmitted(true);
    setFullName('');
    setPhone('');
    setEmail('');
    setMessage('');
  };

  return (
    <AnimatePresence>
      {enquiryModal.isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="enquiry-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeEnquiryModal}
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            className="relative z-10 w-full max-w-lg rounded-2xl border border-[#073D2B]/15 bg-white p-6 sm:p-8 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#16845B]">Property Group Buying Advisory</p>
                <h2
                  id="enquiry-modal-title"
                  className="mt-1 font-serif text-2xl font-semibold text-[#073D2B]"
                >
                  {enquiryModal.heading}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeEnquiryModal}
                aria-label="Close modal"
                className="flex h-10 w-10 items-center justify-center rounded-lg text-[#17251F]/65 hover:bg-[#F7F6EF] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {submitted ? (
              <div className="mt-6 rounded-xl border border-[#16845B]/25 bg-[#F7F6EF] p-5 space-y-3">
                <div className="flex items-center gap-2.5 text-[#073D2B]">
                  <CheckCircle2 className="h-5 w-5 text-[#16845B]" />
                  <span className="font-semibold">Enquiry Saved Locally (Demo Mode)</span>
                </div>
                <p className="text-sm leading-relaxed text-[#17251F]/80">
                  Your request has been recorded in local browser storage for demonstration. To submit enquiries directly to a live sales CRM, configure the backend API integration endpoint.
                </p>
                <button
                  type="button"
                  onClick={closeEnquiryModal}
                  className="mt-2 rounded-lg bg-[#073D2B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#052F23] cursor-pointer"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
                {error && (
                  <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-[#17251F] mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full rounded-lg border border-[#073D2B]/20 bg-white px-3.5 py-2.5 text-sm text-[#17251F] focus:border-[#16845B] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-[#17251F] mb-1">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98XXXXXXXX"
                      className="w-full rounded-lg border border-[#073D2B]/20 bg-white px-3.5 py-2.5 text-sm text-[#17251F] focus:border-[#16845B] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#17251F] mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full rounded-lg border border-[#073D2B]/20 bg-white px-3.5 py-2.5 text-sm text-[#17251F] focus:border-[#16845B] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#17251F] mb-1">
                    Project Interest
                  </label>
                  <select
                    value={projectInterest}
                    onChange={(e) => setProjectInterest(e.target.value)}
                    className="w-full rounded-lg border border-[#073D2B]/20 bg-white px-3.5 py-2.5 text-sm text-[#17251F] focus:border-[#16845B] focus:outline-none"
                  >
                    {SAMPLE_PROPERTIES.map((prop) => (
                      <option key={prop.id} value={prop.name}>
                        {prop.name} ({prop.location})
                      </option>
                    ))}
                    <option value="General Group Buying Advisory">
                      General Group Buying Advisory
                    </option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#17251F] mb-1">
                    Notes or Preferred Visit Date
                  </label>
                  <textarea
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share your preferred configuration, budget, or site visit schedule..."
                    className="w-full rounded-lg border border-[#073D2B]/20 bg-white px-3.5 py-2.5 text-sm text-[#17251F] focus:border-[#16845B] focus:outline-none"
                  />
                </div>

                <p className="text-[11px] text-[#17251F]/60">
                  Demo notice: Submissions are stored locally in your browser until backend CRM integration is configured.
                </p>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={closeEnquiryModal}
                    className="rounded-lg border border-[#073D2B]/20 px-4 py-2.5 text-sm font-medium text-[#17251F] hover:bg-[#F7F6EF] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-lg bg-[#073D2B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#052F23] cursor-pointer"
                  >
                    Submit Request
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

  useEffect(() => {
    if (groupJoinModal.isOpen) {
      setPreferredProject(groupJoinModal.preferredProject || SAMPLE_PROPERTIES[0].name);
      setError('');
      setSubmitted(false);
    }
  }, [groupJoinModal.isOpen, groupJoinModal.preferredProject]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[+\d\s-]{8,16}$/.test(mobileNumber.trim())) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    storageService.saveGroupJoin({
      fullName: fullName.trim(),
      mobileNumber: mobileNumber.trim(),
      email: email.trim(),
      preferredProject,
      budget,
      preferredConfiguration,
    });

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
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            className="relative z-10 w-full max-w-lg rounded-2xl border border-[#073D2B]/15 bg-white p-6 sm:p-8 shadow-2xl max-h-[92vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#16845B]">
                  3–7 Buyers · Individual Unit Ownership
                </p>
                <h2
                  id="group-join-modal-title"
                  className="mt-1 font-serif text-2xl font-semibold text-[#073D2B]"
                >
                  Express Group Interest
                </h2>
              </div>
              <button
                type="button"
                onClick={closeGroupJoinModal}
                aria-label="Close modal"
                className="flex h-10 w-10 items-center justify-center rounded-lg text-[#17251F]/65 hover:bg-[#F7F6EF] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {submitted ? (
              <div className="mt-6 rounded-xl border border-[#16845B]/25 bg-[#F7F6EF] p-5 space-y-3">
                <div className="flex items-center gap-2.5 text-[#073D2B]">
                  <CheckCircle2 className="h-5 w-5 text-[#16845B]" />
                  <span className="font-semibold">Demo Registration Recorded Locally</span>
                </div>
                <p className="text-sm leading-relaxed text-[#17251F]/80">
                  Your interest for <strong>{preferredProject}</strong> has been saved locally in demonstration storage. Group membership is only confirmed once verified by our relationship manager and developer cohort onboarding backend.
                </p>
                <button
                  type="button"
                  onClick={closeGroupJoinModal}
                  className="mt-2 rounded-lg bg-[#073D2B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#052F23] cursor-pointer"
                >
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
                {error && (
                  <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-[#17251F] mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full rounded-lg border border-[#073D2B]/20 bg-white px-3.5 py-2.5 text-sm focus:border-[#16845B] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-[#17251F] mb-1">
                      Mobile Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={mobileNumber}
                      onChange={(e) => setMobileNumber(e.target.value)}
                      placeholder="+91 98XXXXXXXX"
                      className="w-full rounded-lg border border-[#073D2B]/20 bg-white px-3.5 py-2.5 text-sm focus:border-[#16845B] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#17251F] mb-1">
                      Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full rounded-lg border border-[#073D2B]/20 bg-white px-3.5 py-2.5 text-sm focus:border-[#16845B] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#17251F] mb-1">
                    Preferred Project *
                  </label>
                  <select
                    value={preferredProject}
                    onChange={(e) => setPreferredProject(e.target.value)}
                    className="w-full rounded-lg border border-[#073D2B]/20 bg-white px-3.5 py-2.5 text-sm focus:border-[#16845B] focus:outline-none"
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
                    <label className="block text-xs font-semibold text-[#17251F] mb-1">
                      Budget Range *
                    </label>
                    <select
                      value={budget}
                      onChange={(e) => setBudget(e.target.value)}
                      className="w-full rounded-lg border border-[#073D2B]/20 bg-white px-3.5 py-2.5 text-sm focus:border-[#16845B] focus:outline-none"
                    >
                      <option value="₹1 Cr – ₹2 Cr">₹1 Cr – ₹2 Cr</option>
                      <option value="₹2 Cr – ₹5 Cr">₹2 Cr – ₹5 Cr</option>
                      <option value="₹5 Cr – ₹10 Cr">₹5 Cr – ₹10 Cr</option>
                      <option value="₹10 Cr+">₹10 Cr+</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#17251F] mb-1">
                      Preferred Configuration *
                    </label>
                    <select
                      value={preferredConfiguration}
                      onChange={(e) => setPreferredConfiguration(e.target.value)}
                      className="w-full rounded-lg border border-[#073D2B]/20 bg-white px-3.5 py-2.5 text-sm focus:border-[#16845B] focus:outline-none"
                    >
                      <option value="3 BHK">3 BHK</option>
                      <option value="4 BHK">4 BHK</option>
                      <option value="5 BHK">5 BHK</option>
                      <option value="Duplex / Penthouse">Duplex / Penthouse</option>
                    </select>
                  </div>
                </div>

                <p className="text-[11px] leading-relaxed text-[#17251F]/65">
                  Demo note: This form validates and saves locally. Joining a real buyer cohort requires verification and backend confirmation.
                </p>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={closeGroupJoinModal}
                    className="rounded-lg border border-[#073D2B]/20 px-4 py-2.5 text-sm font-medium text-[#17251F] hover:bg-[#F7F6EF] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-lg bg-[#073D2B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#052F23] cursor-pointer"
                  >
                    Save Group Interest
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
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            className="relative z-10 w-full max-w-md rounded-2xl border border-[#073D2B]/15 bg-white p-6 sm:p-8 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#16845B]">Demo Member Access</p>
                <h2
                  id="auth-modal-title"
                  className="mt-1 font-serif text-2xl font-semibold text-[#073D2B]"
                >
                  {mode === 'signin' ? 'Sign In to Your Profile' : 'Get Started with Group Buying'}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="flex h-10 w-10 items-center justify-center rounded-lg text-[#17251F]/65 hover:bg-[#F7F6EF] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
              {error && (
                <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {mode === 'get-started' && (
                <div>
                  <label className="block text-xs font-semibold text-[#17251F] mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full rounded-lg border border-[#073D2B]/20 px-3.5 py-2.5 text-sm focus:border-[#16845B] focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#17251F] mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="buyer@example.com"
                  className="w-full rounded-lg border border-[#073D2B]/20 px-3.5 py-2.5 text-sm focus:border-[#16845B] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#17251F] mb-1">
                  Preferred City
                </label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full rounded-lg border border-[#073D2B]/20 px-3.5 py-2.5 text-sm focus:border-[#16845B] focus:outline-none"
                >
                  <option value="Noida">Noida</option>
                  <option value="Gurugram">Gurugram</option>
                  <option value="Delhi">Delhi</option>
                  <option value="Yamuna Expressway">Yamuna Expressway</option>
                </select>
              </div>

              <p className="text-[11px] text-[#17251F]/65">
                Local demonstration session only. Production authentication requires connecting an identity provider.
              </p>

              <button
                type="submit"
                className="w-full rounded-lg bg-[#073D2B] py-2.5 text-sm font-semibold text-white hover:bg-[#052F23] cursor-pointer"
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
