import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CANVAS_ZOOM_PRESETS,
  clampZoomPercent,
  computeAnchoredScroll,
  computeFitToWidthScale,
  computeScaledLayoutSize,
  computeZoomBlockVisibilityScroll,
  formatZoomParam,
  getZoomToolbarState,
  parseZoomParam,
  resolveEffectiveZoomScale,
  stepManualZoom,
} from '../shared/canvasZoomUtils.js';

test('parseZoomParam and formatZoomParam handle defaults, bounds, fit, and invalid values', () => {
  assert.deepEqual(parseZoomParam(undefined), { mode: 'manual', percent: 100 });
  assert.deepEqual(parseZoomParam('abc'), { mode: 'manual', percent: 100 });
  assert.deepEqual(parseZoomParam('0'), { mode: 'manual', percent: 100 });
  assert.deepEqual(parseZoomParam('-50'), { mode: 'manual', percent: 100 });
  assert.deepEqual(parseZoomParam('10'), { mode: 'manual', percent: 25 });
  assert.deepEqual(parseZoomParam('400'), { mode: 'manual', percent: 200 });
  assert.deepEqual(parseZoomParam('fit'), { mode: 'fit', percent: null });
  assert.deepEqual(parseZoomParam('FIT'), { mode: 'fit', percent: null });

  assert.equal(formatZoomParam({ mode: 'manual', percent: 100 }), null);
  assert.equal(formatZoomParam({ mode: 'manual', percent: 75 }), '75');
  assert.equal(formatZoomParam({ mode: 'fit', percent: null }), 'fit');
});

test('clampZoomPercent and stepManualZoom respect 25..200 bounds and 25pp step', () => {
  assert.equal(clampZoomPercent(NaN), 100);
  assert.equal(clampZoomPercent(10), 25);
  assert.equal(clampZoomPercent(250), 200);
  assert.equal(stepManualZoom(1, 1), 125);
  assert.equal(stepManualZoom(1, -1), 75);
  assert.equal(stepManualZoom(0.25, -1), 25);
  assert.equal(stepManualZoom(2, 1), 200);
});

test('computeFitToWidthScale handles fractional scales, min floor, and zero widths', () => {
  assert.equal(computeFitToWidthScale({ availableWidth: 0, documentWidth: 768 }), 1);
  assert.equal(computeFitToWidthScale({ availableWidth: 600, documentWidth: 0 }), 1);
  assert.equal(computeFitToWidthScale({ availableWidth: 100, documentWidth: 1280 }), 0.25);
  assert.equal(computeFitToWidthScale({ availableWidth: 640, documentWidth: 1280 }), 0.5);
  assert.equal(computeFitToWidthScale({ availableWidth: 900, documentWidth: 768 }), 1);
});

test('resolveEffectiveZoomScale bypasses zoom on mobile (< lg)', () => {
  assert.equal(
    resolveEffectiveZoomScale({
      zoomState: { mode: 'manual', percent: 150 },
      isDesktop: false,
      availableWidth: 375,
      documentWidth: 390,
    }),
    1,
  );
  assert.equal(
    resolveEffectiveZoomScale({
      zoomState: { mode: 'manual', percent: 150 },
      isDesktop: true,
    }),
    1.5,
  );
});

test('computeScaledLayoutSize and computeAnchoredScroll compute exact bounds', () => {
  assert.deepEqual(
    computeScaledLayoutSize({ unscaledWidth: 768, unscaledHeight: 1000, scale: 0.5 }),
    { width: 384, height: 500 },
  );

  const anchored = computeAnchoredScroll({
    prevScrollTop: 400,
    prevScrollLeft: 0,
    prevScale: 1,
    nextScale: 0.5,
    anchorOffsetY: 100,
    anchorOffsetX: 0,
    nextContentHeight: 1000,
    nextContentWidth: 640,
    containerHeight: 600,
    containerWidth: 640,
  });
  assert.equal(anchored.top, 150);
  assert.equal(anchored.left, 0);
});

