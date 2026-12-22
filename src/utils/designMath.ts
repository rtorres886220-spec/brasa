export interface ViewportMetrics {
  scale: number;
  contentScale: number;
  headerScale: number;
  headlinePx: number;
  sideMarginPx: number;
  navTextPx: number;
  isPhone: boolean;
  /** True when the viewport is wide enough for the 3-column desktop header without center collisions. */
  showCenterNav: boolean;
  /** True when the viewport is large enough to render the synchronized 7-card fan-open overlay. */
  showFanOpen: boolean;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * Eased cubic-bezier approximation matching Section 9: cubic-bezier(0.22, 1, 0.36, 1).
 */
export function easeOutQuintic(t: number): number {
  const c = clamp(t, 0, 1);
  return 1 - Math.pow(1 - c, 3.2);
}

/**
 * Computes exact typography and spacing scales per Section 4 of the locked design system.
 */
export function computeViewportMetrics(width: number, height: number): ViewportMetrics {
  const safeW = Math.max(320, width);
  const safeH = Math.max(480, height);
  const isPhone = safeW < 600;
  const showCenterNav = safeW >= 768;
  const showFanOpen = safeW >= 768 && safeH >= 620;

  const s = clamp(Math.min(safeW / 1440, safeH / 900), 0.22, 1.08);
  const c = clamp(0.86 * s + 0.14, 0.35, 1.08);
  const h = clamp(0.62 * s + 0.38, 0.56, 1.08);

  const headlinePx = isPhone ? Math.min(48, (safeW - 40) / 8.6) : 86 * s;
  const sideMarginPx = isPhone ? 20 : 64 * s;
  const navTextPx = isPhone ? 13 : Math.max(12, 17 * h);

  return {
    scale: s,
    contentScale: c,
    headerScale: h,
    headlinePx,
    sideMarginPx,
    navTextPx,
    isPhone,
    showCenterNav,
    showFanOpen,
  };
}

/**
 * Steps the global --sun lighting variable from 0 to 1 in discrete steps of 1/16.
 * Section 6: "--sun runs 0 to 1 with page scroll, in steps of 1/16."
 */
export function computeSunStep(progress: number): number {
  const clamped = clamp(progress, 0, 1);
  return Math.round(clamped * 16) / 16;
}

export interface MenuScrollState {
  /** Transition progress from night hero into darkroom spread [0..1]. */
  transitionProgress: number;
  /** Progress controlling how far all 7 cards have fanned open into their slots [0..1]. */
  fanOpenProgress: number;
  /** Progress fading the open menu item titles/prices in as cards settle [0..1]. */
  detailsRevealProgress: number;
  /** True when the darkroom black wall dominates the viewport. */
  isDarkroom: boolean;
}

/**
 * Maps scrollY inside the tightened hero-to-menu transition track (desktop) to three synchronized phases:
 * - Hero fades cleanly to pure black darkroom (0 -> 0.55vh)
 * - All 7 cards slide open together from the center stack into the 3-column spread (0.06 -> 0.62vh)
 * - Text details fade into place as cards settle (0.34 -> 0.68vh)
 */
export function computeMenuScrollState(
  scrollY: number,
  viewportHeight: number
): MenuScrollState {
  const vh = Math.max(1, viewportHeight);
  const scrollInVh = Math.max(0, scrollY / vh);

  const transitionProgress = clamp(scrollInVh / 0.55, 0, 1);
  const fanOpenProgress = easeOutQuintic(clamp((scrollInVh - 0.06) / 0.56, 0, 1));
  const detailsRevealProgress = clamp((scrollInVh - 0.34) / 0.34, 0, 1);

  return {
    transitionProgress,
    fanOpenProgress,
    detailsRevealProgress,
    isDarkroom: transitionProgress >= 0.42,
  };
}

export interface FanSlot {
  /** Horizontal offset relative to viewport center, in viewport width fraction [-0.5..0.5]. */
  offsetXRatio: number;
  /** Vertical offset relative to viewport center, in viewport height fraction [-0.5..0.5]. */
  offsetYRatio: number;
  /** Target card scale relative to the hero center card width. */
  targetScale: number;
}

/**
 * Computes normalized fan-open slots for all 7 cards during the simultaneous slide-open transition:
 * - Index 0 (The Night Truck): centered lead banner row at top, kept below header clearance
 * - Indices 1..3 (El Trompo, Taco Trio, Molcajete Bar): row 1 across 3 equal columns
 * - Indices 4..6 (The Plancha, Vampiro, Aguas Frescas): row 2 across 3 equal columns
 */
export function computeFanSlot(index: number): FanSlot {
  if (index === 0) {
    return { offsetXRatio: 0, offsetYRatio: -0.2, targetScale: 0.58 };
  }
  const gridIdx = Math.max(0, Math.min(5, index - 1));
  const col = gridIdx % 3;
  const row = Math.floor(gridIdx / 3);

  const offsetXRatio = (col - 1) * 0.29;
  const offsetYRatio = row === 0 ? 0.07 : 0.31;
  return { offsetXRatio, offsetYRatio, targetScale: 0.54 };
}

/**
 * Clamps a fan-open card center Y so its top edge always clears the fixed header.
 */
export function clampFanCenterY(
  rawCenterY: number,
  cardVisualHeight: number,
  minTopClearancePx = 108
): number {
  const minCenterY = minTopClearancePx + cardVisualHeight / 2;
  return Math.max(minCenterY, rawCenterY);
}

export interface FanLayout {
  leadW: number;
  leadH: number;
  baseW: number;
  baseH: number;
  leadCenterY: number;
  row1CenterY: number;
  row2CenterY: number;
  colOffsetX: number;
}

/**
 * Computes exact pixel geometry for the 7-card fan-open spread (lead row + 3×2 grid)
 * guaranteeing header clearance, zero caption-to-card overlap, and bottom breathing room.
 */
export function computeFanLayout(viewportWidth: number, viewportHeight: number): FanLayout {
  const topClearance = 96;
  const bottomPadding = 24;
  const captionHeight = 44;
  const rowGap = clamp(Math.round(viewportHeight * 0.025), 14, 26);

  const usableH = Math.max(320, viewportHeight - topClearance - bottomPadding);
  const availableImageH = Math.max(180, usableH - captionHeight * 3 - rowGap * 2);

  // Max heights keeping lead slightly wider than grid cards
  const maxBaseH = availableImageH / 3.06;
  const maxLeadH = maxBaseH * 1.06;

  // Constrain horizontally to keep side gaps crisp
  const colGap = clamp(Math.round(viewportWidth * 0.03), 18, 48);
  const maxBaseWByWidth = (viewportWidth - colGap * 4) / 3;
  const maxLeadWByWidth = Math.min(viewportWidth * 0.34, maxBaseWByWidth * 1.15);

  const baseW = Math.min(360, maxBaseWByWidth, (maxBaseH * 16) / 9);
  const baseH = (baseW * 9) / 16;

  const leadW = Math.min(396, maxLeadWByWidth, (maxLeadH * 16) / 9);
  const leadH = (leadW * 9) / 16;

  const totalBlockH = leadH + captionHeight + rowGap + baseH + captionHeight + rowGap + baseH + captionHeight;
  const startTop = topClearance + Math.max(0, (usableH - totalBlockH) / 2);

  const leadCenterY = startTop + leadH / 2;
  const row1Top = startTop + leadH + captionHeight + rowGap;
  const row1CenterY = row1Top + baseH / 2;
  const row2Top = row1Top + baseH + captionHeight + rowGap;
  const row2CenterY = row2Top + baseH / 2;

  const colOffsetX = baseW + colGap;

  return {
    leadW,
    leadH,
    baseW,
    baseH,
    leadCenterY,
    row1CenterY,
    row2CenterY,
    colOffsetX,
  };
}
