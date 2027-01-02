import { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Train, Globe, User, Bell, Menu, X, ChevronDown } from 'lucide-react';

export type AppPage =
  | 'home'
  | 'search'
  | 'status'
  | 'details'
  | 'routes'
  | 'digital-twin'
  | 'eta-explanation'
  | 'ai-eta'
  | 'what-if'
  | 'alerts'
  | 'profile'
  | 'official-login'
  | 'operations';

interface RailyatraNavbarProps {
  activeSection: string;
  currentPage: AppPage;
  language: string;
  onLanguageChange: (lang: string) => void;
  onNavigatePage: (page: AppPage, sectionHref?: string) => void;
  onBookJourney: () => void;
  onOpenProfile: () => void;
}

const NAV_LINKS: { id: string; label: string; href: string; page: AppPage }[] = [
  { id: 'home', label: 'Home', href: '#home', page: 'home' },
  { id: 'search', label: 'Search Trains', href: '#search-trains', page: 'search' },
  { id: 'status', label: 'Live Status', href: '#live-status', page: 'status' },
  { id: 'routes', label: 'Routes', href: '#routes-explorer', page: 'routes' },
  { id: 'ai-eta', label: 'AI Insights', href: '#ai-eta', page: 'ai-eta' },
];

const LANGUAGES = [
  { code: 'EN', name: 'English' },
  { code: 'HI', name: 'हिन्दी' },
  { code: 'TA', name: 'தமிழ்' },
  { code: 'MR', name: 'मराठी' },
];

