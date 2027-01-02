'use client';

import { useMemo, useState } from 'react';
import {
  BarChart3,
  ChevronDown,
  Columns2,
  GalleryHorizontal,
  GripVertical,
  Heading,
  Image as ImageIcon,
  LayoutGrid,
  Lock,
  Minus,
  MousePointerClick,
  Palette,
  Search,
  Video,
  X,
} from 'lucide-react';
import { Badge, Input } from '../../ui';

import { useDashboardLocale } from '../../i18n';
import {
  BUILDER_LIMITS,
  PUBLIC_ROADMAP_BLOCKS,
  SUPPORTED_BLOCK_REGISTRY,
} from './blockRegistry';
import { STUDIO_DND_MIME } from './blockMutations';

export const BLOCK_ICONS = {
  full_image: ImageIcon,
  split_media_text: Columns2,
  image_grid: LayoutGrid,
  carousel: GalleryHorizontal,
  heading_text: Heading,
  video_embed: Video,
  prototype_embed: MousePointerClick,
  color_palette: Palette,
  metrics_strip: BarChart3,
  divider: Minus,
};

const CATEGORY_ORDER = [
  { id: 'media', label: { en: 'Media & Layout', ar: 'الوسائط والتخطيط' } },
  { id: 'editorial', label: { en: 'Editorial & Data', ar: 'التحرير والبيانات' } },
  { id: 'interactive', label: { en: 'Interactive', ar: 'تفاعلي' } },
];

