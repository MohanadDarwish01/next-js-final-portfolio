'use client';

import { useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  ImageOff,
  Images,
  Loader2,
  RefreshCw,
  Trash2,
  Upload,
} from 'lucide-react';
import { useDashboardLocale } from '../../../i18n';
import { resolveDashboardMediaUrl } from '@/lib/dashboard/media/dashboardMediaUrl';
import {
  BUILDER_LIMITS,
  DEFAULT_BLOCK_LAYOUT,
  getBlockDefinition,
} from '../blockRegistry';
import { STUDIO_DND_MIME } from '../blockMutations';
import { isValidHexColor } from '../builderValidation';

const WIDTH_CLASS = {
  full: 'w-full',
  contained: 'mx-auto w-full max-w-3xl',
};

const RATIO_CLASS = {
  '16/9': 'aspect-video',
  '4/5': 'aspect-[4/5]',
  '1/1': 'aspect-square',
  auto: 'aspect-auto min-h-[160px]',
};

const GAP_CLASS = {
  sm: 'gap-2',
  md: 'gap-4',
  lg: 'gap-6',
};

const SPACE_Y_CLASS = {
  sm: 'space-y-2',
  md: 'space-y-3',
  lg: 'space-y-5',
};

const ALIGN_CLASS = {
  start: 'text-start',
  center: 'text-center',
  end: 'text-end',
};

