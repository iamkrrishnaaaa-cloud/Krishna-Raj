import { Link } from 'react-router-dom';
import {
  Calendar,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { LeadCaptureForm } from '../components/common/LeadCaptureForm';
import { SITE_CONFIG, getWhatsAppEnquiryUrl } from '../config/siteConfig';
import { SAMPLE_PROPERTIES } from '../data/propertiesData';
import { useAppContext } from '../context/AppContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function AboutPage() {
  useDocumentTitle(
    'About Us – Property Group Buying',
    'Learn how Property Group Buying helps 3–7 homebuyers negotiate directly with developers while buying individual apartments.',
    {
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'About Us', path: '/about' },
      ],
    }
  );

  const { openGroupJoinModal, openEnquiryModal, siteContent } = useAppContext();
  const officeAddress = siteContent.officeAddress || SITE_CONFIG.contact.address;

  return (
    <main className="bg-[#F8F7FF]">
      <section className="py-14 lg:py-20 bg-gradient-to-br from-[#21165C] via-[#35208F] to-[#4F32C8] text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6 space-y-5">
              <p className="text-xs font-semibold tracking-wider text-[#C4B5FD] uppercase">
                About Property Group Buying
              </p>
              <h1 className="font-display text-3xl sm:text-5xl font-bold text-white leading-tight">
                {siteContent.brandTagline || 'Shared Dreams. Smart Ownership.'}
              </h1>
              <p className="text-base leading-relaxed text-[#E6DFFF]/90">
                {siteContent.aboutSummary ||
                  'Buying a home is one of the largest financial commitments a family makes. Yet while institutional investors negotiate volume discounts directly with developers, everyday homebuyers negotiate alone against rigid retail price sheets.'}
              </p>
              <p className="text-sm leading-relaxed text-[#E6DFFF]/80">
                We built Property Group Buying so 3 to 7 homebuyers looking at the same residential project can pool their collective demand, verify sanctioned master plans before paying booking amounts, and retain brokerage savings that traditional channels keep.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => openGroupJoinModal()}
                  className="rounded-xl bg-white px-6 py-3 text-sm font-semibold text-[#21165C] hover:bg-[#F0EDFF] shadow-sm cursor-pointer"
                >
                  Join a Buyer Group
                </button>
                <Link
                  to="/contact"
                  className="rounded-xl border border-white/35 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10"
                >
                  Contact Advisory Desk
                </Link>
              </div>
            </div>
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-2xl border border-white/20 shadow-lg">
                <img
                  src={siteContent.aboutImageUrl || SITE_CONFIG.images.luxuryLiving}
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
              <div key={card.title} className="rounded-2xl border border-[#EAE8F2] bg-white p-6 shadow-2xs">
                <card.icon className="h-5 w-5 text-[#7048E8]" />
                <h2 className="mt-3 font-display text-xl font-bold text-[#21165C]">
                  {card.title}
                </h2>
                <p className="mt-2 text-sm text-[#666579] leading-relaxed">{card.body}</p>
              </div>
            ))}
          </div>

          <div className="mt-12 rounded-2xl border border-[#EAE8F2] bg-white p-8 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between shadow-2xs">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#21165C]">
                Visit Our Delhi Office
              </h2>
              <p className="mt-2 text-sm text-[#666579] max-w-2xl">
                {officeAddress}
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
              className="rounded-xl bg-purple-gradient px-6 py-3 text-sm font-semibold text-white hover:opacity-95 shadow-sm cursor-pointer whitespace-nowrap"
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
    'Reach Property Group Buying at our Delhi office, via email at info@propertygroupbuying.com, or book a guided project site visit.',
    {
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Contact Us', path: '/contact' },
      ],
    }
  );

  const { openEnquiryModal, siteContent, properties } = useAppContext();
  const officeAddress = siteContent.officeAddress || SITE_CONFIG.contact.address;
  const officeEmail = siteContent.officeEmail || SITE_CONFIG.contact.email;
  const officePhone = siteContent.officePhone || SITE_CONFIG.contact.phoneDisplay;
  const phoneHref = siteContent.officePhone
    ? `tel:${siteContent.officePhone.replace(/[^\d+]/g, '')}`
    : SITE_CONFIG.contact.phoneHref;
  const whatsappHref = siteContent.whatsappNumber
    ? `https://wa.me/${siteContent.whatsappNumber.replace(/\D/g, '')}`
    : getWhatsAppEnquiryUrl();
  const defaultProject = properties[0]?.name || SAMPLE_PROPERTIES[0].name;

  return (
    <main className="py-12 lg:py-16 bg-[#F8F7FF] min-h-[75vh]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold tracking-wider text-[#7048E8] uppercase">
            Advisory &amp; Support
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-5xl font-bold text-[#21165C]">
            Contact Property Group Buying
          </h1>
          <p className="mt-3 text-base text-[#666579]">
            Speak with our relationship team regarding active buyer groups, master plan checks, or upcoming site inspections.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: Verified Contact Channels */}
          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-2xl bg-gradient-to-br from-[#21165C] via-[#35208F] to-[#4F32C8] p-6 sm:p-8 text-white space-y-6 shadow-[0_20px_48px_-16px_rgba(53,32,143,0.38)]">
              <h2 className="font-display text-2xl font-bold text-white">
                Direct Channels
              </h2>

              <div className="space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 shrink-0 text-[#C4B5FD] mt-0.5" />
                  <div>
                    <div className="font-semibold text-[#C4B5FD]">Registered Office</div>
                    <p className="mt-1 text-[#E6DFFF]/90 leading-relaxed">
                      {officeAddress}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="h-5 w-5 shrink-0 text-[#C4B5FD] mt-0.5" />
                  <div>
                    <div className="font-semibold text-[#C4B5FD]">Email</div>
                    <a
                      href={`mailto:${officeEmail}`}
                      className="mt-1 block text-white hover:underline break-all"
                    >
                      {officeEmail}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="h-5 w-5 shrink-0 text-[#C4B5FD] mt-0.5" />
                  <div>
                    <div className="font-semibold text-[#C4B5FD]">Phone Line</div>
                    <p className="mt-1 text-[#E6DFFF]/80 text-xs">
                      {officePhone}
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-2">
                <a
                  href={phoneHref}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-xs font-semibold text-[#21165C] hover:bg-[#F0EDFF]"
                >
                  <Phone className="h-4 w-4 text-[#7048E8]" />
                  <span>Call Now</span>
                </a>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-3 text-xs font-semibold text-white hover:bg-[#1DB954]"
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
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-white/35 py-3 text-xs font-semibold text-white hover:bg-white/10 cursor-pointer"
              >
                <Calendar className="h-4 w-4" />
                <span>Book a Visit</span>
              </button>
            </div>
          </div>

          {/* Right: Validated Lead Capture Form */}
          <div className="lg:col-span-7">
            <div className="glass-card p-6 sm:p-8 shadow-2xs">
              <h2 className="font-display text-2xl font-bold text-[#21165C]">
                Send an Enquiry
              </h2>
              <p className="mt-1 mb-5 text-xs text-[#666579]">
                Share your homebuying preferences and budget to connect directly with our advisory desk.
              </p>

              <LeadCaptureForm
                leadSource="contact-page"
                defaultProject={defaultProject}
                submitLabel="Submit Enquiry"
              />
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
    'Privacy Policy for Property Group Buying detailing enquiry data protection, consent handling, and contact channels.',
    {
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Privacy Policy', path: '/privacy-policy' },
      ],
    }
  );

  return (
    <main className="py-12 lg:py-16 bg-[#F8F7FF]">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="glass-card p-8 sm:p-12 space-y-6 shadow-2xs">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#21165C]">
            Privacy Policy
          </h1>
          <p className="text-xs text-[#85839A]">
            Platform Notice · {SITE_CONFIG.brandName}
          </p>
          <section className="space-y-2">
            <h2 className="font-display text-xl font-bold text-[#21165C]">
              1. Information Collection &amp; Protected Lead Storage
            </h2>
            <p className="text-sm leading-relaxed text-[#666579]">
              Enquiries, group-interest requests, and membership registrations submitted with explicit user consent are transmitted over encrypted connections, sanitized on our server, and stored strictly for advisory follow-up. No third-party unauthorized data selling is permitted.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="font-display text-xl font-bold text-[#21165C]">
              2. Consent-Gated Photography &amp; Testimonials
            </h2>
            <p className="text-sm leading-relaxed text-[#666579]">
              Homeowner photographs, testimonials, and transaction stories are published strictly with explicit written consent from participating buyers.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="font-display text-xl font-bold text-[#21165C]">
              3. Contact for Privacy Enquiries
            </h2>
            <p className="text-sm leading-relaxed text-[#666579]">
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
    'Terms & Conditions governing sample listings, ₹1,100 INR Premium Membership, illustrative discounts, and collective buying participation.',
    {
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Terms & Conditions', path: '/terms-and-conditions' },
      ],
    }
  );

  return (
    <main className="py-12 lg:py-16 bg-[#F8F7FF]">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="glass-card p-8 sm:p-12 space-y-6 shadow-2xs">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#21165C]">
            Terms &amp; Conditions
          </h1>
          <p className="text-xs text-[#85839A]">
            Platform Terms · {SITE_CONFIG.brandName}
          </p>
          <section className="space-y-2">
            <h2 className="font-display text-xl font-bold text-[#21165C]">
              1. Individual Apartment Purchases
            </h2>
            <p className="text-sm leading-relaxed text-[#666579]">
              Property Group Buying facilitates collective expression of interest among 3–7 independent buyers for the same project. Each buyer enters into an individual Builder-Buyer Agreement directly with the respective developer and remains solely responsible for their own unit selection, KYC, and payment schedule.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="font-display text-xl font-bold text-[#21165C]">
              2. Premium Membership Fee (₹1,100 INR) &amp; Illustrative Discounts
            </h2>
            <p className="text-sm leading-relaxed text-[#666579]">
              The Premium Membership access tier is priced at a one-time fee of {SITE_CONFIG.membership.illustrativeFeeLabel} INR. All property prices, discount ranges (e.g., 5–10%), cashback percentages (e.g., 3–5%), and project summaries marked as sample or illustrative remain subject to written developer confirmation, RERA verification, and active cohort eligibility.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="font-display text-xl font-bold text-[#21165C]">
              3. Independent Legal &amp; RERA Verification
            </h2>
            <p className="text-sm leading-relaxed text-[#666579]">
              Prospective buyers should verify official RERA registrations, sanctioned layout plans, and allotment contracts with the developer before remitting any booking payments.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
