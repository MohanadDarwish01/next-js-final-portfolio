'use client';

import { useSyncExternalStore } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { cn } from '@/lib/utils';

const ARCHIVE_QUERY_KEY = 'portfolio_archive_query';

const emptySubscribe = () => () => {};

function getSavedArchiveHref() {
  try {
    const saved = sessionStorage.getItem(ARCHIVE_QUERY_KEY);
    if (saved) {
      return `/projects${saved.startsWith('?') ? saved : `?${saved}`}`;
    }
  } catch {
    // Ignore storage errors
  }
  return '/projects';
}

export default function ProjectDetailHeader({
  backLabel,
  badgeLabel,
  badgeVariant = 'default', // 'default' | 'lime'
  className = '',
}) {
  const backHref = useSyncExternalStore(
    emptySubscribe,
    getSavedArchiveHref,
    () => '/projects'
  );

  return (
    <div
      className={cn(
        'flex flex-wrap items-center justify-between gap-4',
        className
      )}
    >
      <Link
        href={backHref}
        className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-[#101410]/85 px-4 py-2 text-xs font-medium text-zinc-300 backdrop-blur-md transition-colors hover:border-[#b6f04a]/45 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b6f04a]"
      >
        <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" />
        <span>{backLabel}</span>
      </Link>

      {badgeLabel && (
        <span
          className={cn(
            'inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 font-mono text-[11px] font-bold tracking-[0.14em] rtl:font-sans rtl:tracking-normal',
            badgeVariant === 'lime'
              ? 'border-[#b6f04a]/40 bg-[#b6f04a]/10 text-[#b6f04a]'
              : 'border-white/12 bg-[#101410]/85 text-zinc-300'
          )}
        >
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 rounded-full bg-[#b6f04a]"
          />
          <span>{badgeLabel}</span>
        </span>
      )}
    </div>
  );
}
