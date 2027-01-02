import { useEffect, useState, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, User, ShieldCheck, Globe } from 'lucide-react';
import RailyatraNavbar, { type AppPage } from './components/RailyatraNavbar';
import CinematicHero from './components/CinematicHero';
import FloatingFeatureBar from './components/FloatingFeatureBar';
import TrainSearchPanel from './components/TrainSearchPanel';
import FeaturedJourneys from './components/FeaturedJourneys';
import PopularRoutes from './components/PopularRoutes';
import RealTimeTrackingSection from './components/RealTimeTrackingSection';
import AIEtaSection from './components/AIEtaSection';
import DigitalTwinShowcase from './components/DigitalTwinShowcase';
import WhyRailyatra from './components/WhyRailyatra';
import FinalCTA from './components/FinalCTA';
import RailyatraFooter from './components/RailyatraFooter';
import SearchTrainsPage, { type SearchQuery } from './components/SearchTrainsPage';
import TrainRunningStatusPage from './components/TrainRunningStatusPage';
import TrainDetailsPage from './components/TrainDetailsPage';
import RoutesPage from './components/RoutesPage';
import RailwayDigitalTwinMapPage from './components/RailwayDigitalTwinMapPage';
import ETAExplanationPage from './components/ETAExplanationPage';
import AIEtaPredictionPage from './components/AIEtaPredictionPage';
import WhatIfSimulatorPage from './components/WhatIfSimulatorPage';
import AlertsNotificationsPage from './components/AlertsNotificationsPage';
import AccountProfilePage from './components/AccountProfilePage';
import OperationsDashboardPage from './components/OperationsDashboardPage';
import OfficialLoginPage from './components/OfficialLoginPage';
import type { Journey, RouteCorridor } from './data/railwayData';

const SECTION_IDS = ['home', 'journeys', 'routes', 'live-tracking', 'ai-intelligence', 'about'];

const AUTH_STORAGE_KEY = 'railyatra_official_auth';

const HASH_TO_PAGE: Record<string, AppPage> = {
  '#search-trains': 'search',
  '#live-status': 'status',
  '#train-details': 'details',
  '#routes-explorer': 'routes',
  '#digital-twin-map': 'digital-twin',
  '#eta-explanation': 'eta-explanation',
  '#ai-eta': 'ai-eta',
  '#what-if': 'what-if',
  '#alerts': 'alerts',
  '#profile': 'profile',
  '#official-login': 'official-login',
  '#operations': 'operations',
};

const PAGE_TO_HASH: Record<AppPage, string> = {
  home: 'home',
  search: 'search-trains',
  status: 'live-status',
  details: 'train-details',
  routes: 'routes-explorer',
  'digital-twin': 'digital-twin-map',
  'eta-explanation': 'eta-explanation',
  'ai-eta': 'ai-eta',
  'what-if': 'what-if',
  alerts: 'alerts',
  profile: 'profile',
  'official-login': 'official-login',
  operations: 'operations',
};

