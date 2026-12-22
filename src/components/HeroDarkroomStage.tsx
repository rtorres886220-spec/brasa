import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { motion } from 'framer-motion';
import { HERO_COPY, type TruckStory } from '../data/truckData';
import {
  clamp,
  computeFanLayout,
  computeMenuScrollState,
  computeSunStep,
  type ViewportMetrics,
} from '../utils/designMath';
import type { ActiveSection } from './Header';
import { EnvelopeIcon } from './Icons';
import { PillButton } from './PillButton';

interface HeroDarkroomStageProps {
  stories: TruckStory[];
  metrics: ViewportMetrics;
  viewportWidth: number;
  ringsPaused: boolean;
  onOpenContact: (subject?: string) => void;
  onNavigateCatering: () => void;
  onActiveSectionChange: (section: ActiveSection) => void;
  onScrolledChange: (isScrolled: boolean) => void;
}

function PriceDisplay({ price, sizeClass }: { price: string; sizeClass: string }) {
  const hasDollar = price.startsWith('$');
  const amount = hasDollar ? price.slice(1) : price;
  return (
    <span
      className={`font-extralight tracking-[-0.05em] text-white ${sizeClass}`}
      style={{ lineHeight: 0.92 }}
    >
      {hasDollar && (
        <span
          className="mr-[0.08em] font-light text-white/[0.9]"
          style={{ fontSize: '0.46em', verticalAlign: '0.8em' }}
        >
          $
        </span>
      )}
      {amount}
    </span>
  );
}

/**
 * Staircased white display headline tuned for full-bleed night photography.
 */
function NightHeroHeadline({
  lines,
  fontSizePx,
}: {
  lines: readonly string[];
  fontSizePx: number;
}) {
  return (
    <h1
      className="font-display-locked m-0 select-none uppercase text-white"
      style={{
        fontSize: `${fontSizePx}px`,
        lineHeight: 0.84,
        letterSpacing: '-0.04em',
        textShadow: '0 4px 24px rgba(0, 0, 0, 0.55)',
      }}
    >
      {lines.map((line, i) => (
        <span
          key={line}
          className="block whitespace-nowrap"
          style={{ paddingLeft: `${i * 0.45}em` }}
        >
          {line}
        </span>
      ))}
    </h1>
  );
}

/**
 * Static, read-only darkroom menu entry (clicking does nothing by design).
 * Secondary labels use white/[0.64] for strong WCAG AA contrast on pure black.
 */
function DarkroomMenuCard({ story }: { story: TruckStory }) {
  return (
    <article className="flex h-full flex-col">
      <div className="project-card-radius card-shadow-dark relative w-full overflow-hidden bg-[#0b0a09]">
        <img
          src={story.image}
          width={story.imageWidth}
          height={story.imageHeight}
          alt={story.alt}
          loading="lazy"
          decoding="async"
          className="block aspect-[16/9] w-full object-cover"
          draggable={false}
        />
        <span
          aria-hidden="true"
          className="project-card-radius card-rim pointer-events-none absolute inset-0"
        />
      </div>

      <div className="mt-5 flex items-baseline justify-between gap-3">
        <span className="text-[10.5px] font-light uppercase tracking-[0.2em] text-white/[0.64]">
          {story.tag}
        </span>
        <span className="shrink-0 text-[10.5px] font-light uppercase tracking-[0.18em] text-white/[0.64]">
          {story.indexLabel}
        </span>
      </div>

      <div className="mt-2 flex items-baseline justify-between gap-4">
        <h3
          className="font-display-locked m-0 text-white"
          style={{
            fontSize: 'clamp(1.65rem, 2vw, 2rem)',
            lineHeight: 1.02,
            letterSpacing: '-0.025em',
          }}
        >
          {story.title}
        </h3>
        <PriceDisplay price={story.price} sizeClass="text-[28px] shrink-0" />
      </div>

      <p className="m-0 mt-3 text-[13.5px] font-light leading-[1.6] text-white/[0.82]">
        {story.detailSummary}
      </p>

      <dl className="m-0 mt-auto pt-6">
        <div className="border-t border-[rgb(255_255_255/0.16)]">
          {story.rows.map((row) => (
            <div
              key={row.label}
              className="flex items-baseline justify-between gap-4 border-b border-[rgb(255_255_255/0.16)] py-[8px] text-[12.5px] font-light leading-[1.45]"
            >
              <dt className="shrink-0 text-[10.5px] uppercase tracking-[0.06em] text-white/[0.64]">
                {row.label}
              </dt>
              <dd className="m-0 text-right text-white/[0.90]">{row.value}</dd>
            </div>
          ))}
        </div>
      </dl>
    </article>
  );
}

