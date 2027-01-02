import { BUILDER_LIMITS } from '../blockRegistry.js';
import { validateImageFile } from '../builderValidation.js';
import { isMediaBlockType, updateBlockMediaIds } from '../blockMutations.js';

export const UPLOAD_LIMITS = {
  maxFileSizeBytes: BUILDER_LIMITS.maxFileSizeBytes,
  maxFilesPerBatch: 20,
  maxBatchBytes: 12 * 1024 * 1024,
  allowedMimeTypes: BUILDER_LIMITS.allowedImageMimeTypes,
};

/**
 * Resolve whether block or media mutations are currently locked.
 * Separates structural unsupported-block locks from transient save/media locks.
 */
export function getBuilderMutationLockState({
  hasUnsupportedBlocks = false,
  isSaving = false,
  isSaveLocked = false,
  isMediaBusy = false,
  isMediaLocked = false,
} = {}) {
  const saveActive = Boolean(isSaving || isSaveLocked);
  const mediaActive = Boolean(isMediaBusy || isMediaLocked);
  return {
    hasUnsupportedBlocks: Boolean(hasUnsupportedBlocks),
    saveActive,
    mediaActive,
    metadataMutationsDisabled: saveActive,
    blockMutationsDisabled: Boolean(hasUnsupportedBlocks) || saveActive || mediaActive,
  };
}

/**
 * Validate each selected file independently without aborting the batch on
 * individual invalid files, then cap attachable files to remaining capacity.
 *
 * @param {FileList | Array<File>} fileList
 * @param {{ maxAttachable?: number }} [options]
 */
export function partitionUploadFiles(fileList, { maxAttachable = Infinity } = {}) {
  const files = Array.from(fileList || []).filter(Boolean);
  const validFiles = [];
  const rejectedFiles = [];

  for (const file of files) {
    const check = validateImageFile(file);
    if (!check.valid) {
      rejectedFiles.push({ file, code: check.code || 'INVALID_MIME' });
      continue;
    }
    validFiles.push(file);
  }

  const cap =
    Number.isFinite(maxAttachable) && maxAttachable >= 0
      ? Math.floor(maxAttachable)
      : Infinity;

  const cappedFiles = Number.isFinite(cap) ? validFiles.slice(0, cap) : validFiles;
  const skippedForCapacity = Number.isFinite(cap) ? validFiles.slice(cap) : [];

  return {
    validFiles,
    cappedFiles,
    rejectedFiles,
    skippedForCapacity,
  };
}

/**
 * Split validated files into sequential upload batches respecting both
 * backend file-count (20) and aggregate byte-size (~12 MB) constraints.
 *
 * @param {Array<File>} files
 * @param {{ maxFilesPerBatch?: number, maxBatchBytes?: number }} [options]
 */
export function buildUploadBatches(
  files = [],
  {
    maxFilesPerBatch = UPLOAD_LIMITS.maxFilesPerBatch,
    maxBatchBytes = UPLOAD_LIMITS.maxBatchBytes,
  } = {}
) {
  const list = Array.from(files || []).filter(Boolean);
  if (list.length === 0) return [];

  const batches = [];
  let currentBatch = [];
  let currentBytes = 0;

  for (const file of list) {
    const fileSize = Math.max(0, Number(file.size) || 0);
    const exceedsCount = currentBatch.length >= maxFilesPerBatch;
    const exceedsBytes =
      currentBatch.length > 0 && currentBytes + fileSize > maxBatchBytes;

    if (exceedsCount || exceedsBytes) {
      batches.push(currentBatch);
      currentBatch = [];
      currentBytes = 0;
    }

    currentBatch.push(file);
    currentBytes += fileSize;
  }

  if (currentBatch.length > 0) {
    batches.push(currentBatch);
  }

  return batches;
}

/**
 * Execute pre-built upload batches sequentially without retrying or rolling
 * back already-succeeded batches.
 *
 * @param {Array<Array<File>>} batches
 * @param {(batch: Array<File>) => Promise<{ data?: { gallery?: Array<object> } }>} uploadBatchFn
 * @param {Iterable<number | string>} [initialKnownIds]
 */
