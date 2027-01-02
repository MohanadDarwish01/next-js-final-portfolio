'use client';

import { useState } from 'react';
import { ImageOff, RotateCcw, ShieldAlert, Upload } from 'lucide-react';
import { resolveDashboardMediaUrl } from '@/lib/dashboard/media/dashboardMediaUrl';
import { Badge, Button } from '../../../ui';

export default function CoverThumbnailSection({
  thumbnailPreview = null,
  thumbnailFile = null,
  coverReplacementBlocked = false,
  onSelectFile,
  onClearPendingFile,
  error = null,
  disabled = false,
  isRtl = false,
  t,
}) {
  const [failedUrl, setFailedUrl] = useState(null);
  const copy = t?.builder?.media || {};
  const resolvedPreview = resolveDashboardMediaUrl(thumbnailPreview);

  const showImage = Boolean(resolvedPreview) && failedUrl !== resolvedPreview;
  const inputDisabled = disabled || coverReplacementBlocked;

  return (
    <div className="space-y-3 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-input)] p-3.5">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--studio-muted)] rtl:font-sans rtl:tracking-normal">
          {copy.coverTitle || (isRtl ? 'صورة الغلاف (Cover)' : 'Cover Thumbnail')}
        </span>
        {thumbnailFile && (
          <Badge variant="warning" dot>
            {copy.pendingSave || (isRtl ? 'بانتظار الحفظ' : 'Pending save')}
          </Badge>
        )}
      </div>

      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg border border-[var(--studio-border)] bg-[var(--studio-bg)]">
        {showImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={resolvedPreview}
            alt={copy.coverAlt || (isRtl ? 'معاينة الغلاف' : 'Cover preview')}
            onError={() => setFailedUrl(resolvedPreview)}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 text-xs text-[var(--studio-muted)]">
            <ImageOff className="h-6 w-6 opacity-50" aria-hidden="true" />
            <span>{copy.noCover || (isRtl ? 'لا توجد صورة غلاف' : 'No cover image')}</span>
          </div>
        )}
      </div>

      {coverReplacementBlocked && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-[var(--studio-warning-border)] bg-[var(--studio-warning-soft)]/40 p-2.5 text-[11px] text-[var(--studio-warning)]"
        >
          <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{copy.coverReferencedWarning}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <label
          className={`studio-focus-ring inline-flex h-8 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[var(--studio-border-control)] bg-[var(--studio-surface-elevated)] px-3 text-xs font-semibold text-[var(--studio-text)] transition-colors hover:border-[var(--studio-border-strong)] hover:text-[var(--studio-accent)] ${
            inputDisabled ? 'pointer-events-none opacity-50' : ''
          }`}
        >
          <Upload className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">
            {thumbnailFile
              ? thumbnailFile.name
              : thumbnailPreview
                ? copy.replaceCover || (isRtl ? 'استبدال الغلاف' : 'Replace Cover')
                : copy.chooseCover || (isRtl ? 'اختيار غلاف' : 'Choose Cover')}
          </span>
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            disabled={inputDisabled}
            onChange={(e) => {
              onSelectFile?.(e);
              e.target.value = '';
            }}
            className="sr-only"
          />
        </label>

        {thumbnailFile && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            leftIcon={RotateCcw}
            disabled={disabled}
            onClick={() => onClearPendingFile?.()}
          >
            {copy.discardPending || (isRtl ? 'إلغاء' : 'Clear')}
          </Button>
        )}
      </div>

      {error && (
        <p role="alert" className="text-xs font-medium text-[var(--studio-danger)]">
          {error}
        </p>
      )}

      <p className="text-[10px] text-[var(--studio-muted)]">
        {copy.coverHint ||
          (isRtl
            ? 'JPG أو PNG أو WebP بحد أقصى 5 ميجابايت (SVG غير مدعوم). يُحفظ الغلاف عند حفظ المشروع.'
            : 'JPG, PNG, or WebP up to 5 MB (no SVG). Saved when you save the project.')}
      </p>
    </div>
  );
}
