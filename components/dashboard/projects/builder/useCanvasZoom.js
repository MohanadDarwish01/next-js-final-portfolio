'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  computeScaledLayoutSize,
  getReferenceDocumentWidth,
  parseZoomParam,
  resolveEffectiveZoomScale,
} from './shared/canvasZoomUtils';

function readHorizontalPadding(el) {
  if (!el || typeof window === 'undefined') return 0;
  const style = window.getComputedStyle(el);
  const left = Number.parseFloat(style.paddingLeft) || 0;
  const right = Number.parseFloat(style.paddingRight) || 0;
  return left + right;
}

/**
 * Desktop-only Canvas Zoom & measurement hook.
 * Observes the unscaled inner document and available scroll workspace
 * independently without ResizeObserver feedback loops.
 */
export function useCanvasZoom({
  zoomParam = null,
  viewport = 'desktop',
  canvasScrollRef,
  documentRef,
  isVisible = true,
}) {
  const [isDesktop, setIsDesktop] = useState(false);
  const [workspaceSize, setWorkspaceSize] = useState({
    availableWidth: 0,
    clientWidth: 0,
    clientHeight: 0,
  });
  const [unscaledDocSize, setUnscaledDocSize] = useState({
    width: 0,
    height: 0,
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(min-width: 1024px)');
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Observe available workspace dimensions (clientWidth already excludes scrollbar track)
  useEffect(() => {
    const scrollEl = canvasScrollRef?.current;
    if (!scrollEl || !isVisible || typeof ResizeObserver === 'undefined') {
      return undefined;
    }

    const measure = () => {
      const cw = Math.round(scrollEl.clientWidth);
      const ch = Math.round(scrollEl.clientHeight);
      if (cw <= 0) return;
      const padX = readHorizontalPadding(scrollEl);
      const availW = Math.max(0, Math.round(cw - padX));
      setWorkspaceSize((prev) =>
        prev.availableWidth === availW &&
        prev.clientWidth === cw &&
        prev.clientHeight === ch
          ? prev
          : { availableWidth: availW, clientWidth: cw, clientHeight: ch },
      );
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(scrollEl);
    return () => ro.disconnect();
  }, [canvasScrollRef, isVisible]);

  // Observe UNSCALED inner document dimensions (offsetWidth/offsetHeight ignore CSS transform)
  useEffect(() => {
    const docEl = documentRef?.current;
    if (!docEl || !isVisible || typeof ResizeObserver === 'undefined') {
      return undefined;
    }

    const measure = () => {
      const w = Math.round(docEl.offsetWidth);
      const h = Math.round(docEl.offsetHeight);
      if (w <= 0 && h <= 0) return;
      setUnscaledDocSize((prev) =>
        prev.width === w && prev.height === h ? prev : { width: w, height: h },
      );
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(docEl);
    return () => ro.disconnect();
  }, [documentRef, isVisible, viewport]);

  const zoomState = useMemo(() => parseZoomParam(zoomParam), [zoomParam]);
  const targetDocWidth = useMemo(
    () => getReferenceDocumentWidth(viewport),
    [viewport],
  );

  const effectiveScale = useMemo(
    () =>
      resolveEffectiveZoomScale({
        zoomState,
        isDesktop,
        availableWidth: workspaceSize.availableWidth,
        documentWidth: targetDocWidth,
      }),
    [isDesktop, zoomState, workspaceSize.availableWidth, targetDocWidth],
  );

  const isScaled = isDesktop && effectiveScale !== 1;
  const scaledSize = useMemo(
    () =>
      computeScaledLayoutSize({
        unscaledWidth: targetDocWidth,
        unscaledHeight: unscaledDocSize.height,
        scale: effectiveScale,
      }),
    [targetDocWidth, unscaledDocSize.height, effectiveScale],
  );

  return {
    isDesktop,
    zoomState,
    effectiveScale,
    isScaled,
    targetDocWidth,
    workspaceSize,
    unscaledDocSize,
    scaledSize,
  };
}
