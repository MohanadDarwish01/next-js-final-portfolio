'use client';

import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Copy,
  GripVertical,
  Layers,
  Plus,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import { Badge, Button, EmptyState } from '../../ui';
import { useDashboardLocale } from '../../i18n';
import { BUILDER_LIMITS, getBlockDefinition } from './blockRegistry';
import { isValidHexColor } from './builderValidation';
import {
  STUDIO_DND_MIME,
  isEditorialBlockType,
  isInteractiveBlockType,
  isMediaBlockType,
} from './blockMutations';
import EditorialBlockCanvasRenderer from './renderers/EditorialBlockCanvasRenderer';
import InteractiveBlockCanvasRenderer from './renderers/InteractiveBlockCanvasRenderer';
import MediaBlockCanvasRenderer from './renderers/MediaBlockCanvasRenderer';

const VIEWPORT_CLASSES = {
  desktop: 'w-full max-w-full',
  tablet: 'mx-auto w-full max-w-[768px]',
  mobile: 'mx-auto w-full max-w-[390px]',
};

export default function BuilderCanvas({
  blocks = [],
  selectedBlockId = null,
  viewport = 'desktop',
  editingLang = 'en',
  mediaById = new Map(),
  projectTheme = null,
  loadedEmbedPreviews = {},
  onLoadEmbedPreview,
  onUnloadEmbedPreview,
  blockMutationsDisabled = false,
  isNew = false,
  isUploading = false,
  uploadingBlockId = null,
  onSelectBlock,
  onMoveBlock,
  onDuplicateBlock,
  onRequestRemoveBlock,
  onQuickAddBlock,
  onInsertAtIndex,
  onReorderBlock,
  onDropLibraryBlock,
  onDropMediaOnBlock,
  onOpenPickerForBlock,
  onUploadFilesToBlock,
  onMoveBlockMedia,
  onRemoveBlockMedia,
  onOpenBlockSettings,
}) {
  const { lang, isRtl, t } = useDashboardLocale();
  const ws = t.builder.workspace;

  const [draggedIndex, setDraggedIndex] = useState(null);
  const [dropTarget, setDropTarget] = useState(null); // { index, position: 'before' | 'after' } | null
  const [emptyDragOver, setEmptyDragOver] = useState(false);
  const [isDraggingBlock, setIsDraggingBlock] = useState(false);

  useEffect(() => {
    if (!isDraggingBlock) return;
    const resetDrag = () => {
      setIsDraggingBlock(false);
      setDraggedIndex(null);
      setDropTarget(null);
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') resetDrag();
    };
    window.addEventListener('dragend', resetDrag);
    window.addEventListener('drop', resetDrag);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('dragend', resetDrag);
      window.removeEventListener('drop', resetDrag);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isDraggingBlock]);

  useEffect(() => {
    if (!selectedBlockId) return;
    const rafId = window.requestAnimationFrame(() => {
      const el = document.getElementById(`builder-block-${selectedBlockId}`);
      if (!el) return;
      const reduced =
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      el.scrollIntoView({
        behavior: reduced ? 'auto' : 'smooth',
        block: 'start',
      });
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [selectedBlockId]);

  const atLimit = blocks.length >= BUILDER_LIMITS.maxBlocks;
  const disableMutations = atLimit || blockMutationsDisabled;
  const scopedAccent =
    typeof projectTheme?.accentColor === 'string' &&
      isValidHexColor(projectTheme.accentColor)
      ? projectTheme.accentColor.trim()
      : undefined;

  return (
    <div className="flex h-full min-h-[320px] min-w-0 flex-1 flex-col overflow-hidden rounded-xl border border-[var(--studio-border)] bg-[#0B0E0B] lg:min-h-0">
      {/* Canvas Subheader */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--studio-border)] px-4 py-2 text-[11px] text-[var(--studio-muted)]">
        <span className="flex items-center gap-1.5 font-mono uppercase tracking-wider rtl:font-sans rtl:tracking-normal">
          <span className="h-1.5 w-1.5 rounded-full bg-[#A8FF35] lg:hidden" aria-hidden="true" />
          <span>
            {ws.canvasTitle} · {ws.viewports[viewport] || viewport}
            <span className="lg:hidden">{viewport === 'mobile' ? ' (100%)' : ''}</span>
          </span>
        </span>
        <span className="font-mono tabular-nums">
          {blocks.length} / {BUILDER_LIMITS.maxBlocks}
        </span>
      </div>

      {/* Unknown Block Lock Notice */}
      {blockMutationsDisabled && (
        <div className="mx-4 mt-3 flex items-start gap-2 rounded-lg border border-amber-400/35 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
          <span>{ws.blockMutationsLocked}</span>
        </div>
      )}

      {/* Scrollable Viewport Frame (independent x/y scroll prevents page overflow) */}
      <div
        onDragEnter={(e) => {
          const types = e.dataTransfer?.types;
          if (!types) return;
          if (
            types.includes(STUDIO_DND_MIME.LIBRARY_TYPE) ||
            types.includes(STUDIO_DND_MIME.BLOCK_INDEX)
          ) {
            if (!isDraggingBlock) setIsDraggingBlock(true);
          }
        }}
        onDragLeave={(e) => {
          if (e.currentTarget.contains(e.relatedTarget)) return;
          if (draggedIndex === null) {
            setIsDraggingBlock(false);
            setDropTarget(null);
          }
        }}
        className="min-h-0 flex-1 overflow-x-auto overflow-y-auto p-4 pb-8 sm:p-6 sm:pb-8"
      >
        <div
          style={scopedAccent ? { '--project-accent': scopedAccent } : undefined}
          className={`@container mx-auto space-y-2.5 transition-[width] duration-200 motion-reduce:transition-none ${VIEWPORT_CLASSES[viewport] || VIEWPORT_CLASSES.desktop
            }`}
        >
          {blocks.length === 0 ? (
            <div
              onDragOver={(e) => {
                if (disableMutations) return;
                if (!e.dataTransfer?.types?.includes(STUDIO_DND_MIME.LIBRARY_TYPE)) return;
                e.preventDefault();
                e.dataTransfer.dropEffect = 'copy';
                if (!emptyDragOver) setEmptyDragOver(true);
              }}
              onDragLeave={(e) => {
                if (e.currentTarget.contains(e.relatedTarget)) return;
                setEmptyDragOver(false);
              }}
              onDrop={(e) => {
                setEmptyDragOver(false);
                if (disableMutations) return;
                const libraryType = e.dataTransfer?.getData(STUDIO_DND_MIME.LIBRARY_TYPE);
                if (!libraryType) return;
                e.preventDefault();
                e.stopPropagation();
                onDropLibraryBlock?.(libraryType, 0);
              }}
              className={`rounded-xl transition-colors ${emptyDragOver ? 'ring-2 ring-[var(--studio-accent)] bg-[var(--studio-accent-soft)]/15' : ''
                }`}
            >
              <EmptyState
                icon={Layers}
                title={ws.canvasEmptyTitle}
                description={ws.canvasEmptyDesc}
                action={
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      leftIcon={Plus}
                      disabled={disableMutations}
                      onClick={() => onQuickAddBlock?.('full_image', 0)}
                    >
                      {getBlockDefinition('full_image')?.label?.[lang] || 'Full Image'}
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      leftIcon={Plus}
                      disabled={disableMutations}
                      onClick={() => onQuickAddBlock?.('heading_text', 0)}
                    >
                      {getBlockDefinition('heading_text')?.label?.[lang] || 'Heading & Text'}
                    </Button>
                  </div>
                }
                className="min-h-[300px]"
              />
            </div>
          ) : (
            blocks.map((block, idx) => {
              const def = getBlockDefinition(block.type);
              const isSelected = selectedBlockId === block.id;
              const isSupported = Boolean(def);
              const label = def?.label?.[lang] || def?.label?.en || block.type;
              const previewText =
                block.content?.[editingLang]?.heading ||
                block.content?.en?.heading ||
                block.content?.[editingLang]?.title ||
                block.content?.en?.title ||
                block.content?.[editingLang]?.caption ||
                block.content?.en?.caption ||
                '';

              const showBeforeIndicator =
                dropTarget?.index === idx && dropTarget?.position === 'before';
              const showAfterIndicator =
                dropTarget?.index === idx && dropTarget?.position === 'after';

              return (
                <div key={block.id} className="space-y-2">
                  {showBeforeIndicator && (
                    <div
                      aria-hidden="true"
                      className="h-0.5 w-full rounded-full bg-[var(--studio-accent)]"
                    />
                  )}
                  <article
                    id={`builder-block-${block.id}`}
                    draggable={!blockMutationsDisabled}
                    onDragStart={(e) => {
                      if (blockMutationsDisabled) {
                        e.preventDefault();
                        return;
                      }
                      e.dataTransfer.setData(STUDIO_DND_MIME.BLOCK_INDEX, String(idx));
                      e.dataTransfer.effectAllowed = 'move';
                      setDraggedIndex(idx);
                      setIsDraggingBlock(true);
                    }}
                    onDragEnd={() => {
                      setIsDraggingBlock(false);
                      setDraggedIndex(null);
                      setDropTarget(null);
                    }}
                    onDragOver={(e) => {
                      const types = e.dataTransfer?.types;
                      if (!types) return;
                      const isLibrary = types.includes(STUDIO_DND_MIME.LIBRARY_TYPE);
                      const isReorder = types.includes(STUDIO_DND_MIME.BLOCK_INDEX);
                      if (!isLibrary && !isReorder) return;
                      if (blockMutationsDisabled || (isLibrary && atLimit)) return;

                      if (!isDraggingBlock) setIsDraggingBlock(true);
                      e.preventDefault();
                      e.dataTransfer.dropEffect = isLibrary ? 'copy' : 'move';
                      const rect = e.currentTarget.getBoundingClientRect();
                      const position =
                        e.clientY >= rect.top + rect.height / 2 ? 'after' : 'before';
                      setDropTarget((prev) =>
                        prev?.index === idx && prev?.position === position
                          ? prev
                          : { index: idx, position }
                      );
                    }}
                    onDragLeave={(e) => {
                      if (e.currentTarget.contains(e.relatedTarget)) return;
                      setDropTarget((prev) => (prev?.index === idx ? null : prev));
                    }}
                    onDrop={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      const position =
                        e.clientY >= rect.top + rect.height / 2 ? 'after' : 'before';
                      setIsDraggingBlock(false);
                      setDropTarget(null);
                      setDraggedIndex(null);

                      if (blockMutationsDisabled) return;

                      const libraryType = e.dataTransfer?.getData(
                        STUDIO_DND_MIME.LIBRARY_TYPE
                      );
                      if (libraryType) {
                        if (atLimit) return;
                        e.preventDefault();
                        e.stopPropagation();
                        const targetIndex = position === 'after' ? idx + 1 : idx;
                        onDropLibraryBlock?.(libraryType, targetIndex);
                        return;
                      }

                      const fromRaw = e.dataTransfer?.getData(
                        STUDIO_DND_MIME.BLOCK_INDEX
                      );
                      if (fromRaw !== undefined && fromRaw !== '') {
                        e.preventDefault();
                        e.stopPropagation();
                        const fromIndex = Number(fromRaw);
                        if (
                          !Number.isInteger(fromIndex) ||
                          fromIndex < 0 ||
                          fromIndex >= blocks.length
                        ) {
                          return;
                        }
                        const insertionSlot = position === 'after' ? idx + 1 : idx;
                        const toIndex =
                          fromIndex < insertionSlot ? insertionSlot - 1 : insertionSlot;
                        if (fromIndex !== toIndex) {
                          onReorderBlock?.(fromIndex, toIndex);
                        }
                      }
                    }}
                    className={`group relative scroll-mt-6 rounded-xl border p-3.5 transition-colors ${draggedIndex === idx ? 'opacity-50' : ''
                      } ${isSelected
                        ? 'border-[var(--studio-accent)] bg-[var(--studio-surface)]'
                        : 'border-[var(--studio-border)] bg-[var(--studio-surface)]/80 hover:border-[var(--studio-border-hover)]'
                      }`}
                  >
                    {/* Accessible Toolbar: Selection button + sibling Action buttons (no nested interactives) */}
                    <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        aria-pressed={isSelected}
                        aria-label={`${ws.selectBlock}: ${label}`}
                        onClick={() => onSelectBlock?.(block.id)}
                        className="studio-focus-ring flex min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-md px-1 py-0.5 text-start"
                      >
                        {!blockMutationsDisabled && (
                          <GripVertical
                            className="h-3.5 w-3.5 shrink-0 cursor-grab text-[var(--studio-muted)]/60 active:cursor-grabbing"
                            aria-hidden="true"
                          />
                        )}
                        <span
                          dir="ltr"
                          className="font-mono text-[11px] font-bold text-[var(--studio-accent)]"
                        >
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className="truncate text-xs font-bold text-[var(--studio-text)]">
                          {label}
                        </span>
                        <Badge variant={isSupported ? 'neutral' : 'warning'} mono>
                          {isSupported ? block.type : ws.preservedUnsupported}
                        </Badge>
                      </button>

                      <div className="flex shrink-0 items-center gap-1">
                        {onOpenBlockSettings && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onOpenBlockSettings(block.id);
                            }}
                            aria-label={isRtl ? 'إعدادات البلوك' : 'Block settings'}
                            title={isRtl ? 'إعدادات البلوك' : 'Block settings'}
                            className="studio-focus-ring flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#242B24] bg-[#141A14] text-[#9CA39C] transition-colors hover:border-[#A8FF35] hover:text-[#A8FF35] lg:hidden"
                          >
                            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={idx === 0 || blockMutationsDisabled}
                          onClick={() => onMoveBlock?.(idx, -1)}
                          aria-label={ws.moveEarlier}
                          title={ws.moveEarlier}
                          className="studio-focus-ring flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-[var(--studio-border-control)] text-[var(--studio-muted)] hover:border-[var(--studio-border-strong)] hover:text-[var(--studio-accent)] disabled:cursor-not-allowed disabled:opacity-30"
                        >
                          <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === blocks.length - 1 || blockMutationsDisabled}
                          onClick={() => onMoveBlock?.(idx, 1)}
                          aria-label={ws.moveLater}
                          title={ws.moveLater}
                          className="studio-focus-ring flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-[var(--studio-border-control)] text-[var(--studio-muted)] hover:border-[var(--studio-border-strong)] hover:text-[var(--studio-accent)] disabled:cursor-not-allowed disabled:opacity-30"
                        >
                          <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          disabled={disableMutations || !isSupported}
                          onClick={() => onDuplicateBlock?.(idx)}
                          aria-label={ws.duplicateBlock}
                          title={ws.duplicateBlock}
                          className="studio-focus-ring flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-[var(--studio-border-control)] text-[var(--studio-muted)] hover:border-[var(--studio-border-strong)] hover:text-[var(--studio-accent)] disabled:cursor-not-allowed disabled:opacity-30"
                        >
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          disabled={blockMutationsDisabled}
                          onClick={() => onRequestRemoveBlock?.(block)}
                          aria-label={ws.removeBlock}
                          title={ws.removeBlock}
                          className="studio-focus-ring flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-[var(--studio-border-control)] text-[var(--studio-muted)] hover:border-[var(--studio-danger-border-strong)] hover:bg-[var(--studio-danger-soft)] hover:text-[var(--studio-danger)] disabled:cursor-not-allowed disabled:opacity-30"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    {/* Visual Renderer (Media & Editorial Blocks) or Structural Preview */}
                    {isMediaBlockType(block.type) ? (
                      <div onClick={() => onSelectBlock?.(block.id)}>
                        <MediaBlockCanvasRenderer
                          block={block}
                          editingLang={editingLang}
                          isRtl={isRtl}
                          mediaById={mediaById}
                          isNew={isNew}
                          isUploading={Boolean(
                            uploadingBlockId
                              ? uploadingBlockId === block.id
                              : isUploading
                          )}
                          disabled={blockMutationsDisabled || isUploading}
                          blockMutationsDisabled={blockMutationsDisabled}
                          onDropMediaId={(mediaId, slotIndex) =>
                            onDropMediaOnBlock?.(block.id, mediaId, slotIndex)
                          }
                          onOpenPicker={() => onOpenPickerForBlock?.(block.id)}
                          onUploadFiles={(files) =>
                            onUploadFilesToBlock?.(block.id, files)
                          }
                          onMoveMedia={(idx, delta) =>
                            onMoveBlockMedia?.(block.id, idx, delta)
                          }
                          onRemoveMedia={(mediaId) =>
                            onRemoveBlockMedia?.(block.id, mediaId)
                          }
                        />
                      </div>
                    ) : isEditorialBlockType(block.type) ? (
                      <div onClick={() => onSelectBlock?.(block.id)}>
                        <EditorialBlockCanvasRenderer
                          block={block}
                          editingLang={editingLang}
                        />
                      </div>
                    ) : isInteractiveBlockType(block.type) ? (
                      <div onClick={() => onSelectBlock?.(block.id)}>
                        <InteractiveBlockCanvasRenderer
                          block={block}
                          editingLang={editingLang}
                          isPreviewLoaded={Boolean(loadedEmbedPreviews[block.id])}
                          onLoadPreview={onLoadEmbedPreview}
                          onUnloadPreview={onUnloadEmbedPreview}
                        />
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onSelectBlock?.(block.id)}
                        className="studio-focus-ring block w-full cursor-pointer rounded-lg border border-dashed border-[var(--studio-border)] bg-[var(--studio-surface-input)] px-3.5 py-3 text-start text-xs text-[var(--studio-muted)] hover:border-[var(--studio-border-hover)]"
                      >
                        {previewText ? (
                          <p className="truncate font-medium text-[var(--studio-text-secondary)]">
                            {previewText}
                          </p>
                        ) : (
                          <p className="italic">{ws.structuralPreviewHint}</p>
                        )}
                        <div className="mt-2 flex flex-wrap items-center gap-2 font-mono text-[10px]">
                          <span>id: {block.id}</span>
                          {block.layout?.width && <span>· width: {block.layout.width}</span>}
                          {block.mediaIds?.length > 0 && (
                            <span>· media: {block.mediaIds.length}</span>
                          )}
                          {block.embedUrl && <span>· embed: configured</span>}
                        </div>
                      </button>
                    )}
                  </article>

                  {showAfterIndicator && (
                    <div
                      aria-hidden="true"
                      className="h-0.5 w-full rounded-full bg-[var(--studio-accent)]"
                    />
                  )}

                  {/* Inline Position Insertion Trigger */}
                  {!disableMutations && !isDraggingBlock && (
                    <div className="flex justify-center">
                      <button
                        type="button"
                        onClick={() => onInsertAtIndex?.(idx + 1)}
                        aria-label={`${ws.insertBlockHere} ${idx + 1}`}
                        className="studio-focus-ring inline-flex cursor-pointer items-center gap-1 rounded-full border border-dashed border-[var(--studio-border)] bg-[var(--studio-surface)]/60 px-2.5 py-0.5 text-[10px] font-medium text-[var(--studio-muted)] transition-colors hover:border-[var(--studio-border-strong)] hover:text-[var(--studio-accent)]"
                      >
                        <Plus className="h-3 w-3" aria-hidden="true" />
                        <span>{ws.addBlock}</span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
