'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle, Check, ImageOff, X } from 'lucide-react';
import { Badge, Button, EmptyState } from '../../../ui';
import { useDashboardLocale } from '../../../i18n';

function PickerThumb({ id, url }) {
  const [failedUrl, setFailedUrl] = useState(null);
  if (!url || failedUrl === url) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[var(--studio-bg)] text-[var(--studio-warning)]">
        <AlertTriangle className="h-5 w-5" aria-hidden="true" />
      </div>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={url}
      alt={`Gallery #${id}`}
      onError={() => setFailedUrl(url)}
      className="h-full w-full object-cover"
    />
  );
}

export default function ProjectMediaPicker({
  open = false,
  mode = 'single', // 'single' | 'multiple'
  maxSelect = 1,
  gallery = [],
  initialSelectedIds = [],
  isNew = false,
  onApply,
  onClose,
}) {
  const { isRtl, t } = useDashboardLocale();
  const mb = t.builder.mediaBlocks;

  const dialogRef = useRef(null);
  const closeBtnRef = useRef(null);

  const [draftIds, setDraftIds] = useState(() =>
    (Array.isArray(initialSelectedIds) ? initialSelectedIds : [])
      .map((id) => Number(id))
      .filter((id) => Number.isInteger(id) && id >= 1)
  );

  useEffect(() => {
    if (!open) return;

    const previouslyFocused =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 10);

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose?.();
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

    // Capture phase so Escape closes ONLY the picker, not underlying mobile Inspector drawer
    window.addEventListener('keydown', handleKeyDown, true);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown, true);
      if (previouslyFocused && document.contains(previouslyFocused)) {
        previouslyFocused.focus();
      }
    };
  }, [open, onClose]);

  if (!open || typeof document === 'undefined') return null;

  const cap = mode === 'single' ? 1 : Math.max(1, maxSelect);

  const toggleItem = (rawId) => {
    const id = Number(rawId);
    if (mode === 'single') {
      // Preserve nothing extra in single mode: replace single reference
      setDraftIds([id]);
      return;
    }
    setDraftIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= cap) return prev;
      return [...prev, id];
    });
  };

  return createPortal(
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      role="dialog"
      aria-modal="true"
      aria-label={mb.selectProjectMedia}
      onClick={onClose}
      className="fixed inset-0 z-[1100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
    >
      <div
        ref={dialogRef}
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[85dvh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[var(--studio-border-hover)] bg-[var(--studio-surface)] shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-[var(--studio-border)] px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <h3 className="text-sm font-bold text-[var(--studio-text)]">
              {mb.pickerTitle}
            </h3>
            <Badge variant="lime" mono>
              {draftIds.length} / {cap}
            </Badge>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label={mb.closePicker}
            className="studio-focus-ring flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[var(--studio-border-control)] text-[var(--studio-muted)] hover:text-[var(--studio-text)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {isNew ? (
            <EmptyState
              icon={ImageOff}
              title={mb.saveProjectFirst}
              description={mb.saveProjectFirstDesc}
            />
          ) : !gallery.length ? (
            <EmptyState
              icon={ImageOff}
              title={mb.galleryEmpty}
              description={mb.galleryEmptyDesc}
            />
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {gallery.map((item) => {
                const id = Number(item.id);
                const selectedIndex = draftIds.indexOf(id);
                const isSelected = selectedIndex >= 0;
                const disabled =
                  !isSelected && mode === 'multiple' && draftIds.length >= cap;

                return (
                  <button
                    key={id}
                    type="button"
                    disabled={disabled}
                    aria-pressed={isSelected}
                    onClick={() => toggleItem(id)}
                    className={`studio-focus-ring group relative aspect-[4/3] cursor-pointer overflow-hidden rounded-xl border text-start transition-all motion-reduce:transition-none disabled:cursor-not-allowed disabled:opacity-40 ${
                      isSelected
                        ? 'border-[var(--studio-accent)] ring-2 ring-[var(--studio-accent)]/30'
                        : 'border-[var(--studio-border)] hover:border-[var(--studio-border-hover)]'
                    }`}
                  >
                    <PickerThumb id={id} url={item.url} />
                    <span
                      dir="ltr"
                      className="absolute bottom-1.5 start-1.5 rounded bg-black/75 px-1.5 py-0.5 font-mono text-[10px] text-white"
                    >
                      #{id}
                    </span>
                    {isSelected && (
                      <span className="absolute end-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-[var(--studio-accent)] text-[var(--studio-accent-ink)]">
                        {mode === 'multiple' ? (
                          <span className="font-mono text-[10px] font-bold">
                            {selectedIndex + 1}
                          </span>
                        ) : (
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 border-t border-[var(--studio-border)] bg-[var(--studio-surface-input)]/60 px-5 py-3">
          <Button variant="ghost" size="sm" onClick={onClose}>
            {mb.cancel}
          </Button>
          <Button
            variant="primary"
            size="sm"
            disabled={isNew || !gallery.length}
            onClick={() => {
              onApply?.(draftIds);
              onClose?.();
            }}
          >
            {mb.applySelection}
          </Button>
        </div>
      </div>
    </div>,
    document.body
  );
}
