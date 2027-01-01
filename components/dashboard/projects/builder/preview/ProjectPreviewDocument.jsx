'use client';

import ProjectPreviewHero from './ProjectPreviewHero';
import ProjectPreviewToc from './ProjectPreviewToc';
import ProjectPreviewBlock from './ProjectPreviewBlock';
import { isBlockEmpty } from '../blockMutations';
import {
  buildPreviewToc,
  getPreviewBlockAnchorId,
  getPreviewChapterAnchorId,
  resolveLocalizedArray,
  resolveLocalizedText,
  resolvePreviewTheme,
} from '../shared/previewUtils';

const VIEWPORT_WIDTH = {
  desktop: 'max-w-5xl',
  tablet: 'max-w-[768px]',
  mobile: 'max-w-[390px]',
};

export default function ProjectPreviewDocument({
  state,
  bilingualTags,
  bilingualMetrics,
  coverUrl = null,
  mediaById = new Map(),
  previewLang = 'en',
  viewport = 'desktop',
  isRtl = false,
  scrollContainerRef,
  loadedEmbedPreviews = {},
  onLoadEmbedPreview,
  onUnloadEmbedPreview,
}) {
  const theme = resolvePreviewTheme(state.theme_settings);
  const blocks = Array.isArray(state.blocks) ? state.blocks : [];
  const visibleBlocks = blocks.filter((block) => !isBlockEmpty(block));
  const chapters = Array.isArray(state.chapters) ? state.chapters : [];
  const tags = resolveLocalizedArray(bilingualTags ?? state.tags, previewLang);
  const metrics = resolveLocalizedArray(
    bilingualMetrics ?? state.metrics,
    previewLang
  );

  const tocEntries = buildPreviewToc({
    blocks: visibleBlocks,
    chapters,
    lang: previewLang,
    showToc: theme.showToc,
  });

  const handleSelectAnchor = (anchorId) => {
    const container = scrollContainerRef?.current;
    const el = container
      ? container.querySelector(`[id="${anchorId}"]`)
      : document.getElementById(anchorId);
    if (!el) return;
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({
      behavior: reduced ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  const quoteText = resolveLocalizedText(state.quote, previewLang);
  const quoteRole = resolveLocalizedText(state.quote_author_role, previewLang);
  const isAr = previewLang === 'ar';

  return (
    <div
      style={{ '--project-accent': theme.accentColor }}
      className={`@container mx-auto w-full space-y-6 transition-all motion-reduce:transition-none ${
        VIEWPORT_WIDTH[viewport] || VIEWPORT_WIDTH.desktop
      }`}
    >
      <ProjectPreviewHero
        state={state}
        tags={tags}
        coverUrl={coverUrl}
        theme={theme}
        previewLang={previewLang}
      />

      <ProjectPreviewToc
        entries={tocEntries}
        onSelectAnchor={handleSelectAnchor}
        previewLang={previewLang}
      />

      {/* Structured Blocks (when present) */}
      {visibleBlocks.length > 0 ? (
        <div className="space-y-6">
          {visibleBlocks.map((block, idx) => {
            const anchorId = getPreviewBlockAnchorId(block, idx);
            return (
              <ProjectPreviewBlock
                key={`${block?.id || 'blk'}-${idx}`}
                block={block}
                index={idx}
                anchorId={anchorId}
                previewLang={previewLang}
                mediaById={mediaById}
                isRtl={isRtl}
                loadedEmbedPreviews={loadedEmbedPreviews}
                onLoadEmbedPreview={onLoadEmbedPreview}
                onUnloadEmbedPreview={onUnloadEmbedPreview}
              />
            );
          })}
        </div>
      ) : blocks.length === 0 && chapters.length > 0 ? (
        /* Legacy Chapters Fallback (only when no structured blocks exist) */
        <div dir={isAr ? 'rtl' : 'ltr'} className="space-y-4">
          {chapters.map((chapter, idx) => {
            const anchorId = getPreviewChapterAnchorId(chapter, idx);
            return (
              <article
                key={`${chapter?.id || 'ch'}-${idx}`}
                id={anchorId}
                className="scroll-mt-4 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] p-5"
              >
                <p
                  dir="ltr"
                  className="font-mono text-[10px] font-bold"
                  style={{ color: theme.accentColor }}
                >
                  {String(idx + 1).padStart(2, '0')}
                </p>
                <h3 className="mt-1 text-lg font-bold text-[var(--studio-text)]">
                  {resolveLocalizedText(chapter.title, previewLang)}
                </h3>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[var(--studio-text-secondary)]">
                  {resolveLocalizedText(chapter.body, previewLang)}
                </p>
              </article>
            );
          })}
        </div>
      ) : null}

      {/* Legacy Quote & Project Metrics (when present) */}
      {(quoteText || metrics.length > 0) && (
        <section
          dir={isAr ? 'rtl' : 'ltr'}
          className="space-y-4 rounded-2xl border border-[var(--studio-border)] bg-[var(--studio-surface)] p-5"
        >
          {quoteText && (
            <blockquote
              className="space-y-2 border-s-2 ps-4"
              style={{ borderColor: theme.accentColor }}
            >
              <p className="text-sm italic leading-relaxed text-[var(--studio-text)]">
                &ldquo;{quoteText}&rdquo;
              </p>
              {(state.quote_author || quoteRole) && (
                <footer className="text-xs text-[var(--studio-muted)]">
                  <strong className="font-semibold text-[var(--studio-text-secondary)]">
                    {state.quote_author}
                  </strong>
                  {state.quote_author && quoteRole ? ' · ' : ''}
                  {quoteRole}
                </footer>
              )}
            </blockquote>
          )}

          {metrics.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {metrics.map((m, idx) => (
                <span
                  key={`${m}-${idx}`}
                  className="rounded-full border border-[var(--studio-border-control)] bg-[var(--studio-surface-input)] px-3 py-1 font-mono text-xs font-semibold text-[var(--studio-text)]"
                >
                  {m}
                </span>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
