export const CANVAS_ZOOM_LIMITS = {
  minPercent: 25,
  maxPercent: 200,
  defaultPercent: 100,
  stepPercent: 25,
  fitMinScale: 0.25,
  fitMaxScale: 1.0,
};

export const CANVAS_ZOOM_PRESETS = [25, 50, 75, 100, 125, 150, 175, 200];

/**
 * Reference logical CSS widths used when computing Fit to Width or scaling
 * the simulated document on desktop (>= lg).
 */
export const CANVAS_REFERENCE_WIDTHS = {
  desktop: 1280,
  tablet: 768,
  mobile: 390,
};

const STRICT_INT_RE = /^\d+$/;

/**
 * Clamps a numeric zoom percentage into [25, 200].
 * Returns defaultPercent (100) for non-finite, zero, or negative inputs.
 */
export function clampZoomPercent(value) {
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) {
    return CANVAS_ZOOM_LIMITS.defaultPercent;
  }
  return Math.max(
    CANVAS_ZOOM_LIMITS.minPercent,
    Math.min(CANVAS_ZOOM_LIMITS.maxPercent, Math.round(num)),
  );
}

/**
 * Strictly parses a raw URL `?zoom=` value into { mode, percent }.
 * - omitted / empty / invalid -> { mode: 'manual', percent: 100 }
 * - 'fit' (case-insensitive)  -> { mode: 'fit', percent: null }
 * - integer string            -> { mode: 'manual', percent: clamped [25..200] }
 */
export function parseZoomParam(raw) {
  if (raw === null || raw === undefined) {
    return { mode: 'manual', percent: CANVAS_ZOOM_LIMITS.defaultPercent };
  }
  const normalized = String(raw).trim().toLowerCase();
  if (!normalized) {
    return { mode: 'manual', percent: CANVAS_ZOOM_LIMITS.defaultPercent };
  }
  if (normalized === 'fit') {
    return { mode: 'fit', percent: null };
  }
  if (STRICT_INT_RE.test(normalized)) {
    const parsed = Number.parseInt(normalized, 10);
    if (parsed > 0) {
      return { mode: 'manual', percent: clampZoomPercent(parsed) };
    }
  }
  return { mode: 'manual', percent: CANVAS_ZOOM_LIMITS.defaultPercent };
}

/**
 * Formats a zoom state back into its canonical URL query value.
 * Returns null when equal to the default (100% manual) so it is omitted from URLs.
 */
export function formatZoomParam(zoomState) {
  if (!zoomState || typeof zoomState !== 'object') return null;
  if (zoomState.mode === 'fit') return 'fit';
  const clamped = clampZoomPercent(zoomState.percent);
  return clamped === CANVAS_ZOOM_LIMITS.defaultPercent ? null : String(clamped);
}

/**
 * Steps manual zoom up (+1) or down (-1) by stepPercent (25pp), clamped to [25, 200].
 */
export function stepManualZoom(currentScale, direction) {
  const currentPercent =
    Number.isFinite(currentScale) && currentScale > 0
      ? Math.round(currentScale * 100)
      : CANVAS_ZOOM_LIMITS.defaultPercent;
  const delta =
    direction >= 0
      ? CANVAS_ZOOM_LIMITS.stepPercent
      : -CANVAS_ZOOM_LIMITS.stepPercent;
  return Math.max(
    CANVAS_ZOOM_LIMITS.minPercent,
    Math.min(CANVAS_ZOOM_LIMITS.maxPercent, currentPercent + delta),
  );
}

/**
 * Resolves the unscaled logical document width for the active simulated viewport.
 */
export function getReferenceDocumentWidth(viewport) {
  return CANVAS_REFERENCE_WIDTHS[viewport] || CANVAS_REFERENCE_WIDTHS.desktop;
}

/**
 * Computes Fit-to-Width fractional scale from available workspace width
 * (canvasScrollRef.clientWidth minus horizontal padding) and document width.
 * Safe against zero, negative, or non-finite inputs.
 */
