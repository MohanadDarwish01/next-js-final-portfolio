'use client';

import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ExternalLink,
  Maximize2,
  Minimize2,
  MousePointerClick,
  Play,
  RotateCcw,
  Video,
} from 'lucide-react';
import { Badge, Button } from '../../../ui';
import { useDashboardLocale } from '../../../i18n';
import { DEFAULT_BLOCK_LAYOUT, getBlockDefinition } from '../blockRegistry';
import { isValidHexColor } from '../builderValidation';
import { getReadableTextColor } from './EditorialBlockCanvasRenderer';
import { inspectEmbedUrl } from '../shared/embedUtils';

const RATIO_CLASS = {
  '16/9': 'aspect-video',
  '4/5': 'aspect-[4/5]',
  '1/1': 'aspect-square',
  auto: 'aspect-video',
};

const GAP_PADDING = {
  sm: 'py-2',
  md: 'py-4',
  lg: 'py-7',
};

const ALIGN_CLASS = {
  start: 'text-start',
  center: 'text-center',
  end: 'text-end',
};

export default function InteractiveBlockCanvasRenderer({
  block,
  editingLang = 'en',
  isPreviewLoaded = false,
  onLoadPreview,
  onUnloadPreview,
}) {
  const { t } = useDashboardLocale();
  const copy = t.builder.interactiveBlocks;

  const stageRef = useRef(null);
  const loadBtnRef = useRef(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fullscreenError, setFullscreenError] = useState(false);

  const defDefaults =
    getBlockDefinition(block.type)?.defaultLayout || DEFAULT_BLOCK_LAYOUT;
  const layout = block.layout || {};
  const widthKey = layout.width || defDefaults.width || 'contained';
  const alignKey = layout.align || defDefaults.align || 'center';
  const ratioKey = layout.ratio || defDefaults.ratio || '16/9';
  const gapKey = layout.gap || defDefaults.gap || 'md';

  const gapClass = GAP_PADDING[gapKey] || GAP_PADDING.md;
  const alignClass = ALIGN_CLASS[alignKey] || ALIGN_CLASS.center;
  const ratioClass = RATIO_CLASS[ratioKey] || RATIO_CLASS['16/9'];
  const widthClass = widthKey === 'full' ? 'w-full' : 'mx-auto w-full max-w-3xl';

  const validBg = isValidHexColor(layout.bgColor) ? layout.bgColor.trim() : null;
  const bgFg = validBg ? getReadableTextColor(validBg) : null;
  const bgStyle = validBg ? { backgroundColor: validBg, color: bgFg } : undefined;
  const isLightCustomBg = bgFg === '#080a08';

  const content = block.content?.[editingLang] || block.content?.en || {};
  const isAr = editingLang === 'ar';
  const embedUrl = typeof block.embedUrl === 'string' ? block.embedUrl : '';
  const info = inspectEmbedUrl(embedUrl, block.type);
  const isLoaded = Boolean(
    isPreviewLoaded && info.valid && !info.isEmpty && info.formatSupported && info.previewUrl
  );
  const isVideo = block.type === 'video_embed';

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(
        Boolean(stageRef.current && document.fullscreenElement === stageRef.current)
      );
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  const handleToggleFullscreen = async () => {
    setFullscreenError(false);
    const stage = stageRef.current;
    if (!stage || typeof document === 'undefined') {
      setFullscreenError(true);
      return;
    }

    if (document.fullscreenElement === stage) {
      try {
        await document.exitFullscreen?.();
      } catch {
        setFullscreenError(true);
      }
      return;
    }

    if (!document.fullscreenEnabled || typeof stage.requestFullscreen !== 'function') {
      setFullscreenError(true);
      return;
    }

    try {
      await stage.requestFullscreen();
    } catch {
      setFullscreenError(true);
    }
  };

  const handleUnload = () => {
    if (stageRef.current && document.fullscreenElement === stageRef.current) {
      document.exitFullscreen?.().catch(() => {});
    }
    onUnloadPreview?.(block.id);
    requestAnimationFrame(() => {
      loadBtnRef.current?.focus();
    });
  };

  const sandboxAttr = isVideo
    ? 'allow-scripts allow-same-origin allow-presentation'
    : 'allow-scripts allow-same-origin allow-forms allow-popups';

  const allowAttr = isVideo
    ? 'fullscreen; encrypted-media; picture-in-picture'
    : 'fullscreen';

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      style={bgStyle}
      className={`rounded-lg ${validBg ? 'px-4' : ''} ${gapClass}`}
    >
      <div className={`@container ${widthClass} space-y-3`}>
        {content.title && (
          <h4 className={`break-words text-sm font-bold ${alignClass}`}>
            {content.title}
          </h4>
        )}

        <div
          ref={stageRef}
          onClick={(e) => e.stopPropagation()}
          className={`relative w-full overflow-hidden rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-input)] ${
            isFullscreen ? 'h-full' : ratioClass
          }`}
        >
          {info.isEmpty ? (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-6 text-center text-xs text-[var(--studio-muted)]">
              {isVideo ? (
                <Video className="h-6 w-6 opacity-50" aria-hidden="true" />
              ) : (
                <MousePointerClick className="h-6 w-6 opacity-50" aria-hidden="true" />
              )}
              <span>
                {isVideo ? copy.emptyVideoCanvas : copy.emptyPrototypeCanvas}
              </span>
            </div>
          ) : !info.valid ? (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-6 text-center text-xs text-[var(--studio-warning)]">
              <AlertTriangle className="h-6 w-6" aria-hidden="true" />
              <span>{copy.invalidUrlCanvas}</span>
            </div>
          ) : info.externalOnly ? (
            <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center">
              <Badge variant="warning" mono>
                {copy.providers?.[info.provider] || info.provider || block.type}
              </Badge>
              <p className="max-w-md text-xs text-[var(--studio-text-secondary)]">
                {copy.externalOnlyNotice}
              </p>
              <p className="max-w-full truncate font-mono text-[11px] text-[var(--studio-muted)]" dir="ltr">
                {embedUrl}
              </p>
              <a
                href={embedUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--studio-border-control)] px-3 text-xs font-medium text-[var(--studio-text-secondary)] hover:border-[var(--studio-border-hover)] hover:text-[var(--studio-text)]"
              >
                <span>{copy.openExternal}</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            </div>
          ) : !isLoaded ? (
            <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-4 text-center @sm:p-6">
              <div className="flex flex-wrap items-center justify-center gap-2">
                <Badge variant={info.providerMismatch ? 'warning' : 'lime'} mono>
                  {copy.providers?.[info.provider] || info.provider}
                </Badge>
              </div>
              <p className="max-w-full truncate px-2 font-mono text-[11px] text-[var(--studio-muted)]" dir="ltr">
                {embedUrl}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2">
                <Button
                  ref={loadBtnRef}
                  type="button"
                  variant="primary"
                  size="sm"
                  leftIcon={Play}
                  onClick={() => onLoadPreview?.(block.id, info.previewUrl)}
                >
                  {copy.loadPreview}
                </Button>
                <a
                  href={embedUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--studio-border-control)] px-3 text-xs font-medium text-[var(--studio-text-secondary)] hover:border-[var(--studio-border-hover)] hover:text-[var(--studio-text)]"
                >
                  <span>{copy.openShort}</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
              <p className="max-w-md text-[10px] text-[var(--studio-muted)]">
                {copy.previewNotice}
              </p>
            </div>
          ) : (
            <>
              <iframe
                src={info.previewUrl}
                title={
                  content.title ||
                  (isVideo ? copy.videoIframeTitle : copy.prototypeIframeTitle)
                }
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
                sandbox={sandboxAttr}
                allow={allowAttr}
                className="h-full w-full border-0"
              />
              <div className="absolute end-2 top-2 flex items-center gap-1">
                {!isVideo && (
                  <button
                    type="button"
                    onClick={handleToggleFullscreen}
                    aria-label={isFullscreen ? copy.exitFullscreen : copy.toggleFullscreen}
                    className="studio-focus-ring flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-white/15 bg-black/75 text-white hover:text-[var(--studio-accent)]"
                  >
                    {isFullscreen ? (
                      <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleUnload}
                  aria-label={copy.unloadPreview}
                  className="studio-focus-ring flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-white/15 bg-black/75 text-white hover:text-[var(--studio-accent)]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </>
          )}
        </div>

        {/* Keep fallback guidance & external link available even after iframe is loaded */}
        {isLoaded && (
          <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-[var(--studio-muted)]">
            <span>{copy.previewNotice}</span>
            <a
              href={embedUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-[var(--studio-accent)] hover:underline"
            >
              <span>{copy.openExternal}</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          </div>
        )}

        {fullscreenError && (
          <p className="text-[11px] text-[var(--studio-warning)]">
            {copy.fullscreenUnavailable}
          </p>
        )}

        {content.caption && (
          <p
            className={`break-words text-xs ${alignClass} ${
              isLightCustomBg ? 'text-zinc-700' : 'text-[var(--studio-muted)]'
            }`}
          >
            {content.caption}
          </p>
        )}
      </div>
    </div>
  );
}