/**
 * Shared visual anatomy for the large closing Contact pill and its mirrored floor reflection.
 */
function EndingPillVisual({
  ringsPaused,
  isMirror = false,
}: {
  ringsPaused: boolean;
  isMirror?: boolean;
}) {
  return (
    <span
      className={`ending-pill-body relative flex items-center ${ringsPaused ? 'rings-paused' : ''}`}
      style={{
        width: '238px',
        height: '84px',
        paddingLeft: '11px',
        paddingRight: '26px',
        gap: '16px',
      }}
    >
      <span
        aria-hidden="true"
        className={`relative flex shrink-0 items-center justify-center rounded-full ${
          isMirror ? '' : 'ending-ring-reveal'
        }`}
        style={
          {
            width: '62px',
            height: '62px',
            '--u': `${62 * 0.02}px`,
          } as CSSProperties
        }
      >
        <span className="ring-spill pointer-events-none absolute -inset-[3px] overflow-hidden rounded-full">
          <span className="ring-a absolute inset-0 rounded-full" />
          <span className="ring-b absolute inset-0 rounded-full" />
        </span>
        <span className="ring-line pointer-events-none absolute inset-0 overflow-hidden rounded-full">
          <span className="ring-a absolute inset-0 rounded-full" />
          <span className="ring-b absolute inset-0 rounded-full" />
        </span>
        <span
          className="btn-disc relative z-10 flex items-center justify-center"
          style={{ width: '53px', height: '53px' }}
        >
          <span className="flex h-[29px] w-[29px] items-center justify-center">
            <EnvelopeIcon className="h-full w-full" />
          </span>
        </span>
      </span>

      <span
        className={`whitespace-nowrap font-normal text-[#e2e3e3] ${
          isMirror ? '' : 'ending-label-reveal'
        }`}
        style={{
          fontSize: `${Math.round(84 * 0.31)}px`,
          lineHeight: 1,
          letterSpacing: '-0.02em',
        }}
      >
        Contact
      </span>
    </span>
  );
}

/**
 * Full-size night food truck hero transitioning cleanly into the synchronized
 * 7-card fan-open spread (desktop >= 768px & >= 620px tall), open 3-column
 * read-only darkroom menu spread, and closing 238×84 Contact pill.
 *
 * Scroll choreography writes directly to DOM refs inside rAF (zero React re-renders per scroll pixel).
 */
