import test from 'node:test';
import assert from 'node:assert/strict';

import { createEmptyBlock } from '../blockRegistry.js';
import {
  STUDIO_DND_MIME,
  insertBlockAtIndex,
  isBlockEmpty,
  reorderBlockToIndex,
} from '../blockMutations.js';
import {
  isEditableTarget,
  resolveBuilderShortcut,
} from '../useBuilderShortcuts.js';

test('STUDIO_DND_MIME exposes dedicated non-colliding custom MIME types', () => {
  assert.equal(STUDIO_DND_MIME.BLOCK_INDEX, 'application/x-studio-block-index');
  assert.equal(STUDIO_DND_MIME.LIBRARY_TYPE, 'application/x-studio-library-type');
  assert.equal(STUDIO_DND_MIME.MEDIA_ID, 'application/x-studio-media-id');
});

test('reorderBlockToIndex moves blocks immutably and normalizes sequential order', () => {
  const b0 = createEmptyBlock('full_image', 0);
  const b1 = createEmptyBlock('heading_text', 1);
  const b2 = createEmptyBlock('divider', 2);
  const original = [b0, b1, b2];

  const movedForward = reorderBlockToIndex(original, 0, 2);
  assert.deepEqual(
    movedForward.map((b) => [b.id, b.order]),
    [
      [b1.id, 0],
      [b2.id, 1],
      [b0.id, 2],
    ]
  );
  // Original array untouched
  assert.deepEqual(
    original.map((b) => [b.id, b.order]),
    [
      [b0.id, 0],
      [b1.id, 1],
      [b2.id, 2],
    ]
  );

  // Out-of-bounds or no-op returns exact reference
  assert.equal(reorderBlockToIndex(original, -1, 1), original);
  assert.equal(reorderBlockToIndex(original, 0, 3), original);
  assert.equal(reorderBlockToIndex(original, 1, 1), original);
});

test('insertBlockAtIndex clamps index, inserts immutably, and normalizes order', () => {
  const b0 = createEmptyBlock('full_image', 0);
  const b1 = createEmptyBlock('divider', 1);
  const newBlock = createEmptyBlock('heading_text', 0);

  const insertedMid = insertBlockAtIndex([b0, b1], newBlock, 1);
  assert.deepEqual(
    insertedMid.map((b) => [b.id, b.order]),
    [
      [b0.id, 0],
      [newBlock.id, 1],
      [b1.id, 2],
    ]
  );

  const clampedStart = insertBlockAtIndex([b0, b1], newBlock, -5);
  assert.equal(clampedStart[0].id, newBlock.id);

  const clampedEnd = insertBlockAtIndex([b0, b1], newBlock, 999);
  assert.equal(clampedEnd[2].id, newBlock.id);
});

test('isEditableTarget detects form controls and contentEditable elements', () => {
  assert.equal(isEditableTarget({ tagName: 'INPUT' }), true);
  assert.equal(isEditableTarget({ tagName: 'textarea' }), true);
  assert.equal(isEditableTarget({ tagName: 'SELECT' }), true);
  assert.equal(isEditableTarget({ tagName: 'DIV', isContentEditable: true }), true);
  assert.equal(
    isEditableTarget({ tagName: 'SPAN', closest: (sel) => sel === '[contenteditable="true"]' }),
    true
  );
  assert.equal(isEditableTarget({ tagName: 'BUTTON', closest: () => null }), false);
  assert.equal(isEditableTarget(null), false);
});