export async function executeBatchedGalleryUpload(
  batches = [],
  uploadBatchFn,
  initialKnownIds = []
) {
  const seenIds = new Set(
    Array.from(initialKnownIds)
      .map((id) => Number(id))
      .filter((id) => Number.isInteger(id) && id >= 1)
  );
  const uploadedIds = [];
  let latestGallery = [];
  let succeededBatches = 0;
  let failedBatches = 0;
  let lastError = null;

  for (const batch of batches) {
    if (!Array.isArray(batch) || batch.length === 0) continue;
    try {
      const res = await uploadBatchFn(batch);
      const updatedGallery = Array.isArray(res?.data?.gallery)
        ? res.data.gallery
        : [];
      if (updatedGallery.length > 0) {
        latestGallery = updatedGallery;
      }
      for (const item of updatedGallery) {
        const id = Number(item?.id);
        if (Number.isInteger(id) && id >= 1 && !seenIds.has(id)) {
          seenIds.add(id);
          uploadedIds.push(id);
        }
      }
      succeededBatches += 1;
    } catch (err) {
      failedBatches += 1;
      lastError = err;
      // Stop subsequent batches on failure while preserving succeeded uploads
      break;
    }
  }

  return {
    uploadedIds,
    latestGallery,
    succeededBatches,
    failedBatches,
    lastError,
  };
}

/**
 * Attach newly uploaded media IDs to the original intended block safely using
 * latest state. Never attaches to an unrelated or deleted block.
 */
export function attachUploadedMediaToBlock({
  blocks = [],
  blockId,
  expectedBlockType,
  uploadedIds = [],
  validMediaIds = new Set(),
  maxMediaPerBlock = BUILDER_LIMITS.maxMediaPerBlock,
}) {
  if (!Array.isArray(uploadedIds) || uploadedIds.length === 0) {
    return { blocks, attached: false, attachedCount: 0, reason: 'NO_UPLOADED_IDS' };
  }

  const targetBlock = blocks.find((b) => String(b.id) === String(blockId));
  if (!targetBlock) {
    return { blocks, attached: false, attachedCount: 0, reason: 'BLOCK_NOT_FOUND' };
  }

  if (
    !isMediaBlockType(targetBlock.type) ||
    (expectedBlockType && targetBlock.type !== expectedBlockType)
  ) {
    return { blocks, attached: false, attachedCount: 0, reason: 'BLOCK_TYPE_MISMATCH' };
  }

  const isMulti =
    targetBlock.type === 'image_grid' || targetBlock.type === 'carousel';
  const maxMedia = isMulti
    ? Math.min(maxMediaPerBlock, BUILDER_LIMITS.maxMediaPerBlock)
    : 1;
  const current = Array.isArray(targetBlock.mediaIds) ? targetBlock.mediaIds : [];

  const normalizedNew = uploadedIds
    .map((id) => Number(id))
    .filter((id) => Number.isInteger(id) && id >= 1);

  if (normalizedNew.length === 0) {
    return { blocks, attached: false, attachedCount: 0, reason: 'NO_UPLOADED_IDS' };
  }

  if (isMulti && current.length >= maxMedia) {
    return { blocks, attached: false, attachedCount: 0, reason: 'CAPACITY_FULL' };
  }

  const nextMediaIds = isMulti
    ? [...current, ...normalizedNew]
    : [normalizedNew[0]];

  const nextValidMediaIds = new Set([
    ...(validMediaIds instanceof Set ? validMediaIds : []),
    ...normalizedNew,
  ]);

  const updatedBlocks = updateBlockMediaIds(
    blocks,
    blockId,
    nextMediaIds,
    maxMedia,
    { validMediaIds: nextValidMediaIds }
  );

  const updatedTarget = updatedBlocks.find((b) => String(b.id) === String(blockId));
  const updatedCount = Array.isArray(updatedTarget?.mediaIds)
    ? updatedTarget.mediaIds.length
    : current.length;

  const attachedCount = isMulti
    ? Math.max(0, updatedCount - current.length)
    : updatedCount > 0
      ? 1
      : 0;

  return {
    blocks: updatedBlocks,
    attached: attachedCount > 0,
    attachedCount,
    reason: attachedCount > 0 ? null : 'CAPACITY_FULL',
  };
}
