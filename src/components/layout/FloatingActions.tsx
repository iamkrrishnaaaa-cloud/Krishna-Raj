import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowUp, Bot, Building2, Home, Search, User, Users } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { SITE_CONFIG } from '../../config/siteConfig';
import { storageService } from '../../services/storageService';
import { useAppContext } from '../../context/AppContext';
import { AIChatWidget } from '../chat/AIChatWidget';

export function FloatingActions() {
  const [showTop, setShowTop] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [cookieChoice, setCookieChoice] = useState<'accepted' | 'rejected' | null>(() =>
    storageService.getCookieConsent()
  );
  const location = useLocation();
  const { openAuthModal, demoUser } = useAppContext();

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 420);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleCookie = (choice: 'accepted' | 'rejected') => {
    storageService.setCookieConsent(choice);
    setCookieChoice(choice);
  };

  return (
    <>
      {/* Multi-turn Gemini AI Advisor Drawer */}
      <AIChatWidget isOpen={chatOpen} onClose={() => setChatOpen(false)} />

      {/* Cookie Consent Notice */}
      <AnimatePresence>
        {cookieChoice === null && !chatOpen && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="fixed bottom-32 left-4 md:bottom-20 z-30 max-w-sm rounded-xl border border-[#073D2B]/15 bg-white p-4 shadow-lg hidden sm:block"
            role="dialog"
            aria-label="Cookie preferences"
          >
            <p className="text-xs leading-relaxed text-[#17251F]/80">
              We use cookies and browser storage to offer you a better experience.
            </p>
            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleCookie('rejected')}
                className="rounded-md border border-[#073D2B]/20 px-3 py-1.5 text-xs font-medium text-[#17251F] hover:bg-[#F7F6EF] cursor-pointer"
              >
                Reject All
              </button>
              <button
                type="button"
                onClick={() => handleCookie('accepted')}
                className="rounded-md bg-[#073D2B] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#052F23] cursor-pointer"
              >
                Accept All
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Always-visible CALL NOW (left) & AI Chat + WhatsApp (right) */}
      <div className="pointer-events-none fixed inset-x-0 bottom-[4.6rem] md:bottom-4 z-40 flex items-center justify-between px-3 sm:px-6">
        {/* Bottom-Left: CALL NOW Pill */}
        <a
          href={SITE_CONFIG.contact.phoneHref}
          aria-label="Call Now"
          title={SITE_CONFIG.contact.phoneDisplay}
          className="pointer-events-auto inline-flex min-h-[42px] md:min-h-[44px] items-center justify-center rounded-full border-2 border-[#073D2B] bg-gradient-to-b from-[#34B86B] to-[#1D9B52] px-5 py-2 text-xs sm:text-sm font-extrabold tracking-wide text-white shadow-[0_6px_18px_rgba(7,61,43,0.32)] ring-2 ring-[#16845B]/40 ring-inset transition-transform hover:scale-[1.03] active:scale-[0.98]"
        >
          <span className="whitespace-nowrap">CALL NOW</span>
        </a>

        {/* Bottom-Right: Back to Top + AI Advisor Toggle + WhatsApp Icon Button */}
        <div className="pointer-events-auto flex items-center gap-2">
          <AnimatePresence>
            {showTop && (
              <motion.button
                type="button"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                aria-label="Back to top"
                className="flex h-10 w-10 md:h-11 md:w-11 items-center justify-center rounded-full border border-[#073D2B]/20 bg-white text-[#073D2B] shadow-md transition-colors hover:bg-[#F7F6EF] cursor-pointer"
              >
                <ArrowUp className="h-4 w-4" />
              </motion.button>
            )}
          </AnimatePresence>

          <button
            type="button"
            onClick={() => setChatOpen((o) => !o)}
            aria-expanded={chatOpen}
            aria-label="Open Property AI Advisor Chat"
            className={`inline-flex h-11 md:h-12 items-center gap-1.5 rounded-full border px-3.5 sm:px-4 text-xs font-bold shadow-[0_6px_18px_rgba(7,61,43,0.3)] transition-transform hover:scale-[1.03] active:scale-[0.98] cursor-pointer ${
              chatOpen
                ? 'border-[#073D2B] bg-white text-[#073D2B]'
                : 'border-[#C7A45B]/80 bg-[#073D2B] text-[#E8C56E]'
            }`}
          >
            <Bot className="h-4 w-4 shrink-0" />
            <span>AI Chat</span>
          </button>

          <a
            href={SITE_CONFIG.contact.whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Contact via WhatsApp"
            title="WhatsApp Advisory Desk"
            className="flex h-11 w-11 md:h-12 md:w-12 items-center justify-center rounded-2xl bg-gradient-to-b from-[#49E371] to-[#1EC852] text-white shadow-[0_6px_18px_rgba(22,132,91,0.35)] transition-transform hover:scale-[1.05] active:scale-[0.98]"
          >
            <svg viewBox="0 0 32 32" className="h-6 w-6 md:h-7 md:w-7 fill-current" aria-hidden="true">
              <path d="M16 3C8.82 3 3 8.82 3 16c0 2.34.62 4.62 1.8 6.62L3.5 28.5l6.04-1.58A12.94 12.94 0 0 0 16 29c7.18 0 13-5.82 13-13S23.18 3 16 3Zm0 23.62c-2.03 0-4.01-.55-5.73-1.59l-.41-.24-3.58.94.96-3.49-.27-.43A10.58 10.58 0 0 1 5.38 16C5.38 10.14 10.14 5.38 16 5.38S26.62 10.14 26.62 16 21.86 26.62 16 26.62Zm5.82-7.92c-.32-.16-1.88-.93-2.17-1.03-.29-.11-.5-.16-.71.16-.21.32-.82 1.03-1.01 1.24-.19.21-.37.24-.69.08-.32-.16-1.35-.5-2.57-1.59-.95-.85-1.59-1.9-1.78-2.22-.19-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.19.21-.32.32-.53.11-.21.05-.4-.03-.56-.08-.16-.71-1.72-.98-2.36-.26-.62-.52-.54-.71-.55h-.61c-.21 0-.56.08-.85.4-.29.32-1.12 1.09-1.12 2.66s1.15 3.09 1.31 3.3c.16.21 2.26 3.45 5.47 4.84.76.33 1.36.53 1.82.67.77.24 1.46.21 2.01.13.61-.09 1.88-.77 2.15-1.51.27-.74.27-1.38.19-1.51-.08-.13-.29-.21-.61-.37Z" />
            </svg>
          </a>
        </div>
      </div>

      {/* Mobile Floating Dock Bar */}
      <nav
        aria-label="Mobile quick navigation"
        className="fixed bottom-2.5 left-1/2 -translate-x-1/2 z-40 flex md:hidden items-center gap-1 rounded-full border border-[#073D2B]/15 bg-white/95 backdrop-blur-md px-2.5 py-1.5 shadow-[0_10px_28px_rgba(7,61,43,0.2)]"
      >
        <Link
          to="/"
          aria-label="Home"
          className={`flex h-10 w-10 items-center justify-center rounded-full transition-colors ${
            location.pathname === '/'
              ? 'bg-[#073D2B] text-[#E8C56E] shadow-xs'
              : 'text-[#17251F]/70 hover:text-[#073D2B]'
          }`}
        >
          <Home className="h-4.5 w-4.5" />
        </Link>
        <Link
          to="/properties"
          aria-label="Properties"
          className={`flex h-10 w-10 items-center justify-center rounded-full transition-colors ${
            location.pathname.startsWith('/properties')
              ? 'bg-[#073D2B] text-[#E8C56E] shadow-xs'
              : 'text-[#17251F]/70 hover:text-[#073D2B]'
          }`}
        >
          <Building2 className="h-4.5 w-4.5" />
        </Link>
        <Link
          to="/properties#search"
          aria-label="Search Properties"
          className="flex h-10 w-10 items-center justify-center rounded-full text-[#17251F]/70 hover:text-[#073D2B] transition-colors"
        >
          <Search className="h-4.5 w-4.5" />
        </Link>
        <Link
          to="/group-buying"
          aria-label="Active Buyer Groups"
          className={`flex h-10 w-10 items-center justify-center rounded-full transition-colors ${
            location.pathname === '/group-buying'
              ? 'bg-[#073D2B] text-[#E8C56E] shadow-xs'
              : 'text-[#17251F]/70 hover:text-[#073D2B]'
          }`}
        >
          <Users className="h-4.5 w-4.5" />
        </Link>
        <button
          type="button"
          onClick={() => openAuthModal(demoUser ? 'signin' : 'get-started')}
          aria-label="Account"
          className="flex h-10 w-10 items-center justify-center rounded-full text-[#17251F]/70 hover:text-[#073D2B] transition-colors cursor-pointer"
        >
          <User className="h-4.5 w-4.5" />
        </button>
      </nav>
    </>
  );
}
