'use client';

import { useRef, useState } from 'react';
import { ImagePlus, Loader2, Lock } from 'lucide-react';
import { Button } from '../../../ui';

export default function MediaUploadZone({
  isNew = false,
  partialSavePending = false,
  isUploading = false,
  disabled = false,
  onFilesSelected,
  isRtl = false,
  t,
}) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef(null);
  const copy = t?.builder?.media || {};

  if (isNew || partialSavePending) {
    return (
      <div className="flex items-start gap-2.5 rounded-xl border border-dashed border-[var(--studio-border-dashed)] bg-[var(--studio-surface-input)] p-3.5 text-xs text-[var(--studio-muted)]">
        <Lock
          className="mt-0.5 h-4 w-4 shrink-0 text-[var(--studio-warning)]"
          aria-hidden="true"
        />
        <p className="leading-relaxed">
          {partialSavePending
            ? copy.partialSaveGalleryLock
            : copy.saveFirstForGallery ||
              (isRtl
                ? 'احفظ المشروع كمسودة أولاً للحصول على معرّف مشروع حقيقي قبل رفع صور المعرض.'
                : 'Save this project as a draft first to get a real project ID before uploading gallery images.')}
        </p>
      </div>
    );
  }

  const isLocked = disabled || isUploading;

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    if (isLocked) return;
    const files = e.dataTransfer?.files;
    if (files?.length) {
      onFilesSelected?.(files);
    }
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        if (!isLocked) setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      className={`flex flex-col items-center justify-center gap-2.5 rounded-xl border border-dashed p-4 text-center transition-colors motion-reduce:transition-none ${
        dragging
          ? 'border-[var(--studio-accent)] bg-[var(--studio-accent-soft)]/40'
          : 'border-[var(--studio-border-dashed)] bg-[var(--studio-surface-input)]'
      } ${isLocked ? 'opacity-60' : ''}`}
    >
      <input
        ref={inputRef}
        type="file"
        multiple
        accept="image/png,image/jpeg,image/webp"
        disabled={isLocked}
        onChange={(e) => {
          if (e.target.files?.length) {
            onFilesSelected?.(e.target.files);
          }
          e.target.value = '';
        }}
        className="sr-only"
      />

      {isUploading ? (
        <>
          <Loader2
            className="h-5 w-5 animate-spin text-[var(--studio-accent)] motion-reduce:animate-none"
            aria-hidden="true"
          />
          <p className="text-xs font-semibold text-[var(--studio-text)]">
            {copy.uploading || (isRtl ? 'جارٍ رفع الصور...' : 'Uploading images...')}
          </p>
        </>
      ) : (
        <>
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--studio-border)] bg-[var(--studio-surface-elevated)] text-[var(--studio-accent)]">
            <ImagePlus className="h-4 w-4" aria-hidden="true" />
          </div>
          <p className="text-xs font-semibold text-[var(--studio-text)]">
            {copy.dropzoneTitle ||
              (isRtl ? 'اسحب الصور هنا أو اضغط للاختيار' : 'Drop images here')}
          </p>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={isLocked}
            onClick={() => inputRef.current?.click()}
          >
            {copy.browseFiles || (isRtl ? 'اختيار صور' : 'Browse Images')}
          </Button>
          <p className="text-[10px] text-[var(--studio-muted)]">
            {copy.dropzoneHint || 'JPG, PNG, WebP · Max 5 MB per file'}
          </p>
        </>
      )}
    </div>
  );
}
