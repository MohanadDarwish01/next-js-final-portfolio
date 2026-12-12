'use client';

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

export default function AboutChapterItem({
  chapter,
  isActive,
  distance = 0,
  onSelect,
}) {
  // Progressive dimming for non-active chapters (mirrors the visual hierarchy)
  const mutedOpacity =
    distance === 1 ? 'opacity-65 hover:opacity-90' : 'opacity-45 hover:opacity-80';

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={isActive}
      className={cn(
        'about-chapter-item group relative flex w-full cursor-pointer items-stretch gap-5 rounded-2xl py-1 text-start transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] sm:gap-7',
        isActive ? 'opacity-100' : mutedOpacity
      )}
    >
      {/* Vertical Segmented Progress Rail */}
      <div
        aria-hidden="true"
        className="relative flex w-4 shrink-0 justify-center pt-1.5"
      >
        {/* Base Track */}
        <span className="h-full w-[4px] rounded-full bg-white/[0.12] transition-colors duration-300 group-hover:bg-white/25" />

        {/* Active Neon Lime Fill + Top Glowing Node */}
        {isActive && (
          <motion.span
            layoutId="about-active-rail"
            transition={{ type: 'spring', stiffness: 320, damping: 30 }}
            className="absolute inset-y-1.5 w-[5px] rounded-full bg-gradient-to-b from-[#d9ff7a] via-[#b6f04a] to-[#b6f04a]/80 shadow-[0_0_22px_2px_rgba(182,240,74,0.8)]"
          >
            {/* Outer soft glow ring around the top node */}
            <span className="absolute left-1/2 top-2 flex h-5 w-5 -translate-x-1/2 items-center justify-center rounded-full bg-[#b6f04a]/25 shadow-[0_0_16px_rgba(182,240,74,0.9)]">
              <span className="h-2.5 w-2.5 rounded-full bg-[#e6ffad]" />
            </span>
          </motion.span>
        )}
      </div>

      {/* Chapter Content */}
      <div className="min-w-0 flex-1 space-y-3.5 pb-2">
        {/* Chapter Pill Badge (e.g., 01 / STORY) */}
        <span
          className={cn(
            'inline-flex items-center rounded-full border px-3.5 py-1 font-mono text-[11px] font-semibold tracking-[0.14em] transition-all duration-300 rtl:font-sans rtl:text-xs rtl:tracking-normal',
            isActive
              ? 'border-[#b6f04a]/70 bg-[#b6f04a]/10 text-[#b6f04a] shadow-[0_0_20px_-6px_rgba(182,240,74,0.6)]'
              : 'border-white/15 bg-white/[0.03] text-zinc-400 group-hover:border-white/25 group-hover:text-zinc-200'
          )}
        >
          {chapter.code}
        </span>

        {/* Title */}
        <h3
          className={cn(
            'font-bold tracking-tight transition-colors duration-300 rtl:leading-[1.35] rtl:tracking-normal',
            isActive
              ? 'text-2xl text-white sm:text-[1.75rem]'
              : 'text-xl text-zinc-300 sm:text-2xl'
          )}
        >
          {chapter.title}
        </h3>

        {/* Description */}
        <p
          className={cn(
            'max-w-[54ch] text-sm leading-relaxed transition-colors duration-300 sm:text-[0.95rem]',
            isActive ? 'text-zinc-300' : 'text-zinc-500'
          )}
        >
          {chapter.description}
        </p>

        {/* Skill / Focus Pills */}
        <ul className="flex flex-wrap gap-2.5 pt-1">
          {chapter.tags.map((tag) => (
            <li
              key={tag}
              className={cn(
                'inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all duration-300',
                isActive
                  ? 'border-[#b6f04a]/30 bg-[#b6f04a]/[0.07] text-zinc-100'
                  : 'border-white/10 bg-white/[0.03] text-zinc-400'
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  'h-1.5 w-1.5 shrink-0 rounded-full transition-all duration-300',
                  isActive
                    ? 'bg-[#b6f04a] shadow-[0_0_8px_rgba(182,240,74,0.9)]'
                    : 'bg-zinc-500/60'
                )}
              />
              <span>{tag}</span>
            </li>
          ))}
        </ul>
      </div>
    </button>
  );
}