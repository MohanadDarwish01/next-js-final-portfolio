'use client';

import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function NewsFeedItem({ item, isActive, onSelect, onOpen }) {
  const handleClick = () => {
    if (isActive) {
      onOpen(item);
    } else {
      onSelect(item.id);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-current={isActive ? 'true' : undefined}
      className={cn(
        'group relative flex w-full cursor-pointer items-start gap-4 overflow-hidden rounded-2xl border p-4 text-start transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] sm:p-5',
        isActive
          ? 'border-[var(--color-primary)]/40 bg-[var(--color-bg-card)] shadow-[0_14px_34px_-22px_rgba(182,240,74,0.45)]'
          : 'border-white/8 bg-white/[0.02] hover:border-white/18 hover:bg-white/[0.045]'
      )}
    >
      {/* Sliding active neon vertical rail */}
      {isActive && (
        <motion.span
          layoutId="active-news-rail"
          transition={{ type: 'spring', stiffness: 380, damping: 32 }}
          aria-hidden="true"
          className="absolute inset-y-3 start-0 w-[3px] rounded-full bg-[var(--color-primary)] shadow-[0_0_14px_rgba(182,240,74,0.9)]"
        />
      )}

      {/* Issue Number */}
      <span
        dir="ltr"
        className={cn(
          'mt-0.5 shrink-0 font-mono text-xs font-bold tracking-[0.16em] transition-colors',
          isActive
            ? 'text-[var(--color-primary)]'
            : 'text-white/30 group-hover:text-white/65'
        )}
      >
        {item.issue}
      </span>

      {/* Title & Metadata */}
      <div className="min-w-0 flex-1 space-y-1.5">
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium">
          <span
            className={cn(
              'rounded-full px-2.5 py-0.5 transition-colors',
              isActive
                ? 'bg-[var(--nav-active-bg)] text-[var(--color-primary)]'
                : 'bg-white/[0.06] text-zinc-400'
            )}
          >
            {item.categoryLabel}
          </span>
          <span className="text-[var(--color-text-muted)]">{item.date}</span>
        </div>

        <h4
          className={cn(
            'line-clamp-2 text-sm font-bold leading-snug transition-colors sm:text-[0.95rem]',
            isActive
              ? 'text-white'
              : 'text-zinc-300 group-hover:text-white'
          )}
        >
          {item.title}
        </h4>
      </div>

      {/* Action Arrow */}
      <span
        aria-hidden="true"
        className={cn(
          'mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-all duration-300',
          isActive
            ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-[#0a0c0a]'
            : 'border-white/10 bg-white/[0.03] text-white/50 group-hover:border-white/25 group-hover:text-white'
        )}
      >
        <ArrowUpRight className="h-3.5 w-3.5 rtl:-scale-x-100" />
      </span>
    </button>
  );
}