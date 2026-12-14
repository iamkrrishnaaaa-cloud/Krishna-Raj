import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowUp, Bot, Building2, Home, PhoneCall, Search, User, Users } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { SITE_CONFIG } from '../../config/siteConfig';
import { storageService } from '../../services/storageService';
import { useAppContext } from '../../context/AppContext';
import { trackConversionEvent } from '../../utils/analytics';
import { AIChatWidget } from '../chat/AIChatWidget';

export function FloatingActions() {
  const [showTop, setShowTop] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [cookieChoice, setCookieChoice] = useState<'accepted' | 'rejected' | null>(() =>
    storageService.getCookieConsent()
  );
  const location = useLocation();
  const { openAuthModal, openEnquiryModal, demoUser, enquiryModal, groupJoinModal, authModal } =
    useAppContext();

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 420);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Gentle desktop exit-intent CTA (triggers only after >= 25s dwell, max once per session)
  useEffect(() => {
    const mountedAt = Date.now();
    const SESSION_KEY = 'pgb_exit_cta_shown_v1';

    const handleMouseLeave = (e: MouseEvent) => {
      if (e.clientY > 10) return;
      if (Date.now() - mountedAt < 25000) return;
      if (chatOpen || enquiryModal.isOpen || groupJoinModal.isOpen || authModal.isOpen) return;
      try {
        if (window.sessionStorage.getItem(SESSION_KEY)) return;
        window.sessionStorage.setItem(SESSION_KEY, '1');
      } catch {
        return;
      }
      openEnquiryModal({
        type: 'callback',
        heading: 'Before You Go — Request Free Master Plan & Group Audit',
      });
    };

    document.addEventListener('mouseleave', handleMouseLeave);
    return () => document.removeEventListener('mouseleave', handleMouseLeave);
  }, [chatOpen, enquiryModal.isOpen, groupJoinModal.isOpen, authModal.isOpen, openEnquiryModal]);

  const handleCookie = (choice: 'accepted' | 'rejected') => {
    storageService.setCookieConsent(choice);
    setCookieChoice(choice);
  };

  const toggleChat = () => {
    setChatOpen((prev) => {
      const next = !prev;
      if (next) trackConversionEvent('ai_chat_open', { path: location.pathname });
      return next;
    });
  };

  return (
    <>
      {/* Multi-turn Gemini AI Assistant Drawer with Google Search Grounding */}
      <AIChatWidget isOpen={chatOpen} onClose={() => setChatOpen(false)} />

      {/* Cookie Consent Notice */}
      <AnimatePresence>
        {cookieChoice === null && !chatOpen && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="glass-surface fixed bottom-24 left-4 md:bottom-6 z-30 max-w-xs sm:max-w-sm p-4 hidden sm:block"
            role="dialog"
            aria-label="Cookie preferences"
          >
            <p className="text-xs leading-relaxed text-[#666579]">
              We use essential browser storage and cookies to remember your shortlisted properties and preferences.
            </p>
            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleCookie('rejected')}
                className="rounded-lg border border-[#EAE8F2] bg-white/80 px-3 py-1.5 text-xs font-medium text-[#17162B] hover:bg-[#F7F5FF] cursor-pointer"
              >
                Reject All
              </button>
              <button
                type="button"
                onClick={() => handleCookie('accepted')}
                className="rounded-lg bg-purple-gradient px-3 py-1.5 text-xs font-semibold text-white hover:opacity-95 cursor-pointer"
              >
                Accept All
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Right-Side Floating Stack: Back-to-Top, AI Assistant, Call Now, WhatsApp */}
      <div
        aria-label="Quick Contact & AI Actions"
        className="fixed right-3 sm:right-6 bottom-[4.85rem] md:bottom-6 z-40 flex flex-col items-end gap-2.5"
      >
        <AnimatePresence>
          {showTop && (
            <motion.button
              type="button"
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.85 }}
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              aria-label="Back to top"
              title="Back to top"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#EAE8F2] bg-white/95 text-[#35208F] shadow-md transition-transform hover:scale-105 hover:bg-[#F7F5FF] cursor-pointer"
            >
              <ArrowUp className="h-4 w-4" />
            </motion.button>
          )}
        </AnimatePresence>

        {/* Property Group Buying AI Assistant Button */}
        <button
          type="button"
          onClick={toggleChat}
          aria-expanded={chatOpen}
          aria-label="Open Property Group Buying AI Assistant"
          title="Property Group Buying AI Assistant"
          className={`group flex h-12 items-center gap-2 rounded-full border px-3.5 shadow-[0_10px_26px_rgba(33,22,92,0.28)] transition-all hover:scale-105 active:scale-95 cursor-pointer ${
            chatOpen
              ? 'border-[#7048E8] bg-white text-[#35208F]'
              : 'border-white/40 bg-purple-gradient text-white'
          }`}
        >
          <Bot className={`h-5 w-5 shrink-0 ${chatOpen ? 'text-[#7048E8]' : 'text-white'}`} />
          <span className="hidden sm:inline text-xs font-bold whitespace-nowrap">AI Assistant</span>
        </button>

        {/* Button 1: Call Now (Circular Right-Side Button with Subtle Pulse) */}
        <a
          href={SITE_CONFIG.contact.phoneHref}
          onClick={() => trackConversionEvent('call_click', { location: 'floating_right' })}
          aria-label="Call Property Group Buying Now"
          title={`Call Now · ${SITE_CONFIG.contact.phoneDisplay}`}
          className="animate-subtle-pulse flex h-12 w-12 items-center justify-center rounded-full border border-white/45 bg-purple-gradient text-white transition-transform hover:scale-110 active:scale-95"
        >
          <PhoneCall className="h-5 w-5" />
        </a>

        {/* Button 2: WhatsApp (Circular Right-Side Button with Subtle Pulse) */}
        <a
          href={SITE_CONFIG.contact.whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackConversionEvent('whatsapp_click', { location: 'floating_right' })}
          aria-label="Chat on WhatsApp with Property Group Buying"
          title="WhatsApp Property Enquiry"
          className="animate-whatsapp-pulse flex h-12 w-12 items-center justify-center rounded-full border border-white/50 bg-gradient-to-b from-[#34D366] to-[#1DB954] text-white transition-transform hover:scale-110 active:scale-95"
        >
          <svg viewBox="0 0 32 32" className="h-6 w-6 fill-current" aria-hidden="true">
            <path d="M16 3C8.82 3 3 8.82 3 16c0 2.34.62 4.62 1.8 6.62L3.5 28.5l6.04-1.58A12.94 12.94 0 0 0 16 29c7.18 0 13-5.82 13-13S23.18 3 16 3Zm0 23.62c-2.03 0-4.01-.55-5.73-1.59l-.41-.24-3.58.94.96-3.49-.27-.43A10.58 10.58 0 0 1 5.38 16C5.38 10.14 10.14 5.38 16 5.38S26.62 10.14 26.62 16 21.86 26.62 16 26.62Zm5.82-7.92c-.32-.16-1.88-.93-2.17-1.03-.29-.11-.5-.16-.71.16-.21.32-.82 1.03-1.01 1.24-.19.21-.37.24-.69.08-.32-.16-1.35-.5-2.57-1.59-.95-.85-1.59-1.9-1.78-2.22-.19-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.19.21-.32.32-.53.11-.21.05-.4-.03-.56-.08-.16-.71-1.72-.98-2.36-.26-.62-.52-.54-.71-.55h-.61c-.21 0-.56.08-.85.4-.29.32-1.12 1.09-1.12 2.66s1.15 3.09 1.31 3.3c.16.21 2.26 3.45 5.47 4.84.76.33 1.36.53 1.82.67.77.24 1.46.21 2.01.13.61-.09 1.88-.77 2.15-1.51.27-.74.27-1.38.19-1.51-.08-.13-.29-.21-.61-.37Z" />
          </svg>
        </a>
      </div>

      {/* Mobile Floating Dock Bar (compact <= 15% viewport height) */}
      <nav
        aria-label="Mobile quick navigation"
        className="glass-surface fixed bottom-2.5 left-1/2 -translate-x-1/2 z-40 flex md:hidden items-center gap-1 !rounded-full px-2.5 py-1.5"
      >
        <Link
          to="/"
          aria-label="Home"
          className={`flex h-10 w-10 items-center justify-center rounded-full transition-colors ${
            location.pathname === '/'
              ? 'bg-[#35208F] text-white shadow-xs'
              : 'text-[#666579] hover:text-[#35208F] hover:bg-[#F7F5FF]'
          }`}
        >
          <Home className="h-4.5 w-4.5" />
        </Link>
        <Link
          to="/properties"
          aria-label="Properties"
          className={`flex h-10 w-10 items-center justify-center rounded-full transition-colors ${
            location.pathname.startsWith('/properties')
              ? 'bg-[#35208F] text-white shadow-xs'
              : 'text-[#666579] hover:text-[#35208F] hover:bg-[#F7F5FF]'
          }`}
        >
          <Building2 className="h-4.5 w-4.5" />
        </Link>
        <Link
          to="/properties#search"
          aria-label="Search Properties"
          className="flex h-10 w-10 items-center justify-center rounded-full text-[#666579] hover:text-[#35208F] hover:bg-[#F7F5FF] transition-colors"
        >
          <Search className="h-4.5 w-4.5" />
        </Link>
        <Link
          to="/group-buying"
          aria-label="Active Buyer Groups"
          className={`flex h-10 w-10 items-center justify-center rounded-full transition-colors ${
            location.pathname === '/group-buying'
              ? 'bg-[#35208F] text-white shadow-xs'
              : 'text-[#666579] hover:text-[#35208F] hover:bg-[#F7F5FF]'
          }`}
        >
          <Users className="h-4.5 w-4.5" />
        </Link>
        <button
          type="button"
          onClick={() => openAuthModal(demoUser ? 'signin' : 'get-started')}
          aria-label="Account"
          className="flex h-10 w-10 items-center justify-center rounded-full text-[#666579] hover:text-[#35208F] hover:bg-[#F7F5FF] transition-colors cursor-pointer"
        >
          <User className="h-4.5 w-4.5" />
        </button>
      </nav>
    </>
  );
}
