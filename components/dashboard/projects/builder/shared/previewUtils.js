import { THEME_DISPLAY_DEFAULTS } from '../builderSerializer.js';
import { isSafeExternalProjectUrl } from './projectSettingsErrorMap.js';
import { getReadableTextColor, isValidHexColor } from './themeUtils.js';

export { isSafeExternalProjectUrl as isSafeHttpUrl };

const HEADING_BLOCK_TYPES = new Set([
  'split_media_text',
  'image_grid',
  'carousel',
  'heading_text',
  'color_palette',
  'metrics_strip',
]);

const TITLE_BLOCK_TYPES = new Set(['video_embed', 'prototype_embed']);

/**
 * Resolve effective project theme settings while preserving explicit
 * `coverOverlay === 0` and explicit `showToc === false`.
 */
export function resolvePreviewTheme(themeSettings = null) {
  const rawAccent =
    typeof themeSettings?.accentColor === 'string'
      ? themeSettings.accentColor.trim()
      : '';
  const accentColor =
    rawAccent && isValidHexColor(rawAccent)
      ? rawAccent
      : THEME_DISPLAY_DEFAULTS.accentColor;

  let coverOverlay = THEME_DISPLAY_DEFAULTS.coverOverlay;
  if (
    themeSettings?.coverOverlay !== null &&
    themeSettings?.coverOverlay !== undefined &&
    themeSettings?.coverOverlay !== '' &&
    typeof themeSettings?.coverOverlay !== 'boolean'
  ) {
    const parsed = Number(themeSettings.coverOverlay);
    if (Number.isFinite(parsed)) {
      coverOverlay = Math.min(1, Math.max(0, parsed));
    }
  }

  const showToc =
    typeof themeSettings?.showToc === 'boolean'
      ? themeSettings.showToc
      : THEME_DISPLAY_DEFAULTS.showToc;

  return {
    accentColor,
    accentTextColor: getReadableTextColor(accentColor),
    coverOverlay,
    showToc,
  };
}

/**
 * Resolve localized text with fallback to English when active locale is empty.
 */
export function resolveLocalizedText(value, lang = 'en') {
  if (!value || typeof value !== 'object') return '';
  const primary = typeof value[lang] === 'string' ? value[lang].trim() : '';
  if (primary) return primary;
  const fallback = typeof value.en === 'string' ? value.en.trim() : '';
  return fallback;
}

/**
 * Resolve localized array (tags, metrics) with fallback to English when active locale is empty.
 */
export function resolveLocalizedArray(value, lang = 'en') {
  if (Array.isArray(value)) return value.filter(Boolean);
  if (!value || typeof value !== 'object') return [];
  const primary = Array.isArray(value[lang]) ? value[lang].filter(Boolean) : [];
  if (primary.length > 0) return primary;
  return Array.isArray(value.en) ? value.en.filter(Boolean) : [];
}

/**
 * Build a collision-free anchor ID for a block or chapter in preview.
 */
export function getPreviewBlockAnchorId(block, idx) {
  const safeRaw =
    block?.id !== undefined && block?.id !== null && String(block.id).trim() !== ''
      ? String(block.id).trim()
      : `idx-${idx}`;
  return `preview-block-${safeRaw}-${idx}`;
}

export function getPreviewChapterAnchorId(chapter, idx) {
  const safeRaw =
    chapter?.id !== undefined && chapter?.id !== null && String(chapter.id).trim() !== ''
      ? String(chapter.id).trim()
      : `idx-${idx}`;
  return `preview-chapter-${safeRaw}-${idx}`;
}

/**
 * Extract authentic Table of Contents entries from current blocks (or legacy chapters
 * when `blocks` is empty). Never fabricates headings for untitled blocks, `full_image`,
 * or `divider`.
 */
export function buildPreviewToc({
  blocks = [],
  chapters = [],
  lang = 'en',
  showToc = true,
} = {}) {
  if (showToc === false) return [];

  const entries = [];

  if (Array.isArray(blocks) && blocks.length > 0) {
    blocks.forEach((block, idx) => {
      if (!block || typeof block !== 'object') return;
      let label = '';

      if (HEADING_BLOCK_TYPES.has(block.type)) {
        label = resolveLocalizedText(
          {
            en: block.content?.en?.heading,
            ar: block.content?.ar?.heading,
          },
          lang
        );
      } else if (TITLE_BLOCK_TYPES.has(block.type)) {
        label = resolveLocalizedText(
          {
            en: block.content?.en?.title,
            ar: block.content?.ar?.title,
          },
          lang
        );
      }

      if (label) {
        const anchorId = getPreviewBlockAnchorId(block, idx);
        entries.push({
          id: `${String(block.id || 'blk')}-${idx}`,
          anchorId,
          label,
          order: idx + 1,
          kind: 'block',
        });
      }
    });
    return entries;
  }

  if (Array.isArray(chapters) && chapters.length > 0) {
    chapters.forEach((chapter, idx) => {
      if (!chapter || typeof chapter !== 'object') return;
      const label = resolveLocalizedText(chapter.title, lang);
      if (label) {
        const anchorId = getPreviewChapterAnchorId(chapter, idx);
        entries.push({
          id: `${String(chapter.id || 'ch')}-${idx}`,
          anchorId,
          label,
          order: idx + 1,
          kind: 'chapter',
        });
      }
    });
  }

  return entries;
}
