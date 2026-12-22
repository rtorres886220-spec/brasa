import { PillButton } from './PillButton';
import { SignatureMark } from './Icons';
import type { ViewMode } from '../data/truckData';
import type { ViewportMetrics } from '../utils/designMath';

export type ActiveSection = 'hero' | 'spread' | 'menu' | 'catering';

interface HeaderProps {
  metrics: ViewportMetrics;
  activeView: ViewMode;
  activeSection: ActiveSection;
  isScrolled: boolean;
  ringsPaused: boolean;
  onOpenContact: () => void;
  onOpenLocations: () => void;
  onNavigateCatering: () => void;
  onNavigateHome: () => void;
  onJumpMenu: () => void;
  onJumpGallery: () => void;
  onJumpTop: () => void;
}

/**
 * Section 8.1: 1fr auto 1fr header at >= 768px (prevents 600–767px collisions),
 * two-column layout below 768px with no hamburger menu and >= 44px tap targets.
 */
export function Header({
  metrics,
  activeView,
  activeSection,
  isScrolled,
  ringsPaused,
  onOpenContact,
  onOpenLocations,
  onNavigateCatering,
  onNavigateHome,
  onJumpMenu,
  onJumpGallery,
  onJumpTop,
}: HeaderProps) {
  const isDarkSurface = activeView === 'home';
  const showDarkFade = isDarkSurface && isScrolled;
  const showLightFade = activeView === 'catering' && isScrolled;
  const showBackTop = activeView === 'home' && (activeSection === 'spread' || activeSection === 'menu');

  const textColor = isDarkSurface
    ? 'text-white/[0.88] hover:text-white'
    : 'text-[#161514]';
  const hoverClass = isDarkSurface ? 'nav-link-dark focus-link-dark' : 'nav-link-light focus-link';

  const navStyle = {
    fontSize: `${metrics.navTextPx}px`,
    letterSpacing: '0.06em',
    lineHeight: 1,
  };

  const compactSideMargin = metrics.isPhone ? 16 : metrics.sideMarginPx;

  return (
    <header
      className="fixed left-0 right-0 top-0 z-40 grid items-center transition-colors duration-300"
      style={{
        gridTemplateColumns: metrics.showCenterNav ? '1fr auto 1fr' : '1fr auto',
        paddingLeft: `${compactSideMargin}px`,
        paddingRight: `${compactSideMargin}px`,
        paddingTop: metrics.isPhone ? '10px' : `${Math.max(10, 16 * metrics.headerScale)}px`,
        paddingBottom: '12px',
      }}
    >
      {/* Seamless top alpha wash over night photography and scrolled surfaces */}
      {isDarkSurface && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[116px]"
          style={{
            background: showDarkFade
              ? 'linear-gradient(to bottom, rgba(0, 0, 0, 0.98) 0%, rgba(0, 0, 0, 0.94) 56%, rgba(0, 0, 0, 0) 100%)'
              : 'linear-gradient(to bottom, rgba(0, 0, 0, 0.68) 0%, rgba(0, 0, 0, 0.28) 52%, rgba(0, 0, 0, 0) 100%)',
          }}
        />
      )}
      {showLightFade && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[108px]"
          style={{
            background:
              'linear-gradient(to bottom, rgba(239, 233, 223, 0.98) 0%, rgba(239, 233, 223, 0.92) 56%, rgba(239, 233, 223, 0) 100%)',
          }}
        />
      )}

      {/* Left: Contact pill + Catering link */}
      <div
        className="flex min-w-0 items-center justify-start"
        style={{ gap: metrics.isPhone ? '10px' : '18px' }}
      >
        <PillButton
          label="Contact"
          size="compact"
          scale={metrics.isPhone ? 1.12 : 1.5 * metrics.headerScale}
          icon="envelope"
          paused={ringsPaused}
          darkContext={isDarkSurface}
          labelFontSizePx={metrics.navTextPx}
          onClick={onOpenContact}
          ariaLabel="Open contact and order inquiry form"
        />
        <button
          type="button"
          onClick={onNavigateCatering}
          aria-current={activeView === 'catering' ? 'page' : undefined}
          className={`nav-link-locked inline-flex min-h-[44px] cursor-pointer items-center whitespace-nowrap bg-transparent px-1 font-light uppercase ${textColor} ${hoverClass} ${
            activeSection === 'catering' ? 'nav-link-active' : ''
          }`}
          style={navStyle}
        >
          Catering
        </button>
      </div>

      {/* Centre: three links (>= 768px only to avoid 600–767px collisions; no hamburger menu) */}
      {metrics.showCenterNav && (
        <nav
          aria-label="Primary"
          className="flex items-center justify-center"
          style={{ gap: `${Math.max(20, 44 * metrics.headerScale)}px` }}
        >
          <button
            type="button"
            onClick={onJumpMenu}
            aria-current={activeSection === 'menu' ? 'location' : undefined}
            className={`nav-link-locked inline-flex min-h-[44px] cursor-pointer items-center whitespace-nowrap bg-transparent px-1 font-light uppercase ${textColor} ${hoverClass} ${
              activeSection === 'menu' ? 'nav-link-active' : ''
            }`}
            style={navStyle}
          >
            Menu
          </button>
          <button
            type="button"
            onClick={onOpenLocations}
            className={`nav-link-locked inline-flex min-h-[44px] cursor-pointer items-center whitespace-nowrap bg-transparent px-1 font-light uppercase ${textColor} ${hoverClass}`}
            style={navStyle}
          >
            Locations
          </button>
          <button
            type="button"
            onClick={onJumpGallery}
            aria-current={activeSection === 'spread' ? 'location' : undefined}
            className={`nav-link-locked inline-flex min-h-[44px] cursor-pointer items-center whitespace-nowrap bg-transparent px-1 font-light uppercase ${textColor} ${hoverClass} ${
              activeSection === 'spread' ? 'nav-link-active' : ''
            }`}
            style={navStyle}
          >
            Spread
          </button>
        </nav>
      )}

      {/* Right: signature mark (+ ↑ on darkroom spread/menu) */}
      <div className="flex shrink-0 items-center justify-end gap-1 sm:gap-2">
        {showBackTop && (
          <button
            type="button"
            onClick={onJumpTop}
            aria-label="Scroll back to top"
            className="nav-link-locked nav-link-dark focus-link-dark inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center bg-transparent text-white/[0.9] hover:text-white"
            style={{ fontSize: `${metrics.navTextPx}px`, lineHeight: 1 }}
          >
            ↑
          </button>
        )}
        <button
          type="button"
          onClick={activeView === 'home' ? onJumpTop : onNavigateHome}
          aria-label="Brasa Adobada home"
          className={`nav-link-locked inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center bg-transparent ${
            isDarkSurface ? 'text-white nav-link-dark focus-link-dark' : 'text-[#161514] nav-link-light focus-link'
          }`}
        >
          <SignatureMark height={metrics.isPhone ? 26 : 36} />
        </button>
      </div>
    </header>
  );
}
