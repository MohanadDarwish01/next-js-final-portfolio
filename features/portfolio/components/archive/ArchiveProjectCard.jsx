'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function ArchiveProjectCard({
  project,
  viewMode = 'grid',
  onBeforeNavigate,
}) {
  const tags = Array.isArray(project?.tags) ? project.tags.slice(0, 3) : [];
  const isList = viewMode === 'list';

  return (
    <Link
      href={`/projects/${project.slug}`}
      onClick={onBeforeNavigate}
      aria-label={project.title}
      className={cn(
        'group relative flex overflow-hidden rounded-[1.35rem] border border-white/10 bg-[#101410]/95 transition-all duration-300',
        'hover:border-[#b6f04a]/75 hover:shadow-[0_0_32px_-12px_rgba(182,240,74,0.55)]',
        'focus-visible:border-[#b6f04a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b6f04a] focus-visible:shadow-[0_0_32px_-12px_rgba(182,240,74,0.55)]',
        isList ? 'flex-col sm:flex-row sm:items-center' : 'h-full flex-col'
      )}
    >
      {/* Top specular lime hairline on hover */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-8 top-0 z-20 h-[1.5px] bg-gradient-to-r from-transparent via-[#b6f04a] to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
      />

      {/* Cover Image */}
      <div
        className={cn(
          'relative overflow-hidden bg-[#0b0e0b]',
          isList
            ? 'aspect-[16/10] w-full shrink-0 sm:h-40 sm:w-64'
            : 'aspect-[16/10] w-full border-b border-white/8'
        )}
      >
        {project.image ? (
          <Image
            src={project.image}
            alt={project.title}
            fill
            sizes={
              isList
                ? '(max-width: 640px) 100vw, 256px'
                : '(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw'
            }
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[#0d110d] font-mono text-xs text-zinc-600">
            {project.slug}
          </div>
        )}

        {/* Category Badge Pill */}
        <span className="absolute start-3.5 top-3.5 z-10 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#0a0c0a]/80 px-3 py-1 text-[11px] font-medium text-zinc-200 backdrop-blur-md">
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 rounded-full bg-[#b6f04a]"
          />
          <span>{project.category}</span>
        </span>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col justify-between gap-4 p-5">
        <div className="space-y-2 text-start">
          <h3 className="line-clamp-1 text-base font-bold tracking-tight text-white transition-colors duration-200 group-hover:text-[#d9ff7a] sm:text-lg">
            {project.title}
          </h3>

          {isList && project.description && (
            <p className="line-clamp-2 text-sm text-zinc-400">
              {project.description}
            </p>
          )}

          {tags.length > 0 && (
            <p className="truncate text-xs text-zinc-400">
              {tags.join(' · ')}
            </p>
          )}
        </div>

        {/* Footer: Year + Circular Arrow */}
        <div className="flex items-center justify-between gap-3 pt-1">
          <span className="font-mono text-xs text-zinc-500">
            {project.year}
          </span>

          <span
            aria-hidden="true"
            className={cn(
              'flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-zinc-300 transition-all duration-200',
              'group-hover:border-[#b6f04a] group-hover:bg-[#b6f04a] group-hover:text-[#0a0c0a] group-hover:shadow-[0_0_20px_-4px_rgba(182,240,74,0.85)]',
              'group-focus-visible:border-[#b6f04a] group-focus-visible:bg-[#b6f04a] group-focus-visible:text-[#0a0c0a]'
            )}
          >
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
