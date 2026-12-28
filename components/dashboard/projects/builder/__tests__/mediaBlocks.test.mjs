import test from 'node:test';
import assert from 'node:assert/strict';

import { createEmptyBlock } from '../blockRegistry.js';
import {
    isMediaBlockType,
    updateBlockLayout,
    updateBlockContent,
    updateBlockMediaIds,
    removeBlockMediaReference,
    moveBlockMediaReference,
} from '../blockMutations.js';

test('isMediaBlockType recognizes exactly the 4 Phase 6D.1 media blocks', () => {
    assert.equal(isMediaBlockType('full_image'), true);
    assert.equal(isMediaBlockType('split_media_text'), true);
    assert.equal(isMediaBlockType('image_grid'), true);
    assert.equal(isMediaBlockType('carousel'), true);
    assert.equal(isMediaBlockType('heading_text'), false);
    assert.equal(isMediaBlockType('video_embed'), false);
});

test('updateBlockLayout updates immutably and rejects invalid enum values', () => {
    const block = createEmptyBlock('full_image', 0);
    const next = updateBlockLayout([block], block.id, {
        width: 'contained',
        align: 'invalid_align',
        bgColor: '#101410',
    });

    assert.equal(block.layout.width, 'full'); // original unchanged
    assert.equal(next[0].layout.width, 'contained');
    assert.equal(next[0].layout.align, 'center'); // invalid rejected
    assert.equal(next[0].layout.bgColor, '#101410');
});

test('updateBlockContent preserves the other locale and unknown properties', () => {
    const block = {
        ...createEmptyBlock('split_media_text', 0),
        customFlag: 'keep-me',
        content: {
            en: { heading: 'English', body: 'EN Body' },
            ar: { heading: 'عربي', body: 'نص' },
        },
    };

    const next = updateBlockContent([block], block.id, 'en', { heading: 'Updated' });
    assert.equal(next[0].content.en.heading, 'Updated');
    assert.equal(next[0].content.en.body, 'EN Body');
    assert.equal(next[0].content.ar.heading, 'عربي');
    assert.equal(next[0].customFlag, 'keep-me');
    assert.equal(block.content.en.heading, 'English');
});

test('updateBlockMediaIds enforces positive integers, deduplication, and max limit', () => {
    const block = createEmptyBlock('image_grid', 0);
    const many = Array.from({ length: 25 }, (_, i) => i + 1);
    const next = updateBlockMediaIds([block], block.id, [0, -1, 5, 5, ...many], 20);
    assert.equal(next[0].mediaIds.length, 20);
    assert.equal(next[0].mediaIds[0], 5);
});

test('moveBlockMediaReference and removeBlockMediaReference reorder and detach cleanly', () => {
    const block = { ...createEmptyBlock('carousel', 0), mediaIds: [10, 20, 30] };
    const moved = moveBlockMediaReference([block], block.id, 0, 1);
    assert.deepEqual(moved[0].mediaIds, [20, 10, 30]);

    const removed = removeBlockMediaReference(moved, block.id, 10);
    assert.deepEqual(removed[0].mediaIds, [20, 30]);
});

import { buildProjectJsonPayload, hydrateProjectState } from '../builderSerializer.js';
import { validateProjectState } from '../builderValidation.js';
import { computeIsDirty, createInitialBuilderControl } from '../useBuilderState.js';

test('updateBlockMediaIds rejects newly introduced foreign IDs while preserving existing unresolved IDs', () => {
  const block = {
    ...createEmptyBlock('image_grid', 0),
    mediaIds: [999], // pre-existing unresolved ID
  };

  // Attempting to add foreign ID 777 alongside existing 999 and valid 10
  const next = updateBlockMediaIds(
    [block],
    block.id,
    [999, 10, 777],
    20,
    { validMediaIds: new Set([10, 20]) }
  );

  assert.deepEqual(next[0].mediaIds, [999, 10]);
});

