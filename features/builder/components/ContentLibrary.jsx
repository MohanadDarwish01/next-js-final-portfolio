'use client';

import { useMemo, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import { cn } from '@/lib/utils';
import { getAllBlockDefinitions } from '@/features/blocks/registry';
import { BLOCK_CATEGORIES } from '@/features/projects/schemas/project.contracts';
import { useBuilderStore } from '../store/useBuilderStore';

const CATEGORY_TABS = [
  { id: 'all', label: 'All' },
  { id: BLOCK_CATEGORIES.BASIC, label: 'Basic' },
  { id: BLOCK_CATEGORIES.MEDIA, label: 'Media' },
  { id: BLOCK_CATEGORIES.LAYOUT, label: 'Layout' },
  { id: BLOCK_CATEGORIES.CREATIVE, label: 'Creative' },
  { id: BLOCK_CATEGORIES.SOFTWARE, label: 'Software' },
];

export default function ContentLibrary() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const addBlock = useBuilderStore((s) => s.addBlock);

  const blocks = useMemo(() => {
    const all = getAllBlockDefinitions();
    return all.filter((b) => {
      if (category !== 'all' && b.category !== category) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        return (
          b.name.toLowerCase().includes(q) ||
          b.description.toLowerCase().includes(q) ||
          b.type.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [category, search]);

  return (
    <aside className="flex h-full w-72 shrink-0 flex-col border-e border-white/10 bg-[#0d110d]">
      <div className="space-y-3 border-b border-white/10 p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-300">
            Block Library
          </h2>
          <span className="font-mono text-[11px] text-[#b6f04a]">{blocks.length}</span>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute start-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search blocks..."
            className="w-full rounded-xl border border-white/10 bg-black/40 py-2 pe-3 ps-8 text-xs text-white placeholder:text-zinc-500 focus:border-[#b6f04a] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-1">
          {CATEGORY_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCategory(tab.id)}
              className={cn(
                'rounded-lg px-2 py-1 text-[11px] font-medium transition-colors',
                category === tab.id
                  ? 'bg-[#b6f04a] text-[#0a0c0a] font-bold'
                  : 'bg-white/5 text-zinc-400 hover:text-white'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 space-y-2 overflow-y-auto p-3">
        {blocks.map((def) => {
          const IconComponent = LucideIcons[def.icon] || LucideIcons.Box;
          return (
            <div
              key={def.type}
              draggable
              onDragStart={(e) => {
                e.dataTransfer.setData('application/x-block-type', def.type);
                e.dataTransfer.effectAllowed = 'copy';
              }}
              className="group flex items-start justify-between gap-2.5 rounded-xl border border-white/8 bg-[#121612] p-3 transition-colors hover:border-[#b6f04a]/45"
            >
              <div className="flex min-w-0 items-start gap-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-black/40 text-[#b6f04a]">
                  <IconComponent className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-white">{def.name}</p>
                  <p className="line-clamp-2 text-[11px] leading-snug text-zinc-400">
                    {def.description}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => addBlock(def.type)}
                aria-label={`Add ${def.name}`}
                title={`Add ${def.name}`}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-zinc-300 transition-colors hover:border-[#b6f04a] hover:bg-[#b6f04a] hover:text-[#0a0c0a]"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </aside>
  );
}
