import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeContextMenuPosition,
  computeSubmenuPosition,
  getBlockContextMenuAvailability,
  isEditableTarget as isContextMenuEditableTarget,
  isInsideContextMenuRegion,
  isInternalMenuScroll,
  resolveBlockTargetIndex,
  shouldSuppressBuilderContextMenu,
} from '../shared/blockContextMenuUtils.js';
import { resolveBuilderShortcut } from '../useBuilderShortcuts.js';
import { BUILDER_LIMITS, isSupportedBlockType } from '../blockRegistry.js';

test('resolveBlockTargetIndex resolves stable block IDs across reordering and rejects missing targets', () => {
  const blocks = [
    { id: 'blk-a', type: 'full_image' },
    { id: 'blk-b', type: 'heading_text' },
    { id: 'blk-c', type: 'divider' },
  ];

  assert.equal(resolveBlockTargetIndex(blocks, 'blk-b'), 1);
  assert.equal(resolveBlockTargetIndex([...blocks].reverse(), 'blk-b'), 1);
  assert.equal(resolveBlockTargetIndex([...blocks].reverse(), 'blk-a'), 2);
  assert.equal(resolveBlockTargetIndex(blocks, 'blk-missing'), -1);
  assert.equal(resolveBlockTargetIndex(blocks, null), -1);
});

test('getBlockContextMenuAvailability enforces first/last bounds, 60-block limit, unsupported blocks, and locks while keeping editSettings enabled', () => {
  const blocks = [
    { id: 'b0', type: 'full_image' },
    { id: 'b1', type: 'heading_text' },
    { id: 'b2', type: 'divider' },
  ];

  // First block cannot move up
  const first = getBlockContextMenuAvailability({ blocks, targetIndex: 0, block: blocks[0] });
  assert.equal(first.editSettings.disabled, false);
  assert.equal(first.moveUp.disabled, true);
  assert.equal(first.moveUp.reasonKey, 'reasonFirstBlock');
  assert.equal(first.moveDown.disabled, false);

  // Last block cannot move down
  const last = getBlockContextMenuAvailability({ blocks, targetIndex: 2, block: blocks[2] });
  assert.equal(last.moveDown.disabled, true);
  assert.equal(last.moveDown.reasonKey, 'reasonLastBlock');
  assert.equal(last.moveUp.disabled, false);

  // Max 60 blocks disables duplicate and insertAbove/Below while keeping move/delete/editSettings
  const sixtyBlocks = Array.from({ length: BUILDER_LIMITS.maxBlocks }, (_, i) => ({
    id: `b-${i}`,
    type: 'heading_text',
  }));
  const atLimit = getBlockContextMenuAvailability({
    blocks: sixtyBlocks,
    targetIndex: 1,
    block: sixtyBlocks[1],
  });
  assert.equal(atLimit.duplicate.disabled, true);
  assert.equal(atLimit.duplicate.reasonKey, 'reasonBlockLimit');
  assert.equal(atLimit.insertAbove.disabled, true);
  assert.equal(atLimit.insertBelow.disabled, true);
  assert.equal(atLimit.delete.disabled, false);

  // Unsupported block cannot be duplicated
  const unsupportedBlock = { id: 'u1', type: 'unknown_future_block' };
  const unsupported = getBlockContextMenuAvailability({
    blocks: [unsupportedBlock],
    targetIndex: 0,
    block: unsupportedBlock,
  });
  assert.equal(unsupported.duplicate.disabled, true);
  assert.equal(unsupported.duplicate.reasonKey, 'reasonUnsupportedBlock');

  // Save lock, Media lock, Partial-save recovery lock disable mutations while keeping editSettings enabled
  for (const [lockProp, expectedReason] of [
    ['isSaving', 'reasonSaving'],
    ['isMediaBusy', 'reasonMediaBusy'],
    ['partialSavePending', 'reasonPartialSave'],
    ['hasUnsupportedBlocks', 'reasonUnsupportedProject'],
  ]) {
    const locked = getBlockContextMenuAvailability({
      blocks,
      targetIndex: 1,
      block: blocks[1],
      [lockProp]: true,
    });
    assert.equal(locked.editSettings.disabled, false);
    assert.equal(locked.duplicate.disabled, true);
    assert.equal(locked.moveUp.disabled, true);
    assert.equal(locked.moveDown.disabled, true);
    assert.equal(locked.insertAbove.disabled, true);
    assert.equal(locked.insertBelow.disabled, true);
    assert.equal(locked.delete.disabled, true);
    assert.equal(locked.delete.reasonKey, expectedReason);
  }
});

