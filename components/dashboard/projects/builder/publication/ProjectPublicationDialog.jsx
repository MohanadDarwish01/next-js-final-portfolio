'use client';

import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle, CheckCircle2, X } from 'lucide-react';
import { Button } from '../../../ui';

export default function ProjectPublicationDialog({
  open = false,
  mode = 'publish', // 'publish' | 'unpublish'
  projectTitle = '',
  hasUnsavedChanges = false,
  isPending = false,
  isRtl = false,
  onConfirm,
  onClose,
  t,
}) {
  const dialogRef = useRef(null);
  const cancelRef = useRef(null);
  const onCloseRef = useRef(onClose);
  const isPendingRef = useRef(isPending);

  useEffect(() => {
    onCloseRef.current = onClose;
    isPendingRef.current = isPending;
  }, [onClose, isPending]);

  useEffect(() => {
    if (!open) return;

    const previouslyFocused =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const timer = window.setTimeout(() => {
      cancelRef.current?.focus();
    }, 10);

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (!isPendingRef.current) {
          e.preventDefault();
          e.stopPropagation();
          onCloseRef.current?.();
        }
        return;
      }

      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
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
      } else {
        const fallback = document.querySelector('[data-builder-primary-action]');
        if (fallback instanceof HTMLElement) {
          fallback.focus();
        }
      }
    };
  }, [open]);

  if (!open || typeof document === 'undefined') return null;

  const copy = t?.builder?.publication?.dialog || {};
  const isPublish = mode === 'publish';

  const title = isPublish ? copy.publishTitle : copy.unpublishTitle;
  const description = isPublish ? copy.publishDesc : copy.unpublishDesc;

  return createPortal(
    <div
      data-dashboard-theme="studio"
      dir={isRtl ? 'rtl' : 'ltr'}
      role="dialog"
      aria-modal="true"
      aria-labelledby="pub-dialog-title"
      onClick={() => {
        if (!isPending) onClose?.();
      }}
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
    >
      <div
        ref={dialogRef}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md overflow-hidden rounded-2xl border border-[var(--studio-border-hover)] bg-[var(--studio-surface)] shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-[var(--studio-border)] px-5 py-4">
          <div className="flex min-w-0 items-center gap-3">
            <span
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
                isPublish
                  ? 'border-[var(--studio-success-border)] bg-[var(--studio-success-soft)] text-[var(--studio-success)]'
                  : 'border-[var(--studio-warning-border)] bg-[var(--studio-warning-soft)] text-[var(--studio-warning)]'
              }`}
            >
              {isPublish ? (
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              ) : (
                <AlertTriangle className="h-4 w-4" aria-hidden="true" />
              )}
            </span>
            <div className="min-w-0">
              <h2
                id="pub-dialog-title"
                className="text-sm font-bold text-[var(--studio-text)]"
              >
                {title}
              </h2>
              {projectTitle && (
                <p className="mt-0.5 truncate text-xs text-[var(--studio-muted)]">
                  {projectTitle}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            disabled={isPending}
            onClick={onClose}
            aria-label={copy.closeAria}
            className="studio-focus-ring flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[var(--studio-border-control)] text-[var(--studio-muted)] hover:text-[var(--studio-text)] disabled:opacity-40"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-3 px-5 py-4 text-xs leading-relaxed text-[var(--studio-text-secondary)]">
          <p>{description}</p>
          {hasUnsavedChanges && (
            <p className="rounded-lg border border-[var(--studio-warning-border)] bg-[var(--studio-warning-soft)]/30 px-3 py-2 text-[var(--studio-warning)]">
              {copy.unsavedNote}
            </p>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-[var(--studio-border)] bg-[var(--studio-surface-input)]/60 px-5 py-3">
          <Button
            ref={cancelRef}
            type="button"
            variant="ghost"
            size="sm"
            disabled={isPending}
            onClick={onClose}
          >
            {copy.cancel}
          </Button>
          <Button
            type="button"
            variant={isPublish ? 'primary' : 'secondary'}
            size="sm"
            loading={isPending}
            onClick={onConfirm}
          >
            {isPublish ? copy.confirmPublish : copy.confirmUnpublish}
          </Button>
        </div>
      </div>
    </div>,
    document.body
  );
}
