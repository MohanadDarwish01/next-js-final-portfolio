'use client';

import { useId, useRef } from 'react';
import { ImageIcon, Layers, Palette, Sliders, X } from 'lucide-react';
import { Badge } from '../../ui';
import { useDashboardLocale } from '../../i18n';
import { getBlockDefinition } from './blockRegistry';
import {
  isEditorialBlockType,
  isInteractiveBlockType,
  isMediaBlockType,
} from './blockMutations';
import EditorialBlockInspector from './inspectors/EditorialBlockInspector';
import InteractiveBlockInspector from './inspectors/InteractiveBlockInspector';
import MediaBlockInspector from './inspectors/MediaBlockInspector';

const TAB_CONFIG = [
  { id: 'block', icon: Layers },
  { id: 'project', icon: Sliders },
  { id: 'theme', icon: Palette },
  { id: 'media', icon: ImageIcon },
];

export default function BuilderInspector({
  activeTab = 'project',
  onTabChange,
  selectedBlock = null,
  editingLang = 'en',
  gallery = [],
  mediaById = new Map(),
  isNew = false,
  blockMutationsDisabled = false,
  onBlockContentChange,
  onBlockLayoutChange,
  onBlockMediaIdsChange,
  onBlockMoveMedia,
  onBlockRemoveMedia,
  onBlockAddListItem,
  onBlockUpdateListItem,
  onBlockMoveListItem,
  onBlockRemoveListItem,
  onBlockEmbedUrlChange,
  tabErrors = {},
  projectSlot,
  themeSlot,
  mediaSlot,
  onClose = null,
}) {
  const { lang, t } = useDashboardLocale();
  const ws = t.builder.workspace;
  const baseId = useId();
  const tabRefs = useRef([]);

  const def = selectedBlock ? getBlockDefinition(selectedBlock.type) : null;

  const handleTabKeyDown = (e, idx) => {
    let nextIdx = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % TAB_CONFIG.length;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + TAB_CONFIG.length) % TAB_CONFIG.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = TAB_CONFIG.length - 1;

    if (nextIdx !== null) {
      e.preventDefault();
      const target = TAB_CONFIG[nextIdx];
      onTabChange?.(target.id);
      tabRefs.current[nextIdx]?.focus();
    }
  };

  return (
    <aside className="flex h-full min-h-0 flex-col rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)]">
      {/* Accessible Tablist Header */}
      <div className="flex items-center justify-between gap-2 border-b border-[var(--studio-border)] px-2.5 py-2">
        <div
          role="tablist"
          aria-label={ws.inspectorTitle}
          className="flex flex-1 items-center gap-1 overflow-x-auto"
        >
          {TAB_CONFIG.map((tab, idx) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            const errCount = tabErrors[tab.id] || 0;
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
                className={`studio-focus-ring inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-[var(--studio-accent-soft)] text-[var(--studio-accent)]'
                    : 'text-[var(--studio-muted)] hover:bg-white/[0.04] hover:text-[var(--studio-text)]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{ws.tabs[tab.id]}</span>
                {errCount > 0 && (
                  <span
                    aria-label={`${errCount} errors`}
                    className="h-1.5 w-1.5 rounded-full bg-[var(--studio-danger)]"
                  />
                )}
              </button>
            );
          })}
        </div>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label={ws.closeInspector}
            className="studio-focus-ring flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-[var(--studio-muted)] hover:text-[var(--studio-text)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Tab Panels */}
      <div className="min-h-0 flex-1 overflow-y-auto p-3.5 pb-24">
        <div
          id={`${baseId}-panel-block`}
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-block`}
          hidden={activeTab !== 'block'}
        >
          {activeTab === 'block' && (
            <div className="space-y-3">
              {!selectedBlock ? (
                <p className="rounded-lg border border-dashed border-[var(--studio-border)] bg-[var(--studio-surface-input)] p-4 text-center text-xs text-[var(--studio-muted)]">
                  {ws.selectBlockPrompt}
                </p>
              ) : isMediaBlockType(selectedBlock.type) ? (
                <MediaBlockInspector
                  key={selectedBlock.id}
                  block={selectedBlock}
                  editingLang={editingLang}
                  gallery={gallery}
                  mediaById={mediaById}
                  isNew={isNew}
                  disabled={blockMutationsDisabled}
                  onContentChange={onBlockContentChange}
                  onLayoutChange={onBlockLayoutChange}
                  onMediaIdsChange={onBlockMediaIdsChange}
                  onMoveMedia={onBlockMoveMedia}
                  onRemoveMedia={onBlockRemoveMedia}
                />
              ) : isEditorialBlockType(selectedBlock.type) ? (
                <EditorialBlockInspector
                  key={selectedBlock.id}
                  block={selectedBlock}
                  editingLang={editingLang}
                  disabled={blockMutationsDisabled}
                  onContentChange={onBlockContentChange}
                  onLayoutChange={onBlockLayoutChange}
                  onAddListItem={onBlockAddListItem}
                  onUpdateListItem={onBlockUpdateListItem}
                  onMoveListItem={onBlockMoveListItem}
                  onRemoveListItem={onBlockRemoveListItem}
                />
              ) : isInteractiveBlockType(selectedBlock.type) ? (
                <InteractiveBlockInspector
                  key={selectedBlock.id}
                  block={selectedBlock}
                  editingLang={editingLang}
                  disabled={blockMutationsDisabled}
                  onContentChange={onBlockContentChange}
                  onLayoutChange={onBlockLayoutChange}
                  onEmbedUrlChange={onBlockEmbedUrlChange}
                />
              ) : (
                <div className="space-y-3 rounded-lg border border-[var(--studio-border)] bg-[var(--studio-surface-input)] p-3.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[var(--studio-text)]">
                      {def?.label?.[lang] || def?.label?.en || selectedBlock.type}
                    </span>
                    <Badge variant={def ? 'lime' : 'warning'} mono>
                      {selectedBlock.type}
                    </Badge>
                  </div>
                  <div className="space-y-1 font-mono text-[11px] text-[var(--studio-muted)]">
                    <p>ID: {selectedBlock.id}</p>
                    <p>Order: {selectedBlock.order}</p>
                    <p>Width: {selectedBlock.layout?.width || 'default'}</p>
                    <p>Align: {selectedBlock.layout?.align || 'default'}</p>
                    <p>Ratio: {selectedBlock.layout?.ratio || 'auto'}</p>
                    <p>Media IDs: {selectedBlock.mediaIds?.length || 0}</p>
                  </div>
                  <p className="border-t border-[var(--studio-border)] pt-2.5 text-[11px] text-[var(--studio-muted)]">
                    {ws.blockEditorDeferred}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        <div
          id={`${baseId}-panel-project`}
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-project`}
          hidden={activeTab !== 'project'}
        >
          {projectSlot}
        </div>

        <div
          id={`${baseId}-panel-theme`}
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-theme`}
          hidden={activeTab !== 'theme'}
        >
          {themeSlot}
        </div>

        <div
          id={`${baseId}-panel-media`}
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-media`}
          hidden={activeTab !== 'media'}
        >
          {mediaSlot}
        </div>
      </div>
    </aside>
  );
}