test('relative insertion placement and block type validation reject invalid inputs', () => {
  assert.equal(isSupportedBlockType('full_image'), true);
  assert.equal(isSupportedBlockType('hero'), false);
  assert.equal(isSupportedBlockType('invalid_type'), false);
  const validPlacement = (p) => p === 'above' || p === 'below';
  assert.equal(validPlacement('above'), true);
  assert.equal(validPlacement('below'), true);
  assert.equal(validPlacement('inside'), false);
});

test('computeContextMenuPosition handles LTR, RTL, edge clamping, and short viewports (< 320px)', () => {
  // LTR normal
  const ltr = computeContextMenuPosition({
    anchor: { type: 'point', x: 100, y: 120 },
    menuSize: { width: 240, height: 300 },
    viewport: { width: 1280, height: 800 },
    isRtl: false,
  });
  assert.equal(ltr.left, 100);
  assert.equal(ltr.top, 120);

  // LTR edge clamping near bottom-right
  const ltrClamped = computeContextMenuPosition({
    anchor: { type: 'point', x: 1250, y: 780 },
    menuSize: { width: 240, height: 300 },
    viewport: { width: 1280, height: 800 },
    isRtl: false,
  });
  assert.ok(ltrClamped.left + 240 <= 1280 - 8);
  assert.ok(ltrClamped.top + 300 <= 800 - 8);

  // RTL alignment
  const rtl = computeContextMenuPosition({
    anchor: { type: 'point', x: 500, y: 100 },
    menuSize: { width: 240, height: 300 },
    viewport: { width: 1280, height: 800 },
    isRtl: true,
  });
  assert.equal(rtl.left, 260); // 500 - 240

  // Short landscape viewport (height 260px < 320px) respects actual viewport height
  const shortVp = computeContextMenuPosition({
    anchor: { type: 'point', x: 100, y: 200 },
    menuSize: { width: 240, height: 300 },
    viewport: { width: 640, height: 260 },
    isRtl: false,
  });
  assert.equal(shortVp.maxHeight, 260 - 16);
  assert.equal(shortVp.top, 8);
});

test('computeSubmenuPosition flips horizontally in LTR and RTL near viewport edges', () => {
  // LTR flips left when right edge overflows
  const ltrFlip = computeSubmenuPosition({
    parentItemRect: { left: 1000, right: 1240, top: 100 },
    submenuSize: { width: 236, height: 300 },
    viewport: { width: 1280, height: 800 },
    isRtl: false,
  });
  assert.equal(ltrFlip.left, 1000 - 236 - 4);

  // RTL flips right when left edge overflows
  const rtlFlip = computeSubmenuPosition({
    parentItemRect: { left: 40, right: 280, top: 100 },
    submenuSize: { width: 236, height: 300 },
    viewport: { width: 1280, height: 800 },
    isRtl: true,
  });
  assert.equal(rtlFlip.left, 280 + 4);
});

test('context menu editable target guard and builder shortcut menu isolation', () => {
  assert.equal(
    isContextMenuEditableTarget({
      closest: (sel) => (sel.includes('input') ? {} : null),
    }),
    true
  );
  assert.equal(
    isContextMenuEditableTarget({
      closest: () => null,
    }),
    false
  );

  // Builder shortcuts are suppressed when target is inside [role="menu"]
  assert.equal(
    resolveBuilderShortcut(
      {
        key: 'ArrowDown',
        target: {
          tagName: 'BUTTON',
          closest: (sel) => (sel.includes('[role="menu"]') ? {} : null),
        },
      },
      { enabled: true, selectedBlockId: 'blk-1' }
    ),
    null
  );
});