test('resolveBuilderShortcut handles Save, Duplicate, Reorder, Remove, Navigate, and Escape safely', () => {
  // Cmd/Ctrl+S works even inside editable input
  assert.deepEqual(
    resolveBuilderShortcut(
      { key: 's', ctrlKey: true, target: { tagName: 'INPUT' } },
      { enabled: true, selectedBlockId: null }
    ),
    { action: 'save', preventDefault: true }
  );

  // Non-save shortcuts are suppressed inside editable inputs
  assert.equal(
    resolveBuilderShortcut(
      { key: 'Delete', target: { tagName: 'TEXTAREA' } },
      { enabled: true, selectedBlockId: 'blk_1' }
    ),
    null
  );

  // Disabled when modal is open (enabled: false)
  assert.equal(
    resolveBuilderShortcut(
      { key: 's', metaKey: true, target: { tagName: 'DIV' } },
      { enabled: false, selectedBlockId: 'blk_1' }
    ),
    null
  );

  // Mutation shortcuts respect blockMutationsDisabled
  assert.equal(
    resolveBuilderShortcut(
      { key: 'd', ctrlKey: true, target: { tagName: 'DIV' } },
      { enabled: true, blockMutationsDisabled: true, selectedBlockId: 'blk_1' }
    ),
    null
  );
  assert.equal(
    resolveBuilderShortcut(
      { key: 'ArrowUp', altKey: true, target: { tagName: 'DIV' } },
      { enabled: true, blockMutationsDisabled: true, selectedBlockId: 'blk_1' }
    ),
    null
  );
  assert.equal(
    resolveBuilderShortcut(
      { key: 'Delete', target: { tagName: 'DIV' } },
      { enabled: true, blockMutationsDisabled: true, selectedBlockId: 'blk_1' }
    ),
    null
  );

  // Active shortcuts when enabled and block selected
  assert.deepEqual(
    resolveBuilderShortcut(
      { key: 'd', metaKey: true, target: { tagName: 'DIV' } },
      { enabled: true, blockMutationsDisabled: false, selectedBlockId: 'blk_1' }
    ),
    { action: 'duplicate', preventDefault: true }
  );
  assert.deepEqual(
    resolveBuilderShortcut(
      { key: 'ArrowUp', altKey: true, target: { tagName: 'DIV' } },
      { enabled: true, blockMutationsDisabled: false, selectedBlockId: 'blk_1' }
    ),
    { action: 'move_earlier', preventDefault: true }
  );
  assert.deepEqual(
    resolveBuilderShortcut(
      { key: 'ArrowDown', altKey: true, target: { tagName: 'DIV' } },
      { enabled: true, blockMutationsDisabled: false, selectedBlockId: 'blk_1' }
    ),
    { action: 'move_later', preventDefault: true }
  );
  assert.deepEqual(
    resolveBuilderShortcut(
      { key: 'Backspace', target: { tagName: 'DIV' } },
      { enabled: true, blockMutationsDisabled: false, selectedBlockId: 'blk_1' }
    ),
    { action: 'remove', preventDefault: true }
  );
  assert.deepEqual(
    resolveBuilderShortcut(
      { key: 'ArrowDown', target: { tagName: 'DIV' } },
      { enabled: true, blockMutationsDisabled: false, selectedBlockId: null }
    ),
    { action: 'select_next', preventDefault: true }
  );
  assert.deepEqual(
    resolveBuilderShortcut(
      { key: 'Escape', target: { tagName: 'DIV' } },
      { enabled: true, blockMutationsDisabled: false, selectedBlockId: 'blk_1' }
    ),
    { action: 'deselect', preventDefault: false }
  );

  // Undo / Redo shortcuts work outside editable inputs
  assert.deepEqual(
    resolveBuilderShortcut(
      { key: 'z', ctrlKey: true, target: { tagName: 'DIV' } },
      { enabled: true, blockMutationsDisabled: false, selectedBlockId: 'blk_1' }
    ),
    { action: 'undo', preventDefault: true }
  );
  assert.deepEqual(
    resolveBuilderShortcut(
      { key: 'z', metaKey: true, shiftKey: true, target: { tagName: 'DIV' } },
      { enabled: true, blockMutationsDisabled: false, selectedBlockId: 'blk_1' }
    ),
    { action: 'redo', preventDefault: true }
  );
  assert.deepEqual(
    resolveBuilderShortcut(
      { key: 'y', ctrlKey: true, target: { tagName: 'DIV' } },
      { enabled: true, blockMutationsDisabled: false, selectedBlockId: 'blk_1' }
    ),
    { action: 'redo', preventDefault: true }
  );

  // Ctrl+Z inside <input> or <textarea> is ignored so browser text undo works
  assert.equal(
    resolveBuilderShortcut(
      { key: 'z', ctrlKey: true, target: { tagName: 'INPUT' } },
      { enabled: true, blockMutationsDisabled: false, selectedBlockId: 'blk_1' }
    ),
    null
  );
  assert.equal(
    resolveBuilderShortcut(
      { key: 'Backspace', target: { tagName: 'TEXTAREA' } },
      { enabled: true, blockMutationsDisabled: false, selectedBlockId: 'blk_1' }
    ),
    null
  );

  // ? and Ctrl+/ toggle shortcuts modal outside inputs, ignored inside inputs
  assert.deepEqual(
    resolveBuilderShortcut(
      { key: '?', target: { tagName: 'DIV' } },
      { enabled: true, blockMutationsDisabled: false, selectedBlockId: null }
    ),
    { action: 'toggle_shortcuts', preventDefault: true }
  );
  assert.deepEqual(
    resolveBuilderShortcut(
      { key: '/', ctrlKey: true, target: { tagName: 'DIV' } },
      { enabled: true, blockMutationsDisabled: false, selectedBlockId: null }
    ),
    { action: 'toggle_shortcuts', preventDefault: true }
  );
  assert.equal(
    resolveBuilderShortcut(
      { key: '?', target: { tagName: 'INPUT' } },
      { enabled: true, blockMutationsDisabled: false, selectedBlockId: null }
    ),
    null
  );

  // Panels & Preview workspace shortcuts
  assert.deepEqual(
    resolveBuilderShortcut(
      { key: 'p', ctrlKey: true, target: { tagName: 'DIV' } },
      { enabled: true }
    ),
    { action: 'toggle_preview', preventDefault: true }
  );
  assert.deepEqual(
    resolveBuilderShortcut(
      { key: 'b', metaKey: true, target: { tagName: 'DIV' } },
      { enabled: true }
    ),
    { action: 'toggle_library', preventDefault: true }
  );
  assert.deepEqual(
    resolveBuilderShortcut(
      { key: '\\', ctrlKey: true, target: { tagName: 'DIV' } },
      { enabled: true }
    ),
    { action: 'toggle_inspector', preventDefault: true }
  );
  assert.deepEqual(
    resolveBuilderShortcut(
      { key: '3', altKey: true, target: { tagName: 'DIV' } },
      { enabled: true }
    ),
    { action: 'switch_tab', tabIndex: 2, preventDefault: true }
  );
  assert.equal(
    resolveBuilderShortcut(
      { key: 'p', ctrlKey: true, target: { tagName: 'INPUT' } },
      { enabled: true }
    ),
    null
  );
});

