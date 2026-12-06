import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { SITE_CONFIG } from '../config/siteConfig';
import { SAMPLE_PROPERTIES } from '../data/propertiesData';
import { useAppContext } from '../context/AppContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { storageService } from '../services/storageService';

export function AboutPage() {
  useDocumentTitle(
    'About Us – Property Group Buying',
    'Learn how Property Group Buying helps 3–7 homebuyers negotiate directly with developers while buying individual apartments.'
  );

  const { openGroupJoinModal, openEnquiryModal } = useAppContext();

  return (
    <main className="bg-[#F7F6EF]">
      <section className="py-14 lg:py-20 bg-[#073D2B] text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6 space-y-5">
              <p className="text-xs font-semibold tracking-wider text-[#C7A45B] uppercase">
                About Property Group Buying
              </p>
              <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-white leading-tight">
                Shared Dreams. Smart Ownership.
              </h1>
              <p className="text-base leading-relaxed text-white/85">
                Buying a home is one of the largest financial commitments a family makes. Yet while institutional investors negotiate volume discounts directly with developers, everyday homebuyers negotiate alone against rigid retail price sheets.
              </p>
              <p className="text-sm leading-relaxed text-white/75">
                We built Property Group Buying so 3 to 7 homebuyers looking at the same residential project can pool their collective demand, verify sanctioned master plans before paying booking amounts, and retain brokerage savings that traditional channels keep.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => openGroupJoinModal()}
                  className="rounded-lg bg-[#C7A45B] px-6 py-3 text-sm font-semibold text-[#052F23] hover:bg-[#d6b66f] cursor-pointer"
                >
                  Join a Buyer Group
                </button>
                <Link
                  to="/contact"
                  className="rounded-lg border border-white/30 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10"
                >
                  Contact Advisory Desk
                </Link>
              </div>
            </div>
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-2xl border border-white/15">
                <img
                  src={SITE_CONFIG.images.corporateArchitecture}
                  alt="Property Group Buying architectural vision"
                  referrerPolicy="no-referrer"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                icon: Users,
                title: '3–7 Buyers Per Cohort',
                body: 'Small enough to move swiftly, large enough for developers to treat your group like an institutional block.',
              },
              {
                icon: ShieldCheck,
                title: '100% Individual Title',
                body: 'Every member buys their own apartment directly from the developer with independent agreements and financing.',
              },
              {
                icon: Mail,
                title: 'Fact-First Master Plan Audits',
                body: 'We check setbacks, open greens, and utility block placement on sanctioned drawings prior to price discussion.',
              },
            ].map((card) => (
              <div key={card.title} className="rounded-2xl border border-[#073D2B]/12 bg-white p-6">
                <card.icon className="h-5 w-5 text-[#16845B]" />
                <h2 className="mt-3 font-serif text-xl font-semibold text-[#073D2B]">
                  {card.title}
                </h2>
                <p className="mt-2 text-sm text-[#17251F]/75 leading-relaxed">{card.body}</p>
              </div>
            ))}
          </div>

          <div className="mt-12 rounded-2xl border border-[#073D2B]/12 bg-white p-8 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-[#073D2B]">
                Visit Our New Delhi Office
              </h2>
              <p className="mt-2 text-sm text-[#17251F]/75 max-w-2xl">
                {SITE_CONFIG.contact.address}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                openEnquiryModal({
                  type: 'enquiry',
                  heading: 'Schedule an Office or Site Consultation',
                })
              }
              className="rounded-lg bg-[#073D2B] px-6 py-3 text-sm font-semibold text-white hover:bg-[#052F23] cursor-pointer whitespace-nowrap"
            >
              Get in Touch
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}

