import { BUILDER_LIMITS, LAYOUT_ENUMS, isSupportedBlockType } from './blockRegistry.js';
import { inspectEmbedUrl } from './shared/embedUtils.js';

const UNSAFE_HTML_REGEX = /<\s*(script|iframe|svg|object|embed|style|img|link|meta)\b|javascript\s*:|on[a-z]+\s*=/i;
export const HEX_COLOR_REGEX = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;
const SLUG_REGEX = /^[A-Za-z0-9_-]+$/;

export function isValidHexColor(value) {
  return typeof value === 'string' && HEX_COLOR_REGEX.test(value.trim());
}

export function containsUnsafeHtml(value) {
  if (typeof value === 'string') {
    return UNSAFE_HTML_REGEX.test(value);
  }
  if (Array.isArray(value)) {
    return value.some(containsUnsafeHtml);
  }
  if (value && typeof value === 'object') {
    return Object.values(value).some(containsUnsafeHtml);
  }
  return false;
}

export function isValidEmbedUrl(url) {
  return inspectEmbedUrl(url).valid;
}

export function isValidHttpUrl(url) {
  if (!url || typeof url !== 'string' || !url.trim()) return true;
  if (url.trim().length > 500) return false;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function validateImageFile(file) {
  if (!file) return { valid: true };
  if (file.type === 'image/svg+xml' || !BUILDER_LIMITS.allowedImageMimeTypes.includes(file.type)) {
    return { valid: false, code: 'INVALID_MIME' };
  }
  if (file.size > BUILDER_LIMITS.maxFileSizeBytes) {
    return { valid: false, code: 'FILE_TOO_LARGE' };
  }
  return { valid: true };
}

/**
 * Inspect project blocks against known media IDs belonging to the current project.
 * Does NOT strip unresolved IDs — only reports them for explicit UI warnings.
 */
export function findUnresolvedMediaReferences(blocks = [], validMediaIds = new Set()) {
  const unresolved = [];
  (blocks || []).forEach((block) => {
    (block.mediaIds || []).forEach((id) => {
      if (!validMediaIds.has(Number(id))) {
        unresolved.push({ blockId: block.id, mediaId: id });
      }
    });
  });
  return unresolved;
}

/**
 * Reconcile active field errors after a local state edit.
 * Clears errors on fields that were edited and are now valid, while preserving
 * unrelated errors (including server 422 errors on unedited fields).
 */
export function reconcileValidationErrors(
  prevErrors = {},
  prevState = {},
  nextState = {},
  nextValidationErrors = {},
  formatErrorFn = (code) => code
) {
  const keys = Object.keys(prevErrors || {});
  if (keys.length === 0) return prevErrors;

  let changed = false;
  const next = {};

  for (const key of keys) {
    if (key in nextValidationErrors) {
      next[key] = [formatErrorFn(nextValidationErrors[key])];
      continue;
    }

    const rootField = key.split('.')[0];
    const fieldChanged =
      rootField === 'blocks'
        ? prevState?.blocks !== nextState?.blocks
        : rootField === 'theme_settings'
          ? prevState?.theme_settings !== nextState?.theme_settings
          : prevState?.[rootField] !== nextState?.[rootField];

    if (fieldChanged) {
      changed = true;
    } else {
      next[key] = prevErrors[key];
    }
  }

  return changed ? next : prevErrors;
}

/**
 * Find any gallery mediaId referenced by existing blocks (or media URL in chapters).
 */
export function findBlocksReferencingMedia(blocks = [], mediaId) {
  const targetId = Number(mediaId);
  return (blocks || []).filter((block) =>
    (block.mediaIds || []).some((id) => Number(id) === targetId)
  );
}

export function findChaptersReferencingMediaUrl(chapters = [], mediaUrl) {
  if (!mediaUrl) return [];
  return (chapters || []).filter((ch) =>
    Array.isArray(ch.media) && ch.media.includes(mediaUrl)
  );
}

/**
 * Validate normalized project state before saving.
 * Returns { valid, errors, warnings, hasUnsupportedBlocks }.
 *
 * `options`:
 * - `validMediaIds`: Set<number> | null (null when media has not loaded yet)
 * - `initialUnresolvedMediaKeys`: Set<string> of `${blockId}:${mediaId}` present on initial load
 * - `initialUnsupportedBlockIds`: Set<string> of block IDs that were already unsupported on load
 */
export function validateProjectState(state, validMediaIds = null, options = {}) {
  const {
    initialUnresolvedMediaKeys = new Set(),
    initialUnsupportedBlockIds = new Set(),
    initialInvalidEmbedKeys = new Set(),
  } = options;

  const errors = {};
  const warnings = [];
  let hasUnsupportedBlocks = false;

  if (!state.project_category_id) errors.project_category_id = 'REQUIRED';

  const slug = state.slug?.trim() || '';
  if (!slug) {
    errors.slug = 'REQUIRED';
  } else if (!SLUG_REGEX.test(slug)) {
    errors.slug = 'INVALID_SLUG';
  } else if (slug.length > 140) {
    errors.slug = 'MAX_LENGTH';
  }

  if (!state.title?.en?.trim()) errors['title.en'] = 'REQUIRED';
  else if (state.title.en.length > 160) errors['title.en'] = 'MAX_LENGTH';

  if (!state.title?.ar?.trim()) errors['title.ar'] = 'REQUIRED';
  else if (state.title.ar.length > 160) errors['title.ar'] = 'MAX_LENGTH';

  if (!state.description?.en?.trim()) errors['description.en'] = 'REQUIRED';
  else if (state.description.en.length > 600) errors['description.en'] = 'MAX_LENGTH';

  if (!state.description?.ar?.trim()) errors['description.ar'] = 'REQUIRED';
  else if (state.description.ar.length > 600) errors['description.ar'] = 'MAX_LENGTH';

  if (!state.category_label?.en?.trim()) errors['category_label.en'] = 'REQUIRED';
  else if (state.category_label.en.length > 80) errors['category_label.en'] = 'MAX_LENGTH';

  if (!state.category_label?.ar?.trim()) errors['category_label.ar'] = 'REQUIRED';
  else if (state.category_label.ar.length > 80) errors['category_label.ar'] = 'MAX_LENGTH';

  if (!Array.isArray(state.tags?.en) || state.tags.en.length === 0) {
    errors['tags.en'] = 'MIN_ONE';
  } else if (state.tags.en.some((tag) => String(tag).length > 40)) {
    errors['tags.en'] = 'MAX_LENGTH';
  }

  if (!Array.isArray(state.tags?.ar) || state.tags.ar.length === 0) {
    errors['tags.ar'] = 'MIN_ONE';
  } else if (state.tags.ar.some((tag) => String(tag).length > 40)) {
    errors['tags.ar'] = 'MAX_LENGTH';
  }

  if (state.project_year && String(state.project_year).length > 10) {
    errors.project_year = 'MAX_LENGTH';
  }
  if (state.live_url && !isValidHttpUrl(state.live_url)) {
    errors.live_url = 'INVALID_URL';
  }
  if (state.github_url && !isValidHttpUrl(state.github_url)) {
    errors.github_url = 'INVALID_URL';
  }

  // Chapters validation
  if (state.chapters?.length > BUILDER_LIMITS.maxChapters) {
    errors.chapters = 'MAX_CHAPTERS_EXCEEDED';
  } else {
    (state.chapters || []).forEach((ch, idx) => {
      if (!ch.id || String(ch.id).length > 64) {
        errors[`chapters.${idx}.id`] = 'REQUIRED';
      }
      if (!Number.isInteger(Number(ch.order)) || Number(ch.order) < 0) {
        errors[`chapters.${idx}.order`] = 'INVALID_ORDER';
      }
      if (!ch.title?.en?.trim()) {
        errors[`chapters.${idx}.title.en`] = 'REQUIRED';
      } else if (ch.title.en.length > 200) {
        errors[`chapters.${idx}.title.en`] = 'MAX_LENGTH';
      }
      if (ch.title?.ar && ch.title.ar.length > 200) {
        errors[`chapters.${idx}.title.ar`] = 'MAX_LENGTH';
      }
      if (!ch.body?.en?.trim()) {
        errors[`chapters.${idx}.body.en`] = 'REQUIRED';
      }
    });
  }

  // Theme settings validation
  if (state.theme_settings && typeof state.theme_settings === 'object') {
    const { accentColor, coverOverlay, showToc } = state.theme_settings;
    if (accentColor !== null && accentColor !== undefined && accentColor !== '' && !HEX_COLOR_REGEX.test(accentColor)) {
      errors['theme_settings.accentColor'] = 'INVALID_HEX';
    }
    if (coverOverlay !== null && coverOverlay !== undefined) {
      const num = Number(coverOverlay);
      if (Number.isNaN(num) || num < 0 || num > 1) {
        errors['theme_settings.coverOverlay'] = 'INVALID_RANGE';
      }
    }
    if (showToc !== null && showToc !== undefined && typeof showToc !== 'boolean') {
      errors['theme_settings.showToc'] = 'INVALID_BOOLEAN';
    }
  }

  // Blocks validation
  if (state.blocks?.length > BUILDER_LIMITS.maxBlocks) {
    errors.blocks = 'MAX_BLOCKS_EXCEEDED';
  }

  const seenBlockIds = new Set();
  (state.blocks || []).forEach((block, idx) => {
    const blockId = block?.id ? String(block.id) : '';
    if (!blockId || blockId.length > 64) {
      errors[`blocks.${idx}.id`] = 'INVALID_BLOCK_ID';
    } else if (seenBlockIds.has(blockId)) {
      errors[`blocks.${idx}.id`] = 'DUPLICATE_BLOCK_ID';
    } else {
      seenBlockIds.add(blockId);
    }

    if (!Number.isInteger(Number(block?.order)) || Number(block.order) < 0) {
      errors[`blocks.${idx}.order`] = 'INVALID_ORDER';
    }

    const supported = isSupportedBlockType(block?.type);
    if (!supported) {
      hasUnsupportedBlocks = true;
      if (initialUnsupportedBlockIds.has(blockId)) {
        warnings.push({ code: 'UNSUPPORTED_BLOCK_TYPE', blockId, type: block?.type, index: idx });
      } else {
        errors[`blocks.${idx}.type`] = 'UNSUPPORTED_BLOCK_TYPE';
      }
    }

    const layout = block?.layout || {};
    if (layout.width && !LAYOUT_ENUMS.width.includes(layout.width)) {
      errors[`blocks.${idx}.layout.width`] = 'INVALID_LAYOUT_ENUM';
    }
    if (layout.align && !LAYOUT_ENUMS.align.includes(layout.align)) {
      errors[`blocks.${idx}.layout.align`] = 'INVALID_LAYOUT_ENUM';
    }
    if (layout.ratio && !LAYOUT_ENUMS.ratio.includes(layout.ratio)) {
      errors[`blocks.${idx}.layout.ratio`] = 'INVALID_LAYOUT_ENUM';
    }
    if (layout.gap && !LAYOUT_ENUMS.gap.includes(layout.gap)) {
      errors[`blocks.${idx}.layout.gap`] = 'INVALID_LAYOUT_ENUM';
    }
    if (layout.bgColor !== null && layout.bgColor !== undefined && layout.bgColor !== '' && !HEX_COLOR_REGEX.test(layout.bgColor)) {
      errors[`blocks.${idx}.layout.bgColor`] = 'INVALID_HEX';
    }

    const mediaIds = block?.mediaIds || [];
    if (mediaIds.length > BUILDER_LIMITS.maxMediaPerBlock) {
      errors[`blocks.${idx}.mediaIds`] = 'MAX_MEDIA_PER_BLOCK';
    } else if (mediaIds.some((id) => !Number.isInteger(Number(id)) || Number(id) < 1)) {
      errors[`blocks.${idx}.mediaIds`] = 'INVALID_MEDIA_ID';
    }

    if (block?.embedUrl && !isValidEmbedUrl(block.embedUrl)) {
      const embedKey = `${blockId}:${String(block.embedUrl).trim()}`;
      if (initialInvalidEmbedKeys.has(embedKey)) {
        warnings.push({ code: 'LEGACY_INVALID_EMBED_URL', blockId, index: idx });
      } else {
        errors[`blocks.${idx}.embedUrl`] = 'INVALID_EMBED_URL';
      }
    }

    if (containsUnsafeHtml(block?.content)) {
      errors[`blocks.${idx}.content`] = 'UNSAFE_HTML';
    }

    // Validate color_palette swatch HEX values across both locales
    if (block?.type === 'color_palette') {
      ['en', 'ar'].forEach((loc) => {
        const swatches = block?.content?.[loc]?.swatches;
        if (!Array.isArray(swatches)) return;
        swatches.forEach((raw, sIdx) => {
          const hex = typeof raw === 'string' ? raw : raw?.hex;
          if (hex !== undefined && hex !== null && String(hex).trim() !== '' && !isValidHexColor(String(hex))) {
            errors[`blocks.${idx}.content.${loc}.swatches.${sIdx}.hex`] = 'INVALID_HEX';
          }
        });
      });
    }
  });

  if (validMediaIds instanceof Set) {
    const unresolved = findUnresolvedMediaReferences(state.blocks || [], validMediaIds);
    const existingUnresolved = [];
    unresolved.forEach((ref) => {
      const key = `${ref.blockId}:${ref.mediaId}`;
      if (initialUnresolvedMediaKeys.has(key)) {
        existingUnresolved.push(ref);
      } else {
        const blockIdx = (state.blocks || []).findIndex((b) => String(b.id) === String(ref.blockId));
        if (blockIdx >= 0) {
          errors[`blocks.${blockIdx}.mediaIds`] = 'NEW_INVALID_MEDIA_REFERENCE';
        }
      }
    });
    if (existingUnresolved.length > 0) {
      warnings.push({ code: 'UNRESOLVED_MEDIA_REFERENCES', items: existingUnresolved });
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    warnings,
    hasUnsupportedBlocks,
  };
}

/**
 * Translate raw validation error codes into localized human-readable messages.
 */
export function formatValidationError(code, t) {
  const map = t?.builder?.validation || {};
  const fallback = {
    REQUIRED: 'This field is required.',
    INVALID_SLUG: 'Slug may only contain letters, numbers, dashes, and underscores.',
    MAX_LENGTH: 'Value exceeds maximum allowed length.',
    MIN_ONE: 'At least one item is required.',
    INVALID_URL: 'Enter a valid HTTP or HTTPS URL.',
    INVALID_HEX: 'Enter a valid hex color (e.g. #b6f04a).',
    INVALID_RANGE: 'Value is outside the allowed range.',
    INVALID_BOOLEAN: 'Must be a boolean value.',
    INVALID_ORDER: 'Order must be a non-negative integer.',
    MAX_CHAPTERS_EXCEEDED: 'Maximum of 25 chapters allowed.',
    MAX_BLOCKS_EXCEEDED: 'Maximum of 60 blocks allowed.',
    INVALID_BLOCK_ID: 'Block ID is invalid.',
    DUPLICATE_BLOCK_ID: 'Duplicate block ID detected.',
    UNSUPPORTED_BLOCK_TYPE: 'Unsupported block type.',
    INVALID_LAYOUT_ENUM: 'Invalid layout option.',
    MAX_MEDIA_PER_BLOCK: 'Maximum of 20 media items per block.',
    INVALID_MEDIA_ID: 'Media ID must be a positive integer.',
    NEW_INVALID_MEDIA_REFERENCE: 'Referenced media does not belong to this project.',
    INVALID_EMBED_URL: 'Embed URL must use HTTPS and point to YouTube, Vimeo, or Figma.',
    UNSAFE_HTML: 'Raw HTML tags, SVG markup, or inline scripts are not allowed.',
  };
  return map[code] || fallback[code] || code;
}