test('isBlockEmpty identifies empty supported blocks while protecting dividers, unknown types, and populated blocks', () => {
  // Empty supported blocks
  assert.equal(isBlockEmpty(createEmptyBlock('full_image', 0)), true);
  assert.equal(isBlockEmpty(createEmptyBlock('heading_text', 0)), true);
  assert.equal(isBlockEmpty(createEmptyBlock('image_grid', 0)), true);
  assert.equal(isBlockEmpty(createEmptyBlock('video_embed', 0)), true);
  assert.equal(isBlockEmpty(createEmptyBlock('color_palette', 0)), true);

  // Divider is visual-only and never empty
  assert.equal(isBlockEmpty(createEmptyBlock('divider', 0)), false);

  // Unknown/unsupported blocks are never considered empty
  assert.equal(
    isBlockEmpty({ id: 'blk_u', type: 'unknown_future_block', content: {} }),
    false
  );

  // Populated by mediaIds, embedUrl, or locale text/array
  assert.equal(
    isBlockEmpty({ ...createEmptyBlock('full_image', 0), mediaIds: [5] }),
    false
  );
  assert.equal(
    isBlockEmpty({
      ...createEmptyBlock('video_embed', 0),
      embedUrl: 'https://youtu.be/abc',
    }),
    false
  );
  assert.equal(
    isBlockEmpty({
      ...createEmptyBlock('heading_text', 0),
      content: { en: { heading: 'Title' }, ar: { heading: '' } },
    }),
    false
  );
  assert.equal(
    isBlockEmpty({
      ...createEmptyBlock('color_palette', 0),
      content: { en: { swatches: [{ hex: '#ffffff' }] }, ar: { swatches: [] } },
    }),
    false
  );

  // Finite numeric 0 on a supported renderable field is meaningful content,
  // while NaN/Infinity and unknown numeric metadata are NOT treated as content.
  assert.equal(
    isBlockEmpty({
      ...createEmptyBlock('heading_text', 0),
      content: { en: { heading: 0, body: '' }, ar: { heading: '', body: '' } },
    }),
    false
  );
  assert.equal(
    isBlockEmpty({
      ...createEmptyBlock('heading_text', 0),
      content: { en: { heading: Number.NaN, body: '' }, ar: { heading: Infinity, body: '' } },
    }),
    true
  );
  assert.equal(
    isBlockEmpty({
      ...createEmptyBlock('heading_text', 0),
      content: { en: { heading: '', body: '', unknownNumericMeta: 0 }, ar: { heading: '', body: '' } },
    }),
    true
  );
});