function readOfficialAuth(): { id: string; zone: string } | null {
  try {
    const raw = sessionStorage.getItem(AUTH_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function getPageFromHash(): AppPage {
  return HASH_TO_PAGE[window.location.hash] || 'home';
}

export default function App() {
  const [currentPage, setCurrentPage] = useState<AppPage>(getPageFromHash);
  const [officialAuth, setOfficialAuth] = useState<{ id: string; zone: string } | null>(
    readOfficialAuth
  );
  const [trackedTrainNumber, setTrackedTrainNumber] = useState<string>('12951');
  const [detailTrainNumber, setDetailTrainNumber] = useState<string>('12952');
  const [activeSection, setActiveSection] = useState('home');
  const [language, setLanguage] = useState('EN');
  const [prefill, setPrefill] = useState<{ from: string; to: string } | null>(null);
  const [searchQuery, setSearchQuery] = useState<SearchQuery>({
    from: 'New Delhi (NDLS)',
    to: 'Mumbai Central (MMCT)',
    date: '2027-01-03',
    travelClass: 'ALL',
  });
  const [profileOpen, setProfileOpen] = useState(false);

  useEffect(() => {
    const onHash = () => setCurrentPage(getPageFromHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    if (currentPage !== 'home') return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.35, 0.6] }
    );

    SECTION_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [currentPage]);

  const scrollTo = (selector: string) => {
    document.querySelector(selector)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleNavigatePage = useCallback(
    (page: AppPage, sectionHref?: string) => {
      if (page === 'operations' && !officialAuth) {
        setCurrentPage('official-login');
        window.location.hash = 'official-login';
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      setCurrentPage(page);
      if (page !== 'home') {
        window.location.hash = PAGE_TO_HASH[page];
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      if (sectionHref && sectionHref !== '#home') {
        window.location.hash = sectionHref.slice(1);
        setTimeout(() => {
          document.querySelector(sectionHref)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 60);
      } else {
        window.location.hash = 'home';
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [officialAuth]
  );

  const handleOfficialLoginSuccess = useCallback((official: { id: string; zone: string }) => {
    setOfficialAuth(official);
    try {
      sessionStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(official));
    } catch {
      // ignore storage errors
    }
    setCurrentPage('operations');
    window.location.hash = 'operations';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOfficialSignOut = useCallback(() => {
    setOfficialAuth(null);
    try {
      sessionStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
    setCurrentPage('home');
    window.location.hash = 'home';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleTrackTrain = useCallback((trainNumber: string) => {
    setTrackedTrainNumber(trainNumber);
    setCurrentPage('status');
    window.location.hash = 'live-status';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleViewDetails = useCallback((trainNumber: string) => {
    setDetailTrainNumber(trainNumber);
    setCurrentPage('details');
    window.location.hash = 'train-details';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenSearchPage = useCallback((query: SearchQuery) => {
    setSearchQuery(query);
    setCurrentPage('search');
    window.location.hash = 'search-trains';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSelectJourney = useCallback((journey: Journey) => {
    setPrefill({
      from: `${journey.from} (${journey.fromCode})`,
      to: `${journey.to} (${journey.toCode})`,
    });
    scrollTo('#train-search');
  }, []);

  const handleSelectRoute = useCallback((route: RouteCorridor) => {
    setPrefill({
      from: `${route.from} (${route.fromCode})`,
      to: `${route.to} (${route.toCode})`,
    });
    scrollTo('#train-search');
  }, []);

  const handleClearPrefill = useCallback(() => setPrefill(null), []);

  if (currentPage === 'official-login' || (currentPage === 'operations' && !officialAuth)) {
    return (
      <OfficialLoginPage
        onSuccess={handleOfficialLoginSuccess}
        onBackToPublic={() => handleNavigatePage('home', '#home')}
      />
    );
  }

  if (currentPage === 'operations') {
    return (
      <OperationsDashboardPage
        officialId={officialAuth?.id}
        onSignOut={handleOfficialSignOut}
        onBackToPublicPortal={() => handleNavigatePage('home', '#home')}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-cream via-ivory to-[#EFE3D2] text-charcoal overflow-x-clip">
      <RailyatraNavbar
        activeSection={activeSection}
        currentPage={currentPage}
        language={language}
        onLanguageChange={setLanguage}
        onNavigatePage={handleNavigatePage}
        onBookJourney={() => handleNavigatePage('search')}
        onOpenProfile={() => handleNavigatePage('profile')}
      />

      <main className="flex-1">
        {currentPage === 'search' ? (
          <SearchTrainsPage
            initialQuery={searchQuery}
            onGoHome={() => handleNavigatePage('home', '#home')}
            onTrackTrain={handleTrackTrain}
            onViewDetails={handleViewDetails}
            onViewRoute={() => handleNavigatePage('digital-twin')}
          />
        ) : currentPage === 'details' ? (
          <TrainDetailsPage
            trainNumber={detailTrainNumber}
            onBackToSearch={() => handleNavigatePage('search')}
            onTrackTrain={handleTrackTrain}
            onViewRouteMap={() => handleNavigatePage('digital-twin')}
          />
        ) : currentPage === 'routes' ? (
          <RoutesPage
            onOpenDigitalTwin={() => handleNavigatePage('digital-twin')}
            onViewRoute={(from, to) =>
              handleOpenSearchPage({ from, to, date: '2027-01-03', travelClass: 'ALL' })
            }
          />
        ) : currentPage === 'digital-twin' ? (
          <RailwayDigitalTwinMapPage
            onInspectEtaImpact={() => handleNavigatePage('eta-explanation')}
          />
        ) : currentPage === 'eta-explanation' ? (
          <ETAExplanationPage onTestWhatIf={() => handleNavigatePage('what-if')} />
        ) : currentPage === 'ai-eta' ? (
          <AIEtaPredictionPage onWhyThisEta={() => handleNavigatePage('eta-explanation')} />
        ) : currentPage === 'what-if' ? (
          <WhatIfSimulatorPage />
        ) : currentPage === 'alerts' ? (
          <AlertsNotificationsPage />
        ) : currentPage === 'profile' ? (
          <AccountProfilePage />
        ) : currentPage === 'status' ? (
          <TrainRunningStatusPage
            initialTrainNumber={trackedTrainNumber}
            onExplainEta={() => handleNavigatePage('eta-explanation')}
          />
        ) : (
          <>
            <CinematicHero
              onExploreJourneys={() => scrollTo('#journeys')}
              onDiscoverAI={() => scrollTo('#ai-intelligence')}
            />

            <FloatingFeatureBar />

            <TrainSearchPanel
              prefill={prefill}
              onClearPrefill={handleClearPrefill}
              onOpenSearchPage={handleOpenSearchPage}
            />

            <FeaturedJourneys onSelectJourney={handleSelectJourney} />

            <PopularRoutes onSelectRoute={handleSelectRoute} />

            <RealTimeTrackingSection />

            <AIEtaSection />

            <DigitalTwinShowcase />

            <WhyRailyatra />

            <FinalCTA onExplore={() => handleNavigatePage('search')} />
          </>
        )}
      </main>

      <RailyatraFooter />

      {/* Clean Profile Modal */}
      <AnimatePresence>
        {profileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-charcoal/40 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setProfileOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 6 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="profile-dialog-title"
              className="w-full max-w-md rounded-[24px] glass-champagne-strong p-6 sm:p-7"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="w-11 h-11 rounded-full bg-burgundy text-cream flex items-center justify-center">
                    <User className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h2
                      id="profile-dialog-title"
                      className="font-display text-[22px] uppercase tracking-[0.04em] text-burgundy leading-none"
                    >
                      Passenger Account
                    </h2>
                    <p className="text-[12.5px] text-muted-brown mt-1">Guest Preview Mode</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setProfileOpen(false)}
                  aria-label="Close profile dialog"
                  className="w-8 h-8 rounded-full bg-cream border border-outline-warm/60 text-charcoal flex items-center justify-center hover:bg-sand/60 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="mt-6 space-y-3 text-[13.5px] text-muted-brown">
                <div className="flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-ivory-pure/70 border border-outline-warm/50">
                  <Globe className="w-4 h-4 text-burgundy shrink-0" />
                  <span>Active Language: <strong className="text-charcoal">{language}</strong></span>
                </div>
                <div className="flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-ivory-pure/70 border border-outline-warm/50">
                  <ShieldCheck className="w-4 h-4 text-sage shrink-0" />
                  <span>Authentication endpoints connect when backend API is linked.</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setProfileOpen(false)}
                className="mt-6 w-full h-11 rounded-full bg-burgundy text-cream font-display text-[13px] tracking-[0.14em] uppercase hover:bg-wine transition-colors cursor-pointer"
              >
                Continue Exploring
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
