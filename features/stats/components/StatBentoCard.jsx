'use client';

import { cn } from '@/lib/utils';

export default function StatBentoCard({
  topGlow = false,
  className = '',
  innerClassName = '',
  children,
}) {
  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      className={cn(
        'stat-bento-card group relative rounded-[1.75rem] bg-white/10 p-px shadow-[0_24px_60px_-30px_rgba(0,0,0,0.9)] transition-transform duration-300 hover:-translate-y-0.5',
        className
      )}
    >
      {/* Cursor-reactive 1px lime border spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[1.75rem] opacity-0 transition-opacity duration-400 group-hover:opacity-100"
        style={{
          background:
            'radial-gradient(320px circle at var(--mx, 50%) var(--my, 0%), rgba(182, 240, 74, 0.85), transparent 70%)',
        }}
      />

      {/* Top specular lime hairline sheen */}
      {topGlow && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-10 top-0 z-20 h-[1.5px] bg-gradient-to-r from-transparent via-[#b6f04a]/80 to-transparent"
        />
      )}

      {/* Inner Dark-Glass Surface */}
      <div
        className={cn(
          'relative z-10 flex h-full flex-col justify-between overflow-hidden rounded-[calc(1.75rem-1px)] bg-[#101410]/95 p-6 text-start shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] backdrop-blur-xl sm:p-8',
          innerClassName
        )}
      >
        {/* Top ambient lime wash */}
        {topGlow && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 left-1/2 h-40 w-[75%] -translate-x-1/2 rounded-full opacity-[0.14] blur-[70px]"
            style={{
              background:
                'radial-gradient(circle, #b6f04a 0%, transparent 72%)',
            }}
          />
        )}

        {/* Interactive pointer surface glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          style={{
            background:
              'radial-gradient(380px circle at var(--mx, 50%) var(--my, 50%), rgba(182, 240, 74, 0.07), transparent 68%)',
          }}
        />

        {children}
      </div>
    </div>
  );
}