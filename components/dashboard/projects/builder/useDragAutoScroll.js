'use client';

import { useEffect, useRef } from 'react';
import {
  DRAG_AUTO_SCROLL_DEFAULTS,
  applyScrollDelta,
  computeDragAutoScrollStep,
  isEligibleDragDataTransfer,
  isPointerInsideRect,
} from './shared/dragAutoScrollUtils';

/**
 * Reusable time-based rAF edge auto-scroll hook for native HTML5 drag-and-drop.
 * Captures document-level `dragover` coordinates so nested child handlers,
 * container padding, and gaps never starve edge scrolling, while strictly
 * scoping `preventDefault()` and scrolling to eligible MIME types inside `containerRef`.
 */
export function useDragAutoScroll({
  containerRef,
  enabled = true,
  allowedMimeTypes = [],
  horizontal = false,
  threshold = DRAG_AUTO_SCROLL_DEFAULTS.thresholdPx,
  maxSpeedPerSec = DRAG_AUTO_SCROLL_DEFAULTS.maxSpeedPxPerSec,
}) {
  const pointerRef = useRef(null);
  const rafIdRef = useRef(null);
  const lastTimestampRef = useRef(null);
  const enabledRef = useRef(enabled);

  useEffect(() => {
    enabledRef.current = enabled;
  }, [enabled]);

  useEffect(() => {
    const stop = () => {
      pointerRef.current = null;
      lastTimestampRef.current = null;
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };

    if (!enabled) {
      stop();
      return undefined;
    }

    const stepLoop = (timestamp) => {
      rafIdRef.current = null;
      const el = containerRef?.current;
      if (!enabledRef.current || !pointerRef.current || !el) {
        stop();
        return;
      }

      const prevTs = lastTimestampRef.current;
      lastTimestampRef.current = timestamp;
      const dtSeconds = prevTs != null ? (timestamp - prevTs) / 1000 : 1 / 60;

      const { dx, dy } = computeDragAutoScrollStep({
        pointerX: pointerRef.current.x,
        pointerY: pointerRef.current.y,
        containerRect: el.getBoundingClientRect(),
        scrollTop: el.scrollTop,
        scrollLeft: el.scrollLeft,
        scrollHeight: el.scrollHeight,
        scrollWidth: el.scrollWidth,
        clientHeight: el.clientHeight,
        clientWidth: el.clientWidth,
        dtSeconds,
        horizontal,
        threshold,
        maxSpeedPerSec,
      });

      if (dx !== 0 || dy !== 0) {
        applyScrollDelta(el, dx, dy);
        if (enabledRef.current && pointerRef.current) {
          rafIdRef.current = window.requestAnimationFrame(stepLoop);
        }
      } else {
        lastTimestampRef.current = null;
      }
    };

    const handleDragOver = (e) => {
      if (!enabledRef.current) {
        stop();
        return;
      }

      const el = containerRef?.current;
      if (!el) {
        stop();
        return;
      }

      if (!isEligibleDragDataTransfer(e.dataTransfer, allowedMimeTypes)) {
        return;
      }

      const rect = el.getBoundingClientRect();
      if (!isPointerInsideRect(e.clientX, e.clientY, rect)) {
        stop();
        return;
      }

      // Ensure native HTML5 DnD keeps firing dragover over container padding/gaps
      e.preventDefault();
      pointerRef.current = { x: e.clientX, y: e.clientY };

      if (rafIdRef.current === null) {
        const { dx, dy } = computeDragAutoScrollStep({
          pointerX: e.clientX,
          pointerY: e.clientY,
          containerRect: rect,
          scrollTop: el.scrollTop,
          scrollLeft: el.scrollLeft,
          scrollHeight: el.scrollHeight,
          scrollWidth: el.scrollWidth,
          clientHeight: el.clientHeight,
          clientWidth: el.clientWidth,
          dtSeconds: 1 / 60,
          horizontal,
          threshold,
          maxSpeedPerSec,
        });
        if (dx !== 0 || dy !== 0) {
          lastTimestampRef.current = null;
          rafIdRef.current = window.requestAnimationFrame(stepLoop);
        }
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        stop();
      }
    };

    document.addEventListener('dragover', handleDragOver, true);
    window.addEventListener('dragend', stop, true);
    window.addEventListener('drop', stop, true);
    window.addEventListener('blur', stop);
    window.addEventListener('keydown', handleKeyDown, true);

    return () => {
      stop();
      document.removeEventListener('dragover', handleDragOver, true);
      window.removeEventListener('dragend', stop, true);
      window.removeEventListener('drop', stop, true);
      window.removeEventListener('blur', stop);
      window.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [allowedMimeTypes, containerRef, enabled, horizontal, maxSpeedPerSec, threshold]);
}