export function HeroDarkroomStage({
  stories,
  metrics,
  viewportWidth,
  ringsPaused,
  onOpenContact,
  onNavigateCatering,
  onActiveSectionChange,
  onScrolledChange,
}: HeroDarkroomStageProps) {
  const rootRef = useRef<HTMLElement>(null);
  const menuScrollRef = useRef<HTMLElement>(null);
  const heroBgRef = useRef<HTMLDivElement>(null);
  const heroCopyRef = useRef<HTMLElement>(null);
  const fanItemRefs = useRef<Array<HTMLDivElement | null>>([]);
  const fanCaptionRefs = useRef<Array<HTMLDivElement | null>>([]);
  const endingPillRef = useRef<HTMLDivElement>(null);
  const [endingRevealed, setEndingRevealed] = useState(false);

  const showFanOpen = metrics.showFanOpen;
  const fanLayout = computeFanLayout(viewportWidth, typeof window === 'undefined' ? 900 : window.innerHeight);

  // Reveal closing pill ring sweep + label slide once when entering viewport
  useEffect(() => {
    const el = endingPillRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setEndingRevealed(true);
      return;
    }
    if (typeof IntersectionObserver === 'undefined') {
      setEndingRevealed(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setEndingRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.35 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // rAF-throttled direct DOM scroll driver (zero per-pixel React setState)
  useEffect(() => {
    const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reduced = reducedQuery.matches;
    let rafId: number | null = null;
    let scrollIdleId: number | null = null;
    let maxScrollCache = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight
    );
    let lastScrolled = false;
    let lastSection: ActiveSection = 'hero';

    const updateMaxScroll = () => {
      maxScrollCache = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
    };

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(updateMaxScroll)
        : null;
    if (resizeObserver) {
      resizeObserver.observe(document.documentElement);
    }

    const applyFrame = () => {
      rafId = null;
      const y = window.scrollY;
      const vh = Math.max(1, window.innerHeight);
      const vw = Math.max(1, window.innerWidth);

      const sun = reduced ? 0 : computeSunStep(y / maxScrollCache);
      document.documentElement.style.setProperty('--sun', String(sun));

      const isScrolled = y > 24;
      if (isScrolled !== lastScrolled) {
        lastScrolled = isScrolled;
        onScrolledChange(isScrolled);
      }

      const menuRect = menuScrollRef.current?.getBoundingClientRect();
      const menuInView = menuRect ? menuRect.top <= Math.min(180, vh * 0.25) : false;

      if (showFanOpen) {
        const { transitionProgress, fanOpenProgress, detailsRevealProgress } =
          computeMenuScrollState(y, vh);

        const nextSection: ActiveSection = menuInView
          ? 'menu'
          : transitionProgress >= 0.42
          ? 'spread'
          : 'hero';
        if (nextSection !== lastSection) {
          lastSection = nextSection;
          onActiveSectionChange(nextSection);
        }

        const heroFadeOut = clamp(1 - transitionProgress * 2.2, 0, 1);
        const heroTextShiftY = reduced ? 0 : -transitionProgress * 38;
        const heroFullBgOpacity = clamp(1 - fanOpenProgress * 1.35, 0, 1);
        const heroFullBgScale = reduced ? 1 : 1 + fanOpenProgress * 0.04;

        if (heroBgRef.current) {
          heroBgRef.current.style.opacity = String(heroFullBgOpacity);
          heroBgRef.current.style.transform = `scale(${heroFullBgScale})`;
        }

        if (heroCopyRef.current) {
          heroCopyRef.current.style.opacity = String(heroFadeOut);
          heroCopyRef.current.style.transform = `translate3d(0, ${heroTextShiftY}px, 0)`;
          heroCopyRef.current.style.pointerEvents = heroFadeOut > 0.2 ? 'auto' : 'none';
        }

        const startX = vw / 2;
        const startY = vh / 2;
        const layout = computeFanLayout(vw, vh);

        stories.forEach((_, idx) => {
          const itemEl = fanItemRefs.current[idx];
          const captionEl = fanCaptionRefs.current[idx];
          if (!itemEl) return;

          let rawEndX = vw / 2;
          let endY = layout.leadCenterY;
          if (idx > 0) {
            const gridIdx = idx - 1;
            const col = gridIdx % 3;
            const row = Math.floor(gridIdx / 3);
            rawEndX = vw / 2 + (col - 1) * layout.colOffsetX;
            endY = row === 0 ? layout.row1CenterY : layout.row2CenterY;
          }

          const p = reduced ? clamp(fanOpenProgress > 0.2 ? 1 : 0, 0, 1) : fanOpenProgress;
          const currentX = startX + (rawEndX - startX) * p;
          const currentY = startY + (endY - startY) * p;
          const cardOpacity = clamp((fanOpenProgress - 0.04) * 2.2, 0, 1);

          itemEl.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) translate(-50%, -50%)`;
          itemEl.style.opacity = String(cardOpacity);

          if (captionEl) {
            captionEl.style.opacity = String(detailsRevealProgress);
            captionEl.style.transform = reduced
              ? 'none'
              : `translate3d(0, ${(1 - detailsRevealProgress) * 8}px, 0)`;
          }
        });
      } else {
        const nextSection: ActiveSection = menuInView ? 'menu' : 'hero';
        if (nextSection !== lastSection) {
          lastSection = nextSection;
          onActiveSectionChange(nextSection);
        }
      }
    };

    const scheduleFrame = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(applyFrame);
      }
    };

    const onScroll = () => {
      document.documentElement.dataset.scrolling = 'true';
      if (scrollIdleId !== null) window.clearTimeout(scrollIdleId);
      scrollIdleId = window.setTimeout(() => {
        delete document.documentElement.dataset.scrolling;
      }, 160);
      scheduleFrame();
    };

    const onReducedChange = (e: MediaQueryListEvent) => {
      reduced = e.matches;
      scheduleFrame();
    };

    reducedQuery.addEventListener('change', onReducedChange);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', updateMaxScroll);
    applyFrame();

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (scrollIdleId !== null) window.clearTimeout(scrollIdleId);
      delete document.documentElement.dataset.scrolling;
      resizeObserver?.disconnect();
      reducedQuery.removeEventListener('change', onReducedChange);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', updateMaxScroll);
    };
  }, [
    onActiveSectionChange,
    onScrolledChange,
    showFanOpen,
    stories,
  ]);

  const leadStory = stories[0];
  const gridStories = stories.slice(1);

  const closingPillSection = (
    <section
      aria-label="Contact Brasa Adobada"
      className="relative flex min-h-[62dvh] flex-col items-center justify-center bg-black px-5 py-24"
    >
      <div aria-hidden="true" className="darkroom-keylight pointer-events-none absolute inset-0" />
      <div aria-hidden="true" className="darkroom-grain pointer-events-none absolute inset-0" />
      <div aria-hidden="true" className="darkroom-vignette pointer-events-none absolute inset-0" />

      <div
        ref={endingPillRef}
        className={`relative z-10 flex flex-col items-center ${
          endingRevealed ? 'ending-pill-visible' : 'ending-pill-hidden'
        }`}
      >
        <button
          type="button"
          onClick={() => onOpenContact()}
          aria-label="Contact Brasa Adobada"
          className="focus-pill-dark cursor-pointer rounded-full border-0 bg-transparent p-0 transition-transform duration-200 active:scale-[0.97]"
        >
          <EndingPillVisual ringsPaused={ringsPaused} />
        </button>

        {/* Mirrored floor reflection echoing actual orb, ring, and label */}
        <div
          aria-hidden="true"
          className="pointer-events-none mt-1 overflow-hidden"
          style={{
            width: '238px',
            height: '44px',
            opacity: 0.16,
            transform: 'scaleY(-1)',
            filter: 'blur(2px)',
            maskImage: 'linear-gradient(to top, rgba(0,0,0,0.9), transparent)',
            WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,0.9), transparent)',
          }}
        >
          <div style={{ transform: 'translateY(-40px)' }}>
            <EndingPillVisual ringsPaused={ringsPaused} isMirror />
          </div>
        </div>
      </div>
    </section>
  );

  // Full open read-only darkroom menu spread (flush outer edges, single 6-item grid)
  const openMenuSpread = (
    <section
      id="darkroom-menu"
      ref={menuScrollRef}
      tabIndex={-1}
      aria-label="Open menu spread"
      className="relative z-20 scroll-mt-0 bg-black text-white outline-none"
    >
      <div aria-hidden="true" className="darkroom-keylight pointer-events-none absolute inset-0" />
      <div aria-hidden="true" className="darkroom-grain pointer-events-none absolute inset-0" />
      <div aria-hidden="true" className="darkroom-vignette pointer-events-none absolute inset-0" />

      <div className="relative z-10 mx-auto max-w-[1440px] px-5 pb-12 pt-24 md:px-10 lg:px-16 lg:pt-28">
        <div className="flex flex-col gap-2 border-b border-[rgb(255_255_255/0.16)] pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="text-[11px] font-light uppercase tracking-[0.22em] text-white/[0.90]">
            The Menu — 01 / 07
          </div>
          <div className="text-[10.5px] font-light uppercase tracking-[0.16em] text-white/[0.64]">
            Wood-fired adobada · Night service 8 PM — 2 AM
          </div>
        </div>

        {/* Lead row: 01 / 07 The Night Truck */}
        <article className="grid grid-cols-1 gap-8 border-b border-[rgb(255_255_255/0.16)] py-12 lg:grid-cols-12 lg:items-center lg:gap-12 lg:py-14">
          <div className="lg:col-span-7">
            <div className="project-card-radius card-shadow-dark relative w-full overflow-hidden bg-[#0b0a09]">
              <img
                src={leadStory.image}
                width={leadStory.imageWidth}
                height={leadStory.imageHeight}
                alt={leadStory.alt}
                loading="lazy"
                decoding="async"
                className="block aspect-[16/9] w-full object-cover"
                draggable={false}
              />
              <span
                aria-hidden="true"
                className="project-card-radius card-rim pointer-events-none absolute inset-0"
              />
            </div>
          </div>

          <div className="flex flex-col lg:col-span-5">
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-[10.5px] font-light uppercase tracking-[0.2em] text-white/[0.64]">
                {leadStory.tag}
              </span>
              <span className="text-[10.5px] font-light uppercase tracking-[0.18em] text-white/[0.64]">
                {leadStory.indexLabel}
              </span>
            </div>

            <div className="mt-2 flex items-baseline justify-between gap-4">
              <h2
                className="font-display-locked m-0 text-white"
                style={{
                  fontSize: 'clamp(2rem, 3.2vw, 3rem)',
                  lineHeight: 0.96,
                  letterSpacing: '-0.03em',
                }}
              >
                {leadStory.title}
              </h2>
              <PriceDisplay price={leadStory.price} sizeClass="text-[40px] shrink-0" />
            </div>

            <p className="m-0 mt-4 text-[14.5px] font-light leading-[1.6] text-white/[0.84]">
              {leadStory.detailSummary}
            </p>

            <dl className="m-0 mt-6 border-t border-[rgb(255_255_255/0.16)]">
              {leadStory.rows.map((row) => (
                <div
                  key={row.label}
                  className="flex items-baseline justify-between gap-4 border-b border-[rgb(255_255_255/0.16)] py-[9px] text-[12.5px] font-light leading-[1.45]"
                >
                  <dt className="shrink-0 text-[10.5px] uppercase tracking-[0.06em] text-white/[0.64]">
                    {row.label}
                  </dt>
                  <dd className="m-0 text-right text-white/[0.90]">{row.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </article>

        {/* Unified 6-card grid: 1 col phone, 2×3 tablet, flush 3×2 desktop with centered hairlines */}
        <div className="grid grid-cols-1 gap-y-12 border-b border-[rgb(255_255_255/0.16)] py-12 sm:grid-cols-2 sm:gap-x-10 lg:grid-cols-3 lg:gap-x-12 lg:gap-y-0 lg:py-0">
          {gridStories.map((story, idx) => {
            const isSecondColPlus = idx % 3 > 0;
            const isTopRowDesktop = idx < 3;
            return (
              <div
                key={story.id}
                className={`relative h-full lg:py-12 ${
                  isTopRowDesktop ? 'lg:border-b lg:border-[rgb(255_255_255/0.16)]' : ''
                } ${
                  isSecondColPlus
                    ? "lg:before:pointer-events-none lg:before:absolute lg:before:inset-y-0 lg:before:-left-6 lg:before:w-px lg:before:bg-[rgb(255_255_255/0.16)] lg:before:content-['']"
                    : ''
                }`}
              >
                <DarkroomMenuCard story={story} />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );

  // Mobile (< 600px) & compact viewports without fan-open overlay
  if (!showFanOpen) {
    const isPhone = metrics.isPhone;
    const s = metrics.scale;
    const c = metrics.contentScale;

    return (
      <motion.main
        ref={rootRef}
        id="main-content"
        tabIndex={-1}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        className="relative min-h-screen overflow-x-clip bg-black text-white outline-none"
      >
        <section
          aria-label="Hero introduction"
          className="relative flex min-h-[100dvh] w-full flex-col justify-end overflow-hidden bg-black pt-24"
          style={{
            paddingLeft: isPhone ? '20px' : `${metrics.sideMarginPx}px`,
            paddingRight: isPhone ? '20px' : `${metrics.sideMarginPx}px`,
            paddingBottom: isPhone ? '40px' : `${Math.max(32, 48 * s)}px`,
          }}
        >
          <img
            src={leadStory.image}
            width={leadStory.imageWidth}
            height={leadStory.imageHeight}
            alt={leadStory.alt}
            fetchPriority="high"
            decoding="sync"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[center_42%]"
            draggable={false}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[30%]"
            style={{
              background:
                'linear-gradient(to bottom, rgba(0, 0, 0, 0.72) 0%, rgba(0, 0, 0, 0) 100%)',
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[76%] sm:h-[64%]"
            style={{
              background:
                'linear-gradient(to top, rgba(0, 0, 0, 0.94) 0%, rgba(0, 0, 0, 0.78) 54%, rgba(0, 0, 0, 0) 100%)',
            }}
          />

          <div
            className={`relative z-10 flex gap-6 ${
              !metrics.showCenterNav ? 'flex-col' : 'flex-row items-end justify-between'
            }`}
          >
            <NightHeroHeadline
              lines={HERO_COPY.headlineLines}
              fontSizePx={isPhone ? metrics.headlinePx : Math.min(72 * s, 68)}
            />

            <div style={!metrics.showCenterNav ? { maxWidth: '460px' } : { maxWidth: `${Math.min(420, 420 * c)}px` }}>
              <div className="text-[11.5px] font-light uppercase tracking-[0.07em] text-white/[0.88]">
                {HERO_COPY.eyebrow}
              </div>
              <div
                className="mt-1 font-extralight tracking-[-0.05em] text-white"
                style={{
                  fontSize: isPhone ? `${metrics.headlinePx * 1.02}px` : `${Math.max(40, 56 * c)}px`,
                  lineHeight: 0.94,
                }}
              >
                <span
                  className="mr-[0.08em] font-light text-white/[0.9]"
                  style={{ fontSize: '0.46em', verticalAlign: '0.8em' }}
                >
                  {HERO_COPY.currency}
                </span>
                {HERO_COPY.price}
              </div>
              <p className="m-0 mt-2 text-[15px] font-light leading-[1.5] text-white/[0.88]">
                {HERO_COPY.body}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-5">
                <PillButton
                  label={HERO_COPY.primaryCta}
                  size="standard"
                  scale={1.12}
                  icon="envelope"
                  paused={ringsPaused}
                  darkContext
                  labelFontSizePx={13}
                  onClick={() => onOpenContact('Order pickup (Tonight)')}
                />
                <button
                  type="button"
                  onClick={onNavigateCatering}
                  className="focus-link-dark inline-flex min-h-[44px] cursor-pointer items-center bg-transparent text-[13px] font-light tracking-[0.03em] text-white underline decoration-white/[0.45] underline-offset-4 transition-colors hover:decoration-white"
                >
                  {HERO_COPY.secondaryCta}
                </button>
              </div>
            </div>
          </div>
        </section>

        {openMenuSpread}
        {closingPillSection}
      </motion.main>
    );
  }

  // Desktop (>= 768px wide & >= 620px tall): Full-size hero -> tightened 168vh synchronized 7-card fan-open -> open 3-col menu -> closing pill
  const s = metrics.scale;
  const c = metrics.contentScale;
  const sideMargin = metrics.sideMarginPx;

  return (
    <motion.main
      ref={rootRef}
      id="main-content"
      tabIndex={-1}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      className="relative w-full bg-black text-white outline-none"
    >
      {/* Phase A: Full-size night food truck hero + synchronized 7-card fan-open transition */}
      <div className="relative w-full" style={{ height: '168vh' }}>
        <div className="sticky top-0 h-[100dvh] w-full overflow-hidden bg-black">
          {/* Pure darkroom base behind fan-open spread */}
          <div aria-hidden="true" className="darkroom-keylight pointer-events-none absolute inset-0 z-0" />
          <div aria-hidden="true" className="darkroom-grain pointer-events-none absolute inset-0 z-0" />
          <div aria-hidden="true" className="darkroom-vignette pointer-events-none absolute inset-0 z-0" />

          {/* FULL-SIZE HERO IMAGE (100vw × 100dvh edge-to-edge) */}
          <div
            ref={heroBgRef}
            className="pointer-events-none absolute inset-0 z-10 overflow-hidden will-change-[opacity,transform]"
          >
            <img
              src={leadStory.image}
              width={leadStory.imageWidth}
              height={leadStory.imageHeight}
              alt={leadStory.alt}
              fetchPriority="high"
              decoding="sync"
              className="block h-full w-full object-cover object-[center_42%]"
              draggable={false}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[24%]"
              style={{
                background:
                  'linear-gradient(to bottom, rgba(0, 0, 0, 0.72) 0%, rgba(0, 0, 0, 0) 100%)',
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[50%]"
              style={{
                background:
                  'linear-gradient(to top, rgba(0, 0, 0, 0.90) 0%, rgba(0, 0, 0, 0.56) 52%, rgba(0, 0, 0, 0) 100%)',
              }}
            />
          </div>

          {/* Bottom-anchored Hero Headline (left) & Offer Block (right) */}
          <section
            ref={heroCopyRef}
            aria-label="Hero introduction"
            className="absolute bottom-0 left-0 right-0 z-20 flex items-end justify-between gap-8 will-change-[opacity,transform]"
            style={{
              paddingLeft: `${sideMargin}px`,
              paddingRight: `${sideMargin}px`,
              paddingBottom: `${Math.max(32, 48 * s)}px`,
            }}
          >
            <NightHeroHeadline
              lines={HERO_COPY.headlineLines}
              fontSizePx={Math.min(82 * s, 82)}
            />

            <div
              className="flex flex-col items-start text-left"
              style={{ maxWidth: `${Math.min(460, 460 * c)}px` }}
            >
              <div
                className="font-light uppercase text-white/[0.90]"
                style={{
                  fontSize: `${Math.max(11.5, 14.5 * c)}px`,
                  letterSpacing: '0.09em',
                  lineHeight: 1.2,
                }}
              >
                {HERO_COPY.eyebrow}
              </div>

              <div
                className="mt-1 font-extralight text-white"
                style={{
                  fontSize: `${Math.max(42, 62 * c)}px`,
                  lineHeight: 0.94,
                  letterSpacing: '-0.05em',
                }}
              >
                <span
                  className="mr-[0.08em] font-light text-white/[0.90]"
                  style={{ fontSize: '0.46em', verticalAlign: '0.8em' }}
                >
                  {HERO_COPY.currency}
                </span>
                {HERO_COPY.price}
              </div>

              <p
                className="m-0 mt-2 font-light text-white/[0.88]"
                style={{
                  fontSize: `${Math.max(14, 16.5 * c)}px`,
                  lineHeight: 1.48,
                }}
              >
                {HERO_COPY.body}
              </p>

              <div
                className="mt-4 flex items-center"
                style={{ gap: `${Math.max(16, 22 * c)}px` }}
              >
                <PillButton
                  label={HERO_COPY.primaryCta}
                  size="standard"
                  scale={Math.max(1.06, 1.24 * c)}
                  icon="envelope"
                  paused={ringsPaused}
                  darkContext
                  labelFontSizePx={Math.max(12.5, 14.5 * c)}
                  onClick={() => onOpenContact('Order pickup (Tonight)')}
                />
                <button
                  type="button"
                  onClick={onNavigateCatering}
                  className="focus-link-dark inline-flex min-h-[44px] cursor-pointer items-center whitespace-nowrap bg-transparent font-light text-white underline decoration-white/[0.45] underline-offset-4 transition-colors hover:decoration-white"
                  style={{
                    fontSize: `${Math.max(12.5, 14.5 * c)}px`,
                    letterSpacing: '0.03em',
                  }}
                >
                  {HERO_COPY.secondaryCta}
                </button>
              </div>
            </div>
          </section>

          {/* Synchronized 7-card fan-open preview layer (decorative; unscaled crisp captions) */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-30">
            {stories.map((story, idx) => {
              const cardW = idx === 0 ? fanLayout.leadW : fanLayout.baseW;
              const cardH = idx === 0 ? fanLayout.leadH : fanLayout.baseH;

              return (
                <div
                  key={story.id}
                  ref={(el) => {
                    fanItemRefs.current[idx] = el;
                  }}
                  className="absolute left-0 top-0 will-change-[opacity,transform]"
                  style={{
                    width: `${cardW}px`,
                    zIndex: idx === 0 ? 20 : 10 - idx,
                    opacity: 0,
                  }}
                >
                  <div
                    className="project-card-radius card-shadow-dark relative overflow-hidden bg-[#0b0a09]"
                    style={{ height: `${cardH}px` }}
                  >
                    <img
                      src={story.image}
                      width={story.imageWidth}
                      height={story.imageHeight}
                      alt=""
                      loading="eager"
                      decoding="async"
                      className="block h-full w-full object-cover"
                      draggable={false}
                    />
                    <span className="project-card-radius card-rim pointer-events-none absolute inset-0" />
                  </div>

                  <div
                    ref={(el) => {
                      fanCaptionRefs.current[idx] = el;
                    }}
                    className="mt-2.5 flex items-baseline justify-between gap-3 px-0.5 will-change-[opacity,transform]"
                    style={{ opacity: 0 }}
                  >
                    <div className="min-w-0">
                      <div className="font-display-locked truncate text-[16px] leading-none tracking-[-0.02em] text-white">
                        {story.title}
                      </div>
                      <div className="mt-1 truncate text-[10.5px] font-light uppercase tracking-[0.16em] text-white/[0.64]">
                        {story.tag}
                      </div>
                    </div>
                    <PriceDisplay price={story.price} sizeClass="text-[20px] shrink-0" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Phase B: Full read-only three-column darkroom menu spread */}
      {openMenuSpread}

      {/* Phase C: Large closing Contact pill */}
      {closingPillSection}
    </motion.main>
  );
}
