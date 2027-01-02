'use client';

import { useId, useRef } from 'react';
import { LayoutGrid, ListTree, X } from 'lucide-react';
import { Badge } from '../../../ui';
import { useDashboardLocale } from '../../../i18n';
import { BUILDER_LIMITS } from '../blockRegistry';
import BlockLibraryPanel from '../BlockLibraryPanel';
import BlockOutlinePanel from '../BlockOutlinePanel';

const LEFT_TABS = [
    { id: 'blocks', icon: LayoutGrid },
    { id: 'outline', icon: ListTree },
];

export default function BuilderLeftPanel({
    activeTab = 'blocks',
    onTabChange,
    blocks = [],
    selectedBlockId = null,
    editingLang = 'en',
    blockMutationsDisabled = false,
    insertIndex = null,
    onClearInsertIndex = null,
    onAddBlock,
    onSelectBlock,
    onReorderBlockByIds,
    openContextMenuBlockId = null,
    openContextMenuOrigin = null,
    contextMenuId = null,
    onOpenContextMenu,
    onClose = null,
}) {
    const { isRtl, t } = useDashboardLocale();
    const ws = t.builder.workspace;
    const baseId = useId();
    const tabRefs = useRef([]);

    const atLimit = blocks.length >= BUILDER_LIMITS.maxBlocks;
    const tabLabels = {
        blocks: ws.outline?.tabBlocks || (isRtl ? 'الكتل' : 'Blocks'),
        outline: ws.outline?.tabOutline || (isRtl ? 'المخطط' : 'Outline'),
    };

    const handleTabKeyDown = (e, idx) => {
        let nextIdx = null;
        if (e.key === 'ArrowRight') {
            nextIdx = isRtl
                ? (idx - 1 + LEFT_TABS.length) % LEFT_TABS.length
                : (idx + 1) % LEFT_TABS.length;
        } else if (e.key === 'ArrowLeft') {
            nextIdx = isRtl
                ? (idx + 1) % LEFT_TABS.length
                : (idx - 1 + LEFT_TABS.length) % LEFT_TABS.length;
        } else if (e.key === 'Home') {
            nextIdx = 0;
        } else if (e.key === 'End') {
            nextIdx = LEFT_TABS.length - 1;
        }

        if (nextIdx !== null) {
            e.preventDefault();
            onTabChange?.(LEFT_TABS[nextIdx].id);
            tabRefs.current[nextIdx]?.focus();
        }
    };

    return (
        <aside className="flex h-full min-h-0 flex-col rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)]">
            {/* Shared Panel Header */}
            <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[var(--studio-border)] px-2.5 py-2">
                <div
                    role="tablist"
                    aria-label={ws.outline?.panelAria || ws.libraryTitle}
                    className="flex min-w-0 flex-1 items-center gap-1"
                >
                    {LEFT_TABS.map((tab, idx) => {
                        const Icon = tab.icon;
                        const active = activeTab === tab.id;
                        return (
                            <button
                                key={tab.id}
                                ref={(el) => {
                                    tabRefs.current[idx] = el;
                                }}
                                id={`${baseId}-tab-${tab.id}`}
                                type="button"
                                role="tab"
                                tabIndex={active ? 0 : -1}
                                aria-selected={active}
                                aria-controls={`${baseId}-panel-${tab.id}`}
                                onKeyDown={(e) => handleTabKeyDown(e, idx)}
                                onClick={() => onTabChange?.(tab.id)}
                                className={`studio-focus-ring inline-flex min-w-0 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors motion-reduce:transition-none ${active
                                        ? 'bg-[var(--studio-accent-soft)] text-[var(--studio-accent)]'
                                        : 'text-[var(--studio-muted)] hover:bg-[var(--studio-neutral-soft)] hover:text-[var(--studio-text)]'
                                    }`}
                            >
                                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                <span className="truncate">{tabLabels[tab.id]}</span>
                            </button>
                        );
                    })}
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                    <Badge variant={atLimit ? 'warning' : 'neutral'} mono>
                        {blocks.length}/{BUILDER_LIMITS.maxBlocks}
                    </Badge>
                    {onClose && (
                        <button
                            type="button"
                            onClick={onClose}
                            aria-label={ws.closeLibrary}
                            className="studio-focus-ring flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-[var(--studio-muted)] hover:text-[var(--studio-text)]"
                        >
                            <X className="h-4 w-4" aria-hidden="true" />
                        </button>
                    )}
                </div>
            </div>

            {/* Tab Panels */}
            <div
                id={`${baseId}-panel-blocks`}
                role="tabpanel"
                aria-labelledby={`${baseId}-tab-blocks`}
                hidden={activeTab !== 'blocks'}
                className={activeTab === 'blocks' ? 'flex min-h-0 flex-1 flex-col' : 'hidden'}
            >
                <BlockLibraryPanel
                    embedded
                    blocksCount={blocks.length}
                    blockMutationsDisabled={blockMutationsDisabled}
                    insertIndex={insertIndex}
                    onClearInsertIndex={onClearInsertIndex}
                    onAddBlock={onAddBlock}
                />
            </div>

            <div
                id={`${baseId}-panel-outline`}
                role="tabpanel"
                aria-labelledby={`${baseId}-tab-outline`}
                hidden={activeTab !== 'outline'}
                className={activeTab === 'outline' ? 'flex min-h-0 flex-1 flex-col' : 'hidden'}
            >
                <BlockOutlinePanel
                    blocks={blocks}
                    selectedBlockId={selectedBlockId}
                    editingLang={editingLang}
                    blockMutationsDisabled={blockMutationsDisabled}
                    onSelectBlock={onSelectBlock}
                    onReorderBlockByIds={onReorderBlockByIds}
                    openContextMenuBlockId={openContextMenuBlockId}
                    openContextMenuOrigin={openContextMenuOrigin}
                    contextMenuId={contextMenuId}
                    onOpenContextMenu={onOpenContextMenu}
                />
            </div>
        </aside>
    );
}