export function computeFitToWidthScale({
  availableWidth,
  documentWidth,
  minScale = CANVAS_ZOOM_LIMITS.fitMinScale,
  maxScale = CANVAS_ZOOM_LIMITS.fitMaxScale,
}) {
  const avail = Number(availableWidth);
  const docW = Number(documentWidth);
  if (
    !Number.isFinite(avail) ||
    !Number.isFinite(docW) ||
    avail <= 0 ||
    docW <= 0
  ) {
    return 1;
  }
  const raw = avail / docW;
  if (!Number.isFinite(raw) || raw <= 0) return 1;
  const clamped = Math.max(minScale, Math.min(maxScale, raw));
  // Round to 4 decimals to prevent subpixel observer jitter
  return Math.round(clamped * 10000) / 10000;
}

/**
 * Resolves the effective visual scale for the current viewport and breakpoint.
 * Below desktop (< 1024px), always returns 1 without discarding desktop preference.
 */
export function resolveEffectiveZoomScale({
  zoomState,
  isDesktop = true,
  availableWidth = 0,
  documentWidth = 0,
}) {
  if (!isDesktop) return 1;
  if (!zoomState || typeof zoomState !== 'object') return 1;

  if (zoomState.mode === 'fit') {
    return computeFitToWidthScale({ availableWidth, documentWidth });
  }

  const percent = clampZoomPercent(zoomState.percent);
  return percent / 100;
}

/**
 * Computes outer layout wrapper dimensions in CSS pixels from unscaled dimensions
 * and effective visual scale.
 */
export function computeScaledLayoutSize({ unscaledWidth, unscaledHeight, scale }) {
  const w = Number(unscaledWidth);
  const h = Number(unscaledHeight);
  const s = Number.isFinite(scale) && scale > 0 ? scale : 1;

  return {
    width: Number.isFinite(w) && w > 0 ? Math.ceil(w * s) : 0,
    height: Number.isFinite(h) && h > 0 ? Math.ceil(h * s) : 0,
  };
}

/**
 * Deterministic scroll anchoring when transitioning from prevScale to nextScale.
 * Preserves an anchor point's visual offset relative to the scroll container
 * and clamps the result to valid [0, maxScroll] bounds.
 */
export function computeAnchoredScroll({
  prevScrollTop = 0,
  prevScrollLeft = 0,
  prevScale = 1,
  nextScale = 1,
  anchorOffsetY = 0,
  anchorOffsetX = 0,
  nextContentHeight = 0,
  nextContentWidth = 0,
  containerHeight = 0,
  containerWidth = 0,
}) {
  const safePrev = Number.isFinite(prevScale) && prevScale > 0 ? prevScale : 1;
  const safeNext = Number.isFinite(nextScale) && nextScale > 0 ? nextScale : 1;
  const ratio = safeNext / safePrev;

  const docY = prevScrollTop + anchorOffsetY;
  const docX = prevScrollLeft + anchorOffsetX;

  const rawTop = docY * ratio - anchorOffsetY;
  const rawLeft = docX * ratio - anchorOffsetX;

  const maxScrollTop = Math.max(0, nextContentHeight - containerHeight);
  const maxScrollLeft = Math.max(0, nextContentWidth - containerWidth);

  return {
    top: Math.max(0, Math.min(maxScrollTop, Math.round(rawTop))),
    left: Math.max(0, Math.min(maxScrollLeft, Math.round(rawLeft))),
  };
}

/**
 * Computes scroll adjustment for a selected block after zoom changes using
 * actual post-scale DOM measurements (`blockRect`, `containerRect`, `scrollTop`, etc.).
 *
 * Returns `null` when the block (or an oversized block's visible span) is already
 * comfortably within the container viewport so no unnecessary scroll occurs.
 */