test('resolveBuilderShortcut rejects repeat destructive/save/toggle shortcuts, IME composition, defaultPrevented, and modal/slider contexts', () => {
  // Repeat rejected for destructive/save/duplicate/undo, allowed for plain ArrowDown navigation
  assert.equal(
    resolveBuilderShortcut(
      { key: 'Delete', repeat: true, target: { tagName: 'DIV' } },
      { enabled: true, blockMutationsDisabled: false, selectedBlockId: 'blk_1' }
    ),
    null
  );
  assert.equal(
    resolveBuilderShortcut(
      { key: 'd', ctrlKey: true, repeat: true, target: { tagName: 'DIV' } },
      { enabled: true, blockMutationsDisabled: false, selectedBlockId: 'blk_1' }
    ),
    null
  );
  assert.equal(
    resolveBuilderShortcut(
      { key: 's', metaKey: true, repeat: true, target: { tagName: 'INPUT' } },
      { enabled: true, saveDisabled: false, selectedBlockId: 'blk_1' }
    ),
    null
  );
  assert.deepEqual(
    resolveBuilderShortcut(
      { key: 'ArrowDown', repeat: true, target: { tagName: 'DIV' } },
      { enabled: true, blockMutationsDisabled: false, selectedBlockId: 'blk_1' }
    ),
    { action: 'select_next', preventDefault: true }
  );

  // IME composition (isComposing or keyCode 229) rejected even for Ctrl+S
  assert.equal(
    resolveBuilderShortcut(
      { key: 's', ctrlKey: true, isComposing: true, target: { tagName: 'INPUT' } },
      { enabled: true, saveDisabled: false }
    ),
    null
  );
  assert.equal(
    resolveBuilderShortcut(
      { key: 's', ctrlKey: true, keyCode: 229, target: { tagName: 'INPUT' } },
      { enabled: true, saveDisabled: false }
    ),
    null
  );

  // defaultPrevented & saveDisabled
  assert.equal(
    resolveBuilderShortcut(
      { key: 'p', ctrlKey: true, defaultPrevented: true, target: { tagName: 'DIV' } },
      { enabled: true }
    ),
    null
  );
  assert.equal(
    resolveBuilderShortcut(
      { key: 's', ctrlKey: true, target: { tagName: 'INPUT' } },
      { enabled: true, saveDisabled: true }
    ),
    null
  );

  // Dialog / Listbox / Slider isolation
  assert.equal(
    resolveBuilderShortcut(
      {
        key: 'Delete',
        target: {
          tagName: 'BUTTON',
          closest: (sel) => (sel.includes('[role="dialog"]') ? {} : null),
        },
      },
      { enabled: true, selectedBlockId: 'blk_1' }
    ),
    null
  );
  assert.equal(
    resolveBuilderShortcut(
      {
        key: 'ArrowDown',
        target: {
          tagName: 'DIV',
          closest: (sel) => (sel.includes('[role="slider"]') ? {} : null),
        },
      },
      { enabled: true, selectedBlockId: 'blk_1' }
    ),
    null
  );
});
