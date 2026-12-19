'use client';

import { motion } from 'framer-motion';
import { RefreshCw } from 'lucide-react';
import { useState } from 'react';

export function StatVisual({ type, active = true, onRefresh }) {
  if (type === 'sparkline') {
    return (
      <div className="relative h-14 w-full max-w-[180px] self-end">
        <svg
          viewBox="0 0 180 56"
          className="h-full w-full overflow-visible"
          fill="none"
        >
          <defs>
            <linearGradient id="limeSpark" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#94d82d" stopOpacity="0.15" />
              <stop offset="100%" stopColor="#a9f542" stopOpacity="1" />
            </linearGradient>
            <filter id="glowDot" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <motion.path
            d="M4 44 C 24 44, 34 26, 54 36 C 72 44, 86 16, 108 24 C 128 32, 146 28, 166 12"
            stroke="url(#limeSpark)"
            strokeWidth="2.5"
            strokeLinecap="round"
            initial={false}
            animate={{
              pathLength: active ? 1 : 0,
              opacity: active ? 1 : 0.25,
            }}
            transition={{
              duration: 1.25,
              ease: [0.22, 1, 0.36, 1],
            }}
          />

          <motion.circle
            cx="166"
            cy="12"
            r="4.5"
            fill="#b6ff4d"
            filter="url(#glowDot)"
            initial={false}
            animate={{
              scale: active ? 1 : 0,
              opacity: active ? 1 : 0,
            }}
            transition={{
              duration: 0.35,
              delay: active ? 1.05 : 0,
              type: 'spring',
              stiffness: 400,
              damping: 20,
            }}
          />
        </svg>
      </div>
    );
  }

  if (type === 'meter') {
    const total = 18;
    const filled = 13;

    return (
      <div className="relative flex w-full flex-col gap-3">
        <div className="flex w-full items-end justify-between px-1 opacity-25">
          {Array.from({ length: 19 }).map((_, i) => (
            <span
              key={i}
              className={
                i % 6 === 0 ? 'h-3 w-px bg-zinc-400' : 'h-1.5 w-px bg-zinc-500'
              }
            />
          ))}
        </div>

        <div className="flex items-center gap-1 rounded-full bg-zinc-900/90 p-1">
          {Array.from({ length: total }).map((_, i) => {
            const isFilled = i < filled;
            const targetOpacity = isFilled ? 0.35 + (i / filled) * 0.65 : 1;

            return (
              <motion.span
                key={i}
                initial={false}
                animate={{
                  scaleY: active ? 1 : 0.3,
                  opacity: active ? targetOpacity : isFilled ? 0.15 : 0.4,
                }}
                transition={{
                  duration: 0.3,
                  delay: active ? i * 0.045 : 0,
                  ease: 'easeOut',
                }}
                className={`h-2 flex-1 origin-bottom rounded-[2px] ${isFilled
                  ? 'bg-[#a9f542] shadow-[0_0_8px_rgba(169,245,66,0.45)]'
                  : 'bg-zinc-800/80'
                  }`}
              />
            );
          })}
        </div>
      </div>
    );
  }

  if (type === 'ring') {
    const progress = 0.99; // 99% satisfaction / on-time delivery
    const ticks = [0, 25, 50, 75, 100];

    return (
      <div className="flex w-full flex-col gap-3">
        {/* Top scale labels */}
        <div className="flex items-center justify-between font-mono text-[10px] text-zinc-500">
          <span className="uppercase tracking-widest text-zinc-400">
            SLA
          </span>
          <motion.span
            initial={false}
            animate={{ opacity: active ? 1 : 0.4 }}
            transition={{ duration: 0.4 }}
            className="text-[#b8ff57]"
          >
            99%
          </motion.span>
        </div>

        {/* Full-width glowing track */}
        <div className="relative h-2.5 w-full overflow-hidden rounded-full border border-white/10 bg-zinc-900/90 p-[1px]">
          <motion.div
            initial={false}
            animate={{ scaleX: active ? progress : 0 }}
            transition={{ duration: 1.35, ease: [0.22, 1, 0.36, 1] }}
            className="relative h-full w-full origin-left rounded-full bg-gradient-to-r from-[#5c940d] via-[#94e62c] to-[#c4ff61] shadow-[0_0_16px_rgba(169,245,66,0.55)]"
          >
            {/* Glowing tip pulse */}
            <motion.span
              animate={{ opacity: active ? [0.6, 1, 0.6] : 0 }}
              transition={{
                duration: 1.8,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className="absolute top-1/2 right-0 h-2.5 w-2.5 -translate-y-1/2 translate-x-1/2 rounded-full bg-white shadow-[0_0_10px_#b8ff57,0_0_20px_#a9f542]"
            />
          </motion.div>
        </div>


      </div>
    );
  }

  if (type === 'refresh') {
    const [spinCount, setSpinCount] = useState(0);

    const handleRefresh = () => {
      setSpinCount((prev) => prev + 1);
      onRefresh?.();
    };

    return (
      <div className="flex w-full justify-end">
        <motion.button
          type="button"
          onClick={handleRefresh}
          aria-label="Refresh metric"
          initial={false}
          animate={{
            rotate: active ? spinCount * 360 : -180,
            scale: active ? 1 : 0.85,
          }}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.9 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-zinc-400 transition-colors hover:border-[#a9f542]/45 hover:bg-[#a9f542]/10 hover:text-[#a9f542]"
        >
          <RefreshCw className="h-4 w-4" />
        </motion.button>
      </div>
    );
  }


  return null;
}
