'use client';

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  GripVertical,
  Layers,
  MoreVertical,
  Plus,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import { Badge, Button, EmptyState } from '../../ui';
import { useDashboardLocale } from '../../i18n';
import { BLOCK_ICONS } from './BlockLibraryPanel';
import { BlockContextMenu } from './BlockContextMenu';
import QuickInsertPicker from './QuickInsertPicker';
import QuickInsertTrigger from './QuickInsertTrigger';
import { isEditableTarget as isContextMenuEditableTarget } from './shared/blockContextMenuUtils';
import {
  createQuickInsertTarget,
  getQuickInsertAvailability,
} from './shared/quickInsertUtils';
import {
  computeAnchoredScroll,
  computeZoomBlockVisibilityScroll,
  getZoomToolbarState,
  stepManualZoom,
} from './shared/canvasZoomUtils';
import CanvasZoomToolbar from './CanvasZoomToolbar';
import { useCanvasZoom } from './useCanvasZoom';
import { useDragAutoScroll } from './useDragAutoScroll';
import { BUILDER_LIMITS, getBlockDefinition } from './blockRegistry';
import { isValidHexColor } from './builderValidation';
import {
  STUDIO_DND_MIME,
  canQuickDeleteBlock,
  isEditorialBlockType,
  isInteractiveBlockType,
  isMediaBlockType,
} from './blockMutations';
import { attachTransparentDragPreview } from './shared/dragPreviewUtils';
import EditorialBlockCanvasRenderer from './renderers/EditorialBlockCanvasRenderer';
import InteractiveBlockCanvasRenderer from './renderers/InteractiveBlockCanvasRenderer';
import MediaBlockCanvasRenderer from './renderers/MediaBlockCanvasRenderer';

const VIEWPORT_CLASSES = {
  desktop: 'w-full max-w-full',
  tablet: 'w-full max-w-full lg:mx-auto lg:max-w-[768px]',
  mobile: 'w-full max-w-full lg:mx-auto lg:max-w-[390px]',
};

const CANVAS_AUTO_SCROLL_MIMES = [
  STUDIO_DND_MIME.BLOCK_INDEX,
  STUDIO_DND_MIME.LIBRARY_TYPE,
];

