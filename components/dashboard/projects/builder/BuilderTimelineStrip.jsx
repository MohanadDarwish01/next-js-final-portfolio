'use client';

import { LayoutGrid, Plus } from 'lucide-react';
import { Button } from '../../ui';
import { useDashboardLocale } from '../../i18n';
import { BLOCK_ICONS } from './BlockLibraryPanel';
import { BUILDER_LIMITS, getBlockDefinition } from './blockRegistry';

export default function BuilderTimelineStrip({
  blocks = [],
  selectedBlockId = null,
  blockMutationsDisabled = false,
  onSelectBlock,
  onAddClick,
}) {
  const { lang, t } = useDashboardLocale();
  const ws = t.builder.workspace;

  const atLimit = blocks.length >= BUILDER_LIMITS.maxBlocks;

  const handleChipClick = (blockId) => {
    onSelectBlock?.(blockId);
    const el = document.getElementById(`builder-block-${blockId}`);
    if (el) {
      const reduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      el.scrollIntoView({
        behavior: reduced ? 'auto' : 'smooth',
        block: 'nearest',
        inline: 'nearest',
      });
    }
  };

  return (
    <div className="flex shrink-0 items-center gap-2 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] px-3 py-2">
      <div className="flex flex-1 items-center gap-2 overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {blocks.length === 0 ? (
          <span className="px-1 text-xs text-[var(--studio-muted)]">
            {ws.storyStripEmpty}
          </span>
        ) : (
          blocks.map((block, idx) => {
            const def = getBlockDefinition(block.type);
            const Icon = BLOCK_ICONS[block.type] || LayoutGrid;
            const active = selectedBlockId === block.id;
            return (
              <button
                key={block.id}
                type="button"
                aria-pressed={active}
                onClick={() => handleChipClick(block.id)}
                className={`studio-focus-ring inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'border-[var(--studio-accent)] bg-[var(--studio-accent-soft)] text-[var(--studio-accent)]'
                    : 'border-[var(--studio-border-control)] bg-[var(--studio-surface-input)] text-[var(--studio-text-secondary)] hover:border-[var(--studio-border-hover)]'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span dir="ltr" className="font-mono text-[10px] font-bold">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span className="max-w-[120px] truncate">
                  {def?.label?.[lang] || def?.label?.en || block.type}
                </span>
              </button>
            );
          })
        )}
      </div>

      <Button
        variant="secondary"
        size="sm"
        leftIcon={Plus}
        disabled={atLimit || blockMutationsDisabled}
        onClick={onAddClick}
        className="shrink-0"
      >
        {ws.addBlock}
      </Button>
    </div>
  );
}
