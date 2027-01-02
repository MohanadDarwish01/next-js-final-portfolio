import { BUILDER_LIMITS, SUPPORTED_BLOCK_REGISTRY, isSupportedBlockType } from '../blockRegistry.js';
import {
  computeContextMenuPosition,
  isInternalMenuScroll,
  resolveBlockTargetIndex,
} from './blockContextMenuUtils.js';

export const QUICK_INSERT_CATEGORY_ORDER = [
  { id: 'media', label: { en: 'Media & Layout', ar: 'الوسائط والتخطيط' } },
  { id: 'editorial', label: { en: 'Editorial & Data', ar: 'التحرير والبيانات' } },
  { id: 'interactive', label: { en: 'Interactive', ar: 'تفاعلي' } },
];

/**
 * Normalizes a stable Quick Insert target descriptor.
 * Returns null if the descriptor is malformed.
 */
export function createQuickInsertTarget({ mode, targetBlockId = null } = {}) {
  if (mode === 'empty' || mode === 'append') {
    return { mode, targetBlockId: null };
  }
  if ((mode === 'before' || mode === 'after') && targetBlockId != null) {
    const id = String(targetBlockId).trim();
    if (!id) return null;
    return { mode, targetBlockId: id };
  }
  return null;
}

/**
 * Resolves a Quick Insert target descriptor against the latest authoritative
 * blocks array. Returns -1 when the target is invalid or its anchor block
 * no longer exists (never silently appends).
 */
export function resolveQuickInsertIndex(blocks, target) {
  if (!Array.isArray(blocks) || !target || typeof target !== 'object') return -1;

  if (target.mode === 'empty') {
    return blocks.length === 0 ? 0 : blocks.length;
  }
  if (target.mode === 'append') {
    return blocks.length;
  }
  if (target.mode === 'before' || target.mode === 'after') {
    const idx = resolveBlockTargetIndex(blocks, target.targetBlockId);
    if (idx === -1) return -1;
    return target.mode === 'before' ? idx : idx + 1;
  }

  return -1;
}

/**
 * Computes availability flags and localized reason key for Quick Insert triggers.
 */
export function getQuickInsertAvailability({
  blocksCount = 0,
  blockMutationsDisabled = false,
  isSaving = false,
  isMediaBusy = false,
  hasUnsupportedBlocks = false,
  partialSavePending = false,
} = {}) {
  const atLimit = blocksCount >= BUILDER_LIMITS.maxBlocks;

  let reasonKey = null;
  if (isSaving) reasonKey = 'reasonSaving';
  else if (isMediaBusy) reasonKey = 'reasonMediaBusy';
  else if (hasUnsupportedBlocks) reasonKey = 'reasonUnsupportedProject';
  else if (partialSavePending) reasonKey = 'reasonPartialSave';
  else if (atLimit) reasonKey = 'reasonBlockLimit';
  else if (blockMutationsDisabled) reasonKey = 'reasonLocked';

  return {
    disabled: Boolean(reasonKey),
    atLimit,
    reasonKey,
  };
}

/**
 * Filters SUPPORTED_BLOCK_REGISTRY (excluding roadmap/unsupported types)
 * and returns non-empty category groups.
 */
export function filterSupportedBlocksForQuickInsert(rawQuery = '') {
  const q = String(rawQuery || '').trim().toLowerCase();

  const matches = Object.values(SUPPORTED_BLOCK_REGISTRY).filter((def) => {
    if (!isSupportedBlockType(def.type)) return false;
    if (!q) return true;
    return (
      def.type.toLowerCase().includes(q) ||
      (def.label?.en || '').toLowerCase().includes(q) ||
      (def.label?.ar || '').toLowerCase().includes(q)
    );
  });

  return QUICK_INSERT_CATEGORY_ORDER.map((cat) => ({
    ...cat,
    items: matches.filter((item) => item.category === cat.id),
  })).filter((cat) => cat.items.length > 0);
}

/**
 * Computes layout-viewport fixed coordinates clamped inside the visible
 * `window.visualViewport` (accounting for mobile virtual keyboard height and offsets).
 */
export function computeVisualViewportPickerPosition({
  anchor,
  menuSize,
  visualViewport,
  isRtl = false,
  gap = 6,
}) {
  const offsetLeft = Number(visualViewport?.offsetLeft) || 0;
  const offsetTop = Number(visualViewport?.offsetTop) || 0;
  const vw = Number(visualViewport?.width) || 0;
  const vh = Number(visualViewport?.height) || 0;

  const localAnchor =
    anchor?.type === 'rect' && anchor.rect
      ? {
          type: 'rect',
          rect: {
            left: anchor.rect.left - offsetLeft,
            right: anchor.rect.right - offsetLeft,
            top: anchor.rect.top - offsetTop,
            bottom: anchor.rect.bottom - offsetTop,
          },
        }
      : anchor?.type === 'point'
        ? {
            type: 'point',
            x: (anchor.x ?? 0) - offsetLeft,
            y: (anchor.y ?? 0) - offsetTop,
          }
        : anchor;

  const localPos = computeContextMenuPosition({
    anchor: localAnchor,
    menuSize,
    viewport: { width: vw, height: vh },
    isRtl,
    gap,
  });

  return {
    left: localPos.left + offsetLeft,
    top: localPos.top + offsetTop,
    maxHeight: localPos.maxHeight,
  };
}

/**
 * Returns true when an external scroll event should dismiss QuickInsertPicker.
 * Internal picker scrolling and focus/keyboard-induced scrolling while the
 * search input is focused do not dismiss the picker.
 */
export function shouldDismissQuickInsertOnScroll({
  target,
  pickerEl,
  activeEl,
  searchInputEl,
} = {}) {
  if (isInternalMenuScroll(target, pickerEl, null)) {
    return false;
  }
  if (searchInputEl && activeEl === searchInputEl) {
    return false;
  }
  return true;
}
