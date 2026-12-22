'use client';

import { cn } from '@/lib/utils';

export default function ProjectCategoryTabs({
  categories = [],
  counts = {},
  activeCategory = 'all',
  onSelect,
}) {
  return (
    <div
      role="tablist"
      aria-label="Project categories"
      className="flex flex-wrap items-center justify-center gap-2.5"
    >
      {categories.map((cat) => {
        const isActive = activeCategory === cat.id;
        const count = counts[cat.id] ?? 0;

        return (
          <button
            key={cat.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelect(cat.id)}
            className={cn(
              'inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b6f04a] sm:px-5 sm:py-2.5 sm:text-sm',
              isActive
                ? 'border-[#b6f04a] bg-[#b6f04a] text-[#0a0c0a] shadow-[0_0_24px_-6px_rgba(182,240,74,0.85)]'
                : 'border-white/10 bg-[#101410]/85 text-zinc-300 hover:border-[#b6f04a]/40 hover:text-white'
            )}
          >
            {!isActive && (
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-[#b6f04a]"
              />
            )}
            <span>
              {cat.label}{' '}
              <span
                dir="ltr"
                className={cn(
                  'font-mono text-xs',
                  isActive ? 'text-[#0a0c0a]/80' : 'text-zinc-500'
                )}
              >
                ({count})
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