export function computeZoomBlockVisibilityScroll({
  blockRect,
  containerRect,
  scrollTop = 0,
  scrollLeft = 0,
  scrollHeight = 0,
  scrollWidth = 0,
  clientHeight = 0,
  clientWidth = 0,
  padding = 24,
}) {
  if (!blockRect || !containerRect || clientHeight <= 0 || clientWidth <= 0) {
    return null;
  }

  const maxScrollTop = Math.max(0, scrollHeight - clientHeight);
  const maxScrollLeft = Math.max(0, scrollWidth - clientWidth);
  const safePadY = Math.min(padding, Math.floor(clientHeight / 4));
  const safePadX = Math.min(padding, Math.floor(clientWidth / 4));

  const blockTop = scrollTop + (blockRect.top - containerRect.top);
  const blockBottom = blockTop + blockRect.height;
  const blockLeft = scrollLeft + (blockRect.left - containerRect.left);
  const blockRight = blockLeft + blockRect.width;

  const viewTop = scrollTop;
  const viewBottom = scrollTop + clientHeight;
  const viewLeft = scrollLeft;
  const viewRight = scrollLeft + clientWidth;

  let nextTop = null;
  const isOversizedY = blockRect.height > clientHeight - safePadY * 2;

  if (isOversizedY) {
    const spansViewport =
      blockTop <= viewTop + safePadY && blockBottom >= viewBottom - safePadY;
    if (!spansViewport) {
      nextTop = blockTop - safePadY;
    }
  } else {
    const isAbove = blockRect.top < containerRect.top + safePadY;
    const isBelow = blockRect.bottom > containerRect.bottom - safePadY;
    if (isAbove) {
      nextTop = blockTop - safePadY;
    } else if (isBelow) {
      nextTop = blockBottom - clientHeight + safePadY;
    }
  }

  let nextLeft = null;
  const isOversizedX = blockRect.width > clientWidth - safePadX * 2;

  if (isOversizedX) {
    const spansViewportX =
      blockLeft <= viewLeft + safePadX && blockRight >= viewRight - safePadX;
    if (!spansViewportX) {
      nextLeft = blockLeft - safePadX;
    }
  } else {
    const isLeftOut = blockRect.left < containerRect.left + safePadX;
    const isRightOut = blockRect.right > containerRect.right - safePadX;
    if (isLeftOut) {
      nextLeft = blockLeft - safePadX;
    } else if (isRightOut) {
      nextLeft = blockRight - clientWidth + safePadX;
    }
  }

  if (nextTop === null && nextLeft === null) {
    return null;
  }

  const clampedTop =
    nextTop === null
      ? Math.round(scrollTop)
      : Math.max(0, Math.min(maxScrollTop, Math.round(nextTop)));
  const clampedLeft =
    nextLeft === null
      ? Math.round(scrollLeft)
      : Math.max(0, Math.min(maxScrollLeft, Math.round(nextLeft)));

  if (
    clampedTop === Math.round(scrollTop) &&
    clampedLeft === Math.round(scrollLeft)
  ) {
    return null;
  }

  return { top: clampedTop, left: clampedLeft };
}

/**
 * Derives UI control state for CanvasZoomToolbar from the authoritative
 * zoomState and effectiveScale.
 */
export function getZoomToolbarState({ zoomState, effectiveScale = 1 } = {}) {
  const isFit = zoomState?.mode === 'fit';
  const safeScale =
    Number.isFinite(effectiveScale) && effectiveScale > 0 ? effectiveScale : 1;
  const displayPercent = Math.round(safeScale * 100);
  const canZoomOut = displayPercent > CANVAS_ZOOM_LIMITS.minPercent;
  const canZoomIn = displayPercent < CANVAS_ZOOM_LIMITS.maxPercent;
  const isDefault = !isFit && displayPercent === CANVAS_ZOOM_LIMITS.defaultPercent;
  const canReset = !isDefault;
  const selectedPreset = isFit
    ? null
    : String(clampZoomPercent(zoomState?.percent ?? CANVAS_ZOOM_LIMITS.defaultPercent));

  return {
    isFit,
    displayPercent,
    canZoomOut,
    canZoomIn,
    canReset,
    isDefault,
    selectedPreset,
  };
}
