/**
 * Pure Media Usage & Safety Utilities — Phase 6E.3
 *
 * Inspects references across BOTH:
 * - Current authoritative editor state (`blocks`, `chapters`, `thumbnail`)
 * - Last successfully persisted project state (`persistedBlocks`, `persistedChapters`, `persistedThumbnail`)
 *
 * Never trusts an incomplete/malformed reference inventory as proof an asset is unused.
 */

export function parsePositiveMediaId(raw) {
  if (typeof raw === 'boolean' || raw === null || raw === undefined) return null;
  if (typeof raw === 'string' && raw.trim() === '') return null;
  const num = Number(raw);
  return Number.isInteger(num) && num >= 1 ? num : null;
}

export function isSafeMediaUrl(url) {
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return true;
  try {
    const parsed = new URL(trimmed);
    if (parsed.username || parsed.password) return false;
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function normalizeUrlForExactMatch(url) {
  return typeof url === 'string' ? url.trim() : '';
}

function collectBlockRefs(blocks, targetId, sourceLabel, outMap, inventoryIssues) {
  if (blocks === undefined || blocks === null) return;
  if (!Array.isArray(blocks)) {
    inventoryIssues.push(`malformed_${sourceLabel}_blocks`);
    return;
  }

  blocks.forEach((block, index) => {
    if (!block || typeof block !== 'object') {
      inventoryIssues.push(`malformed_${sourceLabel}_block_${index}`);
      return;
    }
    if (block.mediaIds !== undefined && block.mediaIds !== null && !Array.isArray(block.mediaIds)) {
      inventoryIssues.push(`malformed_${sourceLabel}_mediaIds_${index}`);
      return;
    }
    const mediaIds = Array.isArray(block.mediaIds) ? block.mediaIds : [];
    let hasRef = false;
    for (const rawId of mediaIds) {
      const parsedId = parsePositiveMediaId(rawId);
      if (parsedId === null) {
        inventoryIssues.push(`invalid_${sourceLabel}_mediaId_${index}`);
        continue;
      }
      if (parsedId === targetId) {
        hasRef = true;
      }
    }

    if (hasRef) {
      const blockId = String(block.id || `${sourceLabel}-blk-${index}`);
      const existing = outMap.get(blockId);
      if (existing) {
        if (!existing.sources.includes(sourceLabel)) {
          existing.sources.push(sourceLabel);
        }
      } else {
        outMap.set(blockId, {
          id: blockId,
          type: typeof block.type === 'string' && block.type ? block.type : 'unknown',
          index,
          sources: [sourceLabel],
        });
      }
    }
  });
}

function collectChapterRefs(chapters, targetUrl, sourceLabel, outMap, inventoryIssues) {
  if (chapters === undefined || chapters === null) return;
  if (!Array.isArray(chapters)) {
    inventoryIssues.push(`malformed_${sourceLabel}_chapters`);
    return;
  }

  chapters.forEach((chapter, index) => {
    if (!chapter || typeof chapter !== 'object') {
      inventoryIssues.push(`malformed_${sourceLabel}_chapter_${index}`);
      return;
    }
    if (chapter.media !== undefined && chapter.media !== null && !Array.isArray(chapter.media)) {
      inventoryIssues.push(`malformed_${sourceLabel}_chapter_media_${index}`);
      return;
    }
    const urls = Array.isArray(chapter.media) ? chapter.media : [];
    const matched =
      Boolean(targetUrl) &&
      urls.some((u) => typeof u === 'string' && normalizeUrlForExactMatch(u) === targetUrl);

    if (matched) {
      const chId = String(chapter.id || `ch-${index + 1}`);
      const existing = outMap.get(chId);
      if (existing) {
        if (!existing.sources.includes(sourceLabel)) {
          existing.sources.push(sourceLabel);
        }
      } else {
        outMap.set(chId, {
          id: chId,
          index,
          sources: [sourceLabel],
        });
      }
    }
  });
}

export function analyzeMediaUsage(
  mediaItem,
  {
    blocks = [],
    chapters = [],
    thumbnail = null,
    persistedBlocks = [],
    persistedChapters = [],
    persistedThumbnail = null,
    referenceInventoryComplete = true,
  } = {}
) {
  const targetId = parsePositiveMediaId(mediaItem?.id);
  const targetUrl = normalizeUrlForExactMatch(mediaItem?.url);
  const inventoryIssues = [];

  if (targetId === null) {
    inventoryIssues.push('invalid_target_media_id');
  }
  if (!referenceInventoryComplete) {
    inventoryIssues.push('incomplete_reference_inventory');
  }

  const blockRefMap = new Map();
  const chapterRefMap = new Map();

  if (targetId !== null) {
    collectBlockRefs(blocks, targetId, 'current', blockRefMap, inventoryIssues);
    collectBlockRefs(persistedBlocks, targetId, 'persisted', blockRefMap, inventoryIssues);
  }

  collectChapterRefs(chapters, targetUrl, 'current', chapterRefMap, inventoryIssues);
  collectChapterRefs(persistedChapters, targetUrl, 'persisted', chapterRefMap, inventoryIssues);

  const referencingBlocks = Array.from(blockRefMap.values());
  const referencingChapters = Array.from(chapterRefMap.values());

  const currentThumbId = parsePositiveMediaId(thumbnail?.id);
  const persistedThumbId = parsePositiveMediaId(persistedThumbnail?.id);
  const isThumbnail =
    targetId !== null &&
    ((currentThumbId !== null && currentThumbId === targetId) ||
      (persistedThumbId !== null && persistedThumbId === targetId));

  const hasCurrentRef =
    referencingBlocks.some((b) => b.sources.includes('current')) ||
    referencingChapters.some((c) => c.sources.includes('current')) ||
    (targetId !== null && currentThumbId === targetId);

  const hasPersistedRef =
    referencingBlocks.some((b) => b.sources.includes('persisted')) ||
    referencingChapters.some((c) => c.sources.includes('persisted')) ||
    (targetId !== null && persistedThumbId === targetId);

  const isInUse =
    referencingBlocks.length > 0 ||
    referencingChapters.length > 0 ||
    isThumbnail;

  const inventoryTrusted = inventoryIssues.length === 0;
  const status = !inventoryTrusted
    ? 'unknown'
    : isInUse
      ? 'in_use'
      : 'unused';

  return {
    mediaId: targetId,
    status,
    inventoryTrusted,
    inventoryIssues,
    isInUse,
    hasCurrentRef,
    hasPersistedRef,
    isThumbnail,
    blockCount: referencingBlocks.length,
    chapterCount: referencingChapters.length,
    totalRefCount:
      referencingBlocks.length +
      referencingChapters.length +
      (isThumbnail ? 1 : 0),
    referencingBlocks,
    referencingChapters,
    canDeleteSafely: inventoryTrusted && !isInUse,
  };
}

/**
 * Determine whether replacing the current persisted cover thumbnail would
 * destroy a media asset still referenced by blocks or chapters.
 */
export function isCoverReplacementBlocked({
  persistedThumbnail = null,
  blocks = [],
  chapters = [],
  persistedBlocks = [],
  persistedChapters = [],
  referenceInventoryComplete = true,
} = {}) {
  const thumbId = parsePositiveMediaId(persistedThumbnail?.id);
  if (thumbId === null) return false;
  if (!referenceInventoryComplete) return true;

  const usage = analyzeMediaUsage(persistedThumbnail, {
    blocks,
    chapters,
    thumbnail: null,
    persistedBlocks,
    persistedChapters,
    persistedThumbnail: null,
    referenceInventoryComplete,
  });
  return usage.referencingBlocks.length > 0 || usage.referencingChapters.length > 0 || !usage.inventoryTrusted;
}

export function buildMediaUsageMap(gallery = [], context = {}) {
  const map = new Map();
  (Array.isArray(gallery) ? gallery : []).forEach((item) => {
    const id = parsePositiveMediaId(item?.id);
    if (id !== null) {
      map.set(id, analyzeMediaUsage(item, context));
    }
  });
  return map;
}

export function filterGalleryAssets(
  gallery = [],
  usageMap = new Map(),
  { search = '', filter = 'all' } = {}
) {
  const q = String(search || '').trim().toLowerCase();

  return (Array.isArray(gallery) ? gallery : []).filter((item) => {
    const id = parsePositiveMediaId(item?.id);
    const usage = id !== null ? usageMap.get(id) : null;
    const isProtectedOrUsed = Boolean(usage?.isInUse || !usage?.canDeleteSafely);

    if (filter === 'in_use' && !usage?.isInUse) return false;
    if (filter === 'unused' && isProtectedOrUsed) return false;

    if (!q) return true;
    const idStr = id !== null ? `#${id} ${id}` : '';
    const urlStr = typeof item?.url === 'string' ? item.url : '';
    return `${idStr} ${urlStr}`.toLowerCase().includes(q);
  });
}

/**
 * Reorder a gallery item using the COMPLETE authoritative gallery array.
 * Rejects reordering when filtered, or when IDs/indexes are invalid or duplicated.
 */
export function buildReorderedGalleryIds(
  fullGallery = [],
  itemId,
  delta,
  { isFiltered = false } = {}
) {
  if (isFiltered) return null;
  if (!Array.isArray(fullGallery) || fullGallery.length < 2) return null;
  if (!Number.isInteger(delta) || delta === 0) return null;

  const parsedTargetId = parsePositiveMediaId(itemId);
  if (parsedTargetId === null) return null;

  const parsedIds = fullGallery.map((item) => parsePositiveMediaId(item?.id));
  if (parsedIds.some((id) => id === null)) return null;
  if (new Set(parsedIds).size !== parsedIds.length) return null;

  const idx = parsedIds.findIndex((id) => id === parsedTargetId);
  if (idx < 0) return null;

  const target = idx + delta;
  if (!Number.isInteger(target) || target < 0 || target >= parsedIds.length) {
    return null;
  }

  const next = [...parsedIds];
  const [moved] = next.splice(idx, 1);
  next.splice(target, 0, moved);
  return next;
}
