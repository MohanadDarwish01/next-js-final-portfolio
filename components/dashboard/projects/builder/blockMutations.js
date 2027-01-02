import {
  BUILDER_LIMITS,
  LAYOUT_ENUMS,
  createBlockId,
  createEmptyBlock,
  isSupportedBlockType,
} from './blockRegistry.js';

export const MEDIA_BLOCK_TYPES = new Set([
  'full_image',
  'split_media_text',
  'image_grid',
  'carousel',
]);

export function isMediaBlockType(type) {
  return MEDIA_BLOCK_TYPES.has(type);
}

/**
 * Immutably update a single block's `layout` envelope property(ies).
 */
export function updateBlockLayout(blocks = [], blockId, patch = {}) {
  return blocks.map((block) => {
    if (String(block.id) !== String(blockId)) return block;

    const currentLayout =
      block.layout && typeof block.layout === 'object' ? { ...block.layout } : {};
    const nextLayout = { ...currentLayout };

    if ('width' in patch) {
      nextLayout.width = LAYOUT_ENUMS.width.includes(patch.width)
        ? patch.width
        : currentLayout.width;
    }
    if ('align' in patch) {
      nextLayout.align = LAYOUT_ENUMS.align.includes(patch.align)
        ? patch.align
        : currentLayout.align;
    }
    if ('ratio' in patch) {
      nextLayout.ratio = LAYOUT_ENUMS.ratio.includes(patch.ratio)
        ? patch.ratio
        : currentLayout.ratio;
    }
    if ('gap' in patch) {
      nextLayout.gap = LAYOUT_ENUMS.gap.includes(patch.gap)
        ? patch.gap
        : currentLayout.gap;
    }
    if ('bgColor' in patch) {
      const val = patch.bgColor;
      nextLayout.bgColor =
        typeof val === 'string' && val.trim() ? val.trim() : null;
    }

    return {
      ...block,
      layout: nextLayout,
    };
  });
}

/**
 * Immutably update a single block's bilingual `content[locale]` fields
 * without discarding the other locale or unknown content keys.
 */
export function updateBlockContent(blocks = [], blockId, locale, patch = {}) {
  if (locale !== 'en' && locale !== 'ar') return blocks;

  return blocks.map((block) => {
    if (String(block.id) !== String(blockId)) return block;

    const currentContent =
      block.content && typeof block.content === 'object' ? block.content : {};
    const currentLocaleObj =
      currentContent[locale] && typeof currentContent[locale] === 'object'
        ? currentContent[locale]
        : {};

    return {
      ...block,
      content: {
        ...currentContent,
        [locale]: {
          ...currentLocaleObj,
          ...patch,
        },
      },
    };
  });
}

/**
 * Immutably replace a block's `mediaIds` list, enforcing positive integers,
 * deduplication, and the verified max (capped by `maxAllowed` <= 20).
 */
export function updateBlockMediaIds(
  blocks = [],
  blockId,
  nextMediaIds = [],
  maxAllowed = BUILDER_LIMITS.maxMediaPerBlock,
  options = {}
) {
  const { validMediaIds = null } = options;
  const cap = Math.min(maxAllowed, BUILDER_LIMITS.maxMediaPerBlock);

  return blocks.map((block) => {
    if (String(block.id) !== String(blockId)) return block;

    const existingIds = new Set(
      (Array.isArray(block.mediaIds) ? block.mediaIds : []).map((id) => Number(id))
    );
    const sanitized = [];
    const seen = new Set();

    (Array.isArray(nextMediaIds) ? nextMediaIds : []).forEach((raw) => {
      const id = Number(raw);
      if (!Number.isInteger(id) || id < 1 || seen.has(id) || sanitized.length >= cap) {
        return;
      }
      // Reject newly introduced foreign IDs when validMediaIds is provided,
      // while preserving pre-existing unresolved IDs unless explicitly removed.
      if (validMediaIds instanceof Set && !validMediaIds.has(id) && !existingIds.has(id)) {
        return;
      }
      seen.add(id);
      sanitized.push(id);
    });

    return {
      ...block,
      mediaIds: sanitized,
    };
  });
}

