import React, { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import {
  EnquiryAssistant,
  type AssistantApplicantContext,
} from './components/EnquiryAssistant';
import { SeoHeadSync, type PrivatePortalMode } from './components/SeoHeadSync';
import { WelcomeModal } from './components/WelcomeModal';
import type { TierKey } from './components/InvestmentSection';
import type { CustomerSessionState } from './lib/customerSession';
import {
  findSeoPage,
  NOT_FOUND_PAGE,
  PORTAL_BRAND_NAME,
  REDIRECT_MAP,
  SEO_PAGES,
} from './data/seoPages';
import {
  getAnalyticsConsent,
  setAnalyticsConsent,
  type ConsentChoice,
} from './utils/analytics';

const GuidesDirectorySection = lazy(() =>
  import('./components/GuidesDirectorySection').then((m) => ({
    default: m.GuidesDirectorySection,
  }))
);
const InvestmentSection = lazy(() =>
  import('./components/InvestmentSection').then((m) => ({
    default: m.InvestmentSection,
  }))
);
const RequirementsSection = lazy(() =>
  import('./components/RequirementsSection').then((m) => ({
    default: m.RequirementsSection,
  }))
);
const GovernanceSection = lazy(() =>
  import('./components/GovernanceSection').then((m) => ({
    default: m.GovernanceSection,
  }))
);
const FranchiseEnquiryForm = lazy(() =>
  import('./components/FranchiseEnquiryForm').then((m) => ({
    default: m.FranchiseEnquiryForm,
  }))
);
const AuthorityGuideView = lazy(() =>
  import('./components/AuthorityGuideView').then((m) => ({
    default: m.AuthorityGuideView,
  }))
);
const NotFoundView = lazy(() =>
  import('./components/NotFoundView').then((m) => ({
    default: m.NotFoundView,
  }))
);
const AdminEnquiriesView = lazy(() =>
  import('./components/AdminEnquiriesView').then((m) => ({
    default: m.AdminEnquiriesView,
  }))
);
const CustomerLoginView = lazy(() =>
  import('./components/CustomerLoginView').then((m) => ({
    default: m.CustomerLoginView,
  }))
);
const CustomerDashboardView = lazy(() =>
  import('./components/CustomerDashboardView').then((m) => ({
    default: m.CustomerDashboardView,
  }))
);

function resolvePath(rawPath: string): string {
  const pathOnly = rawPath.split('?')[0].split('#')[0] || '/';
  const normalized = pathOnly === '/' ? '/' : pathOnly.replace(/\/+$/, '');
  return REDIRECT_MAP[normalized] || normalized;
}

const SectionFallback: React.FC = () => (
  <div
    aria-busy="true"
    className="mx-auto flex min-h-[280px] max-w-6xl items-center justify-center px-6 py-12 text-xs text-[#6E655E]"
  >
    Loading section...
  </div>
);

function getInitialApplicantContext(): AssistantApplicantContext {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem('kj_franchise_submitted_receipt_v1');
    if (!raw) return {};
    const parsed = JSON.parse(raw) as {
      referenceId?: string;
      summary?: {
        name?: string;
        city?: string;
        state?: string;
        propertyLocation?: string;
        investmentCategory?: string;
        investmentCapacity?: string;
        availableCommercialProperty?: string;
        availableShowroomAreaSqFt?: string;
        workshopAvailability?: string;
      };
    };
    if (!parsed?.summary) return {};
    const propParts = [
      parsed.summary.availableCommercialProperty,
      parsed.summary.availableShowroomAreaSqFt,
      parsed.summary.workshopAvailability,
    ]
      .map((v) => v?.trim())
      .filter(Boolean);
    return {
      name: parsed.summary.name,
      city: parsed.summary.city,
      state: parsed.summary.state,
      location: parsed.summary.propertyLocation,
      investmentCategory: parsed.summary.investmentCategory,
      investmentCapacity: parsed.summary.investmentCapacity,
      propertyDetails: propParts.length > 0 ? propParts.join(' · ') : undefined,
      referenceId: parsed.referenceId,
    };
  } catch {
    return {};
  }
}

