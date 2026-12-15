import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, Menu, X, User, LogOut, MapPin, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence, useScroll, useSpring } from 'motion/react';
import { useAppContext } from '../../context/AppContext';

const CITIES = ['Noida', 'Greater Noida', 'Yamuna Expressway', 'Delhi'] as const;

interface DropdownGroup {
  label: string;
  items: { label: string; to: string; description: string }[];
}

const DROPDOWNS: Record<'projects' | 'resources' | 'corporate', DropdownGroup> = {
  projects: {
    label: 'Projects',
    items: [
      { label: 'All Properties', to: '/properties', description: 'Browse Ready, Featured & Pre-Launch homes' },
      { label: 'Active Buyer Groups', to: '/group-buying', description: 'Join 3–7 buyer circles per project' },
      { label: 'How It Works', to: '/how-it-works', description: '5-step collective buying framework' },
      { label: 'Developer Directory', to: '/developers', description: 'Explore reference builder partners' },
      { label: 'EMI Calculator', to: '/emi-calculator', description: 'Plan monthly home loan payments' },
    ],
  },
  resources: {
    label: 'Resources',
    items: [
      { label: 'Articles & Guides', to: '/resources', description: 'Master plan audits & buyer playbooks' },
      { label: 'Case Studies', to: '/case-studies', description: 'Illustrative collective savings scenarios' },
      { label: 'Testimonials', to: '/testimonials', description: 'Client review slots & feedback' },
      { label: 'About Us', to: '/about', description: 'Our mission and buyer-first model' },
    ],
  },
  corporate: {
    label: 'Corporate',
    items: [
      { label: 'Corporate & Employee Circles', to: '/corporate', description: 'Group homebuying for organizations' },
      { label: 'Contact Us', to: '/contact', description: 'Delhi office & advisory desk' },
    ],
  },
};