/**
 * Immutably remove a single media reference from a block (does NOT delete the underlying file).
 */
export function removeBlockMediaReference(blocks = [], blockId, mediaId) {
  const target = Number(mediaId);
  return blocks.map((block) => {
    if (String(block.id) !== String(blockId)) return block;
    const current = Array.isArray(block.mediaIds) ? block.mediaIds : [];
    return {
      ...block,
      mediaIds: current.filter((id) => Number(id) !== target),
    };
  });
}

/**
 * Immutably reorder a mediaId within a block's `mediaIds` array.
 */
export function moveBlockMediaReference(blocks = [], blockId, index, delta) {
  return blocks.map((block) => {
    if (String(block.id) !== String(blockId)) return block;
    const current = Array.isArray(block.mediaIds) ? [...block.mediaIds] : [];
    const target = index + delta;
    if (target < 0 || target >= current.length) return block;
    const [moved] = current.splice(index, 1);
    current.splice(target, 0, moved);
    return {
      ...block,
      mediaIds: current,
    };
  });
}


export const STUDIO_DND_MIME = {
  BLOCK_INDEX: 'application/x-studio-block-index',
  LIBRARY_TYPE: 'application/x-studio-library-type',
  MEDIA_ID: 'application/x-studio-media-id',
};

export function reorderBlockToIndex(blocks = [], fromIndex, toIndex) {
  if (
    !Array.isArray(blocks) ||
    fromIndex < 0 ||
    fromIndex >= blocks.length ||
    toIndex < 0 ||
    toIndex >= blocks.length ||
    fromIndex === toIndex
  ) {
    return blocks;
  }
  const next = [...blocks];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next.map((block, idx) => ({ ...block, order: idx }));
}

export function insertBlockAtIndex(blocks = [], newBlock, index) {
  const safeIndex = Math.max(0, Math.min(index, blocks.length));
  const next = [...blocks];
  next.splice(safeIndex, 0, newBlock);
  return next.map((block, idx) => ({ ...block, order: idx }));
}

const RENDERABLE_LOCALE_FIELDS_BY_TYPE = {
  full_image: ['alt', 'caption'],
  split_media_text: ['heading', 'body'],
  image_grid: ['heading', 'caption'],
  carousel: ['heading', 'caption'],
  heading_text: ['eyebrow', 'heading', 'body'],
  color_palette: ['heading', 'swatches'],
  metrics_strip: ['heading', 'items'],
  video_embed: ['title', 'caption'],
  prototype_embed: ['title', 'caption'],
};

/**
 * Check whether a block has no meaningful persisted content, media, or embed URL.
 * - `divider` is intentionally visual-only, so it is NOT considered empty.
 * - Unknown/unsupported blocks are NOT considered empty (to protect data integrity).
 * - Finite numbers (including 0) on supported renderable fields count as meaningful content;
 *   NaN, Infinity, and arbitrary unknown numeric metadata do not.
 */
export function isBlockEmpty(block) {
  if (!block || typeof block !== 'object') return true;
  if (block.type === 'divider') return false;

  const renderableFields = RENDERABLE_LOCALE_FIELDS_BY_TYPE[block.type];
  if (!renderableFields) {
    // Unknown/unsupported blocks are never considered empty
    return false;
  }

  const hasMedia = Array.isArray(block.mediaIds) && block.mediaIds.length > 0;
  const hasEmbed =
    typeof block.embedUrl === 'string' && block.embedUrl.trim().length > 0;

  if (hasMedia || hasEmbed) return false;

  const content = block.content || {};
  const locales = [content.en, content.ar].filter(
    (loc) => loc && typeof loc === 'object'
  );

  for (const loc of locales) {
    for (const fieldKey of renderableFields) {
      const val = loc[fieldKey];
      if (typeof val === 'string' && val.trim().length > 0) return false;
      if (typeof val === 'number' && Number.isFinite(val)) return false;
      if (Array.isArray(val) && val.length > 0) return false;
    }
  }

  return true;
}

