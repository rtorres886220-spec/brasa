import { useEffect, useRef, useState, type CSSProperties, type MouseEventHandler } from 'react';
import { ArrowRightIcon, EnvelopeIcon } from './Icons';

export type PillIconKind = 'envelope' | 'arrow-right';

interface PillButtonProps {
  label: string;
  onClick?: MouseEventHandler<HTMLButtonElement>;
  type?: 'button' | 'submit';
  disabled?: boolean;
  size?: 'compact' | 'standard';
  scale?: number;
  icon?: PillIconKind;
  paused?: boolean;
  darkContext?: boolean;
  ariaLabel?: string;
  className?: string;
  labelFontSizePx?: number;
}

/**
 * Section 7.2: Black pill button with light ring (the only button style).
 * Anatomy: 1px gradient rim -> black body -> 1px top sheen -> round orb (black disc, moving ring, icon) -> label.
 * Automatically pauses conic ring animations when scrolled offscreen via IntersectionObserver.
 */
export function PillButton({
  label,
  onClick,
  type = 'button',
  disabled = false,
  size = 'standard',
  scale = 1,
  icon = 'envelope',
  paused = false,
  darkContext = false,
  ariaLabel,
  className = '',
  labelFontSizePx,
}: PillButtonProps) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [isOffscreen, setIsOffscreen] = useState(false);

  useEffect(() => {
    const el = buttonRef.current;
    if (!el || paused || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsOffscreen(!entry.isIntersecting);
        }
      },
      { threshold: 0.01 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [paused]);

  const base =
    size === 'compact'
      ? { height: 25, orb: 19, gap: 6, pl: 2.5, pr: 10 }
      : { height: 32, orb: 22, gap: 7.5, pl: 3.5, pr: 13 };

  const height = base.height * scale;
  const orb = base.orb * scale;
  const gap = base.gap * scale;
  const pl = base.pl * scale;
  const pr = base.pr * scale;
  const iconSize = 9 * scale;
  const u = orb * 0.02;

  const orbVars = {
    '--u': `${u}px`,
    width: `${orb}px`,
    height: `${orb}px`,
  } as CSSProperties;

  const effectivePaused = paused || isOffscreen;

  return (
    <button
      ref={buttonRef}
      type={type}
      disabled={disabled}
      onClick={onClick}
      aria-label={ariaLabel}
      className={`group relative inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-full border-0 bg-transparent p-0 select-none enabled:active:scale-[0.97] transition-transform duration-200 ${
        effectivePaused ? 'rings-paused' : ''
      } ${darkContext ? 'focus-pill-dark' : 'focus-pill'} ${
        disabled ? 'cursor-default opacity-60' : ''
      } ${className}`}
      style={{
        transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      <span className="btn-rim relative inline-flex w-full items-center">
        <span
          className="btn-body relative flex w-full items-center overflow-hidden"
          style={{
            height: `${height}px`,
            paddingLeft: `${pl}px`,
            paddingRight: `${pr}px`,
            gap: `${gap}px`,
          }}
        >
          <span
            aria-hidden="true"
            className="btn-sheen pointer-events-none absolute left-3 right-3 top-0"
          />
          <span
            aria-hidden="true"
            className="relative flex shrink-0 items-center justify-center rounded-full"
            style={orbVars}
          >
            {/* Ambient spill layer */}
            <span className="ring-spill pointer-events-none absolute -inset-[2px] overflow-hidden rounded-full">
              <span className="ring-a absolute inset-0 rounded-full" />
              <span className="ring-b absolute inset-0 rounded-full" />
            </span>
            {/* Crisp light ring */}
            <span className="ring-line pointer-events-none absolute inset-0 overflow-hidden rounded-full">
              <span className="ring-a absolute inset-0 rounded-full" />
              <span className="ring-b absolute inset-0 rounded-full" />
            </span>
            {/* Center black disc */}
            <span
              className="btn-disc relative z-10 flex items-center justify-center"
              style={{
                width: `${orb - u * 6.8}px`,
                height: `${orb - u * 6.8}px`,
              }}
            >
              {icon === 'envelope' && (
                <span
                  className="btn-env-icon flex items-center justify-center"
                  style={{ width: `${iconSize}px`, height: `${iconSize}px` }}
                >
                  <EnvelopeIcon className="block h-full w-full" />
                </span>
              )}
              {icon === 'arrow-right' && (
                <span
                  className="btn-arrow-icon flex items-center justify-center"
                  style={{ width: `${iconSize}px`, height: `${iconSize}px` }}
                >
                  <ArrowRightIcon className="h-full w-full" />
                </span>
              )}
            </span>
          </span>
          <span
            className="relative z-10 whitespace-nowrap font-light text-white/[0.92] transition-colors duration-200 group-hover:text-white"
            style={{
              fontSize: `${labelFontSizePx ?? Math.max(12, 12.5 * scale)}px`,
              letterSpacing: '0.02em',
              lineHeight: 1,
            }}
          >
            {label}
          </span>
        </span>
      </span>
    </button>
  );
}
