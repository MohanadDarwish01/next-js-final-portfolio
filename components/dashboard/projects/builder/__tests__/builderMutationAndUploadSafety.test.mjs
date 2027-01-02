import test from 'node:test';
import assert from 'node:assert/strict';
import {
  attachUploadedMediaToBlock,
  buildUploadBatches,
  executeBatchedGalleryUpload,
  getBuilderMutationLockState,
  partitionUploadFiles,
} from '../shared/mediaUploadUtils.js';
import { removeBlockMediaReference } from '../blockMutations.js';
import { reconcileValidationErrors } from '../builderValidation.js';

function makeFile(name, type, size) {
  return { name, type, size };
}

test('getBuilderMutationLockState blocks block mutations during save, synchronous save lock, media busy, or unsupported blocks', () => {
  assert.deepEqual(getBuilderMutationLockState(), {
    hasUnsupportedBlocks: false,
    saveActive: false,
    mediaActive: false,
    metadataMutationsDisabled: false,
    blockMutationsDisabled: false,
  });

  // Save pending or synchronous saveLockRef
  const duringSave = getBuilderMutationLockState({ isSaving: true });
  assert.equal(duringSave.blockMutationsDisabled, true);
  assert.equal(duringSave.metadataMutationsDisabled, true);

  const duringSyncSaveLock = getBuilderMutationLockState({ isSaveLocked: true });
  assert.equal(duringSyncSaveLock.blockMutationsDisabled, true);
  assert.equal(duringSyncSaveLock.metadataMutationsDisabled, true);

  // Media busy or synchronous mediaLockRef
  const duringMedia = getBuilderMutationLockState({ isMediaBusy: true });
  assert.equal(duringMedia.blockMutationsDisabled, true);
  assert.equal(duringMedia.metadataMutationsDisabled, false);

  const duringSyncMediaLock = getBuilderMutationLockState({ isMediaLocked: true });
  assert.equal(duringSyncMediaLock.blockMutationsDisabled, true);

  // Unsupported blocks lock block mutations but allow metadata-only editing
  const unsupported = getBuilderMutationLockState({ hasUnsupportedBlocks: true });
  assert.equal(unsupported.blockMutationsDisabled, true);
  assert.equal(unsupported.metadataMutationsDisabled, false);
});

test('partitionUploadFiles skips invalid files, preserves valid order, and handles all-invalid selections', () => {
  const f1 = makeFile('a.png', 'image/png', 1024);
  const badSvg = makeFile('bad.svg', 'image/svg+xml', 512);
  const tooBig = makeFile('huge.jpg', 'image/jpeg', 6 * 1024 * 1024);
  const f2 = makeFile('b.webp', 'image/webp', 2048);

  const mixed = partitionUploadFiles([f1, badSvg, tooBig, f2]);
  assert.deepEqual(mixed.validFiles, [f1, f2]);
  assert.deepEqual(mixed.cappedFiles, [f1, f2]);
  assert.equal(mixed.rejectedFiles.length, 2);
  assert.equal(mixed.rejectedFiles[0].code, 'INVALID_MIME');
  assert.equal(mixed.rejectedFiles[1].code, 'FILE_TOO_LARGE');

  const allInvalid = partitionUploadFiles([badSvg, tooBig]);
  assert.equal(allInvalid.validFiles.length, 0);
  assert.equal(allInvalid.cappedFiles.length, 0);
  assert.equal(allInvalid.rejectedFiles.length, 2);
});

test('partitionUploadFiles enforces single-image and multi-image remaining capacity', () => {
  const files = [
    makeFile('1.jpg', 'image/jpeg', 100),
    makeFile('2.jpg', 'image/jpeg', 100),
    makeFile('3.jpg', 'image/jpeg', 100),
  ];

  // Single-image block (maxAttachable: 1)
  const single = partitionUploadFiles(files, { maxAttachable: 1 });
  assert.deepEqual(single.cappedFiles, [files[0]]);
  assert.deepEqual(single.skippedForCapacity, [files[1], files[2]]);

  // Multi-image block with 2 slots remaining
  const multi = partitionUploadFiles(files, { maxAttachable: 2 });
  assert.deepEqual(multi.cappedFiles, [files[0], files[1]]);
  assert.deepEqual(multi.skippedForCapacity, [files[2]]);

  // Full block (maxAttachable: 0)
  const full = partitionUploadFiles(files, { maxAttachable: 0 });
  assert.equal(full.cappedFiles.length, 0);
  assert.equal(full.skippedForCapacity.length, 3);
});

test('buildUploadBatches splits by 20-file count limit and 12 MB aggregate size limit while preserving order', () => {
  // 25 small files -> 2 batches (20 + 5)
  const smallFiles = Array.from({ length: 25 }, (_, i) =>
    makeFile(`img-${i}.png`, 'image/png', 100 * 1024)
  );
  const countBatches = buildUploadBatches(smallFiles);
  assert.equal(countBatches.length, 2);
  assert.equal(countBatches[0].length, 20);
  assert.equal(countBatches[1].length, 5);
  assert.equal(countBatches[0][0].name, 'img-0.png');
  assert.equal(countBatches[1][0].name, 'img-20.png');

  // 4 files of 4 MB each (16 MB total) -> 2 batches (3 * 4MB = 12MB, then 1 * 4MB)
  const bigFiles = Array.from({ length: 4 }, (_, i) =>
    makeFile(`big-${i}.jpg`, 'image/jpeg', 4 * 1024 * 1024)
  );
  const sizeBatches = buildUploadBatches(bigFiles);
  assert.equal(sizeBatches.length, 2);
  assert.equal(sizeBatches[0].length, 3);
  assert.equal(sizeBatches[1].length, 1);
});

