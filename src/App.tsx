/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense, lazy, useState, useEffect, useRef, useCallback } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { GlassNavbar, RainbyteOrb } from './components/glass';
import { ContactCTA } from './components/ContactCTA';
import { Footer } from './components/Footer';
import { HomeView } from './views/HomeView';

// Route views other than Home are code-split; each loads on first visit and
// all are prefetched once the browser is idle so navigation stays instant.
const loadWorkView = () => import('./views/WorkView').then((m) => ({ default: m.WorkView }));
const loadServicesView = () =>
  import('./views/ServicesView').then((m) => ({ default: m.ServicesView }));
const loadStudioView = () => import('./views/StudioView').then((m) => ({ default: m.StudioView }));
const loadContactView = () =>
  import('./views/ContactView').then((m) => ({ default: m.ContactView }));
const loadPrivacyView = () => import('./views/PrivacyView').then((m) => ({ default: m.PrivacyView }));
const loadProjectDetailView = () =>
  import('./views/ProjectDetailView').then((m) => ({ default: m.ProjectDetailView }));

const WorkView = lazy(loadWorkView);
const ServicesView = lazy(loadServicesView);
const StudioView = lazy(loadStudioView);
const ContactView = lazy(loadContactView);
const ProjectDetailView = lazy(loadProjectDetailView);
const PrivacyView = lazy(loadPrivacyView);
const loadNotFoundView = () => import('./views/NotFoundView').then((m) => ({ default: m.NotFoundView }));
const NotFoundView = lazy(loadNotFoundView);

const prefetchRouteViews = () => {
  [loadWorkView, loadProjectDetailView, loadServicesView, loadStudioView, loadContactView].forEach(
    (load) => load().catch(() => undefined)
  );
};

const RouteFallback: React.FC = () => (
  <div className="min-h-[100svh]" aria-busy="true" />
);
import { ProjectCategory } from './types/portfolio';
import { InquiryLaunchContext } from './types/inquiry';
import { getRouteMeta } from './seo/routeMeta';
import { CONSENT_CHANGE_EVENT, loadAnalytics, readConsent, trackPageView } from './analytics/analytics';
import { ConsentBanner } from './components/ConsentBanner';
import type { Language } from './types/portfolio';
import { localizePath, splitLocalePath } from './seo/locale';
import { applyRouteMeta } from './seo/applyRouteMeta';
import { PUBLISHED_PROJECTS } from './data/projects';
import { SITE_CONTENT } from './data/content';
import {
  buildExplorerUrl,
  isProjectPublished,
  normalizeCategoryParam,
  parseExplorerRoute,
} from './utils/portfolioExplorer';

const WORK_STATE_STORAGE_KEY = 'rainbyte_work_explorer_state';

interface StoredWorkExplorerState {
  category: ProjectCategory;
  search: string;
  scrollY: number;
}

