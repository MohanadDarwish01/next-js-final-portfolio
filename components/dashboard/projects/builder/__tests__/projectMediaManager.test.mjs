import test from 'node:test';
import assert from 'node:assert/strict';

import {
  analyzeMediaUsage,
  buildMediaUsageMap,
  buildReorderedGalleryIds,
  filterGalleryAssets,
  isCoverReplacementBlocked,
  isSafeMediaUrl,
  parsePositiveMediaId,
} from '../shared/mediaUsageUtils.js';
import { validateImageFile } from '../builderValidation.js';
import { planProjectSave } from '../builderSerializer.js';
import { updateBlockMediaIds } from '../blockMutations.js';
import {
  computeIsDirty,
  createInitialBuilderControl,
  resolveSaveTarget,
} from '../useBuilderState.js';

test('parsePositiveMediaId rejects booleans, empty strings, floats, zero, and negative numbers', () => {
  assert.equal(parsePositiveMediaId(24), 24);
  assert.equal(parsePositiveMediaId('24'), 24);
  assert.equal(parsePositiveMediaId(0), null);
  assert.equal(parsePositiveMediaId(-5), null);
  assert.equal(parsePositiveMediaId(2.5), null);
  assert.equal(parsePositiveMediaId(''), null);
  assert.equal(parsePositiveMediaId(true), null);
  assert.equal(parsePositiveMediaId(null), null);
});

test('analyzeMediaUsage counts distinct referencing blocks and protects persisted references removed locally', () => {
  const asset24 = { id: 24, url: 'https://cdn.example.com/24.png' };

  // Repeated IDs inside one block count once
  const repeated = analyzeMediaUsage(asset24, {
    blocks: [
      { id: 'b-1', type: 'image_grid', mediaIds: [24, 24, 30] },
      { id: 'b-2', type: 'carousel', mediaIds: [24] },
    ],
  });
  assert.equal(repeated.blockCount, 2);
  assert.equal(repeated.canDeleteSafely, false);

  // Persisted block references 24, user removed it locally without saving yet -> STILL PROTECTED!
  const persistedStillActive = analyzeMediaUsage(asset24, {
    blocks: [],
    persistedBlocks: [{ id: 'b-1', type: 'full_image', mediaIds: [24] }],
  });
  assert.equal(persistedStillActive.isInUse, true);
  assert.equal(persistedStillActive.hasPersistedRef, true);
  assert.equal(persistedStillActive.hasCurrentRef, false);
  assert.equal(persistedStillActive.canDeleteSafely, false);

  // After save succeeds and persistedBlocks no longer references 24 -> safe to delete
  const afterSave = analyzeMediaUsage(asset24, {
    blocks: [],
    persistedBlocks: [],
  });
  assert.equal(afterSave.isInUse, false);
  assert.equal(afterSave.canDeleteSafely, true);
});

test('analyzeMediaUsage protects unknown blocks, legacy chapters (exact URL), cover thumbnail, and incomplete inventories', () => {
  const asset = { id: 10, url: 'https://cdn.example.com/10.png' };

  // Unknown block type
  const unknownBlk = analyzeMediaUsage(asset, {
    blocks: [{ id: 'u-1', type: 'social_campaign', mediaIds: [10] }],
  });
  assert.equal(unknownBlk.blockCount, 1);
  assert.equal(unknownBlk.canDeleteSafely, false);

  // Legacy chapter exact URL match vs substring non-match
  const substringOnly = analyzeMediaUsage(
    { id: 10, url: 'https://cdn.example.com/1.png' },
    { chapters: [{ id: 'ch-1', media: ['https://cdn.example.com/1.png?v=2'] }] }
  );
  assert.equal(substringOnly.chapterCount, 0);
  assert.equal(substringOnly.canDeleteSafely, true);

  const exactChapter = analyzeMediaUsage(asset, {
    chapters: [{ id: 'ch-1', media: ['https://cdn.example.com/10.png'] }],
  });
  assert.equal(exactChapter.chapterCount, 1);
  assert.equal(exactChapter.canDeleteSafely, false);

  // Cover thumbnail protection
  const cover = analyzeMediaUsage(asset, { persistedThumbnail: { id: 10 } });
  assert.equal(cover.isThumbnail, true);
  assert.equal(cover.canDeleteSafely, false);

  // Incomplete or malformed inventory blocks deletion
  const incomplete = analyzeMediaUsage(asset, { referenceInventoryComplete: false });
  assert.equal(incomplete.status, 'unknown');
  assert.equal(incomplete.inventoryTrusted, false);
  assert.equal(incomplete.canDeleteSafely, false);

  const malformed = analyzeMediaUsage(asset, { blocks: 'not-an-array' });
  assert.equal(malformed.inventoryTrusted, false);
  assert.equal(malformed.canDeleteSafely, false);
});

test('isCoverReplacementBlocked prevents replacing a cover referenced by blocks or chapters', () => {
  assert.equal(
    isCoverReplacementBlocked({
      persistedThumbnail: { id: 5, url: 'https://cdn.example.com/5.png' },
      blocks: [{ id: 'b-1', type: 'full_image', mediaIds: [5] }],
    }),
    true
  );

  assert.equal(
    isCoverReplacementBlocked({
      persistedThumbnail: { id: 5, url: 'https://cdn.example.com/5.png' },
      blocks: [],
      persistedBlocks: [],
    }),
    false
  );
});