test('executeBatchedGalleryUpload handles partial success without retrying or rolling back succeeded batches', async () => {
  const b1 = [makeFile('1.png', 'image/png', 100)];
  const b2 = [makeFile('2.png', 'image/png', 100)];
  let calls = 0;

  const result = await executeBatchedGalleryUpload(
    [b1, b2],
    async () => {
      calls += 1;
      if (calls === 1) {
        return { data: { gallery: [{ id: 10 }, { id: 11 }] } };
      }
      throw new Error('Network error');
    },
    [10]
  );

  assert.equal(calls, 2);
  assert.equal(result.succeededBatches, 1);
  assert.equal(result.failedBatches, 1);
  assert.deepEqual(result.uploadedIds, [11]);
  assert.equal(result.lastError?.message, 'Network error');
});

test('attachUploadedMediaToBlock attaches to original target block, deduplicates, and handles deleted/mismatched/full targets safely', () => {
  const blocks = [
    { id: 'blk-a', type: 'image_grid', mediaIds: [1] },
    { id: 'blk-b', type: 'full_image', mediaIds: [2] },
  ];

  // Attaches to blk-a (not blk-b), deduplicates ID 1, appends 3 and 4
  const okRes = attachUploadedMediaToBlock({
    blocks,
    blockId: 'blk-a',
    expectedBlockType: 'image_grid',
    uploadedIds: [1, 3, 4],
    validMediaIds: new Set([1, 2]),
    maxMediaPerBlock: 20,
  });
  assert.equal(okRes.attached, true);
  assert.equal(okRes.attachedCount, 2);
  assert.deepEqual(okRes.blocks[0].mediaIds, [1, 3, 4]);
  assert.deepEqual(okRes.blocks[1].mediaIds, [2]);

  // Deleted target block
  const deletedRes = attachUploadedMediaToBlock({
    blocks,
    blockId: 'blk-deleted',
    expectedBlockType: 'image_grid',
    uploadedIds: [5],
  });
  assert.equal(deletedRes.attached, false);
  assert.equal(deletedRes.reason, 'BLOCK_NOT_FOUND');

  // Type mismatch
  const mismatchRes = attachUploadedMediaToBlock({
    blocks,
    blockId: 'blk-b',
    expectedBlockType: 'image_grid',
    uploadedIds: [5],
  });
  assert.equal(mismatchRes.attached, false);
  assert.equal(mismatchRes.reason, 'BLOCK_TYPE_MISMATCH');

  // Full multi-image block
  const fullBlocks = [
    {
      id: 'blk-full',
      type: 'carousel',
      mediaIds: Array.from({ length: 20 }, (_, i) => i + 1),
    },
  ];
  const fullRes = attachUploadedMediaToBlock({
    blocks: fullBlocks,
    blockId: 'blk-full',
    expectedBlockType: 'carousel',
    uploadedIds: [99],
    maxMediaPerBlock: 20,
  });
  assert.equal(fullRes.attached, false);
  assert.equal(fullRes.reason, 'CAPACITY_FULL');
});

test('single-image replacement keeps max 1 reference, preserves image on failed/empty upload, and supports reference removal', () => {
  const blocks = [
    { id: 'hero-img', type: 'full_image', mediaIds: [10] },
    { id: 'split-img', type: 'split_media_text', mediaIds: [20] },
  ];

  // Replace single-image block with new uploaded ID [30] -> replaces [10] with [30]
  const replaced = attachUploadedMediaToBlock({
    blocks,
    blockId: 'hero-img',
    expectedBlockType: 'full_image',
    uploadedIds: [30, 31],
    validMediaIds: new Set([10, 20]),
    maxMediaPerBlock: 1,
  });
  assert.equal(replaced.attached, true);
  assert.deepEqual(replaced.blocks[0].mediaIds, [30]);
  assert.deepEqual(replaced.blocks[1].mediaIds, [20]);

  // Failed/empty upload preserves existing image [10]
  const failed = attachUploadedMediaToBlock({
    blocks,
    blockId: 'hero-img',
    expectedBlockType: 'full_image',
    uploadedIds: [],
    maxMediaPerBlock: 1,
  });
  assert.equal(failed.attached, false);
  assert.deepEqual(failed.blocks[0].mediaIds, [10]);

  // Remove reference clears only block's mediaIds
  const removed = removeBlockMediaReference(replaced.blocks, 'hero-img', 30);
  assert.deepEqual(removed[0].mediaIds, []);
  assert.deepEqual(removed[1].mediaIds, [20]);
});

test('reconcileValidationErrors clears fixed field errors on edit while preserving unrelated 422 errors', () => {
  const prevState = { title: { en: '', ar: '' }, slug: 'taken-slug' };
  const nextState = { title: { en: 'My Project', ar: '' }, slug: 'taken-slug' };
  const prevErrors = {
    'title.en': ['This field is required.'],
    slug: ['The slug has already been taken.'],
  };

  // Editing title.en clears title.en error while preserving unedited slug 422 error
  const afterTitleFix = reconcileValidationErrors(
    prevErrors,
    prevState,
    nextState,
    {},
    (c) => c
  );
  assert.deepEqual(afterTitleFix, {
    slug: ['The slug has already been taken.'],
  });

  // Tab switch (no state change) preserves errors
  const afterNoop = reconcileValidationErrors(
    prevErrors,
    prevState,
    prevState,
    { 'title.en': 'REQUIRED' },
    () => 'This field is required.'
  );
  assert.equal('title.en' in afterNoop, true);
  assert.equal('slug' in afterNoop, true);
});
