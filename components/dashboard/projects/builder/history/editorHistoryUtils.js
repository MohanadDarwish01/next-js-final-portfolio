/**
 * Unified Local Editor History Utilities — Phase 6I.1B
 *
 * Pure, immutable snapshot & transaction helpers tested directly in Node.
 * Tracks only locally editable project fields (excluding publication state,
 * server metadata, File objects, blob URLs, UI navigation, and caches).
 */

export const EDITOR_HISTORY_LIMIT = 50;
export const DEFAULT_GROUP_WINDOW_MS = 500;

export const TRACKED_HISTORY_FIELDS = Object.freeze([
  'project_category_id',
  'slug',
  'template_type',
  'category_label',
  'title',
  'description',
  'content',
  'quote',
  'quote_author',
  'quote_author_role',
  'metrics',
  'tags',
  'client_name',
  'project_year',
  'live_url',
  'github_url',
  'fallback_image',
  'featured',
  'sort_order',
  'chapters',
  'blocks',
  'theme_settings',
]);

/**
 * Extract an immutable deep-cloned snapshot containing only approved
 * locally editable project fields. Excludes `is_published`, server metadata,
 * File objects, blob URLs, and UI state.
 */
export function extractHistorySnapshot(state) {
  const source = state && typeof state === 'object' ? state : {};
  const snapshot = {};

  for (const field of TRACKED_HISTORY_FIELDS) {
    if (field in source && source[field] !== undefined) {
      snapshot[field] = structuredClone(source[field]);
    }
  }

  return snapshot;
}

/**
 * Apply a historical snapshot onto `currentState` while preserving
 * non-tracked fields (such as `is_published` and any excluded runtime fields).
 */
export function applyHistorySnapshot(currentState, snapshot) {
  const base = currentState && typeof currentState === 'object' ? { ...currentState } : {};
  const restored = snapshot && typeof snapshot === 'object' ? snapshot : {};

  for (const field of TRACKED_HISTORY_FIELDS) {
    if (field in restored) {
      base[field] = structuredClone(restored[field]);
    }
  }

  return base;
}

export function areHistorySnapshotsEqual(a, b) {
  if (a === b) return true;
  if (!a || !b) return false;
  return JSON.stringify(a) === JSON.stringify(b);
}

/**
 * Create a fresh bounded history state initialized with `initialState`.
 */
export function createHistoryState(initialState) {
  return {
    past: [],
    present: extractHistorySnapshot(initialState),
    future: [],
    activeGroupKey: null,
    lastTimestamp: 0,
  };
}

/**
 * Record a meaningful editor transaction.
 * - Rejects no-op edits where tracked state is identical to `present`.
 * - Invalidates `future` (Redo stack) on any new edit.
 * - Groups consecutive edits sharing the same `groupKey` within `groupWindowMs`.
 * - Enforces `EDITOR_HISTORY_LIMIT` (50) on `past`.
 */
export function recordHistoryTransaction(
  history,
  nextState,
  meta = {},
  options = {}
) {
  const {
    limit = EDITOR_HISTORY_LIMIT,
    groupWindowMs = DEFAULT_GROUP_WINDOW_MS,
    now = Date.now(),
  } = options;

  const baseHistory = history || createHistoryState(nextState);
  const nextSnapshot = extractHistorySnapshot(nextState);

  if (areHistorySnapshotsEqual(baseHistory.present, nextSnapshot)) {
    return baseHistory;
  }

  const groupKey = typeof meta.groupKey === 'string' && meta.groupKey ? meta.groupKey : null;
  const entryMeta = {
    actionId: meta.actionId || 'edit',
    labelKey: meta.labelKey || null,
    blockId: meta.blockId ?? null,
    timestamp: now,
    groupKey,
  };

  const canGroup =
    Boolean(groupKey) &&
    baseHistory.future.length === 0 &&
    baseHistory.past.length > 0 &&
    baseHistory.activeGroupKey === groupKey &&
    now - baseHistory.lastTimestamp <= groupWindowMs;

  if (canGroup) {
    return {
      past: baseHistory.past,
      present: nextSnapshot,
      future: [],
      activeGroupKey: groupKey,
      lastTimestamp: now,
    };
  }

  const nextPast = [
    ...baseHistory.past,
    { snapshot: baseHistory.present, meta: entryMeta },
  ].slice(-limit);

  return {
    past: nextPast,
    present: nextSnapshot,
    future: [],
    activeGroupKey: groupKey,
    lastTimestamp: now,
  };
}

export function finalizeHistoryGroup(history) {
  if (!history || history.activeGroupKey === null) return history;
  return {
    ...history,
    activeGroupKey: null,
  };
}

/**
 * Verify that restoring `targetSnapshot` will not re-introduce references to
 * media assets that have been authoritatively deleted from the project gallery.
 *
 * Pre-existing unresolved media IDs already present in `currentState` are
 * tolerated, and incomplete/untrusted media inventories never trigger false
 * rejections.
 */
