'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Calendar, Clock, Sparkles } from 'lucide-react';

const EASE = [0.22, 1, 0.36, 1];

export default function NewsSpotlightCard({ item, readMoreLabel, onRead }) {
  if (!item) return null;

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onClick={() => onRead(item)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onRead(item);
        }
      }}
      role="button"
      tabIndex={0}
      className="group relative h-full cursor-pointer rounded-[2rem] bg-[var(--color-border)] p-px transition-shadow duration-300 hover:shadow-[0_28px_64px_-28px_rgba(182,240,74,0.35)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
    >
      {/* Cursor-tracked 1px lime border spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[2rem] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background:
            'radial-gradient(360px circle at var(--mx, 50%) var(--my, 0%), rgba(182, 240, 74, 0.9), transparent 70%)',
        }}
      />

      {/* Inner concentric dark-glass surface */}
      <article className="relative z-10 flex h-full flex-col overflow-hidden rounded-[calc(2rem-1px)] bg-[var(--color-bg-card)] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)]">
        <AnimatePresence mode="wait">
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.34, ease: EASE }}
            className="flex h-full flex-col"
          >
            {/* Visual Editorial Header (supports real image or procedural studio canvas) */}
            <div className="relative h-56 w-full overflow-hidden border-b border-white/10 bg-[#0c100c] sm:h-64">
              {item.image ? (
                <img
                  src={item.image}
                  alt={item.title}
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
              ) : (
                <div className="relative h-full w-full overflow-hidden">
                  {/* Layered ambient gradient */}
                  <div
                    className={`absolute inset-0 bg-gradient-to-br ${item.visualAccent} transition-transform duration-700 ease-out group-hover:scale-105`}
                  />

                  {/* Subtle architectural dot matrix */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 opacity-60"
                    style={{
                      backgroundImage:
                        'radial-gradient(rgba(182, 240, 74, 0.24) 1px, transparent 1px)',
                      backgroundSize: '20px 20px',
                    }}
                  />

                  {/* Abstract studio rings */}
                  <div
                    aria-hidden="true"
                    className="absolute -bottom-24 -end-16 h-64 w-64 rounded-full border border-[var(--color-primary)]/20 bg-[var(--color-primary)]/[0.04] transition-transform duration-700 ease-out group-hover:scale-110"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute -bottom-12 -end-6 h-40 w-40 rounded-full border border-white/10 transition-transform duration-700 ease-out group-hover:scale-115"
                  />

                  {/* Oversized ghost issue watermark */}
                  <span
                    dir="ltr"
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-6 start-6 select-none font-mono text-[7rem] font-black leading-none tracking-tighter text-white/[0.045] sm:text-[8.5rem]"
                  >
                    {item.issue}
                  </span>
                </div>
              )}

              {/* Bottom vignette over cover */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[var(--color-bg-card)] via-transparent to-black/25"
              />

              {/* Top Overlay Row: Category Pill + Issue Code */}
              <div className="absolute inset-x-5 top-5 flex items-center justify-between gap-3 sm:inset-x-6">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--nav-active-border)] bg-[#0a0c0a]/80 px-3.5 py-1 text-xs font-semibold text-[var(--color-primary)] backdrop-blur-md">
                  <Sparkles className="h-3 w-3" />
                  {item.categoryLabel}
                </span>

                <span
                  dir="ltr"
                  className="rounded-full border border-white/12 bg-[#0a0c0a]/75 px-3 py-1 font-mono text-[11px] font-semibold tracking-[0.16em] text-white/75 backdrop-blur-md"
                >
                  {item.visualCode}
                </span>
              </div>
            </div>

            {/* Body Content */}
            <div className="relative flex flex-1 flex-col justify-between p-6 text-start sm:p-8">
              {/* Soft hover surface glow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                style={{
                  background:
                    'radial-gradient(420px circle at var(--mx, 50%) var(--my, 50%), rgba(182, 240, 74, 0.08), transparent 65%)',
                }}
              />

              <div className="relative z-10 space-y-4">
                {/* Date + Read Time */}
                <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-[var(--color-text-muted)]">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-[var(--color-primary)]/80" />
                    {item.date}
                  </span>
                  <span aria-hidden="true" className="h-1 w-1 rounded-full bg-white/25" />
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-[var(--color-primary)]/80" />
                    {item.readTime}
                  </span>
                </div>

                {/* Headline & Excerpt */}
                <h3 className="text-2xl font-black leading-[1.2] tracking-tight text-[var(--color-text-primary)] transition-colors duration-300 group-hover:text-[var(--color-primary-text)] rtl:leading-[1.35] rtl:tracking-normal sm:text-[1.75rem]">
                  {item.title}
                </h3>

                <p className="max-w-[54ch] text-sm leading-relaxed text-[var(--color-text-muted)] sm:text-[0.95rem]">
                  {item.excerpt}
                </p>
              </div>

              {/* Footer: Tags + Interactive Read Affordance */}
              <div className="relative z-10 mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
                <ul className="flex flex-wrap gap-2">
                  {item.tags.map((tag) => (
                    <li
                      key={tag}
                      className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] font-medium text-zinc-300"
                    >
                      {tag}
                    </li>
                  ))}
                </ul>

                <span className="inline-flex items-center gap-2 text-xs font-bold tracking-wide text-[var(--color-primary)] rtl:tracking-normal">
                  <span>{readMoreLabel}</span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--color-primary)]/40 bg-[var(--color-primary)]/15 text-[var(--color-primary)] transition-all duration-300 group-hover:scale-105 group-hover:bg-[var(--color-primary)] group-hover:text-[#0a0c0a]">
                    <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5" />
                  </span>
                </span>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </article>
    </div>
  );
}