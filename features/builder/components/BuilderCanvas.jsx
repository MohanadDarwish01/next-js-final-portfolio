'use client';

import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Eye,
  EyeOff,
  GripVertical,
  Layers,
  Plus,
  Trash2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import BlockRenderer from '@/features/blocks/components/BlockRenderer';
import { getBlockDefinition } from '@/features/blocks/registry';
import { useBuilderStore } from '../store/useBuilderStore';

const VIEWPORT_WIDTHS = {
  desktop: 'w-full max-w-5xl',
  tablet: 'w-[768px] max-w-full',
  mobile: 'w-[390px] max-w-full',
};

function CanvasBlockWrapper({ block, index, total }) {
  const selectedBlockId = useBuilderStore((s) => s.selectedBlockId);
  const selectBlock = useBuilderStore((s) => s.selectBlock);
  const moveBlock = useBuilderStore((s) => s.moveBlock);
  const duplicateBlock = useBuilderStore((s) => s.duplicateBlock);
  const deleteBlock = useBuilderStore((s) => s.deleteBlock);
  const toggleBlockVisibility = useBuilderStore((s) => s.toggleBlockVisibility);
  const reorderTopLevel = useBuilderStore((s) => s.reorderTopLevel);
  const addBlock = useBuilderStore((s) => s.addBlock);

  const [isDragOver, setIsDragOver] = useState(false);

  const isSelected = selectedBlockId === block.id;
  const def = getBlockDefinition(block.type);

  return (
    <div
      draggable
      onDragStart={(e) => {
        e.stopPropagation();
        e.dataTransfer.setData('application/x-reorder-index', String(index));
        e.dataTransfer.effectAllowed = 'move';
      }}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragOver(true);
      }}
      onDragLeave={() => setIsDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragOver(false);

        const newType = e.dataTransfer.getData('application/x-block-type');
        if (newType) {
          addBlock(newType, { index });
          return;
        }
        const fromIdxStr = e.dataTransfer.getData('application/x-reorder-index');
        if (fromIdxStr !== '') {
          reorderTopLevel(Number(fromIdxStr), index);
        }
      }}
      onClick={(e) => {
        e.stopPropagation();
        selectBlock(block.id);
      }}
      className={cn(
        'group/block relative rounded-2xl border p-2 transition-all',
        isSelected
          ? 'border-[#b6f04a] bg-[#b6f04a]/[0.03] ring-2 ring-[#b6f04a]/30'
          : 'border-transparent hover:border-white/20',
        isDragOver && 'border-dashed border-[#b6f04a] bg-[#b6f04a]/10'
      )}
    >
      {/* Floating Block Action Bar */}
      <div
        className={cn(
          'absolute -top-3.5 end-3 z-20 flex items-center gap-1 rounded-full border border-white/15 bg-[#121612] px-2 py-1 shadow-xl transition-opacity',
          isSelected ? 'opacity-100' : 'opacity-0 group-hover/block:opacity-100'
        )}
      >
        <span className="flex items-center gap-1 pe-1.5 font-mono text-[10px] font-bold text-[#b6f04a]">
          <GripVertical className="h-3 w-3 cursor-grab text-zinc-400" />
          {def?.name || block.type}
        </span>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            moveBlock(block.id, 'up');
          }}
          disabled={index === 0}
          aria-label="Move block up"
          className="rounded p-1 text-zinc-300 hover:bg-white/10 disabled:opacity-30"
        >
          <ArrowUp className="h-3 w-3" />
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            moveBlock(block.id, 'down');
          }}
          disabled={index === total - 1}
          aria-label="Move block down"
          className="rounded p-1 text-zinc-300 hover:bg-white/10 disabled:opacity-30"
        >
          <ArrowDown className="h-3 w-3" />
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleBlockVisibility(block.id);
          }}
          aria-label={block.visible === false ? 'Show block' : 'Hide block'}
          className="rounded p-1 text-zinc-300 hover:bg-white/10"
        >
          {block.visible === false ? <EyeOff className="h-3 w-3 text-amber-400" /> : <Eye className="h-3 w-3" />}
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            duplicateBlock(block.id);
          }}
          aria-label="Duplicate block"
          className="rounded p-1 text-zinc-300 hover:bg-white/10"
        >
          <Copy className="h-3 w-3" />
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            deleteBlock(block.id);
          }}
          aria-label="Delete block"
          className="rounded p-1 text-rose-400 hover:bg-rose-500/20"
        >
          <Trash2 className="h-3 w-3" />
        </button>
      </div>

      {/* Rendered Block */}
      <BlockRenderer block={block} isEditor={true} />

      {/* Nested child block quick-add for layout blocks */}
      {def?.allowChildren && (
        <div className="mt-2 flex items-center justify-center gap-2 border-t border-dashed border-white/10 pt-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              addBlock('paragraph', { parentId: block.id });
            }}
            className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] text-zinc-300 hover:border-[#b6f04a]/50 hover:text-[#b6f04a]"
          >
            <Plus className="h-3 w-3" />
            <span>+ Paragraph inside</span>
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              addBlock('single_image', { parentId: block.id });
            }}
            className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] text-zinc-300 hover:border-[#b6f04a]/50 hover:text-[#b6f04a]"
          >
            <Plus className="h-3 w-3" />
            <span>+ Image inside</span>
          </button>
        </div>
      )}
    </div>
  );
}

