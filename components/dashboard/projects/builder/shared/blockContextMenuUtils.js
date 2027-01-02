import { BUILDER_LIMITS, isSupportedBlockType } from '../blockRegistry.js';

const VIEWPORT_PADDING = 8;

/**
 * Returns true if the event target is an editable form control where
 * the browser's native context menu should be preserved.
 */
export function isEditableTarget(target) {
    if (!target || typeof target.closest !== 'function') return false;
    return Boolean(target.closest('input, textarea, select, [contenteditable="true"]'));
}

/**
 * Resolves a block's current array index from its stable block ID.
 * Returns -1 if not found.
 */
export function resolveBlockTargetIndex(blocks, targetBlockId) {
    if (!Array.isArray(blocks) || targetBlockId == null) return -1;
    const target = String(targetBlockId);
    return blocks.findIndex((block) => String(block?.id) === target);
}

/**
 * Computes availability flags and optional localized reason keys
 * for every BlockContextMenu action.
 */
export function getBlockContextMenuAvailability({
    blocks = [],
    targetIndex = -1,
    block = null,
    blockMutationsDisabled = false,
    isSaving = false,
    isMediaBusy = false,
    hasUnsupportedBlocks = false,
    partialSavePending = false,
} = {}) {
    const total = blocks.length;
    const validTarget = targetIndex >= 0 && targetIndex < total && Boolean(block);
    const atLimit = total >= BUILDER_LIMITS.maxBlocks;
    const supported = validTarget ? isSupportedBlockType(block.type) : false;

    const isLocked =
        blockMutationsDisabled ||
        isSaving ||
        isMediaBusy ||
        hasUnsupportedBlocks ||
        partialSavePending;

    let lockReasonKey = null;
    if (isSaving) lockReasonKey = 'reasonSaving';
    else if (isMediaBusy) lockReasonKey = 'reasonMediaBusy';
    else if (hasUnsupportedBlocks) lockReasonKey = 'reasonUnsupportedProject';
    else if (partialSavePending) lockReasonKey = 'reasonPartialSave';

    const canMoveUp = validTarget && !isLocked && targetIndex > 0;
    const canMoveDown = validTarget && !isLocked && targetIndex < total - 1;
    const canDuplicate = validTarget && !isLocked && !atLimit && supported;
    const canInsert = validTarget && !isLocked && !atLimit;
    const canDelete = validTarget && !isLocked;

    return {
        validTarget,
        editSettings: { disabled: !validTarget, reasonKey: null },
        moveUp: {
            disabled: !canMoveUp,
            reasonKey: lockReasonKey || (targetIndex === 0 ? 'reasonFirstBlock' : null),
        },
        moveDown: {
            disabled: !canMoveDown,
            reasonKey: lockReasonKey || (targetIndex === total - 1 ? 'reasonLastBlock' : null),
        },
        duplicate: {
            disabled: !canDuplicate,
            reasonKey:
                lockReasonKey ||
                (!supported ? 'reasonUnsupportedBlock' : atLimit ? 'reasonBlockLimit' : null),
        },
        insertAbove: {
            disabled: !canInsert,
            reasonKey: lockReasonKey || (atLimit ? 'reasonBlockLimit' : null),
        },
        insertBelow: {
            disabled: !canInsert,
            reasonKey: lockReasonKey || (atLimit ? 'reasonBlockLimit' : null),
        },
        delete: {
            disabled: !canDelete,
            reasonKey: lockReasonKey,
        },
    };
}

/**
 * Computes viewport-clamped (top, left) coordinates for the primary context menu.
 */
