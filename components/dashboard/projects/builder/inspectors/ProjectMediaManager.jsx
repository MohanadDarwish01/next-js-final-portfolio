'use client';

import { useMemo, useState } from 'react';
import CoverThumbnailSection from '../media/CoverThumbnailSection';
import MediaUploadZone from '../media/MediaUploadZone';
import MediaLibrary from '../media/MediaLibrary';
import MediaPreviewDialog from '../media/MediaPreviewDialog';
import {
  buildMediaUsageMap,
  isCoverReplacementBlocked,
  parsePositiveMediaId,
} from '../shared/mediaUsageUtils';

export default function ProjectMediaManager({
  isNew = false,
  partialSavePending = false,
  gallery = [],
  blocks = [],
  chapters = [],
  persistedBlocks = [],
  persistedChapters = [],
  thumbnail = null,
  persistedThumbnail = null,
  thumbnailPreview = null,
  thumbnailFile = null,
  thumbnailError = null,
  referenceInventoryComplete = true,
  isLoadingGallery = false,
  isFetchingGallery = false,
  galleryError = null,
  onRetryGallery,
  isSaving = false,
  isUploading = false,
  isMediaBusy = false,
  onSelectThumbnailFile,
  onClearPendingThumbnail,
  onUploadGalleryFiles,
  onReorderGalleryItem,
  onRequestDeleteMedia,
  isRtl = false,
  t,
}) {
  const [previewItem, setPreviewItem] = useState(null);

  const usageMap = useMemo(
    () =>
      buildMediaUsageMap(gallery, {
        blocks,
        chapters,
        thumbnail,
        persistedBlocks,
        persistedChapters,
        persistedThumbnail,
        referenceInventoryComplete,
      }),
    [
      gallery,
      blocks,
      chapters,
      thumbnail,
      persistedBlocks,
      persistedChapters,
      persistedThumbnail,
      referenceInventoryComplete,
    ]
  );

  const coverReplacementBlocked = useMemo(
    () =>
      isCoverReplacementBlocked({
        persistedThumbnail,
        blocks,
        chapters,
        persistedBlocks,
        persistedChapters,
        referenceInventoryComplete,
      }),
    [
      persistedThumbnail,
      blocks,
      chapters,
      persistedBlocks,
      persistedChapters,
      referenceInventoryComplete,
    ]
  );

  const activePreviewUsage = previewItem
    ? usageMap.get(parsePositiveMediaId(previewItem.id)) || null
    : null;

  return (
    <div className="space-y-4">
      <CoverThumbnailSection
        thumbnailPreview={thumbnailPreview}
        thumbnailFile={thumbnailFile}
        coverReplacementBlocked={coverReplacementBlocked}
        onSelectFile={onSelectThumbnailFile}
        onClearPendingFile={onClearPendingThumbnail}
        error={thumbnailError}
        disabled={isSaving || isMediaBusy}
        isRtl={isRtl}
        t={t}
      />

      <MediaUploadZone
        isNew={isNew}
        partialSavePending={partialSavePending}
        isUploading={isUploading}
        disabled={isSaving || isMediaBusy || isLoadingGallery || Boolean(galleryError)}
        onFilesSelected={onUploadGalleryFiles}
        isRtl={isRtl}
        t={t}
      />

      {!isNew && (
        <MediaLibrary
          gallery={gallery}
          usageMap={usageMap}
          isLoading={isLoadingGallery}
          isFetching={isFetchingGallery}
          loadError={galleryError}
          onRetry={onRetryGallery}
          busy={isSaving || isMediaBusy || !referenceInventoryComplete}
          onMoveAsset={onReorderGalleryItem}
          onPreviewAsset={setPreviewItem}
          onDeleteAsset={onRequestDeleteMedia}
          isRtl={isRtl}
          t={t}
        />
      )}

      <MediaPreviewDialog
        item={previewItem}
        usage={activePreviewUsage}
        onClose={() => setPreviewItem(null)}
        isRtl={isRtl}
        t={t}
      />
    </div>
  );
}