export function canQuickDeleteBlock({
  readOnly = false,
  blockMutationsDisabled = false,
  isSaving = false,
  isMediaBusy = false,
  partialSavePending = false,
} = {}) {
  return (
    !readOnly &&
    !blockMutationsDisabled &&
    !isSaving &&
    !isMediaBusy &&
    !partialSavePending
  );
}

export function insertBlockAt(
  blocks = [],
  type,
  insertIndex = blocks.length,
  { hasUnsupportedBlocks = false } = {}
) {
  if (hasUnsupportedBlocks) {
    return { blocks, insertedBlock: null, blockedReason: 'UNSUPPORTED_BLOCKS_LOCKED' };
  }
  if (!isSupportedBlockType(type)) {
    return { blocks, insertedBlock: null, blockedReason: 'UNSUPPORTED_BLOCK_TYPE' };
  }
  if (blocks.length >= BUILDER_LIMITS.maxBlocks) {
    return { blocks, insertedBlock: null, blockedReason: 'MAX_BLOCKS_EXCEEDED' };
  }

  const clampedIndex = Math.max(0, Math.min(Number(insertIndex) || 0, blocks.length));
  const newBlock = createEmptyBlock(type, clampedIndex);
  const next = [...blocks];
  next.splice(clampedIndex, 0, newBlock);

  return {
    blocks: next.map((b, idx) => ({ ...b, order: idx })),
    insertedBlock: newBlock,
    blockedReason: null,
  };
}

export function moveBlockAt(
  blocks = [],
  index,
  delta,
  { hasUnsupportedBlocks = false } = {}
) {
  if (hasUnsupportedBlocks) {
    return { blocks, moved: false, blockedReason: 'UNSUPPORTED_BLOCKS_LOCKED' };
  }
  const target = index + delta;
  if (index < 0 || index >= blocks.length || target < 0 || target >= blocks.length) {
    return { blocks, moved: false, blockedReason: null };
  }
  const next = [...blocks];
  const [item] = next.splice(index, 1);
  next.splice(target, 0, item);

  return {
    blocks: next.map((b, idx) => ({ ...b, order: idx })),
    moved: true,
    blockedReason: null,
  };
}

export function duplicateBlockAt(
  blocks = [],
  index,
  { hasUnsupportedBlocks = false } = {}
) {
  if (hasUnsupportedBlocks) {
    return { blocks, duplicatedBlock: null, blockedReason: 'UNSUPPORTED_BLOCKS_LOCKED' };
  }
  if (blocks.length >= BUILDER_LIMITS.maxBlocks) {
    return { blocks, duplicatedBlock: null, blockedReason: 'MAX_BLOCKS_EXCEEDED' };
  }
  const source = blocks[index];
  if (!source || !isSupportedBlockType(source.type)) {
    return { blocks, duplicatedBlock: null, blockedReason: 'UNSUPPORTED_BLOCK_TYPE' };
  }

  const clone = {
    ...structuredClone(source),
    id: createBlockId(),
  };
  const next = [...blocks];
  next.splice(index + 1, 0, clone);

  return {
    blocks: next.map((b, idx) => ({ ...b, order: idx })),
    duplicatedBlock: clone,
    blockedReason: null,
  };
}

export function removeBlockById(
  blocks = [],
  blockId,
  { hasUnsupportedBlocks = false } = {}
) {
  if (hasUnsupportedBlocks) {
    return { blocks, removed: false, blockedReason: 'UNSUPPORTED_BLOCKS_LOCKED' };
  }
  const filtered = blocks.filter((b) => b.id !== blockId);
  if (filtered.length === blocks.length) {
    return { blocks, removed: false, blockedReason: null };
  }
  return {
    blocks: filtered.map((b, idx) => ({ ...b, order: idx })),
    removed: true,
    blockedReason: null,
  };
}

export function createNavigationGuardController() {
  let activeGuard = null;

  return {
    register(fn) {
      activeGuard = typeof fn === 'function' ? fn : null;
      return () => {
        if (activeGuard === fn) {
          activeGuard = null;
        }
      };
    },
    confirm(event, targetHref = null, currentPathname = null) {
      if (
        event &&
        (event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey ||
          (typeof event.button === 'number' && event.button !== 0))
      ) {
        return true;
      }

      if (targetHref && currentPathname && targetHref === currentPathname) {
        return true;
      }

      if (!activeGuard) return true;

      const allowed = Boolean(activeGuard());
      if (!allowed && event && typeof event.preventDefault === 'function') {
        event.preventDefault();
      }
      return allowed;
    },
    hasActiveGuard() {
      return Boolean(activeGuard);
    },
  };
}


