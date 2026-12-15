import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowUp, Building2, Home, PhoneCall, Search, User, Users } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { SITE_CONFIG } from '../../config/siteConfig';
import { storageService } from '../../services/storageService';
import { useAppContext } from '../../context/AppContext';
import { trackConversionEvent } from '../../utils/analytics';

export function FloatingActions() {
  const [showTop, setShowTop] = useState(false);
  const [cookieChoice, setCookieChoice] = useState<'accepted' | 'rejected' | null>(() =>
    storageService.getCookieConsent()
  );
  const location = useLocation();
  const {
    authReady,
    currentUser,
    authToken,
    adminToken,
    employeeToken,
    isPremiumMember,
    siteContent,
    openAuthModal,
    openMembershipPromoModal,
    demoUser,
    enquiryModal,
    groupJoinModal,
    authModal,
    membershipPromoModal,
    lastCustomerAuthAt,
    clearLastCustomerAuth,
  } = useAppContext();

  const isAnyModalOpen =
    enquiryModal.isOpen ||
    groupJoinModal.isOpen ||
    authModal.isOpen ||
    membershipPromoModal.isOpen;

  const isExcludedPath =
    location.pathname.startsWith('/admin') ||
    location.pathname.startsWith('/employee') ||
    location.pathname.startsWith('/account');

  const isAuthenticated = Boolean(currentUser || authToken || adminToken || employeeToken);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 420);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Sign-Up / Login popup: opens after 5 seconds for unauthenticated visitors and repeats every 5s if dismissed until registration or login
  useEffect(() => {
    if (!authReady || isAuthenticated || isAnyModalOpen || isExcludedPath || lastCustomerAuthAt) {
      return;
    }

    const timer = window.setTimeout(() => {
      openAuthModal('signup');
    }, 5000);

    return () => window.clearTimeout(timer);
  }, [
    authReady,
    isAuthenticated,
    isAnyModalOpen,
    isExcludedPath,
    lastCustomerAuthAt,
    openAuthModal,
  ]);

  // Premium Membership popup: waits 7.5 seconds (7–8s) immediately after successful registration or login
  useEffect(() => {
    if (!lastCustomerAuthAt) return;

    if (isExcludedPath || location.pathname.startsWith('/membership') || isPremiumMember) {
      clearLastCustomerAuth();
      return;
    }

    if (isAnyModalOpen) return;

    const elapsedMs = Date.now() - lastCustomerAuthAt;
    const delayMs = Math.max(800, 7500 - elapsedMs);

    const timer = window.setTimeout(() => {
      clearLastCustomerAuth();
      openMembershipPromoModal('post-auth');
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [
    lastCustomerAuthAt,
    isExcludedPath,
    location.pathname,
    isPremiumMember,
    isAnyModalOpen,
    clearLastCustomerAuth,
    openMembershipPromoModal,
  ]);

  const handleCookie = (choice: 'accepted' | 'rejected') => {
    storageService.setCookieConsent(choice);
    setCookieChoice(choice);
  };

  return (
    <>
      {/* Cookie Consent Notice */}
      <AnimatePresence>
        {cookieChoice === null && (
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

      {/* Right-Side Floating Stack: Back-to-Top, Prominent Call Now & WhatsApp */}
      <div
        aria-label="Quick Contact Actions"
        className="fixed right-2.5 sm:right-6 bottom-[5.15rem] md:bottom-6 z-40 flex flex-col items-end gap-2.5 sm:gap-3"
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
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#EAE8F2] bg-white/95 text-[#35208F] shadow-md backdrop-blur-md transition-transform hover:scale-105 hover:bg-[#F7F5FF] cursor-pointer"
            >
              <ArrowUp className="h-4 w-4" />
            </motion.button>
          )}
        </AnimatePresence>

        {/* Button 1: Call Now (Prominent Circular Button with Royal Purple Glow) */}
        <a
          href={
            siteContent.officePhone
              ? `tel:${siteContent.officePhone.replace(/[^\d+]/g, '')}`
              : SITE_CONFIG.contact.phoneHref
          }
          onClick={() => trackConversionEvent('call_click', { location: 'floating_right' })}
          aria-label="Call Property Group Buying Now"
          title={`Call Now · ${siteContent.officePhone || SITE_CONFIG.contact.phoneDisplay}`}
          className="animate-subtle-pulse group relative flex h-13 w-13 sm:h-14 sm:w-14 items-center justify-center rounded-full border-2 border-white/75 bg-gradient-to-br from-[#7048E8] via-[#35208F] to-[#21165C] text-white shadow-[0_14px_30px_-6px_rgba(53,32,143,0.52)] transition-all hover:scale-110 hover:shadow-[0_18px_34px_-4px_rgba(112,72,232,0.65)] active:scale-95"
        >
          <PhoneCall className="h-6 w-6 transition-transform group-hover:rotate-6" />
          <span className="pointer-events-none absolute right-full mr-2.5 hidden sm:inline-flex items-center rounded-full border border-[#EAE8F2] bg-white/95 px-2.5 py-1 text-[11px] font-bold text-[#21165C] opacity-0 shadow-md backdrop-blur-md transition-opacity group-hover:opacity-100 whitespace-nowrap">
            Call Now
          </span>
        </a>

        {/* Button 2: WhatsApp (Prominent Branded Circular Button with Glow) */}
        <a
          href={
            siteContent.whatsappNumber
              ? `https://wa.me/${siteContent.whatsappNumber.replace(/\D/g, '')}`
              : SITE_CONFIG.contact.whatsappHref
          }
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackConversionEvent('whatsapp_click', { location: 'floating_right' })}
          aria-label="Chat on WhatsApp with Property Group Buying"
          title="WhatsApp Property Enquiry"
          className="animate-whatsapp-pulse group relative flex h-13 w-13 sm:h-14 sm:w-14 items-center justify-center rounded-full border-2 border-white/80 bg-gradient-to-br from-[#34D366] via-[#25D366] to-[#128C7E] text-white shadow-[0_14px_30px_-6px_rgba(29,185,84,0.55)] transition-all hover:scale-110 hover:shadow-[0_18px_34px_-4px_rgba(37,211,102,0.72)] active:scale-95"
        >
          <svg viewBox="0 0 32 32" className="h-7 w-7 fill-current transition-transform group-hover:scale-105" aria-hidden="true">
            <path d="M16 3C8.82 3 3 8.82 3 16c0 2.34.62 4.62 1.8 6.62L3.5 28.5l6.04-1.58A12.94 12.94 0 0 0 16 29c7.18 0 13-5.82 13-13S23.18 3 16 3Zm0 23.62c-2.03 0-4.01-.55-5.73-1.59l-.41-.24-3.58.94.96-3.49-.27-.43A10.58 10.58 0 0 1 5.38 16C5.38 10.14 10.14 5.38 16 5.38S26.62 10.14 26.62 16 21.86 26.62 16 26.62Zm5.82-7.92c-.32-.16-1.88-.93-2.17-1.03-.29-.11-.5-.16-.71.16-.21.32-.82 1.03-1.01 1.24-.19.21-.37.24-.69.08-.32-.16-1.35-.5-2.57-1.59-.95-.85-1.59-1.9-1.78-2.22-.19-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.19.21-.32.32-.53.11-.21.05-.4-.03-.56-.08-.16-.71-1.72-.98-2.36-.26-.62-.52-.54-.71-.55h-.61c-.21 0-.56.08-.85.4-.29.32-1.12 1.09-1.12 2.66s1.15 3.09 1.31 3.3c.16.21 2.26 3.45 5.47 4.84.76.33 1.36.53 1.82.67.77.24 1.46.21 2.01.13.61-.09 1.88-.77 2.15-1.51.27-.74.27-1.38.19-1.51-.08-.13-.29-.21-.61-.37Z" />
          </svg>
          <span className="pointer-events-none absolute right-full mr-2.5 hidden sm:inline-flex items-center rounded-full border border-[#25D366]/30 bg-white/95 px-2.5 py-1 text-[11px] font-bold text-[#128C7E] opacity-0 shadow-md backdrop-blur-md transition-opacity group-hover:opacity-100 whitespace-nowrap">
            WhatsApp Us
          </span>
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
          onClick={() => openAuthModal(demoUser ? 'signin' : 'signup')}
          aria-label="Account"
          className="flex h-10 w-10 items-center justify-center rounded-full text-[#666579] hover:text-[#35208F] hover:bg-[#F7F5FF] transition-colors cursor-pointer"
        >
          <User className="h-4.5 w-4.5" />
        </button>
      </nav>
    </>
  );
}
