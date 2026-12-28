'use client';

import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Copy,
  Layers,
  Plus,
  Trash2,
} from 'lucide-react';
import { Badge, Button, EmptyState } from '../../ui';
import { useDashboardLocale } from '../../i18n';
import { BUILDER_LIMITS, getBlockDefinition } from './blockRegistry';
import { isValidHexColor } from './builderValidation';
import {
  isEditorialBlockType,
  isInteractiveBlockType,
  isMediaBlockType,
} from './blockMutations';
import EditorialBlockCanvasRenderer from './renderers/EditorialBlockCanvasRenderer';
import InteractiveBlockCanvasRenderer from './renderers/InteractiveBlockCanvasRenderer';
import MediaBlockCanvasRenderer from './renderers/MediaBlockCanvasRenderer';

const VIEWPORT_CLASSES = {
  desktop: 'w-full max-w-full',
  tablet: 'w-[768px] max-w-none',
  mobile: 'w-[390px] max-w-none',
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
  onSelectBlock,
  onMoveBlock,
  onDuplicateBlock,
  onRequestRemoveBlock,
  onQuickAddBlock,
  onInsertAtIndex,
}) {
  const { lang, isRtl, t } = useDashboardLocale();
  const ws = t.builder.workspace;

  const atLimit = blocks.length >= BUILDER_LIMITS.maxBlocks;
  const disableMutations = atLimit || blockMutationsDisabled;
  const scopedAccent =
    typeof projectTheme?.accentColor === 'string' &&
    isValidHexColor(projectTheme.accentColor)
      ? projectTheme.accentColor.trim()
      : undefined;

  return (
    <div className="flex h-full min-h-[320px] min-w-0 flex-1 flex-col rounded-xl border border-[var(--studio-border)] bg-[#0B0E0B] lg:min-h-0">
      {/* Canvas Subheader */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--studio-border)] px-4 py-2 text-[11px] text-[var(--studio-muted)]">
        <span className="font-mono uppercase tracking-wider rtl:font-sans rtl:tracking-normal">
          {ws.canvasTitle} · {ws.viewports[viewport] || viewport}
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
      <div className="flex-1 overflow-x-auto overflow-y-auto p-4 sm:p-6">
        <div
          style={scopedAccent ? { '--project-accent': scopedAccent } : undefined}
          className={`@container mx-auto space-y-2.5 transition-[width] duration-200 motion-reduce:transition-none ${
            VIEWPORT_CLASSES[viewport] || VIEWPORT_CLASSES.desktop
          }`}
        >
          {blocks.length === 0 ? (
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

              return (
                <div key={block.id} className="space-y-2">
                  <article
                    id={`builder-block-${block.id}`}
                    className={`group relative rounded-xl border p-3.5 transition-colors ${
                      isSelected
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

                  {/* Inline Position Insertion Trigger */}
                  {!disableMutations && (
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
