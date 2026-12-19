'use client';

import { useEffect, useState } from 'react';
import {
  animate,
  motion,
  useMotionValue,
  useTransform,
} from 'framer-motion';
import SectionScrollReveal from '@/components/common/SectionScrollReveal';
import { StatVisual } from './StatVisuals';

function AnimatedStatValue({ value, active }) {
  const match = String(value).match(/^(\D*)(\d+(?:\.\d+)?)(.*)$/);
  const prefix = match ? match[1] : '';
  const target = match ? parseFloat(match[2]) : 0;
  const suffix = match ? match[3] : '';
  const keepLeadingZero = match ? /^0\d/.test(match[2]) : false;

  const count = useMotionValue(0);
  const display = useTransform(count, (latest) => {
    const rounded = Math.round(latest);
    const formatted =
      keepLeadingZero && rounded < 10 ? `0${rounded}` : `${rounded}`;
    return `${prefix}${formatted}${suffix}`;
  });

  useEffect(() => {
    if (!match) return;

    if (!active) {
      count.set(0);
      return;
    }

    const controls = animate(count, target, {
      duration: 1.4,
      ease: [0.16, 1, 0.3, 1],
    });
    return () => controls.stop();
  }, [active, count, target, match]);

  if (!match) return <span>{value}</span>;

  return <motion.span className="tabular-nums">{display}</motion.span>;
}

export function StatBentoCard({ item }) {
  const isLime = item.accent === 'lime';
  const [isRevealed, setIsRevealed] = useState(false);

  const handleReplay = () => {
    setIsRevealed(false);
    window.requestAnimationFrame(() => setIsRevealed(true));
  };

  return (
    <SectionScrollReveal
      as="article"
      preset="fade-up"
      duration={0.55}
      start="top 86%"
      onReveal={() => setIsRevealed(true)}
      onReset={() => setIsRevealed(false)}
      className="group relative flex min-h-[340px] flex-col justify-between overflow-hidden px-7 py-10 transition-colors duration-300 hover:bg-white/[0.015]"
    >
      {/* Top lime border highlight + soft radial glow */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#a9f542]/80 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-[radial-gradient(ellipse_at_top,rgba(169,245,66,0.22),transparent_70%)] opacity-80 transition-opacity duration-300 group-hover:opacity-100" />

      {/* Number + Copy */}
      <div className="relative z-10 flex flex-col items-start gap-4">
        <div
          className={`flex items-baseline text-6xl font-bold tracking-tight sm:text-7xl ${isLime ? 'text-[#b4ff43]' : 'text-white'
            }`}
        >
          <span className={isLime ? 'text-[#b4ff43]' : 'text-[#a9f542]'}>
            {item.suffix}
          </span>
          <AnimatedStatValue value={item.value} active={isRevealed} />
        </div>

        <div className="space-y-2">
          <h3 className="text-xl font-semibold text-white">{item.title}</h3>
          {item.subtitle && (
            <p className="text-sm text-zinc-400">{item.subtitle}</p>
          )}
        </div>

        {item.statusPill && (
          <div className="mt-2 inline-flex items-center gap-2 rounded-full border border-[#a9f542]/25 bg-[#a9f542]/10 px-4 py-1.5 text-xs font-medium text-[#b8f966] shadow-[0_0_20px_rgba(169,245,66,0.12)]">
            <span className="h-2 w-2 rounded-full bg-[#a9f542] shadow-[0_0_8px_#a9f542]" />
            {item.statusPill}
          </div>
        )}

        {item.pill && (
          <span className="mt-2 inline-flex items-center rounded-full border border-white/15 bg-white/[0.03] px-4 py-1.5 text-xs text-zinc-300">
            {item.pill}
          </span>
        )}
      </div>

      {/* Bottom Visual + Tags */}
      <div className="relative z-10 mt-10 flex flex-col gap-5">
        <StatVisual
          type={item.visual}
          active={isRevealed}
          onRefresh={handleReplay}
        />

        {item.tags?.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {item.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-white/15 bg-white/[0.03] px-3.5 py-1 text-xs text-zinc-300"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </SectionScrollReveal>
  );
}
