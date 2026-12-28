'use client';

import { useState } from 'react';
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  ImageOff,
} from 'lucide-react';
import { useDashboardLocale } from '../../../i18n';
import { DEFAULT_BLOCK_LAYOUT, getBlockDefinition } from '../blockRegistry';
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

function MediaFrame({ mediaId, mediaById, alt = '', ratio = '16/9', mb }) {
  const [failedUrl, setFailedUrl] = useState(null);

  if (mediaId === undefined || mediaId === null) {
    return (
      <div
        className={`flex w-full flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-[var(--studio-border-dashed)] bg-[var(--studio-bg)]/70 p-6 text-xs text-[var(--studio-muted)] ${
          RATIO_CLASS[ratio] || RATIO_CLASS['16/9']
        }`}
      >
        <ImageOff className="h-6 w-6 opacity-50" aria-hidden="true" />
        <span>{mb.noImageSelected}</span>
      </div>
    );
  }

  const asset = mediaById.get(Number(mediaId));
  const isFailed = Boolean(asset?.url && failedUrl === asset.url);

  if (!asset?.url || isFailed) {
    return (
      <div
        className={`flex w-full flex-col items-center justify-center gap-1.5 rounded-lg border border-[var(--studio-warning-border)] bg-[var(--studio-warning-soft)]/30 p-6 text-xs text-[var(--studio-warning)] ${
          RATIO_CLASS[ratio] || RATIO_CLASS['16/9']
        }`}
      >
        <AlertTriangle className="h-5 w-5" aria-hidden="true" />
        <span>
          {mb.mediaNotFound} (#{mediaId})
        </span>
      </div>
    );
  }

  return (
    <div
      className={`relative w-full overflow-hidden rounded-lg border border-[var(--studio-border)] bg-[var(--studio-bg)] ${
        RATIO_CLASS[ratio] || RATIO_CLASS['16/9']
      }`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={asset.url}
        alt={alt}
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
}) {
  const { t } = useDashboardLocale();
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
        className={`grid grid-cols-1 items-center rounded-lg @md:grid-cols-2 ${widthClass} ${gapClass} ${
          validBg ? 'p-3' : ''
        }`}
      >
        <MediaFrame
          mediaId={mediaIds[0]}
          mediaById={mediaById}
          alt={content.heading || ''}
          ratio={ratioKey}
          mb={mb}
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

        {mediaIds.length === 0 ? (
          <MediaFrame mediaId={null} mediaById={mediaById} ratio="16/9" mb={mb} />
        ) : (
          <div className={`grid grid-cols-1 @md:grid-cols-2 ${gapClass}`}>
            {mediaIds.map((id, idx) => (
              <MediaFrame
                key={`${id}-${idx}`}
                mediaId={id}
                mediaById={mediaById}
                ratio={ratioKey}
                mb={mb}
              />
            ))}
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
                    className={`h-1.5 cursor-pointer rounded-full transition-all motion-reduce:transition-none ${
                      i === safeIdx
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

        {content.caption && (
          <p className="text-xs text-[var(--studio-muted)]">{content.caption}</p>
        )}
      </div>
    );
  }

  return null;
}