export default function BuilderCanvas({
  blocks = [],
  selectedBlockId = null,
  viewport = 'desktop',
  zoomParam = '100',
  onZoomChange = null,
  isFocusMode = false,
  onToggleFocusMode = null,
  editingLang = 'en',
  mediaById = new Map(),
  projectTheme = null,
  loadedEmbedPreviews = {},
  onLoadEmbedPreview,
  onUnloadEmbedPreview,
  blockMutationsDisabled = false,
  readOnly = false,
  isSaving = false,
  isMediaBusy = false,
  hasUnsupportedBlocks = false,
  partialSavePending = false,
  isNew = false,
  isUploading = false,
  uploadingBlockId = null,
  scrollRequest = null,
  isCanvasVisible = true,
  onOpenContextMenu = null,
  openContextMenuBlockId = null,
  openContextMenuOrigin = null,
  contextMenuId: sharedContextMenuId = null,
  onSelectBlock,
  onMoveBlock,
  onMoveBlockById,
  onDuplicateBlock,
  onDuplicateBlockById,
  onRequestRemoveBlock,
  onRequestRemoveBlockById,
  onQuickAddBlock,
  onQuickInsertBlock,
  onInsertBlockRelative,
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
  const [contextMenu, setContextMenu] = useState(null); // { blockId, anchor } | null
  const [quickInsert, setQuickInsert] = useState(null); // { target, anchor, key } | null
  const [isMobileViewport, setIsMobileViewport] = useState(false);
  const moreTriggerRef = useRef(null);
  const focusRestoreRef = useRef(null);
  const quickInsertTriggerRef = useRef(null);
  const dragPreviewCleanupRef = useRef(null);
  const canvasScrollRef = useRef(null);
  const zoomSizerRef = useRef(null);
  const documentRef = useRef(null);
  const prevScaleRef = useRef(1);
  const prevZoomScrollNonceRef = useRef(null);
  const lastHandledScrollNonceRef = useRef(null);
  const lastScrolledSelectedIdRef = useRef(null);

  const {
    zoomState,
    effectiveScale,
    isScaled,
    targetDocWidth,
    scaledSize,
  } = useCanvasZoom({
    zoomParam,
    viewport,
    canvasScrollRef,
    documentRef,
    isVisible: isCanvasVisible,
  });

  const zoomToolbarState = getZoomToolbarState({ zoomState, effectiveScale });
  const localContextMenuId = useId();
  const quickInsertId = useId();
  const contextMenuId = sharedContextMenuId || localContextMenuId;
  const handleCloseContextMenu = useCallback(() => setContextMenu(null), []);
  const handleCloseQuickInsert = useCallback(() => {
    quickInsertTriggerRef.current = null;
    setQuickInsert(null);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(max-width: 1023px)');
    const sync = () => setIsMobileViewport(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const menuLabels = ws.contextMenu || {
    moreActions: isRtl ? 'خيارات إضافية' : 'More actions',
    blockActions: isRtl ? 'إجراءات البلوك' : 'Block actions',
    editSettings: isRtl ? 'تعديل الإعدادات' : 'Edit settings',
    duplicate: ws.duplicateBlock || (isRtl ? 'تكرار البلوك' : 'Duplicate block'),
    moveUp: ws.moveEarlier || (isRtl ? 'تحريك لأعلى' : 'Move up'),
    moveDown: ws.moveLater || (isRtl ? 'تحريك لأسفل' : 'Move down'),
    insertAbove: isRtl ? 'إدراج بالأعلى' : 'Insert above',
    insertBelow: isRtl ? 'إدراج بالأسفل' : 'Insert below',
    deleteBlock: ws.removeBlock || (isRtl ? 'حذف البلوك' : 'Delete block'),
    chooseBlockType: isRtl ? 'اختر نوع البلوك' : 'Choose block type',
    back: isRtl ? 'رجوع' : 'Back',
  };

  useEffect(() => {
    if (!isDraggingBlock) return;
    const resetDrag = () => {
      dragPreviewCleanupRef.current?.();
      dragPreviewCleanupRef.current = null;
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
    const hasNewNonce =
      scrollRequest?.nonce != null &&
      lastHandledScrollNonceRef.current !== scrollRequest.nonce;
    const selectionChanged = selectedBlockId !== lastScrolledSelectedIdRef.current;

    if (!hasNewNonce && !selectionChanged) return;

    const targetId = hasNewNonce
      ? (scrollRequest?.blockId ?? selectedBlockId)
      : selectedBlockId;
    if (!targetId || !isCanvasVisible) return;

    const rafId = window.requestAnimationFrame(() => {
      const el = document.getElementById(`builder-block-${targetId}`);
      if (!el || el.getClientRects().length === 0) return;

      if (hasNewNonce && scrollRequest?.nonce != null) {
        lastHandledScrollNonceRef.current = scrollRequest.nonce;
      }
      lastScrolledSelectedIdRef.current = selectedBlockId;

      const reduced =
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const container = canvasScrollRef.current;
      if (container && container.contains(el)) {
        const containerRect = container.getBoundingClientRect();
        const elRect = el.getBoundingClientRect();
        const targetTop = Math.max(
          0,
          container.scrollTop + (elRect.top - containerRect.top) - 24
        );
        container.scrollTo({
          top: targetTop,
          behavior: reduced ? 'auto' : 'smooth',
        });
      } else {
        el.scrollIntoView({
          behavior: reduced ? 'auto' : 'smooth',
          block: 'start',
        });
      }
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [selectedBlockId, scrollRequest?.blockId, scrollRequest?.nonce, isCanvasVisible, blocks.length]);

  useDragAutoScroll({
    containerRef: canvasScrollRef,
    enabled: !blockMutationsDisabled && !readOnly && isCanvasVisible,
    allowedMimeTypes: CANVAS_AUTO_SCROLL_MIMES,
    horizontal: true,
  });

  useLayoutEffect(() => {
    const prevScale = prevScaleRef.current;
    if (prevScale === effectiveScale) return;

    const hasExplicitScrollRequest =
      scrollRequest?.nonce != null &&
      prevZoomScrollNonceRef.current !== scrollRequest.nonce;

    prevScaleRef.current = effectiveScale;
    if (scrollRequest?.nonce != null) {
      prevZoomScrollNonceRef.current = scrollRequest.nonce;
    }

    if (hasExplicitScrollRequest || !isCanvasVisible) return;
    const container = canvasScrollRef.current;
    if (!container) return;

    if (selectedBlockId) {
      const el = document.getElementById(`builder-block-${selectedBlockId}`);
      if (el && el.getClientRects().length > 0 && container.contains(el)) {
        const nextScroll = computeZoomBlockVisibilityScroll({
          blockRect: el.getBoundingClientRect(),
          containerRect: container.getBoundingClientRect(),
          scrollTop: container.scrollTop,
          scrollLeft: container.scrollLeft,
          scrollHeight: container.scrollHeight,
          scrollWidth: container.scrollWidth,
          clientHeight: container.clientHeight,
          clientWidth: container.clientWidth,
          padding: 24,
        });
        if (nextScroll) {
          container.scrollTo({
            top: nextScroll.top,
            left: nextScroll.left,
            behavior: 'auto',
          });
        }
        return;
      }
    }

    const anchored = computeAnchoredScroll({
      prevScrollTop: container.scrollTop,
      prevScrollLeft: container.scrollLeft,
      prevScale,
      nextScale: effectiveScale,
      anchorOffsetY: container.clientHeight / 2,
      anchorOffsetX: container.clientWidth / 2,
      nextContentHeight: container.scrollHeight,
      nextContentWidth: container.scrollWidth,
      containerHeight: container.clientHeight,
      containerWidth: container.clientWidth,
    });

    container.scrollTo({
      top: anchored.top,
      left: anchored.left,
      behavior: 'auto',
    });
  }, [
    effectiveScale,
    isCanvasVisible,
    scrollRequest?.nonce,
    selectedBlockId,
  ]);

  const atLimit = blocks.length >= BUILDER_LIMITS.maxBlocks;
  const disableMutations = atLimit || blockMutationsDisabled;
  const quickInsertAvailability = getQuickInsertAvailability({
    blocksCount: blocks.length,
    blockMutationsDisabled,
    isSaving,
    isMediaBusy,
    hasUnsupportedBlocks,
    partialSavePending,
  });
  const quickInsertReason = quickInsertAvailability.reasonKey
    ? menuLabels[quickInsertAvailability.reasonKey] || ws.blockMutationsLocked
    : null;
  const quickInsertLabels = ws.quickInsert || {
    title: isRtl ? 'إدراج كتلة' : 'Insert Block',
    searchPlaceholder: isRtl ? 'ابحث عن نوع الكتلة...' : 'Search block types...',
    searchAria: isRtl ? 'ابحث عن نوع الكتلة' : 'Search block types',
    clearSearch: isRtl ? 'مسح البحث' : 'Clear search',
    close: isRtl ? 'إغلاق قائمة الإدراج' : 'Close insert menu',
    noMatches: isRtl ? 'لا توجد كتل مطابقة لبحثك.' : 'No blocks match your search.',
    insertBeforeFirst: isRtl ? 'إدراج كتلة في البداية' : 'Insert block at beginning',
    insertAfterBlock: isRtl ? 'إدراج كتلة بعد' : 'Insert block after',
    insertAtEnd: isRtl ? 'إدراج كتلة في النهاية' : 'Insert block at end',
  };
  const isQuickInsertOpen = Boolean(
    quickInsert &&
      !readOnly &&
      !isDraggingBlock &&
      !quickInsertAvailability.disabled &&
      !openContextMenuBlockId &&
      !contextMenu
  );
  const openQuickInsertAt = (target, triggerEl, key) => {
    if (!target || quickInsertAvailability.disabled || readOnly) return;
    if (isQuickInsertOpen && quickInsert?.key === key) {
      handleCloseQuickInsert();
      return;
    }
    quickInsertTriggerRef.current = triggerEl;
    setQuickInsert({
      key,
      target,
      anchor: { type: 'rect', rect: triggerEl.getBoundingClientRect() },
    });
  };
  const scopedAccent =
    typeof projectTheme?.accentColor === 'string' &&
      isValidHexColor(projectTheme.accentColor)
      ? projectTheme.accentColor.trim()
      : undefined;

  return (
    <div className="relative flex h-full min-h-[320px] min-w-0 flex-1 flex-col overflow-hidden rounded-xl border border-[var(--studio-border)] bg-[#0B0E0B] lg:min-h-0">
      {/* Canvas Subheader */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--studio-border)] px-4 py-2 text-[11px] text-[var(--studio-muted)]">
        <span className="flex items-center gap-1.5 font-mono uppercase tracking-wider rtl:font-sans rtl:tracking-normal">
          <span className="h-1.5 w-1.5 rounded-full bg-[#A8FF35] lg:hidden" aria-hidden="true" />
          <span>
            {ws.canvasTitle} ·{' '}
            <span className="lg:hidden">
              {ws.viewports?.responsive || (isRtl ? 'متجاوب' : 'Responsive')}
            </span>
            <span className="hidden lg:inline">
              {ws.viewports[viewport] || viewport}
            </span>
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
        ref={canvasScrollRef}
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

        className="min-h-0 flex-1 overflow-x-auto overflow-y-auto p-4 pb-8 sm:p-6 sm:pb-8 lg:pb-20"
      >
        <div
          ref={zoomSizerRef}
          style={
            isScaled && scaledSize.width > 0 && scaledSize.height > 0
              ? { width: `${scaledSize.width}px`, height: `${scaledSize.height}px` }
              : undefined
          }
          className={isScaled ? 'mx-auto shrink-0' : 'w-full'}
        >
          <div
            ref={documentRef}
            style={{
              ...(scopedAccent ? { '--project-accent': scopedAccent } : {}),
              ...(isScaled
                ? {
                    width: `${targetDocWidth}px`,
                    transform: `scale(${effectiveScale})`,
                    transformOrigin: isRtl ? 'top right' : 'top left',
                  }
                : {}),
            }}
            className={`@container space-y-2.5 motion-reduce:transition-none ${
              isScaled
                ? ''
                : `mx-auto transition-[width] duration-200 ${VIEWPORT_CLASSES[viewport] || VIEWPORT_CLASSES.desktop}`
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
                  onQuickInsertBlock ? (
                    <QuickInsertTrigger
                      label={ws.addBlock}
                      ariaLabel={quickInsertLabels.title}
                      disabled={quickInsertAvailability.disabled}
                      disabledReason={quickInsertReason}
                      expanded={isQuickInsertOpen && quickInsert?.key === 'empty'}
                      controlsId={quickInsertId}
                      onClick={(btn) =>
                        openQuickInsertAt(
                          createQuickInsertTarget({ mode: 'empty' }),
                          btn,
                          'empty'
                        )
                      }
                    />
                  ) : (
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
                  )
                }
                className="min-h-[300px]"
              />
            </div>
          ) : (
            <>
              {!readOnly && !isDraggingBlock && onQuickInsertBlock && (
                <QuickInsertTrigger
                  label={ws.addBlock}
                  ariaLabel={quickInsertLabels.insertBeforeFirst}
                  disabled={quickInsertAvailability.disabled}
                  disabledReason={quickInsertReason}
                  expanded={isQuickInsertOpen && quickInsert?.key === 'before-first'}
                  controlsId={quickInsertId}
                  onClick={(btn) =>
                    openQuickInsertAt(
                      createQuickInsertTarget({ mode: 'before', targetBlockId: blocks[0].id }),
                      btn,
                      'before-first'
                    )
                  }
                />
              )}
              {blocks.map((block, idx) => {
              const def = getBlockDefinition(block.type);
              const BlockIcon = BLOCK_ICONS[block.type] || Layers;
              const isSelected = selectedBlockId === block.id;
              const isMenuOpenHere = onOpenContextMenu
                ? openContextMenuOrigin === 'canvas' &&
                  String(openContextMenuBlockId) === String(block.id)
                : String(contextMenu?.blockId) === String(block.id);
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
                <div key={block.id} className="relative space-y-2">
                  {showBeforeIndicator && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-1.5 inset-x-0 z-10 h-[2px] rounded-full bg-[#A8FF35]"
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
                      dragPreviewCleanupRef.current?.();
                      dragPreviewCleanupRef.current = attachTransparentDragPreview(
                        e.dataTransfer,
                      );
                      setDraggedIndex(idx);
                      setIsDraggingBlock(true);
                    }}
                    onDragEnd={() => {
                      dragPreviewCleanupRef.current?.();
                      dragPreviewCleanupRef.current = null;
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
                      if (isReorder && draggedIndex !== null) {
                        const insertionSlot = position === 'after' ? idx + 1 : idx;
                        const toIndex =
                          draggedIndex < insertionSlot ? insertionSlot - 1 : insertionSlot;
                        if (draggedIndex === toIndex) {
                          setDropTarget(null);
                          return;
                        }
                      }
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

                    onKeyDown={(e) => {
                      if (readOnly) return;
                      if ((e.shiftKey && e.key === 'F10') || e.key === 'ContextMenu') {
                        if (isContextMenuEditableTarget(e.target)) return;
                        e.preventDefault();
                        e.stopPropagation();
                        const rect = e.currentTarget.getBoundingClientRect();
                        if (onOpenContextMenu) {
                          onOpenContextMenu({
                            blockId: block.id,
                            anchor: { type: 'rect', rect },
                            originPanel: 'canvas',
                            triggerEl: null,
                            focusRestoreEl: e.currentTarget,
                          });
                          return;
                        }
                        moreTriggerRef.current = null;
                        focusRestoreRef.current = e.currentTarget;
                        setContextMenu({
                          blockId: block.id,
                          anchor: {
                            type: 'rect',
                            rect,
                          },
                        });
                      }
                    }}
                    onContextMenu={(e) => {
                      if (readOnly || isContextMenuEditableTarget(e.target)) return;
                      e.preventDefault();
                      e.stopPropagation();
                      if (onOpenContextMenu) {
                        onOpenContextMenu({
                          blockId: block.id,
                          anchor: { type: 'point', x: e.clientX, y: e.clientY },
                          originPanel: 'canvas',
                          triggerEl: null,
                          focusRestoreEl: e.currentTarget,
                        });
                        return;
                      }
                      moreTriggerRef.current = null;
                      focusRestoreRef.current = e.currentTarget;
                      setContextMenu({
                        blockId: block.id,
                        anchor: { type: 'point', x: e.clientX, y: e.clientY },
                      });
                    }}
                    className={`group relative scroll-mt-6 rounded-xl border p-3.5 transition-colors ${draggedIndex === idx ? 'opacity-50' : ''
                      } ${isSelected
                        ? 'border-[var(--studio-accent)] bg-[var(--studio-surface)]'
                        : 'border-[var(--studio-border)] bg-[var(--studio-surface)]/80 hover:border-[var(--studio-border-hover)]'
                      }`}
                  >
                    {/* Accessible Header: Start (handle, index, icon, name, optional type) + End (Settings, More) */}
                    <div className="mb-2.5 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        aria-pressed={isSelected}
                        aria-label={`${ws.selectBlock}: ${label}`}
                        title={label}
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
                          className="shrink-0 font-mono text-[11px] font-bold text-[var(--studio-accent)]"
                        >
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <BlockIcon
                          className="h-3.5 w-3.5 shrink-0 text-[var(--studio-muted)]"
                          aria-hidden="true"
                        />
                        <span className="min-w-0 truncate text-xs font-bold text-[var(--studio-text)]">
                          {label}
                        </span>
                        <Badge
                          variant={isSupported ? 'neutral' : 'warning'}
                          mono
                          className="hidden shrink-0 @md:inline-flex"
                        >
                          {isSupported ? block.type : ws.preservedUnsupported}
                        </Badge>
                      </button>

                      <div className="flex shrink-0 items-center gap-1">
                        {onOpenBlockSettings && (
                          <button
                            type="button"
                            draggable={false}
                            onClick={(e) => {
                              e.stopPropagation();
                              onOpenBlockSettings(block.id);
                            }}
                            aria-label={isRtl ? 'إعدادات البلوك' : 'Block settings'}
                            title={isRtl ? 'إعدادات البلوك' : 'Block settings'}
                            className="studio-focus-ring flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-[var(--studio-border-control)] text-[var(--studio-muted)] transition-colors hover:border-[var(--studio-border-strong)] hover:text-[var(--studio-accent)] lg:h-7 lg:w-7"
                          >
                            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        )}
                        {!readOnly && (onRequestRemoveBlockById || onRequestRemoveBlock) && (
                          <button
                            type="button"
                            draggable={false}
                            disabled={
                              !canQuickDeleteBlock({
                                readOnly,
                                blockMutationsDisabled,
                                isSaving,
                                isMediaBusy,
                                partialSavePending,
                              })
                            }
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={(e) => {
                              e.stopPropagation();
                              if (
                                !canQuickDeleteBlock({
                                  readOnly,
                                  blockMutationsDisabled,
                                  isSaving,
                                  isMediaBusy,
                                  partialSavePending,
                                })
                              ) {
                                return;
                              }
                              if (onRequestRemoveBlockById) {
                                onRequestRemoveBlockById(block.id);
                              } else {
                                onRequestRemoveBlock?.(block);
                              }
                            }}
                            aria-label={`${menuLabels.deleteBlock}: ${label}`}
                            title={menuLabels.deleteBlock}
                            className="studio-focus-ring flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-[var(--studio-border-control)] text-[var(--studio-muted)] transition-colors hover:border-[var(--studio-danger-border)] hover:bg-[var(--studio-danger-soft)] hover:text-[var(--studio-danger)] focus-visible:border-[var(--studio-danger-border-strong)] focus-visible:text-[var(--studio-danger)] disabled:cursor-not-allowed disabled:opacity-35 lg:h-7 lg:w-7"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        )}
                        {!readOnly && (
                          <button
                            type="button"
                            draggable={false}
                            aria-haspopup="menu"
                            aria-expanded={isMenuOpenHere}
                            aria-controls={isMenuOpenHere ? contextMenuId : undefined}
                            aria-label={menuLabels.moreActions || menuLabels.blockActions}
                            title={menuLabels.moreActions || menuLabels.blockActions}
                            onClick={(e) => {
                              e.stopPropagation();
                              const btn = e.currentTarget;
                              const rect = btn.getBoundingClientRect();
                              if (onOpenContextMenu) {
                                onOpenContextMenu({
                                  blockId: block.id,
                                  anchor: { type: 'rect', rect },
                                  originPanel: 'canvas',
                                  triggerEl: btn,
                                  focusRestoreEl: btn,
                                });
                                return;
                              }
                              moreTriggerRef.current = btn;
                              focusRestoreRef.current = btn;
                              setContextMenu((prev) =>
                                prev?.blockId === block.id
                                  ? null
                                  : {
                                      blockId: block.id,
                                      anchor: {
                                        type: 'rect',
                                        rect,
                                      },
                                    }
                              );
                            }}
                            className="studio-focus-ring flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-[var(--studio-border-control)] text-[var(--studio-muted)] transition-colors hover:border-[var(--studio-border-strong)] hover:text-[var(--studio-accent)] lg:h-7 lg:w-7"
                          >
                            <MoreVertical className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        )}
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
                      className="pointer-events-none absolute -bottom-1.5 inset-x-0 z-10 h-[2px] rounded-full bg-[#A8FF35]"
                    />
                  )}

                  {/* Inline Position Insertion Trigger */}
                  {!readOnly && !isDraggingBlock && (
                    onQuickInsertBlock ? (
                      idx < blocks.length - 1 ? (
                        <QuickInsertTrigger
                          label={ws.addBlock}
                          ariaLabel={`${quickInsertLabels.insertAfterBlock} ${String(idx + 1).padStart(2, '0')}`}
                          disabled={quickInsertAvailability.disabled}
                          disabledReason={quickInsertReason}
                          expanded={isQuickInsertOpen && quickInsert?.key === `after-${block.id}`}
                          controlsId={quickInsertId}
                          onClick={(btn) =>
                            openQuickInsertAt(
                              createQuickInsertTarget({ mode: 'after', targetBlockId: block.id }),
                              btn,
                              `after-${block.id}`
                            )
                          }
                        />
                      ) : (
                        <QuickInsertTrigger
                          label={ws.addBlock}
                          ariaLabel={quickInsertLabels.insertAtEnd}
                          disabled={quickInsertAvailability.disabled}
                          disabledReason={quickInsertReason}
                          expanded={isQuickInsertOpen && quickInsert?.key === 'append'}
                          controlsId={quickInsertId}
                          onClick={(btn) =>
                            openQuickInsertAt(
                              createQuickInsertTarget({ mode: 'append' }),
                              btn,
                              'append'
                            )
                          }
                        />
                      )
                    ) : !disableMutations ? (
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
                    ) : null
                  )}
                </div>
              );
            })}
            </>
          )}
          </div>
        </div>
      </div>

      {!readOnly && onZoomChange && (
        <div className="pointer-events-none absolute inset-x-0 bottom-3 z-20 hidden justify-center px-4 lg:flex">
          <CanvasZoomToolbar
            toolbarState={zoomToolbarState}
            isFocusMode={isFocusMode}
            isDragging={isDraggingBlock}
            onZoomOut={() =>
              onZoomChange(String(stepManualZoom(effectiveScale, -1)))
            }
            onZoomIn={() =>
              onZoomChange(String(stepManualZoom(effectiveScale, 1)))
            }
            onSelectPercent={(pct) => onZoomChange(String(pct))}
            onFitToWidth={() => onZoomChange('fit')}
            onResetZoom={() => onZoomChange('100')}
            onToggleFocusMode={onToggleFocusMode}
          />
        </div>
      )}

      {!readOnly && onQuickInsertBlock && (
        <QuickInsertPicker
          id={quickInsertId}
          isOpen={isQuickInsertOpen}
          anchor={quickInsert?.anchor ?? null}
          triggerRef={quickInsertTriggerRef}
          isRtl={isRtl}
          lang={lang}
          isMobile={isMobileViewport}
          labels={quickInsertLabels}
          blockIcons={BLOCK_ICONS}
          onSelectType={(type) => {
            if (!quickInsert?.target) return;
            onQuickInsertBlock(quickInsert.target, type);
          }}
          onClose={handleCloseQuickInsert}
        />
      )}

      {!readOnly && !onOpenContextMenu && (
        <BlockContextMenu
          id={contextMenuId}
          isOpen={Boolean(contextMenu)}
          blockId={contextMenu?.blockId ?? null}
          blocks={blocks}
          anchor={contextMenu?.anchor ?? null}
          triggerRef={moreTriggerRef}
          focusRestoreRef={focusRestoreRef}
          isRtl={isRtl}
          isMobile={isMobileViewport}
          labels={menuLabels}
          blockIcons={BLOCK_ICONS}
          blockMutationsDisabled={blockMutationsDisabled}
          isSaving={isSaving}
          isMediaBusy={isMediaBusy}
          hasUnsupportedBlocks={hasUnsupportedBlocks}
          partialSavePending={partialSavePending}
          onClose={handleCloseContextMenu}
          onEditSettings={(id) => onOpenBlockSettings?.(id)}
          onDuplicateBlock={(id) =>
            onDuplicateBlockById
              ? onDuplicateBlockById(id)
              : onDuplicateBlock?.(blocks.findIndex((b) => String(b.id) === String(id)))
          }
          onMoveBlock={(id, delta) =>
            onMoveBlockById
              ? onMoveBlockById(id, delta)
              : onMoveBlock?.(blocks.findIndex((b) => String(b.id) === String(id)), delta)
          }
          onInsertBlock={(targetId, placement, type) =>
            onInsertBlockRelative?.(targetId, placement, type)
          }
          onRequestDelete={(id) => {
            if (onRequestRemoveBlockById) {
              onRequestRemoveBlockById(id);
            } else {
              const found = blocks.find((b) => String(b.id) === String(id));
              if (found) onRequestRemoveBlock?.(found);
            }
          }}
        />
      )}
    </div>
  );
}
