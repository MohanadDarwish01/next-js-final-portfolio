export const DRAG_AUTO_SCROLL_DEFAULTS = {
  thresholdPx: 88,
  maxSpeedPxPerSec: 1100,
  maxFrameDtSec: 0.05,
};

/**
 * Checks whether screen-space pointer coordinates fall inside `rect`,
 * ignoring synthetic (0, 0) coordinates emitted at drag termination.
 */
export function isPointerInsideRect(pointerX, pointerY, rect) {
  if (
    !rect ||
    !Number.isFinite(pointerX) ||
    !Number.isFinite(pointerY) ||
    (pointerX === 0 && pointerY === 0)
  ) {
    return false;
  }
  return (
    pointerX >= rect.left &&
    pointerX <= rect.right &&
    pointerY >= rect.top &&
    pointerY <= rect.bottom
  );
}

/**
 * Computes progressive signed scroll velocity (CSS px/sec) along a single axis
 * for a pointer inside [edgeStart, edgeEnd]. Returns 0 when outside the container
 * or inside the central non-scrolling zone.
 */
export function computeEdgeScrollSpeed({
  pointer,
  edgeStart,
  edgeEnd,
  threshold = DRAG_AUTO_SCROLL_DEFAULTS.thresholdPx,
  maxSpeedPerSec = DRAG_AUTO_SCROLL_DEFAULTS.maxSpeedPxPerSec,
}) {
  if (
    !Number.isFinite(pointer) ||
    !Number.isFinite(edgeStart) ||
    !Number.isFinite(edgeEnd) ||
    !Number.isFinite(threshold) ||
    !Number.isFinite(maxSpeedPerSec) ||
    threshold <= 0 ||
    maxSpeedPerSec <= 0 ||
    edgeEnd <= edgeStart
  ) {
    return 0;
  }

  if (pointer < edgeStart || pointer > edgeEnd) {
    return 0;
  }

  const effectiveThreshold = Math.min(threshold, (edgeEnd - edgeStart) / 2);
  if (effectiveThreshold <= 0) return 0;

  const startZoneEnd = edgeStart + effectiveThreshold;
  const endZoneStart = edgeEnd - effectiveThreshold;

  if (pointer < startZoneEnd) {
    const intensity = Math.max(
      0,
      Math.min(1, (startZoneEnd - pointer) / effectiveThreshold),
    );
    if (intensity <= 0) return 0;
    return -(intensity * intensity * maxSpeedPerSec);
  }

  if (pointer > endZoneStart) {
    const intensity = Math.max(
      0,
      Math.min(1, (pointer - endZoneStart) / effectiveThreshold),
    );
    if (intensity <= 0) return 0;
    return intensity * intensity * maxSpeedPerSec;
  }

  return 0;
}

/**
 * Computes time-based { dx, dy } scroll step (in CSS px) for an active drag
 * pointer over a scroll container, clamped to actual scroll boundaries.
 */
export function computeDragAutoScrollStep({
  pointerX,
  pointerY,
  containerRect,
  scrollTop = 0,
  scrollLeft = 0,
  scrollHeight = 0,
  scrollWidth = 0,
  clientHeight = 0,
  clientWidth = 0,
  dtSeconds = 1 / 60,
  horizontal = false,
  threshold = DRAG_AUTO_SCROLL_DEFAULTS.thresholdPx,
  maxSpeedPerSec = DRAG_AUTO_SCROLL_DEFAULTS.maxSpeedPxPerSec,
}) {
  if (!isPointerInsideRect(pointerX, pointerY, containerRect)) {
    return { dx: 0, dy: 0 };
  }

  const safeDt = Number.isFinite(dtSeconds) && dtSeconds > 0
    ? Math.min(DRAG_AUTO_SCROLL_DEFAULTS.maxFrameDtSec, dtSeconds)
    : 1 / 60;

  const maxScrollTop = Math.max(0, scrollHeight - clientHeight);
  let dy = 0;
  if (maxScrollTop > 0) {
    const speedY = computeEdgeScrollSpeed({
      pointer: pointerY,
      edgeStart: containerRect.top,
      edgeEnd: containerRect.bottom,
      threshold,
      maxSpeedPerSec,
    });
    if (speedY < 0 && scrollTop > 0) {
      const step = Math.max(1, Math.round(Math.abs(speedY) * safeDt));
      dy = -Math.min(scrollTop, step);
    } else if (speedY > 0 && scrollTop < maxScrollTop) {
      const step = Math.max(1, Math.round(speedY * safeDt));
      dy = Math.min(maxScrollTop - scrollTop, step);
    }
  }

  let dx = 0;
  if (horizontal) {
    const maxScrollLeft = Math.max(0, scrollWidth - clientWidth);
    if (maxScrollLeft > 0) {
      const speedX = computeEdgeScrollSpeed({
        pointer: pointerX,
        edgeStart: containerRect.left,
        edgeEnd: containerRect.right,
        threshold,
        maxSpeedPerSec,
      });
      if (speedX < 0 && scrollLeft > 0) {
        const step = Math.max(1, Math.round(Math.abs(speedX) * safeDt));
        dx = -Math.min(scrollLeft, step);
      } else if (speedX > 0 && scrollLeft < maxScrollLeft) {
        const step = Math.max(1, Math.round(speedX * safeDt));
        dx = Math.min(maxScrollLeft - scrollLeft, step);
      }
    }
  }

  return { dx, dy };
}

/**
 * Checks whether an HTML5 DataTransfer belongs to an eligible builder drag operation
 * (ignoring external drags and raw file uploads).
 */
export function isEligibleDragDataTransfer(dataTransfer, allowedMimeTypes = []) {
  const types = dataTransfer?.types;
  if (!types || !Array.isArray(allowedMimeTypes) || allowedMimeTypes.length === 0) {
    return false;
  }
  return allowedMimeTypes.some((mime) =>
    typeof types.includes === 'function'
      ? types.includes(mime)
      : Array.from(types).includes(mime),
  );
}

/**
 * Applies scroll delta synchronously to a scroll container.
 */
export function applyScrollDelta(el, dx, dy) {
  if (!el) return;
  if (dy !== 0) {
    el.scrollTop += dy;
  }
  if (dx !== 0) {
    el.scrollLeft += dx;
  }
}