export const EDITORIAL_BLOCK_TYPES = new Set([
  'heading_text',
  'color_palette',
  'metrics_strip',
  'divider',
]);

export function isEditorialBlockType(type) {
  return EDITORIAL_BLOCK_TYPES.has(type);
}

const ALLOWED_ARRAY_KEYS_BY_BLOCK = {
  color_palette: 'swatches',
  metrics_strip: 'items',
};

function isValidTargetForArrayKey(block, arrayKey) {
  return Boolean(block && ALLOWED_ARRAY_KEYS_BY_BLOCK[block.type] === arrayKey);
}

/**
 * Immutably append an item to `block.content[locale][arrayKey]`
 * without affecting the other locale or unknown block properties.
 */
export function addLocaleListItem(
  blocks = [],
  blockId,
  locale,
  arrayKey,
  newItem,
  { hasUnsupportedBlocks = false } = {}
) {
  if (hasUnsupportedBlocks) return blocks;
  if ((locale !== 'en' && locale !== 'ar') || newItem === undefined) return blocks;

  let changed = false;
  const next = blocks.map((block) => {
    if (String(block.id) !== String(blockId)) return block;
    if (!isValidTargetForArrayKey(block, arrayKey)) return block;

    const currentContent =
      block.content && typeof block.content === 'object' ? block.content : {};
    const currentLocaleObj =
      currentContent[locale] && typeof currentContent[locale] === 'object'
        ? currentContent[locale]
        : {};
    const rawList = currentLocaleObj[arrayKey];
    if (rawList !== undefined && rawList !== null && !Array.isArray(rawList)) {
      return block;
    }
    const currentList = Array.isArray(rawList) ? rawList : [];

    changed = true;
    return {
      ...block,
      content: {
        ...currentContent,
        [locale]: {
          ...currentLocaleObj,
          [arrayKey]: [...currentList, structuredClone(newItem)],
        },
      },
    };
  });

  return changed ? next : blocks;
}

/**
 * Immutably update an item at `index` inside `block.content[locale][arrayKey]`.
 * Preserves unknown nested properties on object items and safely upgrades legacy string swatches.
 */
export function updateLocaleListItem(
  blocks = [],
  blockId,
  locale,
  arrayKey,
  index,
  patch,
  { hasUnsupportedBlocks = false } = {}
) {
  if (hasUnsupportedBlocks) return blocks;
  if ((locale !== 'en' && locale !== 'ar') || !Number.isInteger(index) || patch === undefined) {
    return blocks;
  }

  let changed = false;
  const next = blocks.map((block) => {
    if (String(block.id) !== String(blockId)) return block;
    if (!isValidTargetForArrayKey(block, arrayKey)) return block;

    const currentContent =
      block.content && typeof block.content === 'object' ? block.content : {};
    const currentLocaleObj =
      currentContent[locale] && typeof currentContent[locale] === 'object'
        ? currentContent[locale]
        : {};
    const rawList = currentLocaleObj[arrayKey];
    if (!Array.isArray(rawList) || index < 0 || index >= rawList.length) {
      return block;
    }

    const currentList = [...rawList];
    const existing = currentList[index];
    const clonedPatch =
      typeof patch === 'object' && patch !== null ? structuredClone(patch) : patch;

    if (typeof existing === 'string') {
      currentList[index] =
        typeof clonedPatch === 'string'
          ? clonedPatch
          : { hex: existing, name: '', role: '', ...clonedPatch };
    } else if (existing && typeof existing === 'object') {
      if (typeof clonedPatch !== 'object' || clonedPatch === null) return block;
      currentList[index] = { ...existing, ...clonedPatch };
    } else {
      currentList[index] = clonedPatch;
    }

    changed = true;
    return {
      ...block,
      content: {
        ...currentContent,
        [locale]: {
          ...currentLocaleObj,
          [arrayKey]: currentList,
        },
      },
    };
  });

  return changed ? next : blocks;
}

