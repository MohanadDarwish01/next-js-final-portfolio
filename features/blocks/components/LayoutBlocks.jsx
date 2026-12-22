'use client';

import { cn } from '@/lib/utils';

export function LayoutSectionBlock({
  block,
  depth,
  renderChild,
  variant = 'contained',
}) {
  const children = Array.isArray(block?.children) ? block.children : [];

  if (!children.length) {
    return (
      <div className="rounded-2xl border border-dashed border-white/15 bg-white/[0.02] p-6 text-center text-xs text-zinc-400">
        Empty {variant} layout container — add nested blocks in the builder.
      </div>
    );
  }

  return (
    <div
      className={cn(
        'space-y-5',
        variant === 'grouped' && 'rounded-2xl border border-white/12 bg-white/[0.02] p-5 sm:p-7'
      )}
    >
      {children.map((child) => renderChild(child, depth + 1))}
    </div>
  );
}

export function ColumnsLayoutBlock({
  block,
  depth,
  renderChild,
  columns = 2,
}) {
  const children = Array.isArray(block?.children) ? block.children : [];
  const ratio = block?.content?.ratio || '50-50';

  let gridClass = 'grid gap-5';
  if (columns === 3) {
    gridClass = 'grid gap-5 md:grid-cols-3';
  } else if (columns === 'auto') {
    gridClass = 'grid gap-5 sm:grid-cols-2 lg:grid-cols-3';
  } else if (ratio === '60-40') {
    gridClass = 'grid gap-5 md:grid-cols-12 [&>*:first-child]:md:col-span-7 [&>*:last-child]:md:col-span-5';
  } else if (ratio === '70-30') {
    gridClass = 'grid gap-5 md:grid-cols-12 [&>*:first-child]:md:col-span-8 [&>*:last-child]:md:col-span-4';
  } else {
    gridClass = 'grid gap-5 md:grid-cols-2';
  }

  if (!children.length) {
    return (
      <div className="rounded-2xl border border-dashed border-white/15 bg-white/[0.02] p-6 text-center text-xs text-zinc-400">
        Empty multi-column layout — add child blocks in the builder.
      </div>
    );
  }

  return (
    <div className={gridClass}>
      {children.map((child) => (
        <div key={child.id} className="min-w-0">
          {renderChild(child, depth + 1)}
        </div>
      ))}
    </div>
  );
}