function MediaFrame({
  mediaId,
  mediaById,
  alt = '',
  ratio = '16/9',
  mb,
  isRtl = false,
  slotIndex = null,
  readOnly = false,
  isNew = false,
  isUploading = false,
  disabled = false,
  multiple = false,
  blockMutationsDisabled = false,
  onDropMediaId = null,
  onOpenPicker = null,
  onUploadFiles = null,
  onRemoveMedia = null,
}) {
  const [failedUrl, setFailedUrl] = useState(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef(null);

  const effectiveDisabled = disabled || blockMutationsDisabled;
  const canDropMedia =
    !readOnly && !effectiveDisabled && typeof onDropMediaId === 'function';
  const canDropFiles =
    !readOnly &&
    !isNew &&
    !isUploading &&
    !effectiveDisabled &&
    typeof onUploadFiles === 'function';

  const dropHandlers =
    canDropMedia || canDropFiles
      ? {
        onDragOver: (e) => {
          const types = e.dataTransfer?.types;
          if (!types) return;
          const isStudioMedia = canDropMedia && types.includes(STUDIO_DND_MIME.MEDIA_ID);
          const isExternalFile = canDropFiles && types.includes('Files');
          if (!isStudioMedia && !isExternalFile) return;
          e.preventDefault();
          e.stopPropagation();
          e.dataTransfer.dropEffect = 'copy';
          if (!isDragOver) setIsDragOver(true);
        },
        onDragLeave: (e) => {
          if (e.currentTarget.contains(e.relatedTarget)) return;
          setIsDragOver(false);
        },
        onDrop: (e) => {
          setIsDragOver(false);
          if (effectiveDisabled) return;

          const rawId = e.dataTransfer?.getData(STUDIO_DND_MIME.MEDIA_ID);
          if (rawId && canDropMedia) {
            e.preventDefault();
            e.stopPropagation();
            const parsedId = Number(rawId);
            if (Number.isInteger(parsedId) && parsedId >= 1) {
              onDropMediaId(parsedId, slotIndex);
            }
            return;
          }

          if (canDropFiles && e.dataTransfer?.files?.length > 0) {
            e.preventDefault();
            e.stopPropagation();
            onUploadFiles(e.dataTransfer.files);
          }
        },
      }
      : {};

  const dragHighlightClass = isDragOver
    ? 'border-[var(--studio-accent)] bg-[var(--studio-accent-soft)]/30 ring-2 ring-[var(--studio-accent)]/30'
    : '';

  if (mediaId === undefined || mediaId === null) {
    if (readOnly) {
      return (
        <div
          className={`flex w-full flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-[var(--studio-border-dashed)] bg-[var(--studio-bg)]/50 p-6 text-xs text-[var(--studio-muted)] ${RATIO_CLASS[ratio] || RATIO_CLASS['16/9']
            }`}
        >
          <ImageOff className="h-5 w-5 opacity-40" aria-hidden="true" />
          <span>{mb.noImageSelected}</span>
        </div>
      );
    }

    const uploadDisabled = isNew || isUploading || effectiveDisabled;
    const pickerDisabled = isNew || effectiveDisabled;

    return (
      <div
        {...dropHandlers}
        onClick={(e) => e.stopPropagation()}
        className={`flex w-full flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-[var(--studio-border-dashed)] bg-[var(--studio-surface-elevated)]/60 p-5 text-center transition-colors ${RATIO_CLASS[ratio] || RATIO_CLASS['16/9']
          } ${dragHighlightClass}`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          multiple={multiple}
          disabled={uploadDisabled}
          onClick={(e) => e.stopPropagation()}
          onChange={(e) => {
            const files = e.target.files;
            if (files && files.length > 0) {
              onUploadFiles?.(files);
            }
            e.target.value = '';
          }}
          className="sr-only"
          aria-hidden="true"
          tabIndex={-1}
        />

        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-bg)]/80 text-[var(--studio-accent)]">
          {isUploading ? (
            <Loader2 className="h-5 w-5 animate-spin motion-reduce:animate-none" aria-hidden="true" />
          ) : (
            <ImageOff className="h-5 w-5 opacity-75" aria-hidden="true" />
          )}
        </div>

        <div className="max-w-xs space-y-1">
          <p className="text-xs font-bold text-[var(--studio-text)]">
            {mb.addImageHeadline || 'Add an image'}
          </p>
          <p className="text-[11px] leading-relaxed text-[var(--studio-muted)]">
            {isNew
              ? mb.addImageSaveFirst || 'Save as draft first to upload gallery images.'
              : mb.addImageHint ||
              'Drag from Media tab or computer · JPG, PNG, WebP · Max 5 MB'}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            disabled={uploadDisabled}
            onClick={(e) => {
              e.stopPropagation();
              fileInputRef.current?.click();
            }}
            className="studio-focus-ring inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[var(--studio-accent)] px-3 py-1.5 text-[11px] font-bold text-[#080A08] transition-colors hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {isUploading ? (
              <Loader2
                className="h-3.5 w-3.5 animate-spin motion-reduce:animate-none"
                aria-hidden="true"
              />
            ) : (
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>
              {isUploading
                ? mb.uploadingImage || 'Uploading...'
                : mb.uploadImage || 'Upload Image'}
            </span>
          </button>

          <button
            type="button"
            disabled={pickerDisabled}
            onClick={(e) => {
              e.stopPropagation();
              onOpenPicker?.();
            }}
            className="studio-focus-ring inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--studio-border-control)] bg-[var(--studio-surface-input)] px-3 py-1.5 text-[11px] font-semibold text-[var(--studio-text-secondary)] transition-colors hover:border-[var(--studio-border-strong)] hover:text-[var(--studio-accent)] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Images className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{mb.chooseFromGallery || 'Choose from Gallery'}</span>
          </button>
        </div>
      </div>
    );
  }

  const asset = mediaById.get(Number(mediaId));
  const isFailed = Boolean(asset?.url && failedUrl === asset.url);
  const showSingleInlineActions = !readOnly && !multiple;
  const uploadDisabled = isNew || isUploading || effectiveDisabled;
  const pickerDisabled = isNew || effectiveDisabled;
  const removeDisabled = isUploading || effectiveDisabled;

  const singleInlineActions = showSingleInlineActions ? (
    <div
      onClick={(e) => e.stopPropagation()}
      className="absolute top-2 end-2 z-10 flex items-center gap-1 rounded-lg border border-[#242B24] bg-[#0D110D]/90 p-1 opacity-100 shadow-lg backdrop-blur-sm transition-opacity lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-within:opacity-100"
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        multiple={false}
        disabled={uploadDisabled}
        onClick={(e) => e.stopPropagation()}
        onChange={(e) => {
          const files = e.target.files;
          if (files && files.length > 0) {
            onUploadFiles?.(files);
          }
          e.target.value = '';
        }}
        className="sr-only"
        aria-hidden="true"
        tabIndex={-1}
      />
      {typeof onOpenPicker === 'function' && (
        <button
          type="button"
          draggable={false}
          disabled={pickerDisabled}
          onClick={(e) => {
            e.stopPropagation();
            onOpenPicker();
          }}
          aria-label={isRtl ? 'استبدال الصورة من المعرض' : 'Replace image from gallery'}
          title={isRtl ? 'استبدال الصورة' : 'Replace image'}
          className="studio-focus-ring flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-[#242B24] bg-[#141A14] text-[#D1D5D1] transition-colors hover:border-[#A8FF35] hover:text-[#A8FF35] disabled:cursor-not-allowed disabled:opacity-40 sm:h-7 sm:w-7"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      )}
      {typeof onUploadFiles === 'function' && (
        <button
          type="button"
          draggable={false}
          disabled={uploadDisabled}
          onClick={(e) => {
            e.stopPropagation();
            fileInputRef.current?.click();
          }}
          aria-label={isRtl ? 'رفع صورة بديلة' : 'Upload replacement image'}
          title={isRtl ? 'رفع بديل' : 'Upload replacement'}
          className="studio-focus-ring flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-[#242B24] bg-[#141A14] text-[#D1D5D1] transition-colors hover:border-[#A8FF35] hover:text-[#A8FF35] disabled:cursor-not-allowed disabled:opacity-40 sm:h-7 sm:w-7"
        >
          <Upload className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      )}
      {typeof onRemoveMedia === 'function' && (
        <button
          type="button"
          draggable={false}
          disabled={removeDisabled}
          onClick={(e) => {
            e.stopPropagation();
            onRemoveMedia(mediaId);
          }}
          aria-label={isRtl ? 'إزالة مرجع الصورة' : 'Remove image reference'}
          title={isRtl ? 'إزالة الصورة' : 'Remove image'}
          className="studio-focus-ring flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-[#242B24] bg-[#141A14] text-[#9CA39C] transition-colors hover:border-rose-500/50 hover:text-rose-400 disabled:cursor-not-allowed disabled:opacity-40 sm:h-7 sm:w-7"
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      )}
    </div>
  ) : null;

  if (!asset?.url && isUploading && !readOnly) {
    return (
      <div
        {...dropHandlers}
        className={`flex w-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-[var(--studio-border-dashed)] bg-[var(--studio-surface-elevated)]/60 p-6 text-xs text-[var(--studio-muted)] ${RATIO_CLASS[ratio] || RATIO_CLASS['16/9']
          }`}
      >
        <Loader2
          className="h-5 w-5 animate-spin text-[var(--studio-accent)] motion-reduce:animate-none"
          aria-hidden="true"
        />
        <span>{mb.uploadingImage || 'Uploading...'}</span>
      </div>
    );
  }

  if (!asset?.url || isFailed) {
    return (
      <div
        {...dropHandlers}
        className={`relative flex w-full flex-col items-center justify-center gap-1.5 rounded-lg border border-[var(--studio-warning-border)] bg-[var(--studio-warning-soft)]/30 p-6 text-xs text-[var(--studio-warning)] transition-colors ${RATIO_CLASS[ratio] || RATIO_CLASS['16/9']
          } ${dragHighlightClass}`}
      >
        {singleInlineActions}
        <AlertTriangle className="h-5 w-5" aria-hidden="true" />
        <span>
          {mb.mediaNotFound} (#{mediaId})
        </span>
      </div>
    );
  }

  return (
    <div
      {...dropHandlers}
      className={`relative w-full overflow-hidden rounded-lg border border-[var(--studio-border)] bg-[var(--studio-bg)] transition-colors ${RATIO_CLASS[ratio] || RATIO_CLASS['16/9']
        } ${dragHighlightClass}`}
    >
      {singleInlineActions}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={resolveDashboardMediaUrl(asset.url)}
        alt={alt}
        draggable={false}
        onError={() => setFailedUrl(asset.url)}
        className="h-full w-full object-cover"
      />
    </div>
  );
}

export default function MediaBlockCanvasRenderer({
  block,
  editingLang = 'en',
  mediaById = new Map(),
  readOnly = false,
  isNew = false,
  isUploading = false,
  disabled = false,
  blockMutationsDisabled = false,
  onDropMediaId = null,
  onOpenPicker = null,
  onUploadFiles = null,
  onMoveMedia = null,
  onRemoveMedia = null,
}) {
  const { isRtl, t } = useDashboardLocale();
  const mb = t.builder.mediaBlocks;
  const [slideIdx, setSlideIdx] = useState(0);

  const defDefaults = getBlockDefinition(block.type)?.defaultLayout || DEFAULT_BLOCK_LAYOUT;
  const layout = block.layout || {};
  const widthKey = layout.width || defDefaults.width || 'contained';
  const alignKey = layout.align || defDefaults.align || 'center';
  const ratioKey = layout.ratio || defDefaults.ratio || '16/9';
  const gapKey = layout.gap || defDefaults.gap || 'md';

  const widthClass = WIDTH_CLASS[widthKey] || WIDTH_CLASS.contained;
  const alignClass = ALIGN_CLASS[alignKey] || ALIGN_CLASS.center;
  const gapClass = GAP_CLASS[gapKey] || GAP_CLASS.md;
  const spaceYClass = SPACE_Y_CLASS[gapKey] || SPACE_Y_CLASS.md;

  const validBg =
    typeof layout.bgColor === 'string' && isValidHexColor(layout.bgColor)
      ? layout.bgColor
      : null;
  const bgStyle = validBg ? { backgroundColor: validBg } : undefined;

  const content = block.content?.[editingLang] || block.content?.en || {};
  const mediaIds = Array.isArray(block.mediaIds) ? block.mediaIds : [];

  if (block.type === 'full_image') {
    return (
      <div
        dir={editingLang === 'ar' ? 'rtl' : 'ltr'}
        style={bgStyle}
        className={`rounded-lg ${widthClass} ${validBg ? 'p-3' : ''} ${spaceYClass} ${alignClass}`}
      >
        <MediaFrame
          mediaId={mediaIds[0]}
          mediaById={mediaById}
          alt={content.alt || ''}
          ratio={ratioKey}
          mb={mb}
          isRtl={isRtl}
          slotIndex={0}
          readOnly={readOnly}
          isNew={isNew}
          isUploading={isUploading}
          disabled={disabled}
          multiple={false}
          blockMutationsDisabled={blockMutationsDisabled}
          onDropMediaId={onDropMediaId}
          onOpenPicker={onOpenPicker}
          onUploadFiles={onUploadFiles}
          onRemoveMedia={onRemoveMedia}
        />
        {content.caption && (
          <p className="text-xs text-[var(--studio-muted)]">{content.caption}</p>
        )}
      </div>
    );
  }

  if (block.type === 'split_media_text') {
    return (
      <div
        dir={editingLang === 'ar' ? 'rtl' : 'ltr'}
        style={bgStyle}
        className={`grid grid-cols-1 items-center rounded-lg @md:grid-cols-2 ${widthClass} ${gapClass} ${validBg ? 'p-3' : ''
          }`}
      >
        <MediaFrame
          mediaId={mediaIds[0]}
          mediaById={mediaById}
          alt={content.heading || ''}
          ratio={ratioKey}
          mb={mb}
          isRtl={isRtl}
          slotIndex={0}
          readOnly={readOnly}
          isNew={isNew}
          isUploading={isUploading}
          disabled={disabled}
          multiple={false}
          blockMutationsDisabled={blockMutationsDisabled}
          onDropMediaId={onDropMediaId}
          onOpenPicker={onOpenPicker}
          onUploadFiles={onUploadFiles}
          onRemoveMedia={onRemoveMedia}
        />
        <div className={`space-y-2 ${alignClass}`}>
          {content.heading ? (
            <h4 className="text-base font-bold text-[var(--studio-text)]">
              {content.heading}
            </h4>
          ) : (
            <p className="text-xs italic text-[var(--studio-muted)]">
              {mb.addHeadingHint}
            </p>
          )}
          {content.body && (
            <p className="whitespace-pre-line text-xs leading-relaxed text-[var(--studio-text-secondary)]">
              {content.body}
            </p>
          )}
        </div>
      </div>
    );
  }

  if (block.type === 'image_grid') {
    const validCount = mediaIds.length;
    if (readOnly && validCount === 0 && !content.heading && !content.caption) {
      return null;
    }

    const gridCols =
      validCount === 1
        ? 'grid-cols-1'
        : validCount === 2
          ? 'grid-cols-1 @sm:grid-cols-2'
          : 'grid-cols-1 @sm:grid-cols-2 @lg:grid-cols-3';
    const canAddMore = !readOnly && validCount < BUILDER_LIMITS.maxMediaPerBlock;

    return (
      <div
        dir={editingLang === 'ar' ? 'rtl' : 'ltr'}
        style={bgStyle}
        className={`@container rounded-lg ${widthClass} ${spaceYClass} ${validBg ? 'p-3' : ''} ${alignClass}`}
      >
        {content.heading && (
          <h4 className="text-sm font-bold text-[var(--studio-text)]">
            {content.heading}
          </h4>
        )}

        {validCount === 0 ? (
          readOnly ? null : (
            <MediaFrame
              mediaId={null}
              mediaById={mediaById}
              ratio="16/9"
              mb={mb}
              slotIndex={null}
              readOnly={readOnly}
              isNew={isNew}
              isUploading={isUploading}
              disabled={disabled}
              multiple={true}
              blockMutationsDisabled={blockMutationsDisabled}
              onDropMediaId={onDropMediaId}
              onOpenPicker={onOpenPicker}
              onUploadFiles={onUploadFiles}
            />
          )
        ) : (
          <div className="space-y-3">
            {/* Mobile & Tablet Stacked Media Item Rows (< lg, editor only) */}
            {!readOnly && (
              <div className="flex flex-col gap-2 lg:hidden">
                {mediaIds.map((id, idx) => {
                  const asset = mediaById.get(id);
                  const thumbUrl = resolveDashboardMediaUrl(asset?.thumbnail_url || asset?.url);
                  const actionsDisabled = disabled || blockMutationsDisabled;
                  return (
                    <div
                      key={`mob-${id}-${idx}`}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[#242B24] bg-[#0B0E0B] p-2.5"
                    >
                      <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-lg border border-[#242B24] bg-[#141A14]">
                        {thumbUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={thumbUrl}
                            alt={asset?.alt || `#${id}`}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-[#6B736B]">
                            <ImageOff className="h-4 w-4" aria-hidden="true" />
                          </div>
                        )}
                        <span className="absolute bottom-1.5 start-1.5 rounded bg-black/80 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-white">
                          #{id}
                        </span>
                      </div>

                      <div className="flex flex-col gap-1">
                        <button
                          type="button"
                          disabled={idx === 0 || actionsDisabled}
                          onClick={(e) => {
                            e.stopPropagation();
                            onMoveMedia?.(idx, -1);
                          }}
                          aria-label={isRtl ? 'تحريك لأعلى' : 'Move Up'}
                          className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#242B24] bg-[#141A14] text-[#D1D5D1] transition-colors hover:border-[#3A463A] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === mediaIds.length - 1 || actionsDisabled}
                          onClick={(e) => {
                            e.stopPropagation();
                            onMoveMedia?.(idx, 1);
                          }}
                          aria-label={isRtl ? 'تحريك لأسفل' : 'Move Down'}
                          className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#242B24] bg-[#141A14] text-[#D1D5D1] transition-colors hover:border-[#3A463A] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          disabled={actionsDisabled}
                          onClick={(e) => {
                            e.stopPropagation();
                            onRemoveMedia?.(id);
                          }}
                          aria-label={isRtl ? 'حذف' : 'Delete'}
                          className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#242B24] bg-[#141A14] text-[#9CA39C] transition-colors hover:border-red-500/40 hover:text-red-400 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Desktop Grid (or Read-Only Preview Grid) */}
            <div className={`${readOnly ? 'grid' : 'hidden lg:grid'} ${gridCols} ${gapClass}`}>
              {mediaIds.map((id, idx) => (
                <MediaFrame
                  key={`${id}-${idx}`}
                  mediaId={id}
                  mediaById={mediaById}
                  ratio={ratioKey}
                  mb={mb}
                  slotIndex={idx}
                  readOnly={readOnly}
                  isNew={isNew}
                  isUploading={isUploading}
                  disabled={disabled}
                  multiple={true}
                  blockMutationsDisabled={blockMutationsDisabled}
                  onDropMediaId={onDropMediaId}
                  onOpenPicker={onOpenPicker}
                  onUploadFiles={onUploadFiles}
                />
              ))}
            </div>

            {canAddMore && (
              <div className="w-full">
                <MediaFrame
                  mediaId={null}
                  mediaById={mediaById}
                  ratio="auto"
                  mb={mb}
                  slotIndex={null}
                  readOnly={readOnly}
                  isNew={isNew}
                  isUploading={isUploading}
                  disabled={disabled}
                  multiple={true}
                  blockMutationsDisabled={blockMutationsDisabled}
                  onDropMediaId={onDropMediaId}
                  onOpenPicker={onOpenPicker}
                  onUploadFiles={onUploadFiles}
                />
              </div>
            )}
          </div>
        )}

        {content.caption && (
          <p className="text-xs text-[var(--studio-muted)]">{content.caption}</p>
        )}
      </div>
    );
  }

  if (block.type === 'carousel') {
    const safeIdx = mediaIds.length > 0 ? Math.min(slideIdx, mediaIds.length - 1) : 0;
    const canAddMore =
      !readOnly &&
      mediaIds.length > 0 &&
      mediaIds.length < BUILDER_LIMITS.maxMediaPerBlock;

    return (
      <div
        dir={editingLang === 'ar' ? 'rtl' : 'ltr'}
        style={bgStyle}
        className={`rounded-lg ${widthClass} ${spaceYClass} ${validBg ? 'p-3' : ''} ${alignClass}`}
      >
        {content.heading && (
          <h4 className="text-sm font-bold text-[var(--studio-text)]">
            {content.heading}
          </h4>
        )}

        <div className="relative">
          <MediaFrame
            mediaId={mediaIds[safeIdx]}
            mediaById={mediaById}
            ratio={ratioKey}
            mb={mb}
            slotIndex={mediaIds.length > 0 ? safeIdx : null}
            readOnly={readOnly}
            isNew={isNew}
            isUploading={isUploading}
            disabled={disabled}
            multiple={true}
            blockMutationsDisabled={blockMutationsDisabled}
            onDropMediaId={onDropMediaId}
            onOpenPicker={onOpenPicker}
            onUploadFiles={onUploadFiles}
          />

          {mediaIds.length > 1 && (
            <div
              className="mt-2.5 flex items-center justify-between gap-2"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() =>
                  setSlideIdx((prev) => (prev - 1 + mediaIds.length) % mediaIds.length)
                }
                aria-label={mb.previousSlide}
                className="studio-focus-ring flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-[var(--studio-border-control)] bg-[var(--studio-surface-input)] text-[var(--studio-text-secondary)] hover:border-[var(--studio-border-strong)] hover:text-[var(--studio-accent)]"
              >
                <ChevronLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
              </button>

              <div className="flex items-center gap-1.5">
                {mediaIds.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    aria-label={`${mb.slideLabel} ${i + 1}`}
                    aria-current={i === safeIdx ? 'true' : undefined}
                    onClick={() => setSlideIdx(i)}
                    className={`h-1.5 cursor-pointer rounded-full transition-all motion-reduce:transition-none ${i === safeIdx
                      ? 'w-5 bg-[var(--studio-accent)]'
                      : 'w-1.5 bg-white/20 hover:bg-white/40'
                      }`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={() => setSlideIdx((prev) => (prev + 1) % mediaIds.length)}
                aria-label={mb.nextSlide}
                className="studio-focus-ring flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-[var(--studio-border-control)] bg-[var(--studio-surface-input)] text-[var(--studio-text-secondary)] hover:border-[var(--studio-border-strong)] hover:text-[var(--studio-accent)]"
              >
                <ChevronRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>

        {canAddMore && (
          <MediaFrame
            mediaId={null}
            mediaById={mediaById}
            ratio="auto"
            mb={mb}
            slotIndex={null}
            isNew={isNew}
            isUploading={isUploading}
            disabled={disabled}
            multiple={true}
            blockMutationsDisabled={blockMutationsDisabled}
            onDropMediaId={onDropMediaId}
            onOpenPicker={onOpenPicker}
            onUploadFiles={onUploadFiles}
          />
        )}

        {content.caption && (
          <p className="text-xs text-[var(--studio-muted)]">{content.caption}</p>
        )}
      </div>
    );
  }

  return null;
}
