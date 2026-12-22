import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import { STORIES, type ViewMode } from './data/truckData';
import { computeViewportMetrics } from './utils/designMath';
import { Header, type ActiveSection } from './components/Header';
import { HeroDarkroomStage } from './components/HeroDarkroomStage';
import { CateringView } from './components/CateringView';
import { PopupModal, type PopupKind } from './components/PopupModal';
import { ErrorBoundary } from './components/ErrorFallback';

const HOME_TITLE = 'Brasa Adobada — Late-Night Trompo & Street Tacos';
const HOME_DESCRIPTION =
  'Late-night Tijuana-style adobada food truck, wood-fired trompo, street tacos, and private event catering.';
const CATERING_TITLE = 'Catering — Brasa Adobada';
const CATERING_DESCRIPTION =
  'Private event catering, portable live trompo stations, and full matte-black food truck buyouts across Los Angeles.';

function viewFromPath(pathname: string): ViewMode {
  return pathname.replace(/\/+$/, '') === '/catering' ? 'catering' : 'home';
}

function setDocumentMeta(selector: string, attribute: string, value: string) {
  const el = document.querySelector(selector);
  if (el) el.setAttribute(attribute, value);
}

function upsertHeadLink(rel: string, href: string) {
  let link = document.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', rel);
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

function upsertMetaProperty(property: string, content: string) {
  let meta = document.querySelector<HTMLMetaElement>(`meta[property="${property}"]`);
  if (!meta) {
    meta = document.createElement('meta');
    meta.setAttribute('property', property);
    document.head.appendChild(meta);
  }
  meta.setAttribute('content', content);
}

export default function App() {
  const [viewport, setViewport] = useState(() => ({
    width: typeof window === 'undefined' ? 1440 : window.innerWidth,
    height: typeof window === 'undefined' ? 900 : window.innerHeight,
  }));
  const [activeView, setActiveView] = useState<ViewMode>(() =>
    typeof window === 'undefined' ? 'home' : viewFromPath(window.location.pathname)
  );
  const [activeSection, setActiveSection] = useState<ActiveSection>(() =>
    typeof window !== 'undefined' && viewFromPath(window.location.pathname) === 'catering'
      ? 'catering'
      : 'hero'
  );
  const [isScrolled, setIsScrolled] = useState(false);
  const [popup, setPopup] = useState<{ kind: PopupKind; subject?: string } | null>(null);
  const [isHiddenTab, setIsHiddenTab] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window === 'undefined'
      ? false
      : window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const pendingJumpRef = useRef<'menu' | 'spread' | null>(null);

  const metrics = computeViewportMetrics(viewport.width, viewport.height);

  // Dynamic prefers-reduced-motion listener
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  // rAF-throttled resize tracking
  useEffect(() => {
    let rafId: number | null = null;
    const onResize = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        setViewport({ width: window.innerWidth, height: window.innerHeight });
      });
    };
    window.addEventListener('resize', onResize);
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  // History API popstate sync
  useEffect(() => {
    const onPopState = () => {
      const next = viewFromPath(window.location.pathname);
      setActiveView(next);
      setActiveSection(next === 'catering' ? 'catering' : 'hero');
      setIsScrolled(false);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Pause rings while tab is hidden (Section 7.2)
  useEffect(() => {
    const onVis = () => setIsHiddenTab(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  // Track scrolled state on CateringView (HeroDarkroomStage handles Home directly inside rAF)
  useEffect(() => {
    if (activeView !== 'catering') return;
    const onScroll = () => setIsScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [activeView]);

  // Sync theme-color, color-scheme, title, description, canonical, and og:url per route
  useEffect(() => {
    const isHome = activeView === 'home';
    document.documentElement.dataset.surface = isHome ? 'dark' : 'light';
    document.documentElement.style.colorScheme = isHome ? 'dark' : 'light';

    const title = isHome ? HOME_TITLE : CATERING_TITLE;
    const desc = isHome ? HOME_DESCRIPTION : CATERING_DESCRIPTION;
    document.title = title;

    setDocumentMeta('meta[name="theme-color"]', 'content', isHome ? '#000000' : '#efe9df');
    setDocumentMeta('meta[name="description"]', 'content', desc);
    setDocumentMeta('meta[property="og:title"]', 'content', title);
    setDocumentMeta('meta[property="og:description"]', 'content', desc);

    const canonicalHref = `${window.location.origin}${window.location.pathname}`;
    upsertHeadLink('canonical', canonicalHref);
    upsertMetaProperty('og:url', canonicalHref);
  }, [activeView]);

  const scrollToMenu = useCallback(() => {
    const el = document.getElementById('darkroom-menu');
    if (el) {
      el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
      el.focus({ preventScroll: true });
    }
  }, [reducedMotion]);

  const scrollToSpread = useCallback(() => {
    if (!metrics.showFanOpen) {
      scrollToMenu();
    } else {
      window.scrollTo({
        top: Math.round(viewport.height * 0.65),
        behavior: reducedMotion ? 'auto' : 'smooth',
      });
    }
  }, [metrics.showFanOpen, reducedMotion, scrollToMenu, viewport.height]);

  // Perform deferred jump after returning from /catering -> /
  useEffect(() => {
    if (activeView !== 'home' || !pendingJumpRef.current) return;
    const target = pendingJumpRef.current;
    pendingJumpRef.current = null;
    const timer = window.setTimeout(() => {
      if (target === 'menu') scrollToMenu();
      else scrollToSpread();
    }, 120);
    return () => window.clearTimeout(timer);
  }, [activeView, scrollToMenu, scrollToSpread]);

  const navigateTo = useCallback((view: ViewMode, nextPath: string) => {
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    setActiveView(view);
    setActiveSection(view === 'catering' ? 'catering' : 'hero');
    setIsScrolled(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleOpenContact = useCallback((subject?: string) => {
    setPopup({ kind: 'contact', subject });
  }, []);

  const handleOpenLocations = useCallback(() => {
    setPopup({ kind: 'locations' });
  }, []);

  const handleNavigateCatering = useCallback(() => {
    navigateTo('catering', '/catering');
  }, [navigateTo]);

  const handleNavigateHome = useCallback(() => {
    navigateTo('home', '/');
  }, [navigateTo]);

  const handleJumpMenu = useCallback(() => {
    if (activeView !== 'home') {
      pendingJumpRef.current = 'menu';
      navigateTo('home', '/');
    } else {
      scrollToMenu();
    }
  }, [activeView, navigateTo, scrollToMenu]);

  const handleJumpGallery = useCallback(() => {
    if (activeView !== 'home') {
      pendingJumpRef.current = 'spread';
      navigateTo('home', '/');
    } else {
      scrollToSpread();
    }
  }, [activeView, navigateTo, scrollToSpread]);

  const handleJumpTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  }, [reducedMotion]);

  const ringsPaused = Boolean(popup) || isHiddenTab;

  return (
    <MotionConfig reducedMotion="user">
      <ErrorBoundary onReset={handleNavigateHome}>
        <div
          className={`min-h-screen text-[#161514] ${
            activeView === 'home' ? 'bg-black' : 'bg-[#efe9df]'
          }`}
        >
          <a
            href="#darkroom-menu"
            onClick={(e) => {
              e.preventDefault();
              handleJumpMenu();
            }}
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-[#f5f0e8] focus:px-5 focus:py-3 focus:text-[12px] focus:font-light focus:uppercase focus:tracking-[0.12em] focus:text-[#161514] focus:outline-none"
          >
            Skip to menu
          </a>

          <Header
            metrics={metrics}
            activeView={activeView}
            activeSection={activeSection}
            isScrolled={isScrolled}
            ringsPaused={ringsPaused}
            onOpenContact={() => handleOpenContact()}
            onOpenLocations={handleOpenLocations}
            onNavigateCatering={handleNavigateCatering}
            onNavigateHome={handleNavigateHome}
            onJumpMenu={handleJumpMenu}
            onJumpGallery={handleJumpGallery}
            onJumpTop={handleJumpTop}
          />

          <AnimatePresence mode="wait">
            {activeView === 'home' ? (
              <HeroDarkroomStage
                key="home"
                stories={STORIES}
                metrics={metrics}
                viewportWidth={viewport.width}
                ringsPaused={ringsPaused}
                onOpenContact={handleOpenContact}
                onNavigateCatering={handleNavigateCatering}
                onActiveSectionChange={setActiveSection}
                onScrolledChange={setIsScrolled}
              />
            ) : (
              <CateringView
                key="catering"
                ringsPaused={ringsPaused}
                onBackHome={handleNavigateHome}
                onSelectTier={(tierTitle) => handleOpenContact(tierTitle)}
              />
            )}
          </AnimatePresence>

          <AnimatePresence>
            {popup && (
              <PopupModal
                key={popup.kind}
                kind={popup.kind}
                initialSubject={popup.subject}
                onClose={() => setPopup(null)}
                onSwitchToContact={() => setPopup({ kind: 'contact' })}
              />
            )}
          </AnimatePresence>
        </div>
      </ErrorBoundary>
    </MotionConfig>
  );
}