export function ContactPage() {
  useDocumentTitle(
    'Contact Us – Property Group Buying',
    'Reach Property Group Buying at our New Delhi office, via email at info@propertygroupbuying.com, or book a guided project site visit.'
  );

  const { openEnquiryModal } = useAppContext();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('Noida');
  const [projectInterest, setProjectInterest] = useState(SAMPLE_PROPERTIES[0].name);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitted(false);

    if (name.trim().length < 2) {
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
    if (message.trim().length < 8) {
      setError('Please add a brief message (minimum 8 characters).');
      return;
    }

    setLoading(true);
    window.setTimeout(() => {
      storageService.saveEnquiry({
        fullName: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        city,
        projectInterest,
        message: message.trim(),
        type: 'contact',
      });
      setLoading(false);
      setSubmitted(true);
      setName('');
      setPhone('');
      setEmail('');
      setMessage('');
    }, 350);
  };

  return (
    <main className="py-12 lg:py-16 bg-[#F7F6EF] min-h-[75vh]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold tracking-wider text-[#16845B] uppercase">
            Advisory &amp; Support
          </p>
          <h1 className="mt-2 font-serif text-3xl sm:text-5xl font-semibold text-[#073D2B]">
            Contact Property Group Buying
          </h1>
          <p className="mt-3 text-base text-[#17251F]/75">
            Speak with our relationship team regarding active buyer groups, master plan checks, or upcoming site inspections.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: Verified Contact Channels */}
          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-2xl bg-[#073D2B] p-6 sm:p-8 text-white space-y-6">
              <h2 className="font-serif text-2xl font-semibold text-white">
                Direct Channels
              </h2>

              <div className="space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 shrink-0 text-[#C7A45B] mt-0.5" />
                  <div>
                    <div className="font-semibold text-[#C7A45B]">Registered Office</div>
                    <p className="mt-1 text-white/85 leading-relaxed">
                      {SITE_CONFIG.contact.address}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="h-5 w-5 shrink-0 text-[#C7A45B] mt-0.5" />
                  <div>
                    <div className="font-semibold text-[#C7A45B]">Email</div>
                    <a
                      href={`mailto:${SITE_CONFIG.contact.email}`}
                      className="mt-1 block text-white hover:underline break-all"
                    >
                      {SITE_CONFIG.contact.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="h-5 w-5 shrink-0 text-[#C7A45B] mt-0.5" />
                  <div>
                    <div className="font-semibold text-[#C7A45B]">Phone Line</div>
                    <p className="mt-1 text-white/80 text-xs">
                      {SITE_CONFIG.contact.phoneDisplay}
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-2">
                <a
                  href={SITE_CONFIG.contact.phoneHref}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-white px-4 py-3 text-xs font-semibold text-[#073D2B] hover:bg-[#F7F6EF]"
                >
                  <Phone className="h-4 w-4 text-[#16845B]" />
                  <span>Call Now</span>
                </a>
                <a
                  href={SITE_CONFIG.contact.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#16845B] px-4 py-3 text-xs font-semibold text-white hover:bg-[#199667]"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>WhatsApp Us</span>
                </a>
              </div>

              <button
                type="button"
                onClick={() =>
                  openEnquiryModal({
                    type: 'site-visit',
                    heading: 'Book a Guided Site Visit',
                  })
                }
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#C7A45B] py-3 text-xs font-semibold text-[#C7A45B] hover:bg-white/10 cursor-pointer"
              >
                <Calendar className="h-4 w-4" />
                <span>Book a Visit</span>
              </button>
            </div>
          </div>

          {/* Right: Validated Contact Form */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-[#073D2B]/12 bg-white p-6 sm:p-8 shadow-xs">
              <h2 className="font-serif text-2xl font-semibold text-[#073D2B]">
                Send an Enquiry
              </h2>
              <p className="mt-1 text-xs text-[#17251F]/65">
                Demo form validates all fields and records locally in browser storage until backend CRM integration is connected.
              </p>

              {submitted ? (
                <div className="mt-6 rounded-xl border border-[#16845B]/25 bg-[#F7F6EF] p-6 space-y-3">
                  <div className="flex items-center gap-2.5 text-[#073D2B] font-semibold">
                    <CheckCircle2 className="h-5 w-5 text-[#16845B]" />
                    <span>Enquiry Recorded Locally (Demo Mode)</span>
                  </div>
                  <p className="text-sm text-[#17251F]/80">
                    Your contact message has been saved in your browser. In production, this submits to our advisory CRM endpoint or sends directly to {SITE_CONFIG.contact.email}.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="rounded-lg bg-[#073D2B] px-5 py-2.5 text-xs font-semibold text-white cursor-pointer"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
                  {error && (
                    <div className="flex items-center gap-2 rounded-lg bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                      <AlertCircle className="h-4 w-4 shrink-0" />
                      <span>{error}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="contact-name" className="block text-xs font-semibold text-[#17251F] mb-1">
                        Name *
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your full name"
                        className="w-full rounded-lg border border-[#073D2B]/20 px-3.5 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="contact-phone" className="block text-xs font-semibold text-[#17251F] mb-1">
                        Phone *
                      </label>
                      <input
                        id="contact-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98XXXXXXXX"
                        className="w-full rounded-lg border border-[#073D2B]/20 px-3.5 py-2.5 text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="contact-email" className="block text-xs font-semibold text-[#17251F] mb-1">
                        Email *
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@example.com"
                        className="w-full rounded-lg border border-[#073D2B]/20 px-3.5 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="contact-city" className="block text-xs font-semibold text-[#17251F] mb-1">
                        Preferred City
                      </label>
                      <select
                        id="contact-city"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="w-full rounded-lg border border-[#073D2B]/20 px-3.5 py-2.5 text-sm"
                      >
                        <option value="Noida">Noida</option>
                        <option value="Gurugram">Gurugram</option>
                        <option value="Delhi">Delhi</option>
                        <option value="Yamuna Expressway">Yamuna Expressway</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="contact-project" className="block text-xs font-semibold text-[#17251F] mb-1">
                      Project Interest
                    </label>
                    <select
                      id="contact-project"
                      value={projectInterest}
                      onChange={(e) => setProjectInterest(e.target.value)}
                      className="w-full rounded-lg border border-[#073D2B]/20 px-3.5 py-2.5 text-sm"
                    >
                      {SAMPLE_PROPERTIES.map((p) => (
                        <option key={p.id} value={p.name}>
                          {p.name} ({p.location})
                        </option>
                      ))}
                      <option value="General Advisory">General Advisory</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="contact-message" className="block text-xs font-semibold text-[#17251F] mb-1">
                      Message *
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tell us about your preferred floor configuration, budget, or questions..."
                      className="w-full rounded-lg border border-[#073D2B]/20 px-3.5 py-2.5 text-sm"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-lg bg-[#073D2B] py-3 text-sm font-semibold text-white hover:bg-[#052F23] disabled:opacity-60 cursor-pointer"
                  >
                    {loading ? 'Saving Enquiry...' : 'Submit Enquiry'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export function PrivacyPolicyPage() {
  useDocumentTitle(
    'Privacy Policy',
    'Privacy Policy for Property Group Buying detailing local demonstration data handling and contact channels.'
  );

  return (
    <main className="py-12 lg:py-16 bg-[#F7F6EF]">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-[#073D2B]/12 bg-white p-8 sm:p-12 space-y-6">
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#073D2B]">
            Privacy Policy
          </h1>
          <p className="text-xs text-[#17251F]/60">
            Platform Notice · {SITE_CONFIG.brandName}
          </p>
          <section className="space-y-2">
            <h2 className="font-serif text-xl font-semibold text-[#073D2B]">
              1. Information Collection &amp; Demo Storage
            </h2>
            <p className="text-sm leading-relaxed text-[#17251F]/80">
              In this demonstration web application, information entered into enquiry forms, group-interest forms, newsletter inputs, or profile sign-in is stored locally in your browser via localStorage. No third-party tracking beacons or unauthorized external data transmissions are active.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="font-serif text-xl font-semibold text-[#073D2B]">
              2. Consent-Gated Photography &amp; Testimonials
            </h2>
            <p className="text-sm leading-relaxed text-[#17251F]/80">
              Homeowner photographs, testimonials, and transaction stories are published strictly with explicit written consent from participating buyers.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="font-serif text-xl font-semibold text-[#073D2B]">
              3. Contact for Privacy Enquiries
            </h2>
            <p className="text-sm leading-relaxed text-[#17251F]/80">
              Questions regarding data handling may be directed to {SITE_CONFIG.contact.email} or by post at {SITE_CONFIG.contact.address}.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}

export function TermsConditionsPage() {
  useDocumentTitle(
    'Terms & Conditions',
    'Terms & Conditions governing sample listings, illustrative discounts, and collective buying participation.'
  );

  return (
    <main className="py-12 lg:py-16 bg-[#F7F6EF]">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-[#073D2B]/12 bg-white p-8 sm:p-12 space-y-6">
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#073D2B]">
            Terms &amp; Conditions
          </h1>
          <p className="text-xs text-[#17251F]/60">
            Platform Terms · {SITE_CONFIG.brandName}
          </p>
          <section className="space-y-2">
            <h2 className="font-serif text-xl font-semibold text-[#073D2B]">
              1. Individual Apartment Purchases
            </h2>
            <p className="text-sm leading-relaxed text-[#17251F]/80">
              Property Group Buying facilitates collective expression of interest among 3–7 independent buyers for the same project. Each buyer enters into an individual Builder-Buyer Agreement directly with the respective developer and remains solely responsible for their own unit selection, KYC, and payment schedule.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="font-serif text-xl font-semibold text-[#073D2B]">
              2. Illustrative Pricing, Discounts &amp; Sample Listings
            </h2>
            <p className="text-sm leading-relaxed text-[#17251F]/80">
              All property prices, discount ranges (e.g., 5–10%), cashback percentages (e.g., 3–5%), and project summaries marked as sample or illustrative are for demonstration purposes only and remain subject to written developer confirmation, RERA verification, and active cohort eligibility.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="font-serif text-xl font-semibold text-[#073D2B]">
              3. Independent Legal &amp; RERA Verification
            </h2>
            <p className="text-sm leading-relaxed text-[#17251F]/80">
              Prospective buyers should verify official RERA registrations, sanctioned layout plans, and allotment contracts with the developer before remitting any booking payments.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