test('computeZoomBlockVisibilityScroll handles visible, out-of-view, oversized, and horizontal overflow', () => {
  const containerRect = { top: 100, bottom: 700, left: 200, right: 1000 };

  // Already comfortably visible -> null (no unnecessary scroll)
  assert.equal(
    computeZoomBlockVisibilityScroll({
      blockRect: { top: 180, bottom: 320, left: 250, right: 950, height: 140, width: 700 },
      containerRect,
      scrollTop: 200,
      scrollLeft: 0,
      scrollHeight: 2000,
      scrollWidth: 800,
      clientHeight: 600,
      clientWidth: 800,
    }),
    null,
  );

  // Pushed below viewport after zoom-in -> scrolls down into view
  const below = computeZoomBlockVisibilityScroll({
    blockRect: { top: 820, bottom: 980, left: 250, right: 950, height: 160, width: 700 },
    containerRect,
    scrollTop: 200,
    scrollLeft: 0,
    scrollHeight: 2400,
    scrollWidth: 800,
    clientHeight: 600,
    clientWidth: 800,
  });
  assert.deepEqual(below, { top: 504, left: 0 });

  // Oversized block already spanning viewport -> null
  assert.equal(
    computeZoomBlockVisibilityScroll({
      blockRect: { top: 50, bottom: 900, left: 250, right: 950, height: 850, width: 700 },
      containerRect,
      scrollTop: 400,
      scrollLeft: 0,
      scrollHeight: 2400,
      scrollWidth: 800,
      clientHeight: 600,
      clientWidth: 800,
    }),
    null,
  );

  // Oversized block completely below viewport -> predictable top anchor
  const oversizedBelow = computeZoomBlockVisibilityScroll({
    blockRect: { top: 900, bottom: 1750, left: 250, right: 950, height: 850, width: 700 },
    containerRect,
    scrollTop: 100,
    scrollLeft: 0,
    scrollHeight: 3000,
    scrollWidth: 800,
    clientHeight: 600,
    clientWidth: 800,
  });
  assert.deepEqual(oversizedBelow, { top: 876, left: 0 });
});

test('getZoomToolbarState and CANVAS_ZOOM_PRESETS handle limits, reset, and fit-to-manual transitions', () => {
  assert.deepEqual(CANVAS_ZOOM_PRESETS, [25, 50, 75, 100, 125, 150, 175, 200]);

  assert.deepEqual(
    getZoomToolbarState({
      zoomState: { mode: 'manual', percent: 100 },
      effectiveScale: 1,
    }),
    {
      isFit: false,
      displayPercent: 100,
      canZoomOut: true,
      canZoomIn: true,
      canReset: false,
      isDefault: true,
      selectedPreset: '100',
    },
  );

  assert.deepEqual(
    getZoomToolbarState({
      zoomState: { mode: 'manual', percent: 25 },
      effectiveScale: 0.25,
    }),
    {
      isFit: false,
      displayPercent: 25,
      canZoomOut: false,
      canZoomIn: true,
      canReset: true,
      isDefault: false,
      selectedPreset: '25',
    },
  );

  assert.deepEqual(
    getZoomToolbarState({
      zoomState: { mode: 'manual', percent: 200 },
      effectiveScale: 2,
    }),
    {
      isFit: false,
      displayPercent: 200,
      canZoomOut: true,
      canZoomIn: false,
      canReset: true,
      isDefault: false,
      selectedPreset: '200',
    },
  );

  const fitState = getZoomToolbarState({
    zoomState: { mode: 'fit', percent: null },
    effectiveScale: 0.8342,
  });
  assert.deepEqual(fitState, {
    isFit: true,
    displayPercent: 83,
    canZoomOut: true,
    canZoomIn: true,
    canReset: true,
    isDefault: false,
    selectedPreset: null,
  });
  assert.equal(stepManualZoom(0.8342, -1), 58);
  assert.equal(stepManualZoom(0.8342, 1), 108);
});
