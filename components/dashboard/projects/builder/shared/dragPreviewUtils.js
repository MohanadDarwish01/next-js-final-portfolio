/**
 * Attaches a 1x1 transparent drag image via HTML5 `dataTransfer.setDragImage`
 * so the browser neither shows a floating preview card nor falls back to
 * snapshotting an oversized block, and returns a cleanup callback.
 */
export function attachTransparentDragPreview(dataTransfer) {
  if (
    !dataTransfer ||
    typeof dataTransfer.setDragImage !== 'function' ||
    typeof document === 'undefined' ||
    !document.body
  ) {
    return () => {};
  }

  const el = document.createElement('div');
  el.setAttribute('aria-hidden', 'true');
  el.style.position = 'fixed';
  el.style.top = '-9999px';
  el.style.left = '-9999px';
  el.style.width = '1px';
  el.style.height = '1px';
  el.style.opacity = '0';
  el.style.pointerEvents = 'none';
  document.body.appendChild(el);

  try {
    dataTransfer.setDragImage(el, 0, 0);
  } catch {
    // Ignore browsers that disallow setDragImage in synthetic contexts
  }

  let cleaned = false;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    if (el.parentNode) {
      el.parentNode.removeChild(el);
    }
  };

  if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
    window.requestAnimationFrame(() => cleanup());
  }

  return cleanup;
}
