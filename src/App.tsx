import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { AppProvider } from './context/AppContext';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { FloatingActions } from './components/layout/FloatingActions';
import { GlobalModals } from './components/modals/GlobalModals';
import { HomePage } from './pages/HomePage';

const PropertiesPage = lazy(() =>
  import('./pages/PropertiesPage').then((m) => ({ default: m.PropertiesPage }))
);
const PropertyDetailsPage = lazy(() =>
  import('./pages/PropertyDetailsPage').then((m) => ({ default: m.PropertyDetailsPage }))
);
const GroupBuyingPage = lazy(() =>
  import('./pages/GroupBuyingPage').then((m) => ({ default: m.GroupBuyingPage }))
);
const HowItWorksPage = lazy(() =>
  import('./pages/HowItWorksAndDevelopersPages').then((m) => ({ default: m.HowItWorksPage }))
);
const DevelopersPage = lazy(() =>
  import('./pages/HowItWorksAndDevelopersPages').then((m) => ({ default: m.DevelopersPage }))
);
const CorporatePage = lazy(() =>
  import('./pages/CorporateAndMembershipPages').then((m) => ({ default: m.CorporatePage }))
);
const MembershipPage = lazy(() =>
  import('./pages/CorporateAndMembershipPages').then((m) => ({ default: m.MembershipPage }))
);
const EMICalculatorPage = lazy(() =>
  import('./pages/CorporateAndMembershipPages').then((m) => ({ default: m.EMICalculatorPage }))
);
const MarketInsightsPage = lazy(() =>
  import('./pages/InsightsAndStoriesPages').then((m) => ({ default: m.MarketInsightsPage }))
);
const CaseStudiesPage = lazy(() =>
  import('./pages/InsightsAndStoriesPages').then((m) => ({ default: m.CaseStudiesPage }))
);
const TestimonialsPage = lazy(() =>
  import('./pages/InsightsAndStoriesPages').then((m) => ({ default: m.TestimonialsPage }))
);
const ResourcesPage = lazy(() =>
  import('./pages/InsightsAndStoriesPages').then((m) => ({ default: m.ResourcesPage }))
);
const AboutPage = lazy(() =>
  import('./pages/AboutContactLegalPages').then((m) => ({ default: m.AboutPage }))
);
const ContactPage = lazy(() =>
  import('./pages/AboutContactLegalPages').then((m) => ({ default: m.ContactPage }))
);
const PrivacyPolicyPage = lazy(() =>
  import('./pages/AboutContactLegalPages').then((m) => ({ default: m.PrivacyPolicyPage }))
);
const TermsConditionsPage = lazy(() =>
  import('./pages/AboutContactLegalPages').then((m) => ({ default: m.TermsConditionsPage }))
);

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

function PageFallback() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center bg-[#F7F6EF] text-sm font-medium text-[#073D2B]/70">
      Loading page…
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AppProvider>
        <BrowserRouter>
          <ScrollToTop />
          <div className="flex min-h-screen flex-col bg-[#F7F6EF] text-[#17251F]">
            <Header />
            <div className="flex-1">
              <Suspense fallback={<PageFallback />}>
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/properties" element={<PropertiesPage />} />
                  <Route path="/properties/:slug" element={<PropertyDetailsPage />} />
                  <Route path="/group-buying" element={<GroupBuyingPage />} />
                  <Route path="/how-it-works" element={<HowItWorksPage />} />
                  <Route path="/developers" element={<DevelopersPage />} />
                  <Route path="/corporate" element={<CorporatePage />} />
                  <Route path="/market-insights" element={<MarketInsightsPage />} />
                  <Route path="/case-studies" element={<CaseStudiesPage />} />
                  <Route path="/testimonials" element={<TestimonialsPage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/resources" element={<ResourcesPage />} />
                  <Route path="/resources/:slug" element={<ResourcesPage />} />
                  <Route path="/contact" element={<ContactPage />} />
                  <Route path="/membership" element={<MembershipPage />} />
                  <Route path="/emi-calculator" element={<EMICalculatorPage />} />
                  <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
                  <Route path="/terms-and-conditions" element={<TermsConditionsPage />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </Suspense>
            </div>
            <Footer />
            <FloatingActions />
            <GlobalModals />
          </div>
        </BrowserRouter>
      </AppProvider>
    </MotionConfig>
  );
}