test('isInternalMenuScroll distinguishes internal menu/submenu scrolling from external scroll targets', () => {
  const menuItem = { id: 'menu-item' };
  const submenuItem = { id: 'submenu-item' };
  const canvasEl = { id: 'canvas' };
  const menuEl = { contains: (node) => node === menuEl || node === menuItem };
  const submenuEl = { contains: (node) => node === submenuEl || node === submenuItem };

  assert.equal(isInternalMenuScroll(menuEl, menuEl, submenuEl), true);
  assert.equal(isInternalMenuScroll(menuItem, menuEl, submenuEl), true);
  assert.equal(isInternalMenuScroll(submenuEl, menuEl, submenuEl), true);
  assert.equal(isInternalMenuScroll(submenuItem, menuEl, submenuEl), true);
  assert.equal(isInternalMenuScroll(canvasEl, menuEl, submenuEl), false);
  assert.equal(isInternalMenuScroll(null, menuEl, submenuEl), false);
});

test('isInsideContextMenuRegion treats block body/header/image as outside and only menu, submenu, and active More button as inside', () => {
  const menuItem = { id: 'menu-item' };
  const submenuItem = { id: 'submenu-item' };
  const moreBtnIcon = { id: 'more-icon' };
  const otherMoreBtn = { id: 'other-more-btn' };
  const blockBody = { id: 'block-body' };
  const blockHeader = { id: 'block-header' };
  const blockImage = { id: 'block-image' };

  const menuEl = { contains: (node) => node === menuEl || node === menuItem };
  const submenuEl = { contains: (node) => node === submenuEl || node === submenuItem };
  const moreTriggerEl = { contains: (node) => node === moreTriggerEl || node === moreBtnIcon };

  // Inside primary menu, submenu, or originating More button -> true
  assert.equal(isInsideContextMenuRegion(menuItem, { menuEl, submenuEl, triggerEl: moreTriggerEl }), true);
  assert.equal(isInsideContextMenuRegion(submenuItem, { menuEl, submenuEl, triggerEl: moreTriggerEl }), true);
  assert.equal(isInsideContextMenuRegion(moreTriggerEl, { menuEl, submenuEl, triggerEl: moreTriggerEl }), true);
  assert.equal(isInsideContextMenuRegion(moreBtnIcon, { menuEl, submenuEl, triggerEl: moreTriggerEl }), true);

  // Clicking block body, header, image, or another block's More button -> false (outside)
  assert.equal(isInsideContextMenuRegion(blockBody, { menuEl, submenuEl, triggerEl: moreTriggerEl }), false);
  assert.equal(isInsideContextMenuRegion(blockHeader, { menuEl, submenuEl, triggerEl: moreTriggerEl }), false);
  assert.equal(isInsideContextMenuRegion(blockImage, { menuEl, submenuEl, triggerEl: moreTriggerEl }), false);
  assert.equal(isInsideContextMenuRegion(otherMoreBtn, { menuEl, submenuEl, triggerEl: moreTriggerEl }), false);

  // Right-click / Shift+F10 sets triggerEl = null so any click inside the block dismisses
  assert.equal(isInsideContextMenuRegion(blockBody, { menuEl, submenuEl, triggerEl: null }), false);
  assert.equal(isInsideContextMenuRegion(null, { menuEl, submenuEl, triggerEl: moreTriggerEl }), false);
});

test('shouldSuppressBuilderContextMenu suppresses native menu in builder workspace while preserving editable controls and readOnly preview', () => {
  const nonEditable = { closest: () => null };
  const inputTarget = { closest: (sel) => (sel.includes('input') ? {} : null) };
  const editableTarget = { closest: (sel) => (sel.includes('contenteditable') ? {} : null) };

  assert.equal(shouldSuppressBuilderContextMenu(nonEditable), true);
  assert.equal(shouldSuppressBuilderContextMenu(inputTarget), false);
  assert.equal(shouldSuppressBuilderContextMenu(editableTarget), false);
  assert.equal(shouldSuppressBuilderContextMenu(nonEditable, { readOnly: true }), false);
});