export function validateHistoryMediaReferences(
  targetSnapshot,
  currentState,
  { validMediaIds = null, mediaInventoryTrusted = true, deletedMediaUrls = null } = {}
) {
  if (!mediaInventoryTrusted || !(validMediaIds instanceof Set)) {
    return { safe: true, missingMediaIds: [], missingMediaUrls: [] };
  }

  const currentMediaIds = new Set();
  for (const block of currentState?.blocks || []) {
    for (const rawId of block?.mediaIds || []) {
      const id = Number(rawId);
      if (Number.isInteger(id) && id >= 1) currentMediaIds.add(id);
    }
  }

  const missing = new Set();
  for (const block of targetSnapshot?.blocks || []) {
    for (const rawId of block?.mediaIds || []) {
      const id = Number(rawId);
      if (
        Number.isInteger(id) &&
        id >= 1 &&
        !validMediaIds.has(id) &&
        !currentMediaIds.has(id)
      ) {
        missing.add(id);
      }
    }
  }

  const missingUrls = new Set();
  if (deletedMediaUrls instanceof Set && deletedMediaUrls.size > 0) {
    const currentChapterUrls = new Set();
    for (const ch of currentState?.chapters || []) {
      for (const u of ch?.media || []) {
        if (typeof u === 'string' && u.trim()) currentChapterUrls.add(u.trim());
      }
    }
    for (const ch of targetSnapshot?.chapters || []) {
      for (const u of ch?.media || []) {
        const norm = typeof u === 'string' ? u.trim() : '';
        if (norm && deletedMediaUrls.has(norm) && !currentChapterUrls.has(norm)) {
          missingUrls.add(norm);
        }
      }
    }
  }

  const missingMediaIds = Array.from(missing);
  const missingMediaUrls = Array.from(missingUrls);
  return {
    safe: missingMediaIds.length === 0 && missingMediaUrls.length === 0,
    missingMediaIds,
    missingMediaUrls,
  };
}

/**
 * Step backward one transaction in local history.
 */
export function stepHistoryUndo(
  history,
  currentState,
  mediaCheckOptions = {},
  { limit = EDITOR_HISTORY_LIMIT } = {}
) {
  if (!history || history.past.length === 0) {
    return {
      applied: false,
      blockedReason: 'EMPTY_UNDO',
      missingMediaIds: [],
      history,
      nextState: currentState,
      meta: null,
    };
  }

  const targetEntry = history.past[history.past.length - 1];
  const mediaCheck = validateHistoryMediaReferences(
    targetEntry.snapshot,
    currentState,
    mediaCheckOptions
  );

  if (!mediaCheck.safe) {
    return {
      applied: false,
      blockedReason: 'MISSING_MEDIA',
      missingMediaIds: mediaCheck.missingMediaIds,
      history,
      nextState: currentState,
      meta: targetEntry.meta,
    };
  }

  const currentSnapshot = extractHistorySnapshot(currentState);
  const nextPast = history.past.slice(0, -1);
  const nextFuture = [
    ...history.future,
    { snapshot: currentSnapshot, meta: targetEntry.meta },
  ].slice(-limit);

  return {
    applied: true,
    blockedReason: null,
    missingMediaIds: [],
    history: {
      past: nextPast,
      present: targetEntry.snapshot,
      future: nextFuture,
      activeGroupKey: null,
      lastTimestamp: 0,
    },
    nextState: applyHistorySnapshot(currentState, targetEntry.snapshot),
    meta: targetEntry.meta,
  };
}

/**
 * Step forward one transaction in local history.
 */
export function stepHistoryRedo(
  history,
  currentState,
  mediaCheckOptions = {},
  { limit = EDITOR_HISTORY_LIMIT } = {}
) {
  if (!history || history.future.length === 0) {
    return {
      applied: false,
      blockedReason: 'EMPTY_REDO',
      missingMediaIds: [],
      history,
      nextState: currentState,
      meta: null,
    };
  }

  const targetEntry = history.future[history.future.length - 1];
  const mediaCheck = validateHistoryMediaReferences(
    targetEntry.snapshot,
    currentState,
    mediaCheckOptions
  );

  if (!mediaCheck.safe) {
    return {
      applied: false,
      blockedReason: 'MISSING_MEDIA',
      missingMediaIds: mediaCheck.missingMediaIds,
      history,
      nextState: currentState,
      meta: targetEntry.meta,
    };
  }

  const currentSnapshot = extractHistorySnapshot(currentState);
  const nextFuture = history.future.slice(0, -1);
  const nextPast = [
    ...history.past,
    { snapshot: currentSnapshot, meta: targetEntry.meta },
  ].slice(-limit);

  return {
    applied: true,
    blockedReason: null,
    missingMediaIds: [],
    history: {
      past: nextPast,
      present: targetEntry.snapshot,
      future: nextFuture,
      activeGroupKey: null,
      lastTimestamp: 0,
    },
    nextState: applyHistorySnapshot(currentState, targetEntry.snapshot),
    meta: targetEntry.meta,
  };
}
