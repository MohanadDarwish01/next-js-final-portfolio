'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
    AlertTriangle,
    GripVertical,
    Layers,
    MoreVertical,
    Search,
    X,
} from 'lucide-react';
import { Badge, Input } from '../../ui';
import { useDashboardLocale } from '../../i18n';
import { BLOCK_ICONS } from './BlockLibraryPanel';
import { isEditableTarget } from './shared/blockContextMenuUtils';
import {
    STUDIO_OUTLINE_DND_MIME,
    filterOutlineBlocks,
    resolveOutlineReorderByIds,
} from './shared/blockOutlineUtils';
import { useDragAutoScroll } from './useDragAutoScroll';
import { attachTransparentDragPreview } from './shared/dragPreviewUtils';

const OUTLINE_AUTO_SCROLL_MIMES = [STUDIO_OUTLINE_DND_MIME];

export default function BlockOutlinePanel({
    blocks = [],
    selectedBlockId = null,
    editingLang = 'en',
    blockMutationsDisabled = false,
    onSelectBlock,
    onReorderBlockByIds,
    openContextMenuBlockId = null,
    openContextMenuOrigin = null,
    contextMenuId = null,
    onOpenContextMenu,
}) {
    const { lang, isRtl, t } = useDashboardLocale();
    const ws = t.builder.workspace;
    const labels = ws.outline || {};

    const [query, setQuery] = useState('');
    const [draggedBlockId, setDraggedBlockId] = useState(null);
    const [dropTarget, setDropTarget] = useState(null); // { blockId, position: 'before' | 'after' } | null
    const listScrollRef = useRef(null);
    const dragPreviewCleanupRef = useRef(null);

    const isFiltering = query.trim().length > 0;
    const reorderDisabled = blockMutationsDisabled || isFiltering;

    useDragAutoScroll({
        containerRef: listScrollRef,
        enabled: !reorderDisabled,
        allowedMimeTypes: OUTLINE_AUTO_SCROLL_MIMES,
        horizontal: false,
    });

    const entries = useMemo(
        () => filterOutlineBlocks(blocks, query, { editingLang, uiLang: lang }),
        [blocks, query, editingLang, lang],
    );

    useEffect(() => {
        if (!draggedBlockId) return;
        const reset = () => {
            dragPreviewCleanupRef.current?.();
            dragPreviewCleanupRef.current = null;
            setDraggedBlockId(null);
            setDropTarget(null);
        };
        const onKey = (e) => {
            if (e.key === 'Escape') reset();
        };
        window.addEventListener('dragend', reset);
        window.addEventListener('drop', reset);
        window.addEventListener('keydown', onKey);
        return () => {
            window.removeEventListener('dragend', reset);
            window.removeEventListener('drop', reset);
            window.removeEventListener('keydown', onKey);
        };
    }, [draggedBlockId]);

    const handleRowContextMenu = (e, block, restoreEl) => {
        if (isEditableTarget(e.target)) return;
        e.preventDefault();
        e.stopPropagation();
        onOpenContextMenu?.({
            blockId: block.id,
            anchor: { type: 'point', x: e.clientX, y: e.clientY },
            originPanel: 'outline',
            triggerEl: null,
            focusRestoreEl: restoreEl,
        });
    };

    const handleRowKeyDown = (e, block) => {
        if ((e.shiftKey && e.key === 'F10') || e.key === 'ContextMenu') {
            if (isEditableTarget(e.target)) return;
            e.preventDefault();
            e.stopPropagation();
            const el = e.currentTarget;
            onOpenContextMenu?.({
                blockId: block.id,
                anchor: { type: 'rect', rect: el.getBoundingClientRect() },
                originPanel: 'outline',
                triggerEl: null,
                focusRestoreEl: el,
            });
        }
    };

    return (
        <div className="flex min-h-0 flex-1 flex-col">
            {/* Search Bar */}
            <div className="shrink-0 border-b border-[var(--studio-border)] p-3">
                <div className="relative">
                    <Search
                        aria-hidden="true"
                        className="pointer-events-none absolute start-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--studio-muted)]"
                    />
                    <Input
                        type="search"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder={labels.searchPlaceholder || (isRtl ? 'ابحث في المخطط...' : 'Search outline...')}
                        aria-label={labels.searchAria || (isRtl ? 'ابحث في المخطط' : 'Search outline')}
                        className="h-8 pe-8 ps-8 text-xs"
                    />
                    {isFiltering && (
                        <button
                            type="button"
                            onClick={() => setQuery('')}
                            aria-label={labels.clearSearch || (isRtl ? 'مسح البحث' : 'Clear search')}
                            className="studio-focus-ring absolute end-1.5 top-1/2 flex h-5 w-5 -translate-y-1/2 cursor-pointer items-center justify-center rounded text-[var(--studio-muted)] hover:text-[var(--studio-text)]"
                        >
                            <X className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                    )}
                </div>

                {isFiltering && (
                    <p className="mt-2 text-[11px] text-[var(--studio-warning)]">
                        {labels.reorderDisabledFiltered ||
                            (isRtl
                                ? 'تم تعطيل السحب والإفلات أثناء التصفية.'
                                : 'Drag-and-drop reordering is paused while filtering.')}
                    </p>
                )}
            </div>

            {/* Block List */}
            <div ref={listScrollRef} className="min-h-0 flex-1 overflow-y-auto p-2.5">
                {blocks.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-[var(--studio-border)] bg-[var(--studio-surface-input)] p-4 text-center">
                        <Layers
                            className="mx-auto mb-2 h-5 w-5 text-[var(--studio-muted)] opacity-60"
                            aria-hidden="true"
                        />
                        <p className="text-xs font-medium text-[var(--studio-text-secondary)]">
                            {labels.emptyTitle || (isRtl ? 'لا توجد كتل بعد' : 'No blocks in project')}
                        </p>
                        <p className="mt-1 text-[11px] text-[var(--studio-muted)]">
                            {labels.emptyDesc ||
                                (isRtl
                                    ? 'أضف كتلًا من تبويب الكتل لعرض المخطط.'
                                    : 'Add blocks from the Blocks tab to see your outline.')}
                        </p>
                    </div>
                ) : entries.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-[var(--studio-border)] bg-[var(--studio-surface-input)] p-4 text-center">
                        <p className="text-xs text-[var(--studio-muted)]">
                            {labels.noMatches ||
                                (isRtl ? 'لا توجد كتل مطابقة لبحثك.' : 'No blocks match your search.')}
                        </p>
                        <button
                            type="button"
                            onClick={() => setQuery('')}
                            className="studio-focus-ring mt-2.5 inline-flex cursor-pointer items-center gap-1 rounded-md border border-[var(--studio-border-control)] bg-[var(--studio-surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--studio-accent)] hover:border-[var(--studio-border-strong)]"
                        >
                            <X className="h-3 w-3" aria-hidden="true" />
                            <span>{labels.clearSearch || (isRtl ? 'مسح البحث' : 'Clear search')}</span>
                        </button>
                    </div>
                ) : (
                    <ul className="space-y-1" role="list">
                        {entries.map((entry) => {
                            const { block, position, title, typeLabel, usedContentTitle, isSupported } = entry;
                            const Icon = isSupported ? BLOCK_ICONS[block.type] || Layers : AlertTriangle;
                            const isSelected = String(selectedBlockId) === String(block.id);
                            const isDragging = String(draggedBlockId) === String(block.id);
                            const isMenuOpenHere =
                                openContextMenuOrigin === 'outline' &&
                                String(openContextMenuBlockId) === String(block.id);
                            const showBefore =
                                dropTarget?.blockId === block.id && dropTarget?.position === 'before';
                            const showAfter =
                                dropTarget?.blockId === block.id && dropTarget?.position === 'after';

                            return (
                                <li key={block.id} className="relative">
                                    {showBefore && (
                                        <div
                                            aria-hidden="true"
                                            className="pointer-events-none absolute -top-0.5 inset-x-0 z-10 h-[2px] rounded-full bg-[#A8FF35]"
                                        />
                                    )}

                                    <div
                                        draggable={!reorderDisabled}
                                        onDragStart={(e) => {
                                            if (reorderDisabled) {
                                                e.preventDefault();
                                                return;
                                            }
                                            e.dataTransfer.setData(STUDIO_OUTLINE_DND_MIME, String(block.id));
                                            e.dataTransfer.effectAllowed = 'move';
                                            dragPreviewCleanupRef.current?.();
                                            dragPreviewCleanupRef.current = attachTransparentDragPreview(
                                                e.dataTransfer,
                                            );
                                            setDraggedBlockId(block.id);
                                        }}
                                        onDragEnd={() => {
                                            dragPreviewCleanupRef.current?.();
                                            dragPreviewCleanupRef.current = null;
                                            setDraggedBlockId(null);
                                            setDropTarget(null);
                                        }}
                                        onDragOver={(e) => {
                                            if (reorderDisabled) return;
                                            if (!e.dataTransfer?.types?.includes(STUDIO_OUTLINE_DND_MIME)) return;
                                            e.preventDefault();
                                            e.dataTransfer.dropEffect = 'move';
                                            const rect = e.currentTarget.getBoundingClientRect();
                                            const pos = e.clientY >= rect.top + rect.height / 2 ? 'after' : 'before';
                                            if (draggedBlockId && !resolveOutlineReorderByIds(blocks, draggedBlockId, block.id, pos)) {
                                                setDropTarget(null);
                                                return;
                                            }
                                            setDropTarget((prev) =>
                                                prev?.blockId === block.id && prev?.position === pos
                                                    ? prev
                                                    : { blockId: block.id, position: pos },
                                            );
                                        }}
                                        onDragLeave={(e) => {
                                            if (e.currentTarget.contains(e.relatedTarget)) return;
                                            setDropTarget((prev) => (prev?.blockId === block.id ? null : prev));
                                        }}
                                        onDrop={(e) => {
                                            const rect = e.currentTarget.getBoundingClientRect();
                                            const pos = e.clientY >= rect.top + rect.height / 2 ? 'after' : 'before';
                                            setDraggedBlockId(null);
                                            setDropTarget(null);
                                            if (reorderDisabled) return;
                                            const sourceId = e.dataTransfer?.getData(STUDIO_OUTLINE_DND_MIME);
                                            if (!sourceId) return;
                                            e.preventDefault();
                                            e.stopPropagation();
                                            const resolved = resolveOutlineReorderByIds(blocks, sourceId, block.id, pos);
                                            if (resolved) {
                                                onReorderBlockByIds?.(sourceId, block.id, pos);
                                            }
                                        }}
                                        onContextMenu={(e) => handleRowContextMenu(e, block, e.currentTarget)}
                                        onKeyDown={(e) => handleRowKeyDown(e, block)}
                                        className={`flex min-h-[42px] items-center gap-1 rounded-lg border px-1.5 py-1 transition-colors motion-reduce:transition-none lg:min-h-[38px] ${isDragging ? 'opacity-45' : ''
                                            } ${isSelected
                                                ? 'border-[var(--studio-border-strong)] bg-[var(--studio-accent-soft)]'
                                                : 'border-transparent hover:border-[var(--studio-border-hover)] hover:bg-[var(--studio-neutral-soft)]'
                                            }`}
                                    >
                                        <GripVertical
                                            aria-hidden="true"
                                            className={`h-3.5 w-3.5 shrink-0 ${reorderDisabled
                                                    ? 'text-[var(--studio-disabled)] opacity-40'
                                                    : 'cursor-grab text-[var(--studio-muted)]/60 active:cursor-grabbing'
                                                }`}
                                        />

                                        <button
                                            type="button"
                                            aria-pressed={isSelected}
                                            aria-label={`${position} ${title}`}
                                            title={title}
                                            onClick={() => onSelectBlock?.(block.id)}
                                            className="studio-focus-ring flex min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-md px-1 py-1 text-start"
                                        >
                                            <span
                                                dir="ltr"
                                                className={`shrink-0 font-mono text-[10px] font-bold tabular-nums ${isSelected
                                                        ? 'text-[var(--studio-accent)]'
                                                        : 'text-[var(--studio-muted)]'
                                                    }`}
                                            >
                                                {position}
                                            </span>
                                            <Icon
                                                aria-hidden="true"
                                                className={`h-3.5 w-3.5 shrink-0 ${isSupported ? 'text-[var(--studio-muted)]' : 'text-[var(--studio-warning)]'
                                                    }`}
                                            />
                                            <span className="min-w-0 flex-1">
                                                <span className="block truncate text-xs font-semibold text-[var(--studio-text)]">
                                                    {title}
                                                </span>
                                                {usedContentTitle && isSupported && (
                                                    <span className="block truncate text-[10px] text-[var(--studio-muted)]">
                                                        {typeLabel}
                                                    </span>
                                                )}
                                            </span>
                                            {!isSupported && (
                                                <Badge variant="warning" mono className="shrink-0 px-1 py-0 text-[9px]">
                                                    {ws.preservedUnsupported}
                                                </Badge>
                                            )}
                                        </button>

                                        <button
                                            type="button"
                                            draggable={false}
                                            aria-haspopup="menu"
                                            aria-expanded={isMenuOpenHere}
                                            aria-controls={isMenuOpenHere ? contextMenuId : undefined}
                                            aria-label={ws.contextMenu?.moreActions || (isRtl ? 'خيارات إضافية' : 'More actions')}
                                            title={ws.contextMenu?.moreActions || (isRtl ? 'خيارات إضافية' : 'More actions')}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                const btn = e.currentTarget;
                                                onOpenContextMenu?.({
                                                    blockId: block.id,
                                                    anchor: { type: 'rect', rect: btn.getBoundingClientRect() },
                                                    originPanel: 'outline',
                                                    triggerEl: btn,
                                                    focusRestoreEl: btn,
                                                });
                                            }}
                                            className="studio-focus-ring flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md border border-[var(--studio-border-control)] text-[var(--studio-muted)] transition-colors hover:border-[var(--studio-border-strong)] hover:text-[var(--studio-accent)] lg:h-7 lg:w-7"
                                        >
                                            <MoreVertical className="h-3.5 w-3.5" aria-hidden="true" />
                                        </button>
                                    </div>

                                    {showAfter && (
                                        <div
                                            aria-hidden="true"
                                            className="pointer-events-none absolute -bottom-0.5 inset-x-0 z-10 h-[2px] rounded-full bg-[#A8FF35]"
                                        />
                                    )}
                                </li>
                            );
                        })}
                    </ul>
                )}
            </div>
        </div>
    );
}