export default function BlockLibraryPanel({
  embedded = false,
  blocksCount = 0,
  blockMutationsDisabled = false,
  insertIndex = null,
  onClearInsertIndex = null,
  onAddBlock,
  onClose = null,
}) {
  const { lang, t } = useDashboardLocale();
  const ws = t.builder.workspace;

  const [query, setQuery] = useState('');
  const [roadmapOpen, setRoadmapOpen] = useState(false);

  const atLimit = blocksCount >= BUILDER_LIMITS.maxBlocks;
  const insertionDisabled = atLimit || blockMutationsDisabled;

  const groupedBlocks = useMemo(() => {
    const q = query.trim().toLowerCase();
    const all = Object.values(SUPPORTED_BLOCK_REGISTRY).filter((def) => {
      if (!q) return true;
      return (
        def.type.toLowerCase().includes(q) ||
        def.label.en.toLowerCase().includes(q) ||
        def.label.ar.toLowerCase().includes(q)
      );
    });

    return CATEGORY_ORDER.map((cat) => ({
      ...cat,
      items: all.filter((item) => item.category === cat.id),
    })).filter((cat) => cat.items.length > 0);
  }, [query]);

  const filteredRoadmap = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PUBLIC_ROADMAP_BLOCKS;
    return PUBLIC_ROADMAP_BLOCKS.filter(
      (item) =>
        item.type.toLowerCase().includes(q) ||
        item.label.en.toLowerCase().includes(q) ||
        item.label.ar.toLowerCase().includes(q)
    );
  }, [query]);

  const content = (
    <>
      {/* Header (hidden when embedded in BuilderLeftPanel) */}
      {!embedded && (
        <div className="flex items-center justify-between border-b border-[var(--studio-border)] px-3.5 py-3">
          <div className="flex items-center gap-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--studio-text)] rtl:tracking-normal">
              {ws.libraryTitle}
            </h2>
            <Badge variant={atLimit ? 'warning' : 'neutral'} mono>
              {blocksCount}/{BUILDER_LIMITS.maxBlocks}
            </Badge>
          </div>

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
      )}

      {/* Search */}
      <div className="border-b border-[var(--studio-border)] p-3">
        <div className="relative">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute start-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--studio-muted)]"
          />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={ws.searchBlocks}
            aria-label={ws.searchBlocksAria}
            className="h-8 ps-8 text-xs"
          />
        </div>

        {insertIndex !== null && (
          <div className="mt-2 flex items-center justify-between rounded-lg border border-[var(--studio-border-strong)] bg-[var(--studio-accent-soft)] px-2.5 py-1 text-[11px] text-[var(--studio-accent)]">
            <span>
              #{insertIndex + 1}
            </span>
            {onClearInsertIndex && (
              <button
                type="button"
                onClick={onClearInsertIndex}
                className="cursor-pointer font-mono text-[10px] underline"
              >
                ×
              </button>
            )}
          </div>
        )}
      </div>

      {/* Categorized Blocks */}
      <div className="flex-1 space-y-4 overflow-y-auto p-3">
        {groupedBlocks.length === 0 ? (
          <p className="rounded-lg border border-dashed border-[var(--studio-border)] p-4 text-center text-xs text-[var(--studio-muted)]">
            {ws.noBlocksMatch}
          </p>
        ) : (
          groupedBlocks.map((group) => (
            <div key={group.id} className="space-y-1.5">
              <p className="px-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--studio-muted)] rtl:font-sans rtl:tracking-normal">
                {group.label[lang] || group.label.en}
              </p>
              <div className="space-y-1.5">
                {group.items.map((def) => {
                  const Icon = BLOCK_ICONS[def.type] || LayoutGrid;
                  return (
                    <button
                      key={def.type}
                      type="button"
                      disabled={insertionDisabled}
                      draggable={!insertionDisabled}
                      onDragStart={(e) => {
                        if (insertionDisabled) {
                          e.preventDefault();
                          return;
                        }
                        e.dataTransfer.setData(STUDIO_DND_MIME.LIBRARY_TYPE, def.type);
                        e.dataTransfer.effectAllowed = 'copy';
                      }}
                      onClick={() => onAddBlock?.(def.type, insertIndex)}
                      className={`studio-focus-ring flex w-full items-center justify-between gap-2 rounded-lg border border-[#242B24] bg-[#121612] px-2.5 py-2 text-start transition-colors hover:border-[#A8FF35]/60 hover:bg-[#A8FF35]/10 disabled:cursor-not-allowed disabled:opacity-45 ${insertionDisabled ? 'cursor-not-allowed' : 'cursor-grab active:cursor-grabbing'
                        }`}
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        {!insertionDisabled && (
                          <GripVertical
                            className="h-3.5 w-3.5 shrink-0 text-[#6B736B]"
                            aria-hidden="true"
                          />
                        )}
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[#242B24] bg-[#141A14] text-[#A8FF35]">
                          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-xs font-semibold text-white">
                            {def.label[lang] || def.label.en}
                          </span>
                          <span className="block truncate font-mono text-[10px] text-[#9CA39C]">
                            {def.type}
                          </span>
                        </span>
                      </span>
                      <Badge variant="lime" mono className="px-1.5 py-0 text-[9px]">
                        {ws.cmsSupported}
                      </Badge>
                    </button>
                  );
                })}
              </div>
            </div>
          ))
        )}

        {/* Collapsible 19 Public Website Roadmap Blocks (Read-Only / Non-Insertable) */}
        <div className="border-t border-[var(--studio-border)] pt-3">
          <button
            type="button"
            onClick={() => setRoadmapOpen((prev) => !prev)}
            aria-expanded={roadmapOpen}
            className="studio-focus-ring flex w-full cursor-pointer items-center justify-between rounded-lg px-1 py-1.5 text-start text-[11px] font-semibold text-[var(--studio-muted)] hover:text-[var(--studio-text)]"
          >
            <span>
              {ws.roadmapTitle} ({filteredRoadmap.length})
            </span>
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform motion-reduce:transition-none ${roadmapOpen ? 'rotate-180' : ''
                }`}
              aria-hidden="true"
            />
          </button>

          {roadmapOpen && (
            <div className="mt-2 space-y-1.5">
              {filteredRoadmap.map((item) => (
                <div
                  key={item.type}
                  title={item.backendCounterpart || item.status}
                  className="flex items-center justify-between gap-2 rounded-lg border border-dashed border-[var(--studio-border)] bg-[var(--studio-bg)]/40 px-2.5 py-2 opacity-70"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-[var(--studio-text-secondary)]">
                      {item.label[lang] || item.label.en}
                    </p>
                    <p className="truncate font-mono text-[10px] text-[var(--studio-muted)]">
                      {item.type}
                    </p>
                  </div>
                  <Lock
                    className="h-3.5 w-3.5 shrink-0 text-[var(--studio-muted)]"
                    aria-hidden="true"
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );

  if (embedded) {
    return <div className="flex min-h-0 flex-1 flex-col">{content}</div>;
  }

  return (
    <aside className="flex h-full min-h-0 flex-col rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)]">
      {content}
    </aside>
  );
}