export default function BuilderCanvas() {
  const blocks = useBuilderStore((s) => s.blocks);
  const title = useBuilderStore((s) => s.title);
  const summary = useBuilderStore((s) => s.summary);
  const themeConfig = useBuilderStore((s) => s.themeConfig);
  const viewport = useBuilderStore((s) => s.viewport);
  const selectBlock = useBuilderStore((s) => s.selectBlock);
  const addBlock = useBuilderStore((s) => s.addBlock);

  return (
    <section
      onClick={() => selectBlock(null)}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        const newType = e.dataTransfer.getData('application/x-block-type');
        if (newType) addBlock(newType);
      }}
      className="flex-1 overflow-y-auto bg-[#070907] p-4 sm:p-8"
    >
      <div
        style={{
          backgroundColor: themeConfig.backgroundColor || '#0a0c0a',
          color: themeConfig.textColor || '#ffffff',
          '--project-accent': themeConfig.accentColor || '#b6f04a',
        }}
        className={cn(
          'mx-auto min-h-[75vh] rounded-3xl border border-white/10 p-6 shadow-2xl transition-[width] duration-300 sm:p-10',
          VIEWPORT_WIDTHS[viewport] || VIEWPORT_WIDTHS.desktop
        )}
      >
        {/* Canvas Project Header */}
        <div className="mb-8 border-b border-white/10 pb-6">
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            {title.en || 'Untitled Project'}
          </h1>
          {summary.en && <p className="mt-2 text-sm text-zinc-400">{summary.en}</p>}
        </div>

        {/* Empty State */}
        {blocks.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-white/[0.02] py-20 text-center">
            <Layers className="mb-3 h-10 w-10 text-[#b6f04a]/70" />
            <h3 className="text-base font-bold text-white">Empty Project Canvas</h3>
            <p className="mt-1 max-w-sm text-xs text-zinc-400">
              Click or drag blocks from the left library to start building your interactive case study.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  addBlock('heading');
                }}
                className="rounded-full bg-[#b6f04a] px-4 py-2 text-xs font-bold text-[#0a0c0a]"
              >
                + Add Heading
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  addBlock('website_embed');
                }}
                className="rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-white"
              >
                + Add Live Website
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {blocks.map((block, index) => (
              <CanvasBlockWrapper
                key={block.id}
                block={block}
                index={index}
                total={blocks.length}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
