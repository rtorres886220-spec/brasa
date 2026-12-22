import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampFanCenterY,
  computeFanLayout,
  computeViewportMetrics,
  computeSunStep,
  computeMenuScrollState,
  computeFanSlot,
} from './designMath';

test('computeViewportMetrics returns exact 1440x900 desktop values', () => {
  const m = computeViewportMetrics(1440, 900);
  assert.equal(m.scale, 1);
  assert.equal(m.contentScale, 1);
  assert.equal(m.headerScale, 1);
  assert.equal(m.headlinePx, 86);
  assert.equal(m.sideMarginPx, 64);
  assert.equal(m.navTextPx, 17);
  assert.equal(m.isPhone, false);
  assert.equal(m.showCenterNav, true);
  assert.equal(m.showFanOpen, true);
});

test('computeViewportMetrics handles 320x568 and 390x844 phone values', () => {
  const tiny = computeViewportMetrics(320, 568);
  assert.equal(tiny.isPhone, true);
  assert.equal(tiny.showCenterNav, false);
  assert.equal(tiny.showFanOpen, false);
  assert.equal(tiny.sideMarginPx, 20);
  assert.ok(tiny.headlinePx > 0 && tiny.headlinePx <= 48);

  const phone = computeViewportMetrics(390, 844);
  assert.equal(phone.isPhone, true);
  assert.equal(phone.showCenterNav, false);
  assert.equal(phone.showFanOpen, false);
  assert.equal(phone.navTextPx, 13);
  assert.ok(Math.abs(phone.headlinePx - 350 / 8.6) < 0.001);
});

test('computeViewportMetrics guards tablet center nav and short-viewport fan-open thresholds', () => {
  // 600x900 and 640x480 must suppress center nav to avoid collisions and disable fan-open overlay
  const midPortrait = computeViewportMetrics(600, 900);
  assert.equal(midPortrait.isPhone, false);
  assert.equal(midPortrait.showCenterNav, false);
  assert.equal(midPortrait.showFanOpen, false);

  const shortLandscape = computeViewportMetrics(640, 480);
  assert.equal(shortLandscape.showCenterNav, false);
  assert.equal(shortLandscape.showFanOpen, false);

  // 1024x600 keeps center nav (width >= 768) but disables fan-open overlay (height < 620)
  const netbook = computeViewportMetrics(1024, 600);
  assert.equal(netbook.showCenterNav, true);
  assert.equal(netbook.showFanOpen, false);

  // 1600x900 enables everything and stays capped cleanly
  const wide = computeViewportMetrics(1600, 900);
  assert.equal(wide.showCenterNav, true);
  assert.equal(wide.showFanOpen, true);
  assert.ok(wide.scale <= 1.08);
  assert.equal(wide.sideMarginPx, 64);
});

test('computeSunStep quantizes progress in steps of 1/16', () => {
  assert.equal(computeSunStep(-0.5), 0);
  assert.equal(computeSunStep(0), 0);
  assert.equal(computeSunStep(0.0625), 0.0625);
  assert.equal(computeSunStep(0.5), 0.5);
  assert.equal(computeSunStep(1.4), 1);
  const step = computeSunStep(0.31);
  assert.equal((step * 16) % 1, 0);
});

test('computeMenuScrollState tracks tightened transition, fan open, and detail reveal', () => {
  const vh = 900;

  const start = computeMenuScrollState(0, vh);
  assert.equal(start.transitionProgress, 0);
  assert.equal(start.fanOpenProgress, 0);
  assert.equal(start.detailsRevealProgress, 0);
  assert.equal(start.isDarkroom, false);

  const mid = computeMenuScrollState(0.32 * vh, vh);
  assert.ok(mid.transitionProgress > 0.42);
  assert.ok(mid.fanOpenProgress > 0.5);
  assert.equal(mid.isDarkroom, true);

  const settled = computeMenuScrollState(0.72 * vh, vh);
  assert.equal(settled.transitionProgress, 1);
  assert.equal(settled.fanOpenProgress, 1);
  assert.equal(settled.detailsRevealProgress, 1);
  assert.equal(settled.isDarkroom, true);
});

test('computeFanSlot places hero truck as top lead and 6 dishes in a balanced 3x2 grid', () => {
  const lead = computeFanSlot(0);
  assert.equal(lead.offsetXRatio, 0);
  assert.ok(lead.offsetYRatio < 0);

  const r1c0 = computeFanSlot(1);
  const r1c1 = computeFanSlot(2);
  const r1c2 = computeFanSlot(3);
  assert.equal(r1c0.offsetYRatio, r1c1.offsetYRatio);
  assert.equal(r1c1.offsetYRatio, r1c2.offsetYRatio);
  assert.ok(r1c0.offsetXRatio < r1c1.offsetXRatio);
  assert.ok(r1c1.offsetXRatio < r1c2.offsetXRatio);

  const r2c0 = computeFanSlot(4);
  const r2c1 = computeFanSlot(5);
  const r2c2 = computeFanSlot(6);
  assert.equal(r2c0.offsetYRatio, r2c1.offsetYRatio);
  assert.equal(r2c1.offsetYRatio, r2c2.offsetYRatio);
  assert.ok(r2c0.offsetYRatio > r1c0.offsetYRatio);
});

test('clampFanCenterY keeps top edge of fan-open cards clear of the fixed header', () => {
  const cardH = 200;
  assert.equal(clampFanCenterY(120, cardH, 108), 208);
  assert.equal(clampFanCenterY(300, cardH, 108), 300);
});

test('computeFanLayout prevents vertical caption-to-card overlap across viewports', () => {
  const captionH = 44;
  for (const [w, h] of [
    [768, 620],
    [1024, 768],
    [1280, 720],
    [1440, 900],
    [1600, 900],
  ]) {
    const l = computeFanLayout(w, h);
    const leadTop = l.leadCenterY - l.leadH / 2;
    const leadBottom = l.leadCenterY + l.leadH / 2 + captionH;
    const r1Top = l.row1CenterY - l.baseH / 2;
    const r1Bottom = l.row1CenterY + l.baseH / 2 + captionH;
    const r2Top = l.row2CenterY - l.baseH / 2;
    const r2Bottom = l.row2CenterY + l.baseH / 2 + captionH;

    assert.ok(leadTop >= 90, `lead clears header at ${w}x${h}`);
    assert.ok(r1Top > leadBottom, `row1 clears lead caption at ${w}x${h}`);
    assert.ok(r2Top > r1Bottom, `row2 clears row1 caption at ${w}x${h}`);
    assert.ok(r2Bottom <= h, `row2 fits inside viewport height at ${w}x${h}`);
  }
});
