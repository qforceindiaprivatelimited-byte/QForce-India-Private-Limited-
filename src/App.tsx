import { useState, useEffect, useCallback, lazy, Suspense } from 'react';
import { MessageCircle } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { ServicesPage } from './pages/ServicesPage';
import { LifecyclePage } from './pages/LifecyclePage';
import { CareersPage } from './pages/CareersPage';
import { BranchesPage } from './pages/BranchesPage';
import { ContactPage } from './pages/ContactPage';
import { ErrorBoundary } from './components/ErrorBoundary';
import { OfflineIndicator } from './components/OfflineIndicator';
import {
  FACILITY_SERVICES,
  SECURITY_SERVICES,
  buildWhatsAppUrl,
  type PageRoute,
} from './data/siteData';

const ERPPortalRoute = lazy(() => import('./pages/ERPPortalPage'));

const VALID_ROUTES: PageRoute[] = [
  'home',
  'about',
  'security',
  'facility',
  'lifecycle',
  'careers',
  'branches',
  'contact',
  'erp',
];

function getRouteFromHash(): PageRoute {
  const cleaned = window.location.hash
    .replace(/^#\/?/, '')
    .split('?')[0]
    .replace(/\/+$/, '')
    .toLowerCase();
  if (VALID_ROUTES.includes(cleaned as PageRoute)) {
    return cleaned as PageRoute;
  }
  return 'home';
}

export default function App() {
  const [route, setRoute] = useState<PageRoute>(() => getRouteFromHash());
  const [selectedService, setSelectedService] = useState(
    'Security & Facility Services'
  );

  useEffect(() => {
    const onHashChange = () => {
      setRoute(getRouteFromHash());
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((nextRoute: PageRoute) => {
    const nextHash = nextRoute === 'home' ? '#/' : `#/${nextRoute}`;
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleRequestQuote = useCallback(
    (serviceValue: string) => {
      setSelectedService(serviceValue);
      navigate('contact');
    },
    [navigate]
  );

  return (
    <ErrorBoundary>
      {route === 'erp' ? (
        <Suspense
          fallback={
            <div className="min-h-screen bg-[#f4f6fa] flex items-center justify-center p-6">
              <div className="text-center">
                <p className="text-[14px] font-semibold text-[#032162]">
                  Loading Q-Force SaaS ERP…
                </p>
              </div>
            </div>
          }
        >
          <ERPPortalRoute onNavigate={navigate} />
        </Suspense>
      ) : (
        <div className="min-h-screen flex flex-col bg-white text-[#0a1a3a]">
            <Navbar currentRoute={route} onNavigate={navigate} />

            <main className="flex-1">
              {route === 'home' && (
                <HomePage
                  onNavigate={navigate}
                  onRequestQuote={handleRequestQuote}
                />
              )}
              {route === 'about' && <AboutPage onNavigate={navigate} />}
              {route === 'security' && (
                <ServicesPage
                  category="security"
                  services={SECURITY_SERVICES}
                  onNavigate={navigate}
                  onRequestQuote={handleRequestQuote}
                />
              )}
              {route === 'facility' && (
                <ServicesPage
                  category="facility"
                  services={FACILITY_SERVICES}
                  onNavigate={navigate}
                  onRequestQuote={handleRequestQuote}
                />
              )}
              {route === 'lifecycle' && <LifecyclePage onNavigate={navigate} />}
              {route === 'careers' && <CareersPage onNavigate={navigate} />}
              {route === 'branches' && <BranchesPage onNavigate={navigate} />}
              {route === 'contact' && (
                <ContactPage
                  selectedService={selectedService}
                  onServiceChange={setSelectedService}
                  onNavigate={navigate}
                />
              )}
            </main>

            <Footer onNavigate={navigate} />

            <a
              href={buildWhatsAppUrl(
                'Hello Q-Force India, I would like to enquire about your security and facility management services.'
              )}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp Enquiry"
              className="fixed right-4 bottom-4 z-30 inline-flex items-center gap-2 bg-[#169b53] hover:bg-[#128044] text-white text-[13px] font-semibold px-4 py-2.5 rounded-full shadow-[0_8px_24px_rgba(22,155,83,0.42)] transition-transform duration-200 hover:-translate-y-0.5 print:hidden"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">WhatsApp Enquiry</span>
            </a>
          </div>
      )}
      <OfflineIndicator />
    </ErrorBoundary>
  );
}
