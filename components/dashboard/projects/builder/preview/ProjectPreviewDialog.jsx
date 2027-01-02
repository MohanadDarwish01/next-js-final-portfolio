'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import ProjectPreviewToolbar from './ProjectPreviewToolbar';
import ProjectPreviewDocument from './ProjectPreviewDocument';
import { resolveLocalizedText } from '../shared/previewUtils';

export default function ProjectPreviewDialog({
  open = false,
  inline = false,
  isNew = false,
  state,
  bilingualTags,
  bilingualMetrics,
  coverUrl = null,
  mediaById = new Map(),
  isDirty = false,
  initialLang = 'en',
  initialViewport = 'desktop',
  isRtl = false,
  onClose,
  t,
}) {
  const [previewLang, setPreviewLang] = useState(initialLang);
  const [viewport, setViewport] = useState(initialViewport);
  const [loadedEmbedPreviews, setLoadedEmbedPreviews] = useState({});
  const closeButtonRef = useRef(null);
  const dialogRef = useRef(null);
  const scrollContainerRef = useRef(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open || inline) return;

    const previouslyFocused =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const timer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 10);

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (document.fullscreenElement) {
          return;
        }
        e.preventDefault();
        e.stopPropagation();
        onCloseRef.current?.();
        return;
      }

      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])'
        );
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === first) {
            e.preventDefault();
            last.focus();
          }
        } else if (document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown, true);
      if (previouslyFocused && document.contains(previouslyFocused)) {
        previouslyFocused.focus();
      }
    };
  }, [open, inline]);

  if (!open || (!inline && typeof document === 'undefined')) return null;

  const title = resolveLocalizedText(state?.title, previewLang);

  const previewContent = (
    <>
      <ProjectPreviewToolbar
        title={title}
        isNew={isNew}
        isDirty={isDirty}
        previewLang={previewLang}
        onPreviewLangChange={setPreviewLang}
        viewport={viewport}
        onViewportChange={setViewport}
        onClose={() => onCloseRef.current?.()}
        closeButtonRef={closeButtonRef}
        isRtl={isRtl}
        t={t}
      />

      <div
        ref={scrollContainerRef}
        className="min-h-0 flex-1 overflow-x-auto overflow-y-auto overscroll-y-contain px-4 py-6 sm:px-6 sm:py-8 mb-[180px] lg:mb-0"
      >
        <ProjectPreviewDocument
          state={state}
          bilingualTags={bilingualTags}
          bilingualMetrics={bilingualMetrics}
          coverUrl={coverUrl}
          mediaById={mediaById}
          previewLang={previewLang}
          viewport={viewport}
          isRtl={isRtl}
          scrollContainerRef={scrollContainerRef}
          loadedEmbedPreviews={loadedEmbedPreviews}
          onLoadEmbedPreview={(blockId, previewUrl) =>
            setLoadedEmbedPreviews((prev) => ({ ...prev, [blockId]: previewUrl }))
          }
          onUnloadEmbedPreview={(blockId) =>
            setLoadedEmbedPreviews((prev) => {
              if (!prev[blockId]) return prev;
              const next = { ...prev };
              delete next[blockId];
              return next;
            })
          }
        />
      </div>
    </>
  );

  if (inline) {
    return (
      <div
        data-dashboard-theme="studio"
        dir={isRtl ? 'rtl' : 'ltr'}
        className="flex min-h-0 flex-1 flex-col bg-[var(--studio-bg)] lg:hidden"
      >
        {previewContent}
      </div>
    );
  }

  return createPortal(
    <div
      data-dashboard-theme="studio"
      dir={isRtl ? 'rtl' : 'ltr'}
      role="dialog"
      aria-modal="true"
      aria-label={
        t?.builder?.preview?.title || (isRtl ? 'معاينة المشروع' : 'Project Preview')
      }
      ref={dialogRef}
      className="fixed inset-0 z-[1000] flex flex-col bg-[var(--studio-bg)]"
    >
      {previewContent}
    </div>,
    document.body
  );
}