function readStoredWorkState(): StoredWorkExplorerState | null {
  try {
    const raw = sessionStorage.getItem(WORK_STATE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return {
      category: normalizeCategoryParam(parsed.category),
      search: typeof parsed.search === 'string' ? parsed.search.slice(0, 100) : '',
      scrollY: typeof parsed.scrollY === 'number' ? parsed.scrollY : 0,
    };
  } catch {
    return null;
  }
}

function writeStoredWorkState(state: StoredWorkExplorerState): void {
  try {
    sessionStorage.setItem(WORK_STATE_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors in restricted environments
  }
}

// Language of the URLs written to history. Routes are built unprefixed
// (buildExplorerUrl) and get the `/el` prefix here; AppShell keeps this in
// step with the active language.
let urlLanguage: Language = 'en';

function pushUrlIfChanged(nextUrl: string): void {
  const target = localizePath(nextUrl, urlLanguage);
  const currentUrl = `${window.location.pathname}${window.location.search}`;
  if (currentUrl !== target || window.location.hash) {
    window.history.pushState(null, '', target);
  }
}

function replaceUrlIfChanged(nextUrl: string): void {
  const target = localizePath(nextUrl, urlLanguage);
  const currentUrl = `${window.location.pathname}${window.location.search}`;
  if (currentUrl !== target || window.location.hash) {
    window.history.replaceState(null, '', target);
  }
}

const AppShell: React.FC = () => {
  const { language, setLanguage } = useLanguage();
  urlLanguage = language;

  const initialRoute = parseExplorerRoute(
    window.location.pathname,
    window.location.search,
    window.location.hash,
    PUBLISHED_PROJECTS
  );

  const storedState =
    initialRoute.view === 'project' ? readStoredWorkState() : null;

  const [currentView, setCurrentView] = useState<string>(initialRoute.view);
  const [activeProjectId, setActiveProjectId] = useState<string>(
    initialRoute.projectId || PUBLISHED_PROJECTS[0].id
  );
  const [workFilter, setWorkFilter] = useState<ProjectCategory>(
    storedState ? storedState.category : initialRoute.category
  );
  const [workSearch, setWorkSearch] = useState<string>(
    storedState ? storedState.search : initialRoute.search
  );
  const [inquiryLaunchContext, setInquiryLaunchContext] =
    useState<InquiryLaunchContext | null>(null);

  const workScrollYRef = useRef<number>(storedState ? storedState.scrollY : 0);
  const previousViewRef = useRef<string>(initialRoute.view);

  // Sync browser URL on initial mount (normalizes invalid params or legacy route hashes cleanly)
  useEffect(() => {
    // A not-found URL stays as typed, so it can be corrected or reported.
    if (initialRoute.view === 'notfound') return;
    const canonicalUrl = buildExplorerUrl(initialRoute.view, {
      projectId: initialRoute.projectId,
      category: initialRoute.category,
      search: initialRoute.search,
    });
    replaceUrlIfChanged(canonicalUrl);
  }, []);

  // Switching language moves to the same page in the other language
  // (`/work` <-> `/el/work`) without adding a history entry.
  useEffect(() => {
    const { path } = splitLocalePath(window.location.pathname);
    replaceUrlIfChanged(`${path}${window.location.search}`);
  }, [language]);

  // Listen to browser Back / Forward (popstate) and route hashchange
  useEffect(() => {
    const syncFromLocation = () => {
      // The URL decides the language when moving through history.
      const urlLocale = splitLocalePath(window.location.pathname).language;
      urlLanguage = urlLocale;
      setLanguage(urlLocale);
      const parsed = parseExplorerRoute(
        window.location.pathname,
        window.location.search,
        window.location.hash,
        PUBLISHED_PROJECTS
      );

      const comingFromProjectToWork =
        previousViewRef.current === 'project' && parsed.view === 'work';

      setCurrentView(parsed.view);
      if (parsed.projectId) {
        setActiveProjectId(parsed.projectId);
      }

      if (parsed.view === 'work') {
        setWorkFilter(parsed.category);
        setWorkSearch(parsed.search);

        if (comingFromProjectToWork && workScrollYRef.current > 0) {
          const targetY = workScrollYRef.current;
          window.requestAnimationFrame(() => {
            window.scrollTo({ top: targetY, behavior: 'instant' });
          });
        }
      }

      previousViewRef.current = parsed.view;
    };

    window.addEventListener('popstate', syncFromLocation);
    window.addEventListener('hashchange', syncFromLocation);
    return () => {
      window.removeEventListener('popstate', syncFromLocation);
      window.removeEventListener('hashchange', syncFromLocation);
    };
  }, []);

  // Analytics loads only after consent (stored choice or banner Accept).
  const [analyticsReady, setAnalyticsReady] = useState(
    () => readConsent() === 'granted' && loadAnalytics()
  );
  useEffect(() => {
    const onConsent = (event: Event) => {
      // Becoming ready re-runs the metadata effect, which sends the page view.
      setAnalyticsReady((event as CustomEvent<string>).detail === 'granted');
    };
    window.addEventListener(CONSENT_CHANGE_EVENT, onConsent);
    return () => window.removeEventListener(CONSENT_CHANGE_EVENT, onConsent);
  }, []);
  // Route-level SEO: title, description, canonical, Open Graph and JSON-LD.
  // The server injects the same metadata for crawlers (see src/seo/routeMeta.ts).
  useEffect(() => {
    const routePath =
      currentView === 'notfound'
        ? splitLocalePath(window.location.pathname).path
        : currentView === 'project' && activeProjectId
        ? `/project/${activeProjectId}`
        : currentView === 'home'
        ? '/'
        : `/${currentView}`;
    applyRouteMeta(getRouteMeta(localizePath(routePath, language), language));
    // After the URL and title are final for this page.
    if (analyticsReady) trackPageView(language);
  }, [currentView, activeProjectId, language, analyticsReady]);

  // Prefetch the code-split views once the page is idle.
  useEffect(() => {
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
    };
    if (w.requestIdleCallback) {
      w.requestIdleCallback(prefetchRouteViews, { timeout: 4000 });
    } else {
      const timer = window.setTimeout(prefetchRouteViews, 2500);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, []);

  const handleWorkCategoryChange = useCallback(
    (nextCategory: ProjectCategory) => {
      setWorkFilter(nextCategory);
      writeStoredWorkState({
        category: nextCategory,
        search: workSearch,
        scrollY: window.scrollY,
      });
      const nextUrl = buildExplorerUrl('work', {
        category: nextCategory,
        search: workSearch,
      });
      pushUrlIfChanged(nextUrl);
    },
    [workSearch]
  );

  const handleWorkSearchChange = useCallback(
    (nextSearch: string) => {
      setWorkSearch(nextSearch);
      writeStoredWorkState({
        category: workFilter,
        search: nextSearch,
        scrollY: window.scrollY,
      });
      const nextUrl = buildExplorerUrl('work', {
        category: workFilter,
        search: nextSearch,
      });
      replaceUrlIfChanged(nextUrl);
    },
    [workFilter]
  );

  const handleNavigate = useCallback(
    (view: string, projectId?: string, filter?: ProjectCategory) => {
      const leavingWorkForProject =
        currentView === 'work' && view === 'project';
      const returningToWorkFromProject =
        currentView === 'project' && view === 'work' && !filter;

      if (leavingWorkForProject) {
        const currentScroll = window.scrollY;
        workScrollYRef.current = currentScroll;
        writeStoredWorkState({
          category: workFilter,
          search: workSearch,
          scrollY: currentScroll,
        });
      }

      if (view === 'project' && projectId) {
        const targetProject = PUBLISHED_PROJECTS.find(
          (p) => (p.id === projectId || p.slug === projectId) && isProjectPublished(p)
        );
        if (!targetProject) {
          setCurrentView('work');
          previousViewRef.current = 'work';
          pushUrlIfChanged(buildExplorerUrl('work'));
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }
        setActiveProjectId(targetProject.id);
        setCurrentView('project');
        previousViewRef.current = 'project';
        const url = buildExplorerUrl('project', { projectId: targetProject.id });
        pushUrlIfChanged(url);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      let targetCategory = workFilter;
      let targetSearch = workSearch;

      if (view === 'work') {
        if (filter) {
          targetCategory = filter;
          targetSearch = '';
          setWorkFilter(filter);
          setWorkSearch('');
          workScrollYRef.current = 0;
          writeStoredWorkState({
            category: filter,
            search: '',
            scrollY: 0,
          });
        } else if (!returningToWorkFromProject && currentView !== 'work') {
          workScrollYRef.current = 0;
        }
      }

      setCurrentView(view);
      previousViewRef.current = view;

      const url = buildExplorerUrl(view, {
        category: targetCategory,
        search: targetSearch,
      });
      pushUrlIfChanged(url);

      if (returningToWorkFromProject && workScrollYRef.current > 0) {
        const savedScroll = workScrollYRef.current;
        window.requestAnimationFrame(() => {
          window.scrollTo({ top: savedScroll, behavior: 'instant' });
        });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [currentView, workFilter, workSearch]
  );

  const handleStartInquiry = useCallback(
    (context: InquiryLaunchContext) => {
      setInquiryLaunchContext(context);
      handleNavigate('contact');
    },
    [handleNavigate]
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F7F8] dark:bg-[#101113] text-[#17181B] dark:text-[#F5F5F7] font-sans transition-colors duration-300">
      {/* Floating Liquid Glass Navigation Bar */}
      <GlassNavbar
        currentView={currentView}
        activeProjectId={activeProjectId}
        onNavigate={handleNavigate}
      />

      {/* Main View Area */}
      <main className="flex-1">
        <Suspense fallback={<RouteFallback />}>
        {currentView === 'home' && (
          <HomeView
            onNavigate={handleNavigate}
            onStartInquiry={handleStartInquiry}
          />
        )}
        {currentView === 'work' && (
          <WorkView
            onNavigate={handleNavigate}
            onStartInquiry={handleStartInquiry}
            initialFilter={workFilter}
            selectedCategory={workFilter}
            onCategoryChange={handleWorkCategoryChange}
            searchQuery={workSearch}
            onSearchChange={handleWorkSearchChange}
          />
        )}
        {currentView === 'services' && (
          <ServicesView
            onNavigate={handleNavigate}
            onStartInquiry={handleStartInquiry}
          />
        )}
        {currentView === 'studio' && (
          <StudioView onNavigate={handleNavigate} />
        )}
        {currentView === 'contact' && (
          <ContactView
            launchContext={inquiryLaunchContext}
            onUpdateLaunchContext={setInquiryLaunchContext}
            onNavigate={handleNavigate}
          />
        )}
        {currentView === 'privacy' && <PrivacyView />}
        {currentView === 'notfound' && <NotFoundView onNavigate={handleNavigate} />}
        {currentView === 'project' && (
          <ProjectDetailView
            projectId={activeProjectId}
            onNavigate={handleNavigate}
            onStartInquiry={handleStartInquiry}
          />
        )}
        </Suspense>
      </main>

      {/* Centralized Route-Contextual Contact CTA (rendered once per non-contact view) */}
      <ContactCTA currentView={currentView} onNavigate={handleNavigate} />

      {/* Footer */}
      <Footer onNavigate={handleNavigate} />

      {/* Signature Floating Liquid Glass Action Orb */}
      <RainbyteOrb currentView={currentView} onNavigate={handleNavigate} />

      <ConsentBanner onNavigate={handleNavigate} />
    </div>
  );
};

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AppShell />
      </LanguageProvider>
    </ThemeProvider>
  );
}
