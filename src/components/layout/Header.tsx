import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, Menu, X, User, LogOut, MapPin } from 'lucide-react';
import { motion, AnimatePresence, useScroll, useSpring } from 'motion/react';
import { useAppContext } from '../../context/AppContext';

const CITIES = ['New Delhi', 'Noida', 'Gurugram', 'Delhi NCR'] as const;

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
      { label: 'Contact Us', to: '/contact', description: 'New Delhi office & advisory desk' },
    ],
  },
};

export function Header() {
  const { demoUser, signOutDemo, openAuthModal } = useAppContext();
  const [scrolled, setScrolled] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [cityOpen, setCityOpen] = useState(false);
  const [selectedCity, setSelectedCity] = useState<string>('New Delhi');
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
    const param = city === 'Delhi NCR' ? '' : `?city=${encodeURIComponent(city === 'New Delhi' ? 'Delhi' : city)}`;
    navigate(`/properties${param}`);
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 py-1 border-b-2 ${
      isActive
        ? 'text-[#073D2B] border-[#C7A45B] font-semibold'
        : 'text-[#17251F]/80 border-transparent hover:text-[#073D2B] hover:border-[#073D2B]/30'
    }`;

  return (
    <>
      <header
        className={`sticky top-0 z-40 w-full transition-all duration-200 ${
          scrolled
            ? 'bg-white/95 backdrop-blur-md shadow-[0_6px_24px_-12px_rgba(7,61,43,0.16)] border-b border-[#073D2B]/10'
            : 'bg-white/95 border-b border-[#073D2B]/10'
        }`}
      >
        <motion.div
          style={{ scaleX }}
          className="h-[2px] w-full origin-left bg-gradient-to-r from-[#073D2B] via-[#16845B] to-[#C7A45B]"
        />

        <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-2 sm:gap-4 px-3 sm:px-6 lg:px-8 py-1.5">
          {/* Left: Circular Gold & Forest Crest Logo */}
          <Link
            to="/"
            className="flex min-w-0 items-center gap-2 sm:gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-4"
            aria-label="Property Group Buying Home"
          >
            <img
              src="/assets/aistudio/property_group_logo_png_03283e8b.png"
              alt="Property Group Buying logo"
              className="h-12 w-12 sm:h-13 sm:w-13 shrink-0 rounded-full object-contain"
            />
            <span className="font-serif text-[13.5px] min-[400px]:text-[15px] sm:text-lg font-semibold leading-tight tracking-tight text-[#073D2B] whitespace-normal sm:whitespace-nowrap">
              Property Group Buying
            </span>
          </Link>

          {/* Center: Navigation Links */}
          <nav className="hidden lg:flex items-center gap-5" aria-label="Primary Navigation">
            <NavLink to="/" end className={navLinkClass}>
              Home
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
                className="flex items-center gap-1 py-1 text-sm font-medium text-[#17251F]/80 hover:text-[#073D2B] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Projects</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-150 ${
                    openDropdown === 'projects' ? 'rotate-180' : ''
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
                    className="absolute left-0 top-full mt-2 w-72 rounded-xl border border-[#073D2B]/12 bg-white p-2 shadow-xl"
                  >
                    {DROPDOWNS.projects.items.map((item) => (
                      <Link
                        key={item.to}
                        to={item.to}
                        className="block rounded-lg px-3.5 py-2.5 transition-colors hover:bg-[#F7F6EF]"
                      >
                        <div className="text-sm font-semibold text-[#17251F]">{item.label}</div>
                        <div className="text-xs text-[#17251F]/65">{item.description}</div>
                      </Link>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <NavLink to="/market-insights" className={navLinkClass}>
              Market Insights
            </NavLink>

            <NavLink to="/membership" className={navLinkClass}>
              Membership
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
                className="flex items-center gap-1 py-1 text-sm font-medium text-[#17251F]/80 hover:text-[#073D2B] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Resources</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-150 ${
                    openDropdown === 'resources' ? 'rotate-180' : ''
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
                    className="absolute left-0 top-full mt-2 w-72 rounded-xl border border-[#073D2B]/12 bg-white p-2 shadow-xl"
                  >
                    {DROPDOWNS.resources.items.map((item) => (
                      <Link
                        key={item.to}
                        to={item.to}
                        className="block rounded-lg px-3.5 py-2.5 transition-colors hover:bg-[#F7F6EF]"
                      >
                        <div className="text-sm font-semibold text-[#17251F]">{item.label}</div>
                        <div className="text-xs text-[#17251F]/65">{item.description}</div>
                      </Link>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </nav>

          {/* Right: Corporate + Sign In / Get Started matching PDF */}
          <div className="hidden lg:flex items-center gap-3 shrink-0">
            <div
              className="relative"
              onMouseEnter={() => handleMouseEnter('corporate')}
              onMouseLeave={handleMouseLeave}
            >
              <Link
                to="/corporate"
                className="inline-flex items-center gap-1 rounded-full border border-[#073D2B]/25 bg-white px-4 py-1.5 text-sm font-medium text-[#073D2B] hover:bg-[#F7F6EF] transition-colors whitespace-nowrap"
              >
                <span>Corporate</span>
                <ChevronDown className="h-3.5 w-3.5" />
              </Link>
              <AnimatePresence>
                {openDropdown === 'corporate' && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 top-full mt-2 w-72 rounded-xl border border-[#073D2B]/12 bg-white p-2 shadow-xl"
                  >
                    {DROPDOWNS.corporate.items.map((item) => (
                      <Link
                        key={item.to}
                        to={item.to}
                        className="block rounded-lg px-3.5 py-2.5 transition-colors hover:bg-[#F7F6EF]"
                      >
                        <div className="text-sm font-semibold text-[#17251F]">{item.label}</div>
                        <div className="text-xs text-[#17251F]/65">{item.description}</div>
                      </Link>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {demoUser ? (
              <div className="flex items-center gap-2.5">
                <span className="flex items-center gap-1.5 text-sm font-medium text-[#073D2B] whitespace-nowrap">
                  <User className="h-4 w-4 text-[#16845B]" />
                  <span className="max-w-[100px] truncate">{demoUser.name}</span>
                </span>
                <button
                  type="button"
                  onClick={signOutDemo}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#17251F]/70 hover:text-[#073D2B] cursor-pointer whitespace-nowrap"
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
                  className="rounded-full bg-[#17251F] px-4 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-[#073D2B] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => openAuthModal('get-started')}
                  className="rounded-full bg-[#073D2B] px-4 py-1.5 text-sm font-semibold text-[#C7A45B] transition-colors hover:bg-[#052F23] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Get Started
                </button>
              </>
            )}
          </div>

          {/* Right Controls: City Location Selector + Mobile Hamburger */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <div className="relative">
              <button
                type="button"
                onClick={() => setCityOpen((o) => !o)}
                aria-expanded={cityOpen}
                aria-label="Select city"
                className="flex items-center gap-1 rounded-full px-2 py-1.5 text-xs sm:text-sm font-medium text-[#073D2B] hover:bg-[#F7F6EF] transition-colors cursor-pointer whitespace-nowrap"
              >
                <MapPin className="h-3.5 w-3.5 text-[#16845B] shrink-0" />
                <span>{selectedCity}</span>
                <ChevronDown className={`h-3.5 w-3.5 text-[#073D2B]/70 transition-transform ${cityOpen ? 'rotate-180' : ''}`} />
              </button>
              <AnimatePresence>
                {cityOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={{ duration: 0.14 }}
                    className="absolute right-0 top-full mt-2 w-40 rounded-xl border border-[#073D2B]/15 bg-white p-1.5 shadow-xl z-50"
                  >
                    {CITIES.map((city) => (
                      <button
                        key={city}
                        type="button"
                        onClick={() => handleCitySelect(city)}
                        className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                          selectedCity === city
                            ? 'bg-[#073D2B] text-[#C7A45B] font-semibold'
                            : 'text-[#17251F] hover:bg-[#F7F6EF]'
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
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#073D2B]/15 text-[#073D2B] lg:hidden cursor-pointer hover:bg-[#F7F6EF]"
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
              className="fixed inset-0 bg-black/45 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.24 }}
              className="fixed right-0 top-0 bottom-0 flex w-full max-w-sm flex-col bg-[#F7F6EF] shadow-2xl"
              aria-label="Mobile Navigation"
            >
              <div className="flex h-16 items-center justify-between border-b border-[#073D2B]/10 px-5">
                <span className="font-serif text-lg font-semibold text-[#073D2B]">
                  Property Group Buying
                </span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation menu"
                  className="flex h-11 w-11 items-center justify-center rounded-lg text-[#073D2B] hover:bg-[#073D2B]/8 cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-5 py-4 space-y-2">
                <Link
                  to="/"
                  className="flex min-h-[44px] items-center rounded-lg px-3 text-base font-medium text-[#17251F] hover:bg-white"
                >
                  Home
                </Link>

                {(['projects', 'resources', 'corporate'] as const).map((key) => {
                  const group = DROPDOWNS[key];
                  const expanded = mobileExpanded === key;
                  return (
                    <div key={key} className="rounded-lg border border-[#073D2B]/10 bg-white/80">
                      <button
                        type="button"
                        onClick={() => setMobileExpanded(expanded ? null : key)}
                        className="flex min-h-[44px] w-full items-center justify-between px-3.5 py-2.5 text-base font-medium text-[#17251F] cursor-pointer"
                      >
                        <span>{group.label}</span>
                        <ChevronDown
                          className={`h-4 w-4 transition-transform ${expanded ? 'rotate-180' : ''}`}
                        />
                      </button>
                      {expanded && (
                        <div className="border-t border-[#073D2B]/10 px-2 py-1.5 space-y-1">
                          {group.items.map((item) => (
                            <Link
                              key={item.to}
                              to={item.to}
                              className="flex min-h-[44px] flex-col justify-center rounded-md px-3 py-2 text-sm text-[#17251F]/85 hover:bg-[#F7F6EF]"
                            >
                              <span className="font-semibold">{item.label}</span>
                              <span className="text-xs text-[#17251F]/60">{item.description}</span>
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}

                <Link
                  to="/market-insights"
                  className="flex min-h-[44px] items-center rounded-lg px-3 text-base font-medium text-[#17251F] hover:bg-white"
                >
                  Market Insights
                </Link>
                <Link
                  to="/membership"
                  className="flex min-h-[44px] items-center rounded-lg px-3 text-base font-medium text-[#17251F] hover:bg-white"
                >
                  Membership
                </Link>
              </div>

              <div className="border-t border-[#073D2B]/10 p-5 space-y-3 bg-white">
                {demoUser ? (
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-[#073D2B]">
                      Signed in: {demoUser.name}
                    </span>
                    <button
                      type="button"
                      onClick={signOutDemo}
                      className="min-h-[44px] px-3 text-sm font-medium text-[#17251F]/70 cursor-pointer"
                    >
                      Sign Out
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      openAuthModal('signin');
                    }}
                    className="flex min-h-[44px] w-full items-center justify-center rounded-lg border border-[#073D2B]/25 text-sm font-semibold text-[#073D2B] cursor-pointer"
                  >
                    Sign In
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    openAuthModal('get-started');
                  }}
                  className="flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[#073D2B] text-sm font-semibold text-white cursor-pointer"
                >
                  Get Started
                </button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
