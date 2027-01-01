'use client';

import { AlertTriangle } from 'lucide-react';
import {
  isEditorialBlockType,
  isInteractiveBlockType,
  isMediaBlockType,
} from '../blockMutations';
import MediaBlockCanvasRenderer from '../renderers/MediaBlockCanvasRenderer';
import EditorialBlockCanvasRenderer from '../renderers/EditorialBlockCanvasRenderer';
import InteractiveBlockCanvasRenderer from '../renderers/InteractiveBlockCanvasRenderer';
import { getPreviewBlockAnchorId } from '../shared/previewUtils';

export default function ProjectPreviewBlock({
  block,
  index = 0,
  anchorId,
  previewLang = 'en',
  mediaById = new Map(),
  isRtl = false,
  loadedEmbedPreviews = {},
  onLoadEmbedPreview,
  onUnloadEmbedPreview,
}) {
  if (!block) return null;

  const resolvedAnchor = anchorId || getPreviewBlockAnchorId(block, index);

  if (isMediaBlockType(block.type)) {
    return (
      <div id={resolvedAnchor} className="scroll-mt-4">
        <MediaBlockCanvasRenderer
          block={block}
          editingLang={previewLang}
          mediaById={mediaById}
          isRtl={isRtl}
          readOnly
        />
      </div>
    );
  }

  if (isEditorialBlockType(block.type)) {
    return (
      <div id={resolvedAnchor} className="scroll-mt-4">
        <EditorialBlockCanvasRenderer
          block={block}
          editingLang={previewLang}
        />
      </div>
    );
  }

  if (isInteractiveBlockType(block.type)) {
    return (
      <div id={resolvedAnchor} className="scroll-mt-4">
        <InteractiveBlockCanvasRenderer
          block={block}
          editingLang={previewLang}
          isPreviewLoaded={Boolean(loadedEmbedPreviews[block.id])}
          onLoadPreview={onLoadEmbedPreview}
          onUnloadPreview={onUnloadEmbedPreview}
        />
      </div>
    );
  }

  return (
    <div
      id={resolvedAnchor}
      className="flex scroll-mt-4 items-center gap-2.5 rounded-xl border border-dashed border-[var(--studio-warning-border)] bg-[var(--studio-warning-soft)]/25 px-4 py-3 text-xs text-[var(--studio-warning)]"
    >
      <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>
        {isRtl
          ? 'هذا النوع من الكتل غير مدعوم في المعاينة الحالية.'
          : 'This block type is not yet supported in preview.'}
      </span>
    </div>
  );
}
