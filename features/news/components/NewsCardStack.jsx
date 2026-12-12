'use client';

import { useRef } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import NewsCardVisual from './NewsCardVisual';

const VISIBLE_DEPTH = 4;

// Alternating fanned angles matching the stacked deck silhouette
const STACK_POSE = [
  { rotate: 2.5, x: 0, y: 0, scale: 1, opacity: 1 },
  { rotate: -3.5, x: -16, y: 6, scale: 0.965, opacity: 0.72 },
  { rotate: 5.5, x: 14, y: 12, scale: 0.93, opacity: 0.45 },
  { rotate: -6, x: -8, y: 16, scale: 0.9, opacity: 0.22 },
];

export default function NewsCardStack({
  items,
  activeIndex,
  isRtl,
  readMoreLabel,
  onNext,
  onPrev,
  onRead,
}) {
  const draggedRef = useRef(false);
  const total = items.length;

  if (!total) return null;

  const visibleCount = Math.min(total, VISIBLE_DEPTH);
  const orderedCards = Array.from({ length: visibleCount }, (_, offset) => ({
    item: items[(activeIndex + offset) % total],
    offset,
  }));

  const handleDragEnd = (_event, info) => {
    const threshold = 75;
    const velocityThreshold = 420;
    const movedForward = isRtl
      ? info.offset.x > threshold || info.velocity.x > velocityThreshold
      : info.offset.x < -threshold || info.velocity.x < -velocityThreshold;
    const movedBackward = isRtl
      ? info.offset.x < -threshold || info.velocity.x < -velocityThreshold
      : info.offset.x > threshold || info.velocity.x > velocityThreshold;

    if (movedForward) {
      onNext();
    } else if (movedBackward) {
      onPrev();
    }

    // Reset flag on next tick so an intentional drag never triggers onClick
    setTimeout(() => {
      draggedRef.current = false;
    }, 60);
  };

  return (
    <div className="relative mx-auto flex min-h-[500px] w-full max-w-[500px] items-center justify-center sm:min-h-[540px]">
      {/* Subtle neon ambient halo behind the deck */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-6 rounded-full opacity-[0.13] blur-[95px]"
        style={{
          background:
            'radial-gradient(circle, #b6f04a 0%, transparent 72%)',
        }}
      />

      {/* Render back-to-front so active card sits cleanly on top */}
      {[...orderedCards].reverse().map(({ item, offset }) => {
        const isFront = offset === 0;
        const pose = STACK_POSE[offset] || STACK_POSE[STACK_POSE.length - 1];
        const mirror = isRtl ? -1 : 1;

        return (
          <motion.div
            key={item.id}
            layout
            drag={isFront && total > 1 ? 'x' : false}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.45}
            onDragStart={() => {
              draggedRef.current = true;
            }}
            onDragEnd={handleDragEnd}
            whileDrag={{ cursor: 'grabbing', scale: 1.015 }}
            animate={{
              rotate: pose.rotate * mirror,
              x: pose.x * mirror,
              y: pose.y,
              scale: pose.scale,
              opacity: pose.opacity,
            }}
            transition={{
              type: 'spring',
              stiffness: 260,
              damping: 26,
            }}
            style={{
              zIndex: visibleCount - offset,
            }}
            onClick={() => {
              if (draggedRef.current || total <= 1) return;
              onNext();
            }}
            className={`absolute inset-x-0 select-none rounded-[1.85rem] p-[1.5px] ${
              isFront
                ? 'cursor-grab shadow-[0_30px_70px_-24px_rgba(0,0,0,0.92),0_0_40px_-22px_rgba(182,240,74,0.45)]'
                : 'pointer-events-none shadow-[0_24px_50px_-24px_rgba(0,0,0,0.85)]'
            }`}
          >
            {/* Gradient neon top-to-subtle border shell */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-[1.85rem]"
              style={{
                background: isFront
                  ? 'linear-gradient(180deg, rgba(182, 240, 74, 0.85) 0%, rgba(182, 240, 74, 0.25) 45%, rgba(255, 255, 255, 0.1) 100%)'
                  : 'linear-gradient(180deg, rgba(255, 255, 255, 0.16) 0%, rgba(255, 255, 255, 0.05) 100%)',
              }}
            />

            {/* Card Body */}
            <article className="relative z-10 flex h-full flex-col justify-between overflow-hidden rounded-[calc(1.85rem-1.5px)] bg-[#131713] p-5 text-start sm:p-6">
              {/* Top Visual Frame */}
              <NewsCardVisual item={item} />

              {/* Meta Row: Olive Category Pill + Date */}
              <div className="mt-5 flex items-center gap-3">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#b6f04a]/35 bg-[#b6f04a]/12 px-3 py-1 text-xs font-semibold text-[#b6f04a]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#b6f04a]" />
                  {item.categoryLabel}
                </span>

                <span
                  dir="ltr"
                  className="font-mono text-xs font-medium tracking-[0.12em] text-zinc-400"
                >
                  {item.date}
                </span>
              </div>

              {/* Headline & Excerpt */}
              <div className="mt-4 space-y-2.5">
                <h3 className="text-xl font-bold leading-snug tracking-tight text-white rtl:leading-[1.35] rtl:tracking-normal sm:text-2xl">
                  {item.title}
                </h3>

                <p className="line-clamp-3 text-sm leading-relaxed text-[var(--color-text-muted)]">
                  {item.excerpt}
                </p>
              </div>

              {/* Footer: READ STORY Pill + Tech Tag Pills */}
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation();
                    onRead(item);
                  }}
                  className="group/btn inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#b6f04a]/45 bg-[#b6f04a]/10 px-4 py-2 font-mono text-xs font-bold tracking-[0.1em] text-[#b6f04a] transition-all duration-200 hover:bg-[#b6f04a] hover:text-[#0a0c0a] hover:shadow-[0_0_24px_-4px_rgba(182,240,74,0.75)] rtl:font-sans rtl:tracking-normal"
                >
                  <span>{readMoreLabel}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 rtl:-scale-x-100 rtl:group-hover/btn:-translate-x-0.5" />
                </button>

                <div className="flex flex-wrap items-center gap-1.5">
                  {item.tags.slice(0, 2).map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-white/12 bg-white/[0.04] px-3 py-1.5 text-[11px] font-medium text-zinc-300"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </article>
          </motion.div>
        );
      })}
    </div>
  );
}