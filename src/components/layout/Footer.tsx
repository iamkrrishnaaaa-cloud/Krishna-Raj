import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, MessageCircle } from 'lucide-react';
import { SITE_CONFIG, getWhatsAppEnquiryUrl } from '../../config/siteConfig';
import { useAppContext } from '../../context/AppContext';

export function Footer() {
  const { siteContent, developerToken, adminToken, employeeToken } = useAppContext();
  const year = new Date().getFullYear();
  const brandTitle = siteContent.brandName || SITE_CONFIG.brandName;
  const brandTagline = siteContent.brandTagline || SITE_CONFIG.tagline;
  const footerDesc =
    siteContent.footerDescription ||
    'Helping 3–7 homebuyers come together on the same residential project to negotiate directly with developers while every member purchases their own apartment.';

  const officeAddress = siteContent.officeAddress || SITE_CONFIG.contact.address;
  const officeEmail = siteContent.officeEmail || SITE_CONFIG.contact.email;
  const officePhone = siteContent.officePhone || SITE_CONFIG.contact.phoneDisplay;
  const phoneHref = siteContent.officePhone
    ? `tel:${siteContent.officePhone.replace(/[^\d+]/g, '')}`
    : SITE_CONFIG.contact.phoneHref;
  const whatsappHref = siteContent.whatsappNumber
    ? `https://wa.me/${siteContent.whatsappNumber.replace(/\D/g, '')}`
    : getWhatsAppEnquiryUrl();

  const customSocials = [
    siteContent.footerConfig?.socialInstagram
      ? { label: 'Instagram', url: siteContent.footerConfig.socialInstagram }
      : null,
    siteContent.footerConfig?.socialLinkedin
      ? { label: 'LinkedIn', url: siteContent.footerConfig.socialLinkedin }
      : null,
    siteContent.footerConfig?.socialYoutube
      ? { label: 'YouTube', url: siteContent.footerConfig.socialYoutube }
      : null,
  ].filter(Boolean) as Array<{ label: string; url: string }>;

  const extraFooterLinks = siteContent.footerConfig?.extraLinks || [];

  return (
    <footer className="bg-[#21165C] text-[#F7F5FF] border-t border-[#35208F]/50">
      <div className="mx-auto max-w-7xl px-4 pt-14 pb-36 sm:px-6 lg:px-8 lg:pt-16 lg:pb-24">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Column 1: Brand */}
          <div className="space-y-4">
            <Link to="/" className="inline-flex items-center gap-2.5">
              {siteContent.brandLogoUrl ? (
                <img
                  src={siteContent.brandLogoUrl}
                  alt={`${brandTitle} logo`}
                  className="h-9 w-9 shrink-0 rounded-lg object-contain bg-white/95 p-0.5"
                />
              ) : (
                <svg
                  width="30"
                  height="30"
                  viewBox="0 0 32 32"
                  fill="none"
                  aria-hidden="true"
                  className="shrink-0"
                >
                  <rect width="32" height="32" rx="8" fill="#35208F" />
                  <path
                    d="M7 24V12.5L16 6L25 12.5V24H19.5V16.5H12.5V24H7Z"
                    stroke="#E6DFFF"
                    strokeWidth="1.75"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
              <span className="font-display text-xl font-bold text-white">
                {brandTitle}
              </span>
            </Link>
            <p className="text-sm font-semibold text-[#E6DFFF]">{brandTagline}</p>
            <p className="text-sm leading-relaxed text-[#E6DFFF]/80">
              {footerDesc}
            </p>
            <div className="flex flex-wrap gap-4 pt-2 text-xs text-[#E6DFFF]/75">
              {customSocials.length > 0
                ? customSocials.map((soc) => (
                    <a
                      key={soc.label}
                      href={soc.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-white transition-colors underline underline-offset-4 decoration-[#7048E8]"
                    >
                      {soc.label}
                    </a>
                  ))
                : SITE_CONFIG.socialLinks.map((soc) => (
                    <Link
                      key={soc.label}
                      to="/contact"
                      title={soc.note}
                      className="hover:text-white transition-colors underline underline-offset-4 decoration-[#7048E8]"
                    >
                      {soc.label}
                    </Link>
                  ))}
            </div>
          </div>

          {/* Column 2: Overview */}
          <div>
            <h3 className="font-display text-base font-semibold text-white mb-4">Overview</h3>
            <ul className="space-y-2.5 text-sm text-[#E6DFFF]/80">
              <li>
                <Link to="/" className="hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/properties" className="hover:text-white transition-colors">
                  Properties
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/corporate" className="hover:text-white transition-colors">
                  Corporate
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition-colors">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link to="/emi-calculator" className="hover:text-white transition-colors">
                  EMI Calculator
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Quick Links */}
          <div>
            <h3 className="font-display text-base font-semibold text-white mb-4">Quick Links</h3>
            <ul className="space-y-2.5 text-sm text-[#E6DFFF]/80">
              <li>
                <Link to="/group-buying" className="hover:text-white transition-colors">
                  Join Group
                </Link>
              </li>
              <li>
                <Link to="/testimonials" className="hover:text-white transition-colors">
                  Testimonials
                </Link>
              </li>
              <li>
                <Link to="/case-studies" className="hover:text-white transition-colors">
                  Case Studies
                </Link>
              </li>
              <li>
                <Link to="/resources" className="hover:text-white transition-colors">
                  Articles
                </Link>
              </li>
              <li>
                <Link to="/market-insights" className="hover:text-white transition-colors">
                  News &amp; Market Insights
                </Link>
              </li>
              <li>
                <Link to="/membership" className="hover:text-white transition-colors">
                  Membership
                </Link>
              </li>
              {extraFooterLinks.map((lnk) => (
                <li key={lnk.id}>
                  {lnk.url.startsWith('/') ? (
                    <Link to={lnk.url} className="hover:text-white transition-colors">
                      {lnk.label}
                    </Link>
                  ) : (
                    <a
                      href={lnk.url}
                      target={lnk.openInNewTab ? '_blank' : undefined}
                      rel={lnk.openInNewTab ? 'noopener noreferrer' : undefined}
                      className="hover:text-white transition-colors"
                    >
                      {lnk.label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Verified Contact Details */}
          <div>
            <h3 className="font-display text-base font-semibold text-white mb-4">Contact Us</h3>
            <ul className="space-y-3.5 text-sm text-[#E6DFFF]/85">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 shrink-0 text-[#A78BFA] mt-1" />
                <span className="leading-relaxed">{officeAddress}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#A78BFA]" />
                <a
                  href={`mailto:${officeEmail}`}
                  className="hover:text-white transition-colors break-all"
                >
                  {officeEmail}
                </a>
              </li>
              {officePhone && (
                <li className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 text-[#A78BFA]" />
                  <a
                    href={phoneHref}
                    className="hover:text-white transition-colors"
                  >
                    {officePhone}
                  </a>
                </li>
              )}
              <li className="flex items-center gap-2.5">
                <MessageCircle className="h-4 w-4 shrink-0 text-[#A78BFA]" />
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  WhatsApp Advisory Desk
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-white/15 pt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between text-xs text-[#E6DFFF]/70">
          <p>
            {siteContent.footerCopyrightText ||
              `© ${year} ${brandTitle}. All rights reserved. Property listings and figures marked as sample/illustrative are for platform demonstration.`}
          </p>
          <div className="flex flex-wrap items-center gap-5 shrink-0">
            <Link to="/account" className="hover:text-white transition-colors">
              My Account
            </Link>
            {developerToken && (
              <Link to="/developer" className="hover:text-white transition-colors">
                Developer Studio
              </Link>
            )}
            {adminToken && (
              <Link to="/admin" className="hover:text-white transition-colors">
                Admin Dashboard
              </Link>
            )}
            <Link
              to={employeeToken ? '/employee' : '/employee/login'}
              className="hover:text-white transition-colors"
            >
              {employeeToken ? 'Employee Dashboard' : 'Employee Portal'}
            </Link>
            <Link to="/privacy-policy" className="hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <Link to="/terms-and-conditions" className="hover:text-white transition-colors">
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