/**
 * Immutably reorder an item inside `block.content[locale][arrayKey]`.
 */
export function moveLocaleListItem(
  blocks = [],
  blockId,
  locale,
  arrayKey,
  index,
  delta,
  { hasUnsupportedBlocks = false } = {}
) {
  if (hasUnsupportedBlocks) return blocks;
  if (
    (locale !== 'en' && locale !== 'ar') ||
    !Number.isInteger(index) ||
    !Number.isInteger(delta)
  ) {
    return blocks;
  }

  let changed = false;
  const next = blocks.map((block) => {
    if (String(block.id) !== String(blockId)) return block;
    if (!isValidTargetForArrayKey(block, arrayKey)) return block;

    const currentContent =
      block.content && typeof block.content === 'object' ? block.content : {};
    const currentLocaleObj =
      currentContent[locale] && typeof currentContent[locale] === 'object'
        ? currentContent[locale]
        : {};
    const rawList = currentLocaleObj[arrayKey];
    if (!Array.isArray(rawList)) return block;

    const target = index + delta;
    if (index < 0 || index >= rawList.length || target < 0 || target >= rawList.length || target === index) {
      return block;
    }

    const currentList = [...rawList];
    const [moved] = currentList.splice(index, 1);
    currentList.splice(target, 0, moved);

    changed = true;
    return {
      ...block,
      content: {
        ...currentContent,
        [locale]: {
          ...currentLocaleObj,
          [arrayKey]: currentList,
        },
      },
    };
  });

  return changed ? next : blocks;
}

/**
 * Immutably remove an item at `index` inside `block.content[locale][arrayKey]`.
 */
export function removeLocaleListItem(
  blocks = [],
  blockId,
  locale,
  arrayKey,
  index,
  { hasUnsupportedBlocks = false } = {}
) {
  if (hasUnsupportedBlocks) return blocks;
  if ((locale !== 'en' && locale !== 'ar') || !Number.isInteger(index)) {
    return blocks;
  }

  let changed = false;
  const next = blocks.map((block) => {
    if (String(block.id) !== String(blockId)) return block;
    if (!isValidTargetForArrayKey(block, arrayKey)) return block;

    const currentContent =
      block.content && typeof block.content === 'object' ? block.content : {};
    const currentLocaleObj =
      currentContent[locale] && typeof currentContent[locale] === 'object'
        ? currentContent[locale]
        : {};
    const rawList = currentLocaleObj[arrayKey];
    if (!Array.isArray(rawList) || index < 0 || index >= rawList.length) {
      return block;
    }

    changed = true;
    return {
      ...block,
      content: {
        ...currentContent,
        [locale]: {
          ...currentLocaleObj,
          [arrayKey]: rawList.filter((_, i) => i !== index),
        },
      },
    };
  });

  return changed ? next : blocks;
}


export const INTERACTIVE_BLOCK_TYPES = new Set([
  'video_embed',
  'prototype_embed',
]);

export function isInteractiveBlockType(type) {
  return INTERACTIVE_BLOCK_TYPES.has(type);
}

/**
 * Immutably update a block's top-level `embedUrl` envelope field.
 * Rejects non-interactive blocks, respects `hasUnsupportedBlocks`,
 * normalizes empty/whitespace-only strings to `null`, and avoids no-op dirty changes.
 */
export function updateBlockEmbedUrl(
  blocks = [],
  blockId,
  rawUrl,
  { hasUnsupportedBlocks = false } = {}
) {
  if (hasUnsupportedBlocks) return blocks;

  const normalized =
    typeof rawUrl === 'string' && rawUrl.trim() !== '' ? rawUrl.trim() : null;

  let changed = false;
  const next = blocks.map((block) => {
    if (String(block.id) !== String(blockId)) return block;
    if (!isInteractiveBlockType(block.type)) return block;
    const current = block.embedUrl ?? null;
    if (current === normalized) return block;
    changed = true;
    return {
      ...block,
      embedUrl: normalized,
    };
  });

  return changed ? next : blocks;
}