export function Header() {
  const {
    demoUser,
    signOutDemo,
    openAuthModal,
    adminToken,
    employeeToken,
    siteContent,
    cmsPreviewMode,
    setCmsPreviewMode,
    refreshSiteContent,
  } = useAppContext();
  const brandTitle = siteContent.brandName || 'Property Group Buying';
  const navHome = siteContent.navHomeLabel || 'Home';
  const navProjects = siteContent.navProjectsLabel || 'Projects';
  const navInsights = siteContent.navInsightsLabel || 'Market Insights';
  const navMembership = siteContent.navMembershipLabel || 'Membership';
  const navResources = siteContent.navResourcesLabel || 'Resources';
  const navCorporate = siteContent.navCorporateLabel || 'Corporate';
  const signInLabel = siteContent.headerSignInLabel || 'Sign In';
  const signUpLabel = siteContent.headerSignUpLabel || 'Sign Up';
  const [scrolled, setScrolled] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [cityOpen, setCityOpen] = useState(false);
  const [selectedCity, setSelectedCity] = useState<string>('Noida');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState<string | null>('projects');
  const dropdownTimerRef = useRef<number | null>(null);
  const location = useLocation();
  const navigate = useNavigate();

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpenDropdown(null);
    setCityOpen(false);
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const handleMouseEnter = (key: string) => {
    if (dropdownTimerRef.current) window.clearTimeout(dropdownTimerRef.current);
    setOpenDropdown(key);
  };

  const handleMouseLeave = () => {
    dropdownTimerRef.current = window.setTimeout(() => setOpenDropdown(null), 130);
  };

  const handleCitySelect = (city: string) => {
    setSelectedCity(city);
    setCityOpen(false);
    navigate(`/properties?city=${encodeURIComponent(city)}`);
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 py-1.5 border-b-2 ${
      isActive
        ? 'text-[#35208F] border-[#7048E8] font-semibold'
        : 'text-[#666579] border-transparent hover:text-[#35208F] hover:border-[#7048E8]/35'
    }`;

  return (
    <>
      {cmsPreviewMode && adminToken && (
        <div className="bg-amber-400 px-4 py-1.5 text-center text-xs font-bold text-[#17162B] flex flex-wrap items-center justify-center gap-3">
          <span>CMS DRAFT PREVIEW ACTIVE — Showing unpublished website edits only visible to Admin</span>
          <button
            type="button"
            onClick={() => {
              setCmsPreviewMode(false);
              void refreshSiteContent(false);
            }}
            className="rounded-full bg-[#17162B] px-3 py-0.5 text-[11px] font-semibold text-white cursor-pointer"
          >
            Exit Preview
          </button>
          <Link to="/admin" className="underline font-bold">
            Return to Admin CMS
          </Link>
        </div>
      )}
      {siteContent.announcementText && (
        <div className="bg-[#21165C] px-4 py-2 text-center text-xs font-medium text-[#E6DFFF]">
          {siteContent.announcementText}
        </div>
      )}
      <header
        className={`sticky top-0 z-40 w-full glass-nav transition-all duration-200 ${
          scrolled
            ? 'shadow-[0_12px_32px_-14px_rgba(33,22,92,0.2)]'
            : ''
        }`}
      >
        <motion.div
          style={{ scaleX }}
          className="h-[2.5px] w-full origin-left bg-gradient-to-r from-[#6846E8] via-[#7048E8] to-[#35208F]"
        />

        <div className="mx-auto flex min-h-[64px] sm:min-h-[68px] max-w-7xl items-center justify-between gap-1.5 sm:gap-4 px-2.5 min-[380px]:px-3.5 sm:px-6 lg:px-8 py-1.5">
          {/* Left: Brand Logo & Full Title */}
          <Link
            to="/"
            className="flex min-w-0 items-center gap-1.5 min-[380px]:gap-2 sm:gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-4"
            aria-label={`${brandTitle} Home`}
          >
            <img
              src="/assets/aistudio/property_group_logo_png_03283e8b.png"
              alt={`${brandTitle} logo`}
              className="h-9 w-9 min-[380px]:h-11 min-[380px]:w-11 sm:h-13 sm:w-13 shrink-0 rounded-full object-contain ring-1 ring-[#EAE8F2]"
            />
            <span className="font-display text-[12.5px] min-[380px]:text-[14.5px] sm:text-lg font-bold leading-tight tracking-tight text-[#21165C] whitespace-normal sm:whitespace-nowrap">
              {brandTitle}
            </span>
          </Link>

          {/* Center: Primary Navigation */}
          <nav className="hidden lg:flex items-center gap-5" aria-label="Primary Navigation">
            <NavLink to="/" end className={navLinkClass}>
              {navHome}
            </NavLink>

            {/* Projects Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => handleMouseEnter('projects')}
              onMouseLeave={handleMouseLeave}
            >
              <button
                type="button"
                onClick={() => setOpenDropdown(openDropdown === 'projects' ? null : 'projects')}
                aria-expanded={openDropdown === 'projects'}
                className="flex items-center gap-1 py-1.5 text-sm font-medium text-[#666579] hover:text-[#35208F] whitespace-nowrap shrink-0 cursor-pointer transition-colors"
              >
                <span>{navProjects}</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-150 ${
                    openDropdown === 'projects' ? 'rotate-180 text-[#7048E8]' : ''
                  }`}
                />
              </button>
              <AnimatePresence>
                {openDropdown === 'projects' && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={{ duration: 0.15 }}
                    className="glass-surface absolute left-0 top-full mt-2 w-72 p-2 shadow-[0_18px_42px_-12px_rgba(33,22,92,0.18)]"
                  >
                    {DROPDOWNS.projects.items.map((item) => (
                      <Link
                        key={item.to}
                        to={item.to}
                        className="group block rounded-xl px-3.5 py-2.5 transition-colors hover:bg-[#F7F5FF]"
                      >
                        <div className="text-sm font-semibold text-[#17162B] group-hover:text-[#35208F]">
                          {item.label}
                        </div>
                        <div className="text-xs text-[#666579]">{item.description}</div>
                      </Link>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <NavLink to="/market-insights" className={navLinkClass}>
              {navInsights}
            </NavLink>

            <NavLink to="/membership" className={navLinkClass}>
              {navMembership}
            </NavLink>

            {/* Resources Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => handleMouseEnter('resources')}
              onMouseLeave={handleMouseLeave}
            >
              <button
                type="button"
                onClick={() => setOpenDropdown(openDropdown === 'resources' ? null : 'resources')}
                aria-expanded={openDropdown === 'resources'}
                className="flex items-center gap-1 py-1.5 text-sm font-medium text-[#666579] hover:text-[#35208F] whitespace-nowrap shrink-0 cursor-pointer transition-colors"
              >
                <span>{navResources}</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-150 ${
                    openDropdown === 'resources' ? 'rotate-180 text-[#7048E8]' : ''
                  }`}
                />
              </button>
              <AnimatePresence>
                {openDropdown === 'resources' && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={{ duration: 0.15 }}
                    className="glass-surface absolute left-0 top-full mt-2 w-72 p-2 shadow-[0_18px_42px_-12px_rgba(33,22,92,0.18)]"
                  >
                    {DROPDOWNS.resources.items.map((item) => (
                      <Link
                        key={item.to}
                        to={item.to}
                        className="group block rounded-xl px-3.5 py-2.5 transition-colors hover:bg-[#F7F5FF]"
                      >
                        <div className="text-sm font-semibold text-[#17162B] group-hover:text-[#35208F]">
                          {item.label}
                        </div>
                        <div className="text-xs text-[#666579]">{item.description}</div>
                      </Link>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </nav>

          {/* Right: Corporate + Sign In / Get Started */}
          <div className="hidden lg:flex items-center gap-2.5 shrink-0">
            <div
              className="relative"
              onMouseEnter={() => handleMouseEnter('corporate')}
              onMouseLeave={handleMouseLeave}
            >
              <Link
                to="/corporate"
                className="inline-flex items-center gap-1 rounded-full border border-[#EAE8F2] bg-[#F7F5FF] px-3.5 py-1.5 text-sm font-semibold text-[#35208F] hover:border-[#7048E8]/40 hover:bg-[#F0EDFF] transition-colors whitespace-nowrap"
              >
                <span>{navCorporate}</span>
                <ChevronDown className="h-3.5 w-3.5 text-[#7048E8]" />
              </Link>
              <AnimatePresence>
                {openDropdown === 'corporate' && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={{ duration: 0.15 }}
                    className="glass-surface absolute right-0 top-full mt-2 w-72 p-2 shadow-[0_18px_42px_-12px_rgba(33,22,92,0.18)]"
                  >
                    {DROPDOWNS.corporate.items.map((item) => (
                      <Link
                        key={item.to}
                        to={item.to}
                        className="group block rounded-xl px-3.5 py-2.5 transition-colors hover:bg-[#F7F5FF]"
                      >
                        <div className="text-sm font-semibold text-[#17162B] group-hover:text-[#35208F]">
                          {item.label}
                        </div>
                        <div className="text-xs text-[#666579]">{item.description}</div>
                      </Link>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {adminToken && (
              <Link
                to="/admin"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#21165C] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#35208F] whitespace-nowrap shadow-xs"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-[#C4B5FD]" />
                <span>Admin Panel</span>
              </Link>
            )}

            {employeeToken && (
              <Link
                to="/employee"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#35208F] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#21165C] whitespace-nowrap shadow-xs"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-[#C4B5FD]" />
                <span>Employee Portal</span>
              </Link>
            )}

            {demoUser ? (
              <div className="flex items-center gap-2.5">
                <Link
                  to="/account"
                  className="flex items-center gap-1.5 rounded-full border border-[#EAE8F2] bg-[#F7F5FF] px-3 py-1.5 text-sm font-semibold text-[#21165C] hover:border-[#7048E8]/40 whitespace-nowrap"
                >
                  <User className="h-4 w-4 text-[#7048E8]" />
                  <span className="max-w-[100px] truncate">{demoUser.name}</span>
                </Link>
                <button
                  type="button"
                  onClick={signOutDemo}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#666579] hover:text-[#35208F] cursor-pointer whitespace-nowrap"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => openAuthModal('signin')}
                  className="rounded-full border border-[#35208F]/25 bg-white px-4 py-1.5 text-sm font-semibold text-[#35208F] transition-colors hover:bg-[#F7F5FF] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {signInLabel}
                </button>
                <button
                  type="button"
                  onClick={() => openAuthModal('signup')}
                  className="rounded-full bg-purple-gradient px-4 py-1.5 text-sm font-semibold text-white shadow-[0_6px_18px_-6px_rgba(56,35,165,0.55)] transition-all hover:opacity-95 hover:-translate-y-0.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {signUpLabel}
                </button>
              </>
            )}
          </div>

          {/* Right Controls: City Location Selector + Mobile Hamburger */}
          <div className="flex items-center gap-1 sm:gap-2.5 shrink-0">
            <div className="relative">
              <button
                type="button"
                onClick={() => setCityOpen((o) => !o)}
                aria-expanded={cityOpen}
                aria-label="Select city"
                className="flex min-h-[38px] items-center gap-1 rounded-full border border-[#EAE8F2]/80 bg-white/75 px-2 sm:px-2.5 py-1.5 text-[11px] min-[380px]:text-xs sm:text-sm font-medium text-[#21165C] hover:bg-[#F7F5FF] transition-colors cursor-pointer whitespace-nowrap"
              >
                <MapPin className="h-3.5 w-3.5 text-[#7048E8] shrink-0" />
                <span className="max-w-[74px] min-[380px]:max-w-none truncate">{selectedCity}</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 text-[#666579] shrink-0 transition-transform ${
                    cityOpen ? 'rotate-180 text-[#7048E8]' : ''
                  }`}
                />
              </button>
              <AnimatePresence>
                {cityOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={{ duration: 0.14 }}
                    className="absolute right-0 top-full mt-2 w-40 rounded-xl border border-[#EAE8F2] bg-white p-1.5 shadow-[0_18px_40px_-12px_rgba(33,22,92,0.2)] z-50"
                  >
                    {CITIES.map((city) => (
                      <button
                        key={city}
                        type="button"
                        onClick={() => handleCitySelect(city)}
                        className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                          selectedCity === city
                            ? 'bg-[#35208F] text-white font-semibold'
                            : 'text-[#17162B] hover:bg-[#F7F5FF] hover:text-[#35208F]'
                        }`}
                      >
                        <span>{city}</span>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#EAE8F2] text-[#21165C] lg:hidden cursor-pointer hover:bg-[#F7F5FF]"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Slide-in Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-[#21165C]/45 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.24 }}
              className="fixed right-0 top-0 bottom-0 flex w-full max-w-sm flex-col bg-[#F8F7FF] shadow-2xl"
              aria-label="Mobile Navigation"
            >
              <div className="flex h-16 items-center justify-between border-b border-[#EAE8F2] bg-white px-5">
                <span className="font-display text-lg font-bold text-[#21165C]">
                  Property Group Buying
                </span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation menu"
                  className="flex h-11 w-11 items-center justify-center rounded-xl text-[#21165C] hover:bg-[#F7F5FF] cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-5 py-4 space-y-2">
                <Link
                  to="/"
                  className="flex min-h-[44px] items-center rounded-xl px-3.5 text-base font-semibold text-[#17162B] hover:bg-white hover:text-[#35208F]"
                >
                  Home
                </Link>

                {(['projects', 'resources', 'corporate'] as const).map((key) => {
                  const group = DROPDOWNS[key];
                  const expanded = mobileExpanded === key;
                  return (
                    <div key={key} className="rounded-xl border border-[#EAE8F2] bg-white">
                      <button
                        type="button"
                        onClick={() => setMobileExpanded(expanded ? null : key)}
                        className="flex min-h-[44px] w-full items-center justify-between px-3.5 py-2.5 text-base font-semibold text-[#17162B] cursor-pointer"
                      >
                        <span>{group.label}</span>
                        <ChevronDown
                          className={`h-4 w-4 text-[#7048E8] transition-transform ${
                            expanded ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      {expanded && (
                        <div className="border-t border-[#EAE8F2] px-2 py-1.5 space-y-1">
                          {group.items.map((item) => (
                            <Link
                              key={item.to}
                              to={item.to}
                              className="flex min-h-[44px] flex-col justify-center rounded-lg px-3 py-2 text-sm text-[#17162B] hover:bg-[#F7F5FF]"
                            >
                              <span className="font-semibold text-[#21165C]">{item.label}</span>
                              <span className="text-xs text-[#666579]">{item.description}</span>
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}

                <Link
                  to="/market-insights"
                  className="flex min-h-[44px] items-center rounded-xl px-3.5 text-base font-semibold text-[#17162B] hover:bg-white hover:text-[#35208F]"
                >
                  Market Insights
                </Link>
                <Link
                  to="/membership"
                  className="flex min-h-[44px] items-center rounded-xl px-3.5 text-base font-semibold text-[#17162B] hover:bg-white hover:text-[#35208F]"
                >
                  Membership
                </Link>
              </div>

              <div className="border-t border-[#EAE8F2] p-5 space-y-3 bg-white">
                {adminToken && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl bg-[#21165C] text-xs font-semibold text-white"
                  >
                    <ShieldCheck className="h-4 w-4 text-[#C4B5FD]" />
                    <span>Open Admin Dashboard</span>
                  </Link>
                )}
                {employeeToken && (
                  <Link
                    to="/employee"
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl bg-[#35208F] text-xs font-semibold text-white"
                  >
                    <ShieldCheck className="h-4 w-4 text-[#C4B5FD]" />
                    <span>Open Employee Dashboard</span>
                  </Link>
                )}
                {demoUser ? (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <Link
                        to="/account"
                        onClick={() => setMobileOpen(false)}
                        className="text-sm font-semibold text-[#35208F] underline underline-offset-4"
                      >
                        My Account ({demoUser.name})
                      </Link>
                      <button
                        type="button"
                        onClick={signOutDemo}
                        className="min-h-[44px] px-3 text-sm font-medium text-[#666579] cursor-pointer"
                      >
                        Sign Out
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        openAuthModal('signin');
                      }}
                      className="flex min-h-[44px] w-full items-center justify-center rounded-xl border border-[#35208F]/25 text-sm font-semibold text-[#35208F] hover:bg-[#F7F5FF] cursor-pointer"
                    >
                      Sign In
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        openAuthModal('signup');
                      }}
                      className="flex min-h-[44px] w-full items-center justify-center rounded-xl bg-purple-gradient text-sm font-semibold text-white shadow-sm cursor-pointer"
                    >
                      Sign Up
                    </button>
                  </>
                )}
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