test('filterGalleryAssets and buildReorderedGalleryIds enforce safety and full-gallery ordering', () => {
  const gallery = [
    { id: 10, url: 'https://cdn.example.com/10.png' },
    { id: 20, url: 'https://cdn.example.com/20.png' },
    { id: 30, url: 'https://cdn.example.com/30.png' },
  ];
  const usageMap = buildMediaUsageMap(gallery, {
    blocks: [{ id: 'b-1', type: 'full_image', mediaIds: [10] }],
  });

  assert.deepEqual(
    filterGalleryAssets(gallery, usageMap, { filter: 'in_use' }).map((i) => i.id),
    [10]
  );
  assert.deepEqual(
    filterGalleryAssets(gallery, usageMap, { filter: 'unused' }).map((i) => i.id),
    [20, 30]
  );
  assert.deepEqual(
    filterGalleryAssets(gallery, usageMap, { search: '#20' }).map((i) => i.id),
    [20]
  );

  // Full gallery reorder succeeds; filtered reorder is rejected
  assert.deepEqual(buildReorderedGalleryIds(gallery, 10, 1), [20, 10, 30]);
  assert.equal(buildReorderedGalleryIds(gallery, 10, 1, { isFiltered: true }), null);
  assert.equal(buildReorderedGalleryIds(gallery, 10, -1), null);
  assert.equal(buildReorderedGalleryIds([{ id: 10 }, { id: 10 }], 10, 1), null);
});

test('validateImageFile, isSafeMediaUrl, and thumbnail save strategies preserve existing contracts', () => {
  assert.equal(validateImageFile({ type: 'image/webp', size: 1024 }).valid, true);
  assert.equal(validateImageFile({ type: 'image/svg+xml', size: 1024 }).code, 'INVALID_MIME');
  assert.equal(validateImageFile({ type: 'image/png', size: 6 * 1024 * 1024 }).code, 'FILE_TOO_LARGE');

  assert.equal(isSafeMediaUrl('https://cdn.example.com/a.png'), true);
  assert.equal(isSafeMediaUrl('javascript:alert(1)'), false);
  assert.equal(isSafeMediaUrl('https://user:pass@cdn.example.com/a.png'), false);

  const newTarget = resolveSaveTarget({ isNew: true, projectId: 'new', createdProjectId: null });
  assert.equal(newTarget.mode, 'create');

  const plan = planProjectSave({
    isNew: false,
    state: { blocks: [{ id: 'b-1' }], theme_settings: null },
    baselineState: { blocks: [{ id: 'b-1' }], theme_settings: null },
    thumbnailFile: { name: 'cover.png', type: 'image/png', size: 1024 },
  });
  assert.equal(plan.strategy, 'multipart_thumbnail_then_json');
});

test('Media reference dirty-state lifecycle: assign, revert, discard & reopen clean baseline', () => {
  const persistedProject = {
    id: 42,
    project_category_id: 1,
    slug: 'reopen-test',
    title: { en: 'Test', ar: 'اختبار' },
    description: { en: 'Desc', ar: 'وصف' },
    category_label: { en: 'Cat', ar: 'تصنيف' },
    tags: { en: ['ui'], ar: ['واجهة'] },
    blocks: [
      {
        id: 'blk-1',
        type: 'full_image',
        order: 0,
        layout: { width: 'contained', align: 'center', ratio: '16/9', gap: 'md', bgColor: null },
        content: { en: { caption: '' }, ar: { caption: '' } },
        mediaIds: [],
        embedUrl: null,
      },
    ],
    gallery: [{ id: 77, url: 'https://cdn.example.com/77.png', order: 1 }],
  };

  // 1. Initial open is clean
  const session1 = createInitialBuilderControl(persistedProject, { isNew: false });
  assert.equal(computeIsDirty(session1.state, session1.savedSnapshot, null), false);

  // 2. Assigning media marks project dirty
  const withMedia = {
    ...session1.state,
    blocks: updateBlockMediaIds(session1.state.blocks, 'blk-1', [77], 1, {
      validMediaIds: new Set([77]),
    }),
  };
  assert.equal(computeIsDirty(withMedia, session1.savedSnapshot, null), true);

  // 3. Removing unsaved media reference restores clean state
  const reverted = {
    ...withMedia,
    blocks: updateBlockMediaIds(withMedia.blocks, 'blk-1', [], 1, {
      validMediaIds: new Set([77]),
    }),
  };
  assert.equal(computeIsDirty(reverted, session1.savedSnapshot, null), false);

  // 4. Discarding changes & reopening same persisted project starts clean without discarded media ref
  const session2 = createInitialBuilderControl(persistedProject, { isNew: false });
  assert.equal(computeIsDirty(session2.state, session2.savedSnapshot, null), false);
  assert.deepEqual(session2.state.blocks[0].mediaIds, []);

  // 5. Saved media reference survives reopening cleanly
  const savedProject = {
    ...persistedProject,
    blocks: [{ ...persistedProject.blocks[0], mediaIds: [77] }],
  };
  const session3 = createInitialBuilderControl(savedProject, { isNew: false });
  assert.equal(computeIsDirty(session3.state, session3.savedSnapshot, null), false);
  assert.deepEqual(session3.state.blocks[0].mediaIds, [77]);
});