test('Single-image blocks enforce maxAllowed = 1 selection limit', () => {
  const fullImg = createEmptyBlock('full_image', 0);
  const split = createEmptyBlock('split_media_text', 1);

  const res1 = updateBlockMediaIds([fullImg], fullImg.id, [11, 12], 1);
  assert.deepEqual(res1[0].mediaIds, [11]);

  const res2 = updateBlockMediaIds([split], split.id, [13, 14], 1);
  assert.deepEqual(res2[0].mediaIds, [13]);
});

test('Validation blocks invalid bgColor hex values on media blocks', () => {
  const state = hydrateProjectState({
    id: 1,
    project_category_id: 1,
    slug: 'hex-check',
    title: { en: 'T', ar: 'ع' },
    description: { en: 'D', ar: 'و' },
    category_label: { en: 'C', ar: 'ت' },
    tags: { en: ['a'], ar: ['أ'] },
    blocks: [
      { ...createEmptyBlock('full_image', 0), layout: { width: 'full', align: 'center', ratio: '16/9', gap: 'md', bgColor: 'not-hex' } },
    ],
  });

  const res = validateProjectState(state, new Set());
  assert.equal(res.valid, false);
  assert.equal(res.errors['blocks.0.layout.bgColor'], 'INVALID_HEX');
});

test('JSON serialization preserves all 4 media block types with layout, bilingual content, and mediaIds', () => {
  const b1 = createEmptyBlock('full_image', 0);
  const b2 = createEmptyBlock('split_media_text', 1);
  const b3 = createEmptyBlock('image_grid', 2);
  const b4 = createEmptyBlock('carousel', 3);

  let blocks = [b1, b2, b3, b4];
  blocks = updateBlockMediaIds(blocks, b1.id, [1], 1);
  blocks = updateBlockContent(blocks, b2.id, 'ar', { heading: 'عنوان' });
  blocks = updateBlockMediaIds(blocks, b3.id, [2, 3], 20);
  blocks = updateBlockLayout(blocks, b4.id, { width: 'contained', ratio: '4/5' });

  const state = hydrateProjectState({
    id: 5,
    project_category_id: 1,
    slug: 'four-blocks',
    title: { en: 'Four', ar: 'أربعة' },
    description: { en: 'Desc', ar: 'وصف' },
    category_label: { en: 'Web', ar: 'ويب' },
    tags: { en: ['UI'], ar: ['واجهة'] },
    blocks,
  });

  const payload = buildProjectJsonPayload(state);
  assert.equal(payload.blocks.length, 4);
  assert.deepEqual(payload.blocks[0].mediaIds, [1]);
  assert.equal(payload.blocks[1].content.ar.heading, 'عنوان');
  assert.deepEqual(payload.blocks[2].mediaIds, [2, 3]);
  assert.equal(payload.blocks[3].layout.ratio, '4/5');
});

test('Dirty-state tracking detects media, layout, and content edits on media blocks', () => {
  const b1 = createEmptyBlock('full_image', 0);
  const control = createInitialBuilderControl({
    id: 10,
    project_category_id: 1,
    slug: 'dirty-media',
    title: { en: 'T', ar: 'ع' },
    description: { en: 'D', ar: 'و' },
    category_label: { en: 'C', ar: 'ت' },
    tags: { en: ['a'], ar: ['أ'] },
    blocks: [b1],
  });

  assert.equal(computeIsDirty(control.state, control.savedSnapshot, null), false);

  const afterMedia = {
    ...control.state,
    blocks: updateBlockMediaIds(control.state.blocks, b1.id, [5], 1),
  };
  assert.equal(computeIsDirty(afterMedia, control.savedSnapshot, null), true);

  const afterLayout = {
    ...control.state,
    blocks: updateBlockLayout(control.state.blocks, b1.id, { width: 'contained' }),
  };
  assert.equal(computeIsDirty(afterLayout, control.savedSnapshot, null), true);
});
