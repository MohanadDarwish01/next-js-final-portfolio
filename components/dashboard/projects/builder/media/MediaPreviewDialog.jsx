'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ExternalLink, ImageOff, ShieldAlert, X } from 'lucide-react';
import { resolveDashboardMediaUrl } from '@/lib/dashboard/media/dashboardMediaUrl';
import { Badge } from '../../../ui';
import { isSafeMediaUrl } from '../shared/mediaUsageUtils';

export default function MediaPreviewDialog({
  item = null,
  usage = null,
  onClose,
  isRtl = false,
  t,
}) {
  const [failedUrl, setFailedUrl] = useState(null);
  const dialogRef = useRef(null);
  const closeBtnRef = useRef(null);
  const copy = t?.builder?.media || {};

  useEffect(() => {
    if (!item) return;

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

    window.addEventListener('keydown', handleKeyDown, true);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown, true);
      if (previouslyFocused && document.contains(previouslyFocused)) {
        previouslyFocused.focus();
      }
    };
  }, [item, onClose]);

  if (!item || typeof document === 'undefined') return null;

  const isBroken = !item.url || failedUrl === item.url;
  const safeExternal = isSafeMediaUrl(item.url);

  return createPortal(
    <div
      data-dashboard-theme="studio"
      dir={isRtl ? 'rtl' : 'ltr'}
      role="dialog"
      aria-modal="true"
      aria-label={`${copy.previewAriaPrefix || (isRtl ? 'معاينة الوسيط' : 'Preview media')} #${item.id}`}
      onClick={onClose}
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
    >
      <div
        ref={dialogRef}
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[var(--studio-border-hover)] bg-[var(--studio-surface)] shadow-2xl"
      >
        <div className="flex items-center justify-between gap-2 border-b border-[var(--studio-border)] px-5 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <span dir="ltr" className="font-mono text-sm font-bold text-[var(--studio-text)]">
              #{item.id}
            </span>
            <Badge
              variant={
                !usage?.inventoryTrusted
                  ? 'warning'
                  : usage?.isInUse
                    ? 'lime'
                    : 'neutral'
              }
            >
              {!usage?.inventoryTrusted
                ? copy.statusUnknown || (isRtl ? 'غير مؤكد' : 'Unverified')
                : usage?.isInUse
                  ? copy.inUseProject || (isRtl ? 'مستخدم في المشروع' : 'In Use')
                  : copy.statusUnused || (isRtl ? 'غير مستخدم' : 'Unused')}
            </Badge>
            {usage?.isThumbnail && (
              <Badge variant="info">
                {copy.statusCover || (isRtl ? 'غلاف' : 'Cover')}
              </Badge>
            )}
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label={copy.closePreview || (isRtl ? 'إغلاق' : 'Close')}
            className="studio-focus-ring flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[var(--studio-border-control)] text-[var(--studio-muted)] hover:text-[var(--studio-text)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          <div className="flex min-h-[240px] items-center justify-center overflow-hidden rounded-xl border border-[var(--studio-border)] bg-[var(--studio-bg)]">
            {isBroken ? (
              <div className="flex flex-col items-center gap-2 text-xs text-[var(--studio-muted)]">
                <ImageOff className="h-8 w-8 opacity-50" aria-hidden="true" />
                <span>{copy.unableToLoad || (isRtl ? 'تعذر تحميل الصورة' : 'Unable to load image')}</span>
              </div>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={resolveDashboardMediaUrl(item.url)}
                alt={`Media #${item.id}`}
                onError={() => setFailedUrl(item.url)}
                className="max-h-[55vh] w-auto object-contain"
              />
            )}
          </div>

          <div className="space-y-2.5 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-input)] p-3.5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[11px] text-[var(--studio-muted)]">
                {copy.orderLabel || 'Order'}: {item.order ?? '—'}
              </span>
              {safeExternal && (
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--studio-accent)] hover:underline"
                >
                  <span>{copy.openFile || (isRtl ? 'فتح الملف' : 'Open file')}</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              )}
            </div>

            {!usage?.inventoryTrusted && (
              <div className="flex items-start gap-2 rounded-lg border border-[var(--studio-warning-border)] bg-[var(--studio-warning-soft)]/30 p-2 text-[11px] text-[var(--studio-warning)]">
                <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{copy.unverifiedUsageNotice}</span>
              </div>
            )}

            {usage?.hasPersistedRef && !usage?.hasCurrentRef && (
              <p className="rounded-lg border border-[var(--studio-warning-border)] bg-[var(--studio-warning-soft)]/30 p-2 text-[11px] text-[var(--studio-warning)]">
                {copy.persistedProtectionNotice}
              </p>
            )}

            {usage?.referencingBlocks?.length > 0 && (
              <div className="border-t border-[var(--studio-border)] pt-2">
                <p className="mb-1.5 text-[11px] font-semibold text-[var(--studio-text-secondary)]">
                  {copy.referencedByBlocks || (isRtl ? 'الكتل المستخدمة:' : 'Referenced by blocks:')}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {usage.referencingBlocks.map((b) => (
                    <Badge key={b.id} variant="neutral" mono>
                      #{String(b.index + 1).padStart(2, '0')} {b.type}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {usage?.referencingChapters?.length > 0 && (
              <div className="border-t border-[var(--studio-border)] pt-2">
                <p className="mb-1.5 text-[11px] font-semibold text-[var(--studio-text-secondary)]">
                  {copy.referencedByChapters || (isRtl ? 'الفصول التقليدية:' : 'Referenced by chapters:')}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {usage.referencingChapters.map((ch) => (
                    <Badge key={ch.id} variant="neutral" mono>
                      {ch.id}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