export default function App() {
  const [currentPath, setCurrentPath] = useState<string>(() =>
    typeof window !== 'undefined' ? resolvePath(window.location.pathname) : '/'
  );
  const [applicantContext, setApplicantContext] = useState<AssistantApplicantContext>(() =>
    getInitialApplicantContext()
  );
  const [selectedTier, setSelectedTier] = useState<TierKey>('Tier 1');
  const [welcomeOpen, setWelcomeOpen] = useState(false);
  const [consent, setConsent] = useState<ConsentChoice>(() => getAnalyticsConsent());
  const [customerSession, setCustomerSession] = useState<CustomerSessionState | null>(null);
  const [loginPrefillRef, setLoginPrefillRef] = useState<string>('');

  useEffect(() => {
    const onPopState = () => {
      setCurrentPath(resolvePath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Show welcome popup once after 3.5 seconds on first visit (never on private portal routes)
  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      currentPath === '/admin-enquiries' ||
      currentPath === '/customer-login' ||
      currentPath === '/customer-dashboard'
    ) {
      return;
    }
    try {
      if (localStorage.getItem('kj_welcome_popup_seen_v1')) return;
    } catch {
      // Ignore storage error
    }
    const timer = window.setTimeout(() => {
      setWelcomeOpen(true);
      try {
        localStorage.setItem('kj_welcome_popup_seen_v1', '1');
      } catch {
        // Ignore storage error
      }
    }, 3500);
    return () => window.clearTimeout(timer);
  }, [currentPath]);

  const navigate = useCallback((targetPath: string) => {
    const [rawPathname, rawSearch] = targetPath.split('?');
    const clean = resolvePath(rawPathname);
    const fullTarget = rawSearch ? `${clean}?${rawSearch}` : clean;
    if (rawSearch) {
      const refParam = new URLSearchParams(rawSearch).get('ref')?.trim().toUpperCase();
      if (refParam) {
        setLoginPrefillRef(refParam);
      }
    }
    if (`${window.location.pathname}${window.location.search}` !== fullTarget) {
      window.history.pushState({}, '', fullTarget);
    }
    setCurrentPath(clean);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const jumpToAssistant = useCallback(() => {
    if (currentPath !== '/') {
      window.history.pushState({}, '', '/');
      setCurrentPath('/');
      setTimeout(() => {
        const el = document.getElementById('assistant');
        el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        const input = document.getElementById('enquiry-chat-input') as HTMLInputElement | null;
        input?.focus({ preventScroll: true });
      }, 150);
      return;
    }

    const el = document.getElementById('assistant');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      const input = document.getElementById('enquiry-chat-input') as HTMLInputElement | null;
      if (input) {
        setTimeout(() => input.focus({ preventScroll: true }), 350);
      }
    }
  }, [currentPath]);

  const scrollTimerRef = React.useRef<number | null>(null);

  const scrollToSection = useCallback((elementId: string, focusId?: string, attempt = 0) => {
    if (scrollTimerRef.current !== null) {
      window.clearTimeout(scrollTimerRef.current);
      scrollTimerRef.current = null;
    }
    const el = document.getElementById(elementId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (focusId) {
        const input = document.getElementById(focusId) as HTMLInputElement | null;
        if (input) {
          // Focus immediately inside the user click gesture (works reliably on mobile/iOS)
          input.focus({ preventScroll: true });
        } else if (attempt < 25) {
          // Wait for lazy form section to finish rendering its first input
          scrollTimerRef.current = window.setTimeout(() => {
            const mountedInput = document.getElementById(focusId) as HTMLInputElement | null;
            if (mountedInput) {
              mountedInput.focus({ preventScroll: true });
            }
          }, 250);
        }
      }
      return;
    }
    if (attempt < 25) {
      scrollTimerRef.current = window.setTimeout(() => {
        scrollToSection(elementId, focusId, attempt + 1);
      }, 100);
    }
  }, []);

  const scrollToEnquiryForm = useCallback(
    (attempt = 0) => {
      scrollToSection('enquiry-form', 'enquiry-name', attempt);
    },
    [scrollToSection]
  );

  const scrollToFranchiseInfo = useCallback(() => {
    scrollToSection('guides');
  }, [scrollToSection]);

  useEffect(() => {
    return () => {
      if (scrollTimerRef.current !== null) {
        window.clearTimeout(scrollTimerRef.current);
      }
    };
  }, []);

  const handleApplyNow = useCallback(
    (tier?: TierKey) => {
      if (tier) {
        setSelectedTier(tier);
      }
      setWelcomeOpen(false);
      if (currentPath !== '/' && currentPath !== '/contact-enquiry') {
        window.history.pushState({}, '', '/');
        setCurrentPath('/');
      }
      scrollToEnquiryForm(0);
    },
    [currentPath, scrollToEnquiryForm]
  );

  const isAdminRoute = currentPath === '/admin-enquiries';
  const isCustomerLoginRoute = currentPath === '/customer-login';
  const isCustomerDashboardRoute = currentPath === '/customer-dashboard';
  const portalMode: PrivatePortalMode = isAdminRoute
    ? 'admin'
    : isCustomerLoginRoute
      ? 'customer_login'
      : isCustomerDashboardRoute
        ? 'customer_dashboard'
        : null;
  const isPrivatePortalRoute = portalMode !== null;

  const matchedPage = isPrivatePortalRoute ? undefined : findSeoPage(currentPath);
  const isNotFound = !isPrivatePortalRoute && !matchedPage;
  const activePage = matchedPage || NOT_FOUND_PAGE;
  const isHome = currentPath === '/';

  const handleConsentUpdate = (choice: 'accepted' | 'declined') => {
    setAnalyticsConsent(choice);
    setConsent(choice);
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#14110F]">
      <SeoHeadSync
        page={activePage}
        isNotFound={isNotFound}
        isAdmin={isAdminRoute}
        portalMode={portalMode}
      />

      <Navbar
        currentPath={currentPath}
        onNavigate={navigate}
        onJumpToAssistant={jumpToAssistant}
      />

      <main>

        {isAdminRoute && (
          <Suspense fallback={<SectionFallback />}>
            <AdminEnquiriesView onNavigate={navigate} />
          </Suspense>
        )}

        {isCustomerLoginRoute && (
          <Suspense fallback={<SectionFallback />}>
            <CustomerLoginView
              onNavigate={navigate}
              initialReferenceId={loginPrefillRef || applicantContext.referenceId || ''}
              onLoginSuccess={(nextSession) => setCustomerSession(nextSession)}
            />
          </Suspense>
        )}

        {isCustomerDashboardRoute && (
          <Suspense fallback={<SectionFallback />}>
            <CustomerDashboardView
              session={customerSession}
              onNavigate={navigate}
              onSignOut={() => setCustomerSession(null)}
            />
          </Suspense>
        )}

        {isHome && (
          <>
            <HeroSection
              onExploreInformation={scrollToFranchiseInfo}
              onJumpToAssistant={jumpToAssistant}
              onApplyNow={() => handleApplyNow()}
            />
            <EnquiryAssistant
              applicantContext={applicantContext}
              onJumpToEnquiryForm={scrollToEnquiryForm}
            />
            <Suspense fallback={<SectionFallback />}>
              <GuidesDirectorySection onNavigate={navigate} />
              <InvestmentSection
                selectedTier={selectedTier}
                onSelectTier={setSelectedTier}
                onApplyNow={(tier) => handleApplyNow(tier)}
              />
              <RequirementsSection />
              <GovernanceSection />
              <FranchiseEnquiryForm
                onContextUpdate={setApplicantContext}
                selectedTier={selectedTier}
                onTierChange={setSelectedTier}
                onNavigate={navigate}
              />
            </Suspense>
          </>
        )}

        {!isHome && !isPrivatePortalRoute && !isNotFound && (
          <Suspense fallback={<SectionFallback />}>
            <AuthorityGuideView
              page={activePage}
              onNavigate={navigate}
              onJumpToAssistant={jumpToAssistant}
              onApplyNow={() => handleApplyNow()}
              onContextUpdate={setApplicantContext}
              selectedTier={selectedTier}
              onTierChange={setSelectedTier}
            />
          </Suspense>
        )}

        {isNotFound && (
          <Suspense fallback={<SectionFallback />}>
            <NotFoundView onNavigate={navigate} />
          </Suspense>
        )}
      </main>

      <WelcomeModal
        isOpen={welcomeOpen}
        onClose={() => setWelcomeOpen(false)}
        onApplyNow={() => handleApplyNow()}
      />

      <footer className="border-t border-[#2D2621] bg-[#14110F] text-[#D8CFC0]">
        <div className="mx-auto max-w-6xl px-6 py-12">
          <div className="grid grid-cols-1 gap-8 border-b border-[#2D2621] pb-10 md:grid-cols-12">
            <div className="md:col-span-4">
              <p className="font-display text-xl font-semibold text-[#D4AF63]">
                {PORTAL_BRAND_NAME}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-[#A89E92]">
                Jewellery Franchise India (jewelleryfranchiseindia.com) is an independent
                educational resource covering Indian jewellery franchise requirements, investment
                schedules, and enquiry readiness. Not owned, operated, affiliated with, or
                officially authorized by Kalyan Jewellers India Limited.
              </p>
            </div>

            <div className="md:col-span-4">
              <p className="text-xs font-semibold text-white">Core Franchise Guides</p>
              <ul className="mt-3 grid grid-cols-1 gap-1.5 text-xs text-[#A89E92] sm:grid-cols-2">
                {SEO_PAGES.filter((p) => p.path !== '/' && p.category !== 'legal').map((p) => (
                  <li key={p.path}>
                    <a
                      href={p.path}
                      onClick={(e) => {
                        e.preventDefault();
                        navigate(p.path);
                      }}
                      className="hover:text-[#D4AF63] transition-colors"
                    >
                      {p.breadcrumbLabel}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-2">
              <p className="text-xs font-semibold text-white">Legal &amp; Privacy Policies</p>
              <ul className="mt-3 space-y-1.5 text-xs text-[#A89E92]">
                {SEO_PAGES.filter((p) => p.category === 'legal').map((p) => (
                  <li key={p.path}>
                    <a
                      href={p.path}
                      onClick={(e) => {
                        e.preventDefault();
                        navigate(p.path);
                      }}
                      className="hover:text-[#D4AF63] transition-colors"
                    >
                      {p.breadcrumbLabel}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-2">
              <p className="text-xs font-semibold text-white">Research &amp; Technical</p>
              <ul className="mt-3 space-y-1.5 text-xs text-[#A89E92]">
                <li>
                  <a href="/sitemap.xml" className="hover:text-[#D4AF63] transition-colors">
                    XML Sitemap
                  </a>
                </li>
                <li>
                  <a href="/robots.txt" className="hover:text-[#D4AF63] transition-colors">
                    Robots.txt
                  </a>
                </li>
                <li>
                  <a
                    href="/customer-login"
                    rel="nofollow"
                    onClick={(e) => {
                      e.preventDefault();
                      navigate('/customer-login');
                    }}
                    className="hover:text-[#D4AF63] transition-colors"
                  >
                    Customer Document Portal
                  </a>
                </li>
                <li>
                  <a
                    href="/admin-enquiries"
                    rel="nofollow"
                    onClick={(e) => {
                      e.preventDefault();
                      navigate('/admin-enquiries');
                    }}
                    className="hover:text-[#D4AF63] transition-colors"
                  >
                    Admin Login
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Privacy & Analytics Consent Preferences (Non-blocking) */}
          <div className="mt-6 flex flex-col justify-between gap-4 text-xs text-[#A89E92] sm:flex-row sm:items-center">
            <p>
              Last verified: 2026 · All figures reflect supplied documents or illustrative
              assumptions only.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <span>
                Analytics consent:{' '}
                <strong className="text-[#D8CFC0]">
                  {consent === 'accepted'
                    ? 'Enabled'
                    : consent === 'declined'
                      ? 'Disabled'
                      : 'Not set'}
                </strong>
              </span>
              <button
                type="button"
                onClick={() => handleConsentUpdate('accepted')}
                className={`rounded border px-2.5 py-1 text-[11px] transition-colors cursor-pointer ${
                  consent === 'accepted'
                    ? 'border-[#D4AF63] text-[#D4AF63]'
                    : 'border-[#3A312B] text-[#D8CFC0] hover:border-[#D4AF63]'
                }`}
              >
                Allow Analytics
              </button>
              <button
                type="button"
                onClick={() => handleConsentUpdate('declined')}
                className={`rounded border px-2.5 py-1 text-[11px] transition-colors cursor-pointer ${
                  consent === 'declined'
                    ? 'border-[#D4AF63] text-[#D4AF63]'
                    : 'border-[#3A312B] text-[#D8CFC0] hover:border-[#D4AF63]'
                }`}
              >
                Essential Only
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