export default function RailyatraNavbar({
  activeSection,
  currentPage,
  language,
  onLanguageChange,
  onNavigatePage,
  onBookJourney,
  onOpenProfile,
}: RailyatraNavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [scrollingDown, setScrollingDown] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const lastY = useRef(0);
  const langRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 32);
      if (y > 140 && y > lastY.current + 6) {
        setScrollingDown(true);
      } else if (y < lastY.current - 6 || y <= 80) {
        setScrollingDown(false);
      }
      lastY.current = y;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNavClick = (link: (typeof NAV_LINKS)[number]) => {
    setMobileOpen(false);
    onNavigatePage(link.page, link.page === 'home' ? link.href : undefined);
  };

  return (
    <motion.header
      initial={{ opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className="fixed top-0 inset-x-0 z-50 px-3 sm:px-6 lg:px-10 transition-all duration-300"
      style={{ paddingTop: scrolled && scrollingDown ? '10px' : '16px' }}
    >
      <nav
        aria-label="Primary Navigation"
        className={`max-w-[1380px] mx-auto rounded-[20px] flex items-center justify-between gap-4 px-4 sm:px-6 lg:px-8 transition-all duration-300 ${
          scrolled
            ? 'glass-champagne-strong shadow-[0_14px_40px_-10px_rgba(37,26,24,0.14)]'
            : 'bg-cream/65 backdrop-blur-md border border-white/50 shadow-[0_8px_28px_-12px_rgba(37,26,24,0.08)]'
        } ${scrolled && scrollingDown ? 'h-[60px]' : 'h-[72px]'}`}
      >
        {/* Brand */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            setMobileOpen(false);
            onNavigatePage('home', '#home');
          }}
          className="flex items-center gap-3 shrink-0 group focus:outline-none focus-visible:ring-2 focus-visible:ring-burgundy/40 rounded-full pr-2"
        >
          <span className="w-9 h-9 rounded-full bg-burgundy text-cream flex items-center justify-center shadow-[0_6px_16px_-4px_rgba(58,16,20,0.4)] transition-transform duration-300 group-hover:scale-105">
            <Train className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
          </span>
          <div className="flex flex-col leading-none">
            <span className="font-display text-[19px] tracking-[0.14em] text-burgundy font-normal uppercase">
              RAILYATRA
            </span>
            <span className="text-[9px] tracking-[0.26em] text-muted-brown uppercase mt-0.5 font-medium">
              RAILCAST AI
            </span>
          </div>
        </a>

        {/* Desktop Links */}
        <div className="hidden lg:flex items-center gap-6 xl:gap-8">
          {NAV_LINKS.map((link) => {
            const isActive =
              link.page === 'search'
                ? currentPage === 'search' || currentPage === 'details'
                : link.page === 'status'
                  ? currentPage === 'status'
                  : link.page === 'routes'
                    ? currentPage === 'routes' || currentPage === 'digital-twin'
                    : link.page === 'ai-eta'
                      ? currentPage === 'ai-eta' || currentPage === 'eta-explanation' || currentPage === 'what-if'
                      : currentPage === 'home' && activeSection === link.id;
            return (
              <a
                key={link.id}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(link);
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-2 font-display text-[13px] tracking-[0.12em] uppercase transition-colors duration-200 ${
                  isActive ? 'text-burgundy' : 'text-muted-brown hover:text-burgundy'
                }`}
              >
                {link.label}
                {isActive && (
                  <motion.span
                    layoutId="nav-active-underline"
                    className="absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-burgundy rounded-full"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  />
                )}
              </a>
            );
          })}
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* Language Selector */}
          <div ref={langRef} className="relative hidden sm:block">
            <button
              type="button"
              onClick={() => setLangOpen((o) => !o)}
              aria-haspopup="listbox"
              aria-expanded={langOpen}
              aria-label="Select Language"
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-full bg-cream/80 border border-outline-warm/70 text-charcoal text-[12px] tracking-[0.06em] font-medium hover:bg-sand/50 hover:border-burgundy/30 transition-colors cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-burgundy stroke-[1.75]" aria-hidden="true" />
              <span>{language}</span>
              <ChevronDown
                className={`w-3 h-3 text-muted-brown transition-transform duration-200 ${langOpen ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </button>

            <AnimatePresence>
              {langOpen && (
                <motion.ul
                  role="listbox"
                  aria-label="Available languages"
                  initial={{ opacity: 0, y: 6, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.97 }}
                  transition={{ duration: 0.18, ease: 'easeOut' }}
                  className="absolute right-0 mt-2 w-36 rounded-2xl glass-champagne-strong py-1.5 overflow-hidden z-50"
                >
                  {LANGUAGES.map((l) => (
                    <li key={l.code}>
                      <button
                        type="button"
                        role="option"
                        aria-selected={language === l.code}
                        onClick={() => {
                          onLanguageChange(l.code);
                          setLangOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-3.5 py-2 text-[13px] transition-colors cursor-pointer ${
                          language === l.code
                            ? 'bg-burgundy/10 text-burgundy font-medium'
                            : 'text-charcoal hover:bg-sand/40'
                        }`}
                      >
                        <span>{l.name}</span>
                        <span className="text-[11px] text-muted-brown">{l.code}</span>
                      </button>
                    </li>
                  ))}
                </motion.ul>
              )}
            </AnimatePresence>
          </div>

          {/* Alerts */}
          <button
            type="button"
            onClick={() => onNavigatePage('alerts')}
            aria-label="Alerts and Notifications"
            className={`inline-flex items-center justify-center w-9 h-9 rounded-full border transition-all cursor-pointer ${
              currentPage === 'alerts'
                ? 'bg-burgundy border-burgundy text-cream'
                : 'bg-cream/85 border-outline-warm/70 text-burgundy hover:bg-sand/60 hover:border-burgundy/30'
            }`}
          >
            <Bell className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
          </button>

          {/* Profile */}
          <button
            type="button"
            onClick={onOpenProfile}
            aria-label="Passenger Profile"
            className={`inline-flex items-center justify-center w-9 h-9 rounded-full border active:scale-95 transition-all cursor-pointer ${
              currentPage === 'profile'
                ? 'bg-burgundy border-burgundy text-cream'
                : 'bg-cream/85 border-outline-warm/70 text-burgundy hover:bg-sand/60 hover:border-burgundy/30'
            }`}
          >
            <User className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
          </button>

          {/* Official Portal Switch */}
          <button
            type="button"
            onClick={() => onNavigatePage('operations')}
            className="hidden md:inline-flex items-center justify-center h-9 px-4 rounded-full bg-cream/85 border border-outline-warm/70 text-burgundy font-display text-[12px] tracking-[0.1em] uppercase hover:bg-sand/60 hover:border-burgundy/30 transition-all cursor-pointer"
          >
            Official Portal
          </button>

          {/* Book a Journey */}
          <button
            type="button"
            onClick={onBookJourney}
            className="hidden xl:inline-flex items-center justify-center h-9 px-5 rounded-full bg-burgundy text-cream font-display text-[12px] tracking-[0.12em] uppercase hover:bg-wine active:scale-[0.98] shadow-[0_8px_20px_-6px_rgba(58,16,20,0.4)] transition-all cursor-pointer"
          >
            Book a Journey
          </button>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-full bg-cream/85 border border-outline-warm/70 text-burgundy hover:bg-sand/60 transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </nav>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="lg:hidden max-w-[1380px] mx-auto mt-2 rounded-[20px] glass-champagne-strong p-4 shadow-[0_20px_48px_-12px_rgba(37,26,24,0.2)]"
          >
            <div className="flex flex-col gap-1">
              {NAV_LINKS.map((link) => {
                const isActive =
                  link.page === 'search'
                    ? currentPage === 'search'
                    : currentPage === 'home' && activeSection === link.id;
                return (
                  <a
                    key={link.id}
                    href={link.href}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavClick(link);
                    }}
                    className={`px-4 py-2.5 rounded-xl font-display text-[15px] tracking-[0.1em] uppercase transition-colors ${
                      isActive ? 'bg-burgundy/10 text-burgundy' : 'text-charcoal hover:bg-sand/50'
                    }`}
                  >
                    {link.label}
                  </a>
                );
              })}
            </div>
            <div className="mt-4 pt-3 border-t border-outline-warm/50 flex items-center justify-between gap-3">
              <div className="flex items-center gap-1.5">
                {LANGUAGES.map((l) => (
                  <button
                    key={l.code}
                    type="button"
                    onClick={() => onLanguageChange(l.code)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-colors cursor-pointer ${
                      language === l.code
                        ? 'bg-burgundy text-cream'
                        : 'bg-cream text-muted-brown border border-outline-warm/60'
                    }`}
                  >
                    {l.code}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onBookJourney();
                }}
                className="px-4 py-2 rounded-full bg-burgundy text-cream font-display text-[12px] tracking-[0.12em] uppercase"
              >
                Book
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
