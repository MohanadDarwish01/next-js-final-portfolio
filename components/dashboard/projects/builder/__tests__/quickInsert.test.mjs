import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeVisualViewportPickerPosition,
  createQuickInsertTarget,
  filterSupportedBlocksForQuickInsert,
  getQuickInsertAvailability,
  resolveQuickInsertIndex,
  shouldDismissQuickInsertOnScroll,
} from '../shared/quickInsertUtils.js';

test('resolveQuickInsertIndex resolves empty, append, before, and after targets', () => {
  const blocks = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
  assert.equal(resolveQuickInsertIndex([], createQuickInsertTarget({ mode: 'empty' })), 0);
  assert.equal(resolveQuickInsertIndex(blocks, createQuickInsertTarget({ mode: 'append' })), 3);
  assert.equal(
    resolveQuickInsertIndex(blocks, createQuickInsertTarget({ mode: 'before', targetBlockId: 'a' })),
    0,
  );
  assert.equal(
    resolveQuickInsertIndex(blocks, createQuickInsertTarget({ mode: 'after', targetBlockId: 'b' })),
    2,
  );
});

test('resolveQuickInsertIndex tracks moved anchor and rejects deleted/malformed targets', () => {
  const reordered = [{ id: 'b' }, { id: 'c' }, { id: 'a' }];
  assert.equal(
    resolveQuickInsertIndex(reordered, { mode: 'after', targetBlockId: 'b' }),
    1,
  );
  assert.equal(
    resolveQuickInsertIndex(reordered, { mode: 'before', targetBlockId: 'missing' }),
    -1,
  );
  assert.equal(resolveQuickInsertIndex(reordered, { mode: 'invalid' }), -1);
  assert.equal(createQuickInsertTarget({ mode: 'before', targetBlockId: '   ' }), null);
});

test('getQuickInsertAvailability enforces 60-block cap and mutation locks', () => {
  assert.equal(getQuickInsertAvailability({ blocksCount: 60 }).disabled, true);
  assert.equal(getQuickInsertAvailability({ blocksCount: 60 }).reasonKey, 'reasonBlockLimit');
  assert.equal(getQuickInsertAvailability({ isSaving: true }).reasonKey, 'reasonSaving');
  assert.equal(getQuickInsertAvailability({ isMediaBusy: true }).reasonKey, 'reasonMediaBusy');
  assert.equal(
    getQuickInsertAvailability({ hasUnsupportedBlocks: true }).reasonKey,
    'reasonUnsupportedProject',
  );
  assert.equal(
    getQuickInsertAvailability({ partialSavePending: true }).reasonKey,
    'reasonPartialSave',
  );
  assert.equal(getQuickInsertAvailability({ blocksCount: 5 }).disabled, false);
});

test('filterSupportedBlocksForQuickInsert matches EN, AR, and technical type', () => {
  const en = filterSupportedBlocksForQuickInsert('carousel');
  assert.equal(en.length, 1);
  assert.equal(en[0].items[0].type, 'carousel');

  const ar = filterSupportedBlocksForQuickInsert('فاصل');
  assert.equal(ar.length, 1);
  assert.equal(ar[0].items[0].type, 'divider');

  assert.equal(filterSupportedBlocksForQuickInsert('nonexistent_xyz').length, 0);
});

test('computeVisualViewportPickerPosition clamps picker above virtual keyboard and respects visualViewport offsets', () => {
  const pos = computeVisualViewportPickerPosition({
    anchor: { type: 'rect', rect: { left: 20, right: 200, top: 340, bottom: 368 } },
    menuSize: { width: 320, height: 280 },
    visualViewport: { width: 390, height: 420, offsetLeft: 0, offsetTop: 40 },
    isRtl: false,
    gap: 6,
  });

  // Clamped within [offsetTop + 8, offsetTop + vh - mh - 8] => [48, 172]
  assert.ok(pos.top >= 48);
  assert.ok(pos.top + 280 <= 40 + 420 - 8);
  assert.equal(pos.maxHeight, 420 - 16);
});

test('shouldDismissQuickInsertOnScroll preserves picker on internal scroll and keyboard-focus scroll', () => {
  const pickerItem = { id: 'item' };
  const pickerEl = { contains: (n) => n === pickerEl || n === pickerItem };
  const searchInputEl = { id: 'search' };
  const canvasEl = { id: 'canvas' };

  // Internal picker scroll -> do not dismiss
  assert.equal(
    shouldDismissQuickInsertOnScroll({
      target: pickerItem,
      pickerEl,
      activeEl: null,
      searchInputEl,
    }),
    false,
  );

  // External/document scroll while search input is focused (virtual keyboard opening) -> do not dismiss
  assert.equal(
    shouldDismissQuickInsertOnScroll({
      target: canvasEl,
      pickerEl,
      activeEl: searchInputEl,
      searchInputEl,
    }),
    false,
  );

  // External scroll when search input is NOT focused -> dismiss
  assert.equal(
    shouldDismissQuickInsertOnScroll({
      target: canvasEl,
      pickerEl,
      activeEl: null,
      searchInputEl,
    }),
    true,
  );
});