export function computeContextMenuPosition({
    anchor,
    menuSize,
    viewport,
    isRtl = false,
    gap = 4,
}) {
    const vw = Math.max(Number(viewport?.width) || 0, VIEWPORT_PADDING * 2 + 40);
    const vh = Math.max(Number(viewport?.height) || 0, VIEWPORT_PADDING * 2 + 40);
    const mw = Math.min(menuSize?.width || 240, vw - VIEWPORT_PADDING * 2);
    const mh = Math.min(menuSize?.height || 320, vh - VIEWPORT_PADDING * 2);

    let left = VIEWPORT_PADDING;
    let top = VIEWPORT_PADDING;

    if (anchor?.type === 'rect' && anchor.rect) {
        const r = anchor.rect;
        left = isRtl ? r.right - mw : r.left;
        const spaceBelow = vh - r.bottom - VIEWPORT_PADDING;
        const spaceAbove = r.top - VIEWPORT_PADDING;
        top = spaceBelow >= mh || spaceBelow >= spaceAbove ? r.bottom + gap : r.top - mh - gap;
    } else if (anchor?.type === 'point') {
        const px = anchor.x ?? VIEWPORT_PADDING;
        const py = anchor.y ?? VIEWPORT_PADDING;
        left = isRtl ? px - mw : px;
        top = py;
        if (left + mw > vw - VIEWPORT_PADDING) left = px - mw;
        if (top + mh > vh - VIEWPORT_PADDING) top = py - mh;
    }

    left = Math.max(VIEWPORT_PADDING, Math.min(left, vw - mw - VIEWPORT_PADDING));
    top = Math.max(VIEWPORT_PADDING, Math.min(top, vh - mh - VIEWPORT_PADDING));

    return { left, top, maxHeight: vh - VIEWPORT_PADDING * 2 };
}

/**
 * Computes desktop submenu placement beside the triggering item,
 * flipping horizontally and vertically when near viewport edges.
 */
export function computeSubmenuPosition({
    parentItemRect,
    submenuSize,
    viewport,
    isRtl = false,
    gap = 4,
}) {
    const vw = Math.max(Number(viewport?.width) || 0, VIEWPORT_PADDING * 2 + 40);
    const vh = Math.max(Number(viewport?.height) || 0, VIEWPORT_PADDING * 2 + 40);
    const sw = Math.min(submenuSize?.width || 240, vw - VIEWPORT_PADDING * 2);
    const sh = Math.min(submenuSize?.height || 360, vh - VIEWPORT_PADDING * 2);

    let left = isRtl ? parentItemRect.left - sw - gap : parentItemRect.right + gap;
    if (isRtl && left < VIEWPORT_PADDING) {
        left = parentItemRect.right + gap;
    } else if (!isRtl && left + sw > vw - VIEWPORT_PADDING) {
        left = parentItemRect.left - sw - gap;
    }

    let top = parentItemRect.top - 6;
    left = Math.max(VIEWPORT_PADDING, Math.min(left, vw - sw - VIEWPORT_PADDING));
    top = Math.max(VIEWPORT_PADDING, Math.min(top, vh - sh - VIEWPORT_PADDING));

    return { left, top, maxHeight: vh - VIEWPORT_PADDING * 2 };
}

/**
 * Returns true when a scroll event originated inside the primary menu
 * or its desktop submenu so internal scrolling never dismisses the menu.
 */
export function isInternalMenuScroll(target, menuEl, submenuEl) {
    if (!target || typeof target !== 'object') return false;
    const isDomNode = typeof Node === 'undefined' || target instanceof Node;
    if (!isDomNode) return false;
    if (menuEl && typeof menuEl.contains === 'function' && menuEl.contains(target)) {
        return true;
    }
    if (submenuEl && typeof submenuEl.contains === 'function' && submenuEl.contains(target)) {
        return true;
    }
    return false;
}

/**
 * Returns true when a pointerdown target is inside the menu interaction region
 * (primary menu, active submenu, or the originating More Actions trigger button).
 */
export function isInsideContextMenuRegion(target, { menuEl, submenuEl, triggerEl } = {}) {
    if (!target || typeof target !== 'object') return false;
    const isDomNode = typeof Node === 'undefined' || target instanceof Node;
    if (!isDomNode) return false;
    if (menuEl && typeof menuEl.contains === 'function' && menuEl.contains(target)) {
        return true;
    }
    if (submenuEl && typeof submenuEl.contains === 'function' && submenuEl.contains(target)) {
        return true;
    }
    if (triggerEl && typeof triggerEl.contains === 'function' && triggerEl.contains(target)) {
        return true;
    }
    return false;
}

/**
 * Returns true when the native browser context menu should be suppressed
 * inside the Visual Project Builder workspace (preserving editable controls
 * and read-only Preview mode).
 */
export function shouldSuppressBuilderContextMenu(target, { readOnly = false } = {}) {
    if (readOnly) return false;
    return !isEditableTarget(target);
}
