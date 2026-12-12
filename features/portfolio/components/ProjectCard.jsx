'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import ProjectPreview from './ProjectPreview';

export default function ProjectCard({
  project,
  index = 0,
  isActive = false,
  onSelect,
}) {
  const cardRef = useRef(null);

  const handleMouseMove = (e) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    el.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  const handleMouseLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.removeProperty('--mx');
    el.style.removeProperty('--my');
  };

  const handleCardClick = (e) => {
    if (!isActive && onSelect) {
      e.preventDefault();
      onSelect();
    }
  };

  const tags = Array.isArray(project?.tags) ? project.tags : [];
  const visibleTags = tags.slice(0, 3);
  const extraTagCount = Math.max(0, tags.length - visibleTags.length);
  const formattedIndex = String(index + 1).padStart(2, '0');

  return (
    <Link
      ref={cardRef}
      href={`/projects/${project.slug}`}
      onClick={handleCardClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      aria-label={project.title}
      className={cn(
        'group relative block h-full rounded-[1.75rem] p-[1.5px] transition-all duration-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b6f04a]',
        isActive
          ? 'scale-100 opacity-100 shadow-[0_32px_75px_-28px_rgba(0,0,0,0.95),0_0_48px_-22px_rgba(182,240,74,0.48)]'
          : 'scale-[0.96] opacity-70 hover:scale-[0.975] hover:opacity-95'
      )}
    >
      {/* Base Border Shell */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[1.75rem] transition-opacity duration-500"
        style={{
          background: isActive
            ? 'linear-gradient(180deg, rgba(182, 240, 74, 0.92) 0%, rgba(182, 240, 74, 0.24) 50%, rgba(255, 255, 255, 0.12) 100%)'
            : 'linear-gradient(180deg, rgba(255, 255, 255, 0.16) 0%, rgba(255, 255, 255, 0.04) 100%)',
        }}
      />

      {/* Cursor-Reactive Neon Lime Border Spotlight */}
      <div
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute inset-0 rounded-[1.75rem] transition-opacity duration-300',
          isActive
            ? 'opacity-75 group-hover:opacity-100'
            : 'opacity-0 group-hover:opacity-80'
        )}
        style={{
          background:
            'radial-gradient(320px circle at var(--mx, 50%) var(--my, 0%), rgba(182, 240, 74, 0.9), transparent 70%)',
        }}
      />

      {/* Inner Dark-Glass Card Surface */}
      <article className="relative z-10 flex h-full flex-col overflow-hidden rounded-[calc(1.75rem-1.5px)] bg-[#101410] text-start shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)]">
        {/* Top Specular Lime Hairline + Ambient Glow */}
        {isActive && (
          <>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-10 top-0 z-30 h-[1.5px] bg-gradient-to-r from-transparent via-[#d9ff7a] to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-16 left-1/2 z-20 h-32 w-[78%] -translate-x-1/2 rounded-full opacity-25 blur-[55px]"
              style={{
                background:
                  'radial-gradient(circle, #b6f04a 0%, transparent 72%)',
              }}
            />
          </>
        )}

        {/* Cursor-Reactive Inner Surface Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          style={{
            background:
              'radial-gradient(360px circle at var(--mx, 50%) var(--my, 45%), rgba(182, 240, 74, 0.08), transparent 68%)',
          }}
        />

        {/* Top Preview Frame + Floating Project Index */}
        <div className="relative">
          <ProjectPreview project={project} />

          <span
            dir="ltr"
            aria-hidden="true"
            className={cn(
              'pointer-events-none absolute start-4 top-4 z-20 rounded-full border px-2.5 py-1 font-mono text-[10px] font-bold tracking-[0.14em] backdrop-blur-md transition-colors duration-300',
              isActive
                ? 'border-[#b6f04a]/45 bg-[#0b0e0b]/85 text-[#b6f04a]'
                : 'border-white/10 bg-[#0b0e0b]/75 text-zinc-400'
            )}
          >
            {formattedIndex}
          </span>
        </div>

        {/* Lower Content Area */}
        <div className="relative z-20 flex flex-1 flex-col justify-between p-5 sm:p-6">
          <div className="space-y-3">
            {/* Category Pill */}
            <span
              className={cn(
                'inline-flex items-center gap-2 rounded-full border px-3.5 py-1 text-xs font-semibold transition-all duration-300',
                isActive
                  ? 'border-[#b6f04a]/45 bg-[#b6f04a]/12 text-[#b6f04a] shadow-[0_0_18px_-8px_rgba(182,240,74,0.8)]'
                  : 'border-white/12 bg-white/[0.04] text-zinc-300 group-hover:border-white/20'
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  'h-1.5 w-1.5 rounded-full transition-colors duration-300',
                  isActive
                    ? 'bg-[#b6f04a] shadow-[0_0_8px_rgba(182,240,74,0.9)]'
                    : 'bg-zinc-400'
                )}
              />
              <span>{project.category}</span>
            </span>

            {/* Title & Summary */}
            <h3 className="text-xl font-bold leading-snug tracking-tight text-white transition-colors duration-300 group-hover:text-[#d9ff7a] rtl:leading-[1.35] rtl:tracking-normal sm:text-[1.35rem]">
              {project.title}
            </h3>

            <p className="line-clamp-2 text-sm leading-relaxed text-zinc-400 transition-colors duration-300 group-hover:text-zinc-300">
              {project.description}
            </p>
          </div>

          {/* Footer: Tech/Role Pills + Magnetic Action Button */}
          <div className="mt-6 flex items-end justify-between gap-3 pt-1">
            <ul className="flex flex-wrap items-center gap-1.5">
              {visibleTags.map((tag) => (
                <li
                  key={tag}
                  className={cn(
                    'rounded-full border px-3 py-1 text-[11px] font-medium transition-colors duration-300',
                    isActive
                      ? 'border-white/12 bg-white/[0.04] text-zinc-200 group-hover:border-[#b6f04a]/25'
                      : 'border-white/10 bg-white/[0.03] text-zinc-400'
                  )}
                >
                  {tag}
                </li>
              ))}

              {extraTagCount > 0 && (
                <li
                  dir="ltr"
                  className="rounded-full border border-[#b6f04a]/25 bg-[#b6f04a]/[0.07] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#b6f04a]"
                >
                  +{extraTagCount}
                </li>
              )}
            </ul>

            <span
              aria-hidden="true"
              className={cn(
                'flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-all duration-300',
                isActive
                  ? 'bg-[#b6f04a] text-[#0a0c0a] shadow-[0_0_24px_-2px_rgba(182,240,74,0.85)] group-hover:scale-110 group-hover:bg-[#c8f76c]'
                  : 'border border-white/15 bg-white/[0.05] text-zinc-300 opacity-0 group-hover:border-[#b6f04a]/60 group-hover:text-[#b6f04a] group-hover:opacity-100'
              )}
            >
              <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5" />
            </span>
          </div>
        </div>
      </article>
    </Link>
  );
}