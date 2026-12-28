import { getSectionForErrorKey } from './projectSettingsErrorMap.js';

/**
 * Normalize persisted boolean values strictly.
 * Rejects string `"0"` and `"false"` from ever being treated as published.
 */
export function isPersistedPublished(value) {
  if (value === true || value === 1 || value === '1') return true;
  if (typeof value === 'string' && value.trim().toLowerCase() === 'true') {
    return true;
  }
  return false;
}

/**
 * Derive authoritative publication status strictly from persisted state,
 * never from unsaved form toggles.
 */
export function resolvePublicationStatus({
  isNew = false,
  createdProjectId = null,
  baselineIsPublished = false,
} = {}) {
  if (isNew && !createdProjectId) return 'new';
  return isPersistedPublished(baselineIsPublished) ? 'published' : 'draft';
}

/**
 * Derive save status precedence independently of publication status.
 */
export function resolveSaveStatus({
  isNew = false,
  createdProjectId = null,
  isSaving = false,
  pendingAction = null,
  partialSavePending = false,
  hasValidationError = false,
  hasError = false,
  isDirty = false,
} = {}) {
  if (isSaving) {
    if (pendingAction === 'publish') return 'publishing';
    if (pendingAction === 'unpublish') return 'unpublishing';
    if (pendingAction === 'retry') return 'retrying';
    return 'saving';
  }
  if (partialSavePending) return 'partial_save';
  if (hasValidationError) return 'validation_failed';
  if (hasError) return 'save_failed';
  if (isNew && !createdProjectId) return 'not_saved_yet';
  if (isDirty) return 'unsaved_changes';
  return 'all_saved';
}

/**
 * Group validation error keys by Inspector tab, settings section, and block index
 * so the UI can navigate directly to the first failing area without misclassifying
 * unknown keys.
 */
export function buildValidationSummary(errors = {}, blocks = []) {
  const entries = [];
  const byTab = {
    project: [],
    block: [],
    theme: [],
    media: [],
    other: [],
  };

  Object.entries(errors || {}).forEach(([key, rawVal]) => {
    const message = Array.isArray(rawVal) ? rawVal[0] : rawVal;
    if (!message) return;

    let tab = 'other';
    let section = null;
    let blockIndex = null;
    let blockId = null;

    if (key === 'blocks' || key.startsWith('blocks.')) {
      tab = 'block';
      const match = key.match(/^blocks\.(\d+)/);
      if (match) {
        blockIndex = Number(match[1]);
        const targetBlock =
          Array.isArray(blocks) && blockIndex >= 0 && blockIndex < blocks.length
            ? blocks[blockIndex]
            : null;
        blockId = targetBlock?.id ?? null;
      }
    } else if (key === 'theme_settings' || key.startsWith('theme_settings.')) {
      tab = 'theme';
    } else if (key === 'thumbnail' || key.startsWith('thumbnail.')) {
      tab = 'media';
    } else {
      const mappedSection = getSectionForErrorKey(key);
      if (mappedSection) {
        tab = 'project';
        section = mappedSection;
      } else {
        tab = 'other';
      }
    }

    const item = { key, message, tab, section, blockIndex, blockId };
    entries.push(item);
    byTab[tab].push(item);
  });

  const firstNavigable =
    entries.find((e) => e.tab !== 'other') || entries[0] || null;
  const firstTarget = firstNavigable
    ? {
        tab: firstNavigable.tab === 'other' ? 'project' : firstNavigable.tab,
        section: firstNavigable.section,
        blockId: firstNavigable.blockId,
      }
    : null;

  return {
    total: entries.length,
    entries,
    byTab,
    firstTarget,
  };
}
