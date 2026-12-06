import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, MessageCircle } from 'lucide-react';
import { SITE_CONFIG } from '../../config/siteConfig';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#052F23] text-[#F7F6EF]">
      <div className="mx-auto max-w-7xl px-4 pt-14 pb-36 sm:px-6 lg:px-8 lg:pt-16 lg:pb-24">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Column 1: Brand */}
          <div className="space-y-4">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <svg
                width="28"
                height="28"
                viewBox="0 0 32 32"
                fill="none"
                aria-hidden="true"
                className="shrink-0"
              >
                <rect width="32" height="32" rx="6" fill="#073D2B" />
                <path
                  d="M7 24V12.5L16 6L25 12.5V24H19.5V16.5H12.5V24H7Z"
                  stroke="#C7A45B"
                  strokeWidth="1.75"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="font-serif text-xl font-semibold text-white">
                {SITE_CONFIG.brandName}
              </span>
            </Link>
            <p className="text-sm font-medium text-[#C7A45B]">{SITE_CONFIG.tagline}</p>
            <p className="text-sm leading-relaxed text-[#F7F6EF]/75">
              Helping 3–7 homebuyers come together on the same residential project to negotiate directly with developers while every member purchases their own apartment.
            </p>
            <div className="flex flex-wrap gap-4 pt-2 text-xs text-[#F7F6EF]/70">
              {SITE_CONFIG.socialLinks.map((soc) => (
                <Link
                  key={soc.label}
                  to="/contact"
                  title={soc.note}
                  className="hover:text-[#C7A45B] transition-colors underline underline-offset-4 decoration-[#F7F6EF]/25"
                >
                  {soc.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Column 2: Overview */}
          <div>
            <h3 className="font-serif text-base font-semibold text-white mb-4">Overview</h3>
            <ul className="space-y-2.5 text-sm text-[#F7F6EF]/75">
              <li>
                <Link to="/" className="hover:text-[#C7A45B] transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/properties" className="hover:text-[#C7A45B] transition-colors">
                  Properties
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#C7A45B] transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/corporate" className="hover:text-[#C7A45B] transition-colors">
                  Corporate
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#C7A45B] transition-colors">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link to="/emi-calculator" className="hover:text-[#C7A45B] transition-colors">
                  EMI Calculator
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Quick Links */}
          <div>
            <h3 className="font-serif text-base font-semibold text-white mb-4">Quick Links</h3>
            <ul className="space-y-2.5 text-sm text-[#F7F6EF]/75">
              <li>
                <Link to="/group-buying" className="hover:text-[#C7A45B] transition-colors">
                  Join Group
                </Link>
              </li>
              <li>
                <Link to="/testimonials" className="hover:text-[#C7A45B] transition-colors">
                  Testimonials
                </Link>
              </li>
              <li>
                <Link to="/case-studies" className="hover:text-[#C7A45B] transition-colors">
                  Case Studies
                </Link>
              </li>
              <li>
                <Link to="/resources" className="hover:text-[#C7A45B] transition-colors">
                  Articles
                </Link>
              </li>
              <li>
                <Link to="/market-insights" className="hover:text-[#C7A45B] transition-colors">
                  News &amp; Market Insights
                </Link>
              </li>
              <li>
                <Link to="/membership" className="hover:text-[#C7A45B] transition-colors">
                  Membership
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Verified Contact Details */}
          <div>
            <h3 className="font-serif text-base font-semibold text-white mb-4">Contact Us</h3>
            <ul className="space-y-3.5 text-sm text-[#F7F6EF]/80">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 shrink-0 text-[#C7A45B] mt-1" />
                <span className="leading-relaxed">{SITE_CONFIG.contact.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#C7A45B]" />
                <a
                  href={`mailto:${SITE_CONFIG.contact.email}`}
                  className="hover:text-[#C7A45B] transition-colors break-all"
                >
                  {SITE_CONFIG.contact.email}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#C7A45B]" />
                <a
                  href={SITE_CONFIG.contact.phoneHref}
                  className="hover:text-[#C7A45B] transition-colors"
                >
                  {SITE_CONFIG.contact.phoneDisplay}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <MessageCircle className="h-4 w-4 shrink-0 text-[#C7A45B]" />
                <a
                  href={SITE_CONFIG.contact.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#C7A45B] transition-colors"
                >
                  WhatsApp Advisory Desk
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-white/12 pt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between text-xs text-[#F7F6EF]/65">
          <p>
            © {year} {SITE_CONFIG.brandName}. All rights reserved. Property listings and figures marked as sample/illustrative are for platform demonstration.
          </p>
          <div className="flex items-center gap-6 shrink-0">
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
