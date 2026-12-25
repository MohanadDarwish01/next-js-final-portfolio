'use client';

import { useEffect, useRef } from 'react';
import { AlertTriangle, Loader2, Trash2, X } from 'lucide-react';
import { useDashboardLocale } from './i18n';

const MODAL_COPY = {
  en: {
    badge: 'CONFIRM DELETION',
    titlePrefix: 'Delete',
    messagePrefix: 'Are you sure you want to delete',
    defaultWarning:
      'This action cannot be undone and any associated media or records will be permanently cleaned up.',
    cancel: 'Cancel',
    confirm: 'Delete',
    deleting: 'Deleting...',
    closeAria: 'Close modal',
  },
  ar: {
    badge: 'تأكيد الحذف',
    titlePrefix: 'حذف',
    messagePrefix: 'هل أنت متأكد من حذف',
    defaultWarning:
      'لا يمكن التراجع عن هذا الإجراء، وسيتم تنظيف أي ملفات أو سجلات مرتبطة بشكل نهائي.',
    cancel: 'إلغاء',
    confirm: 'حذف نهائي',
    deleting: 'جارٍ الحذف...',
    closeAria: 'إغلاق النافذة',
  },
};

export default function ConfirmDeleteModal({
  open = false,
  entityType = 'Item',
  itemName = '',
  warningNote = null,
  isPending = false,
  error = null,
  onClose,
  onConfirm,
}) {
  const { lang, isRtl } = useDashboardLocale();
  const copy = MODAL_COPY[lang] || MODAL_COPY.en;

  const dialogRef = useRef(null);
  const cancelBtnRef = useRef(null);

  // Focus cancel button on open, lock scroll, handle Escape & Tab focus trap
  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Focus safe Cancel button by default
    const focusTimer = window.setTimeout(() => {
      cancelBtnRef.current?.focus();
    }, 10);

    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !isPending) {
        e.preventDefault();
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

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, isPending, onClose]);

  if (!open) return null;

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-delete-title"
      onClick={() => {
        if (!isPending) onClose?.();
      }}
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
    >
      <div
        ref={dialogRef}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md overflow-hidden rounded-3xl border border-white/12 bg-[#11130e] p-6 text-start shadow-[0_32px_90px_-20px_rgba(0,0,0,0.95)]"
      >
        {/* Subtle top danger/lime hairline */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-rose-400/70 to-transparent"
        />

        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-rose-500/35 bg-rose-500/12 text-rose-400">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <span className="block font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-rose-300/90">
                {copy.badge}
              </span>
              <h2
                id="confirm-delete-title"
                className="mt-0.5 text-base font-black text-white"
              >
                {copy.titlePrefix} {entityType}
              </h2>
            </div>
          </div>

          <button
            type="button"
            disabled={isPending}
            onClick={onClose}
            aria-label={copy.closeAria}
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-[#0a0b09] text-zinc-400 transition hover:border-white/25 hover:text-white disabled:opacity-40"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="mt-4 space-y-3">
          <p className="text-sm leading-relaxed text-zinc-300">
            {copy.messagePrefix}{' '}
            {itemName ? (
              <strong className="font-semibold text-white">
                &ldquo;{itemName}&rdquo;
              </strong>
            ) : (
              <strong className="font-semibold text-white">{entityType}</strong>
            )}
            ?
          </p>

          <div className="rounded-2xl border border-rose-500/20 bg-[#0a0b09]/90 px-3.5 py-2.5 text-xs leading-relaxed text-zinc-400">
            {warningNote || copy.defaultWarning}
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-rose-500/40 bg-rose-500/15 px-3.5 py-2.5 text-xs font-medium text-rose-200"
            >
              {error}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            ref={cancelBtnRef}
            type="button"
            disabled={isPending}
            onClick={onClose}
            className="cursor-pointer rounded-xl border border-white/12 bg-[#0a0b09] px-4 py-2 text-xs font-semibold text-zinc-200 transition hover:border-white/30 hover:text-white disabled:opacity-40"
          >
            {copy.cancel}
          </button>

          <button
            type="button"
            disabled={isPending}
            onClick={onConfirm}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-rose-400/50 bg-rose-500 px-4 py-2 text-xs font-bold text-white shadow-[0_0_24px_-6px_rgba(244,63,94,0.75)] transition hover:bg-rose-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isPending ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Trash2 className="h-3.5 w-3.5" />
            )}
            <span>{isPending ? copy.deleting : copy.confirm}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
