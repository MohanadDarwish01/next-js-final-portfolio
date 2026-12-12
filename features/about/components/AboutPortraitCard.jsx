'use client';

import { useEffect, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'framer-motion';
import { ArrowUpRight, User } from 'lucide-react';

const EASE = [0.22, 1, 0.36, 1];

export default function AboutPortraitCard({
  portrait,
  activeChapter,
  availability,
  downloadCvLabel,
  cv,
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  // Reset fallback if the portrait source changes dynamically
  useEffect(() => {
    setImgFailed(false);
  }, [portrait?.src]);

  // Smooth spring-damped coordinates for the studio backlight behind the PNG
  const rawX = useMotionValue(50);
  const rawY = useMotionValue(40);
  const smoothX = useSpring(rawX, { stiffness: 110, damping: 24, mass: 0.6 });
  const smoothY = useSpring(rawY, { stiffness: 110, damping: 24, mass: 0.6 });

  const reactiveBacklight = useMotionTemplate`radial-gradient(58% 52% at ${smoothX}% ${smoothY}%, rgba(182, 240, 74, 0.24) 0%, rgba(182, 240, 74, 0.08) 42%, transparent 72%)`;

  const handleMouseMove = (e) => {
    if (prefersReducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const xPct = ((e.clientX - rect.left) / rect.width) * 100;
    const yPct = ((e.clientY - rect.top) / rect.height) * 100;
    rawX.set(xPct);
    rawY.set(yPct);
  };

  const handleMouseLeave = () => {
    rawX.set(50);
    rawY.set(40);
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="about-portrait-reveal group relative mx-auto w-full max-w-[460px] lg:max-w-none"
    >
      {/* Borderless Stage — sits directly on the page's dark grid */}
      <div className="relative aspect-[4/5] w-full sm:aspect-[4/4.85]">
        {/* Layer 1: Static soft ambient rim glow centered behind head & shoulders */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-0"
          style={{
            background:
              'radial-gradient(52% 46% at 50% 38%, rgba(182, 240, 74, 0.16) 0%, rgba(182, 240, 74, 0.04) 48%, transparent 74%)',
          }}
        />

        {/* Layer 2: Cursor-reactive studio backlight moving fluidly behind the cutout */}
        {/* <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          style={{ background: reactiveBacklight }}
        /> */}

        {/* Layer 3: Subtle ground shadow anchor behind the floating dock */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-8 bottom-3 h-20 rounded-full bg-[#b6f04a]/10 blur-3xl transition-opacity duration-500 group-hover:bg-[#b6f04a]/16"
        />

        {/* Layer 4: Transparent PNG Cutout with native alpha bottom-fade mask */}
        <div
          className="relative z-10 flex h-full w-full items-end justify-center pb-10 sm:pb-12"
          style={{
            WebkitMaskImage:
              'linear-gradient(to bottom, #000 0%, #000 66%, rgba(0, 0, 0, 0.65) 82%, transparent 97%)',
            maskImage:
              'linear-gradient(to bottom, #000 0%, #000 66%, rgba(0, 0, 0, 0.65) 82%, transparent 97%)',
          }}
        >
          {!imgFailed && portrait?.src ? (
            <img
              src={portrait.src}
              alt={portrait.alt || 'Portrait'}
              draggable={false}
              onError={() => setImgFailed(true)}
              className={`h-full w-full origin-bottom select-none object-contain object-bottom drop-shadow-[0_24px_38px_rgba(0,0,0,0.85)] transition-transform duration-700 ease-out ${
                prefersReducedMotion ? '' : 'group-hover:scale-[1.03]'
              }`}
            />
          ) : (
            <div className="mb-14 flex flex-col items-center justify-center gap-3 text-zinc-500">
              <div className="flex h-24 w-24 items-center justify-center rounded-full bg-white/[0.03] shadow-[0_0_50px_-10px_rgba(182,240,74,0.28)]">
                <User className="h-10 w-10 text-[#b6f04a]/55" />
              </div>
              <span className="font-mono text-xs tracking-widest text-zinc-500">
                public/images/about-portrait.png
              </span>
            </div>
          )}
        </div>

        {/* Layer 5: Floating Obsidian Glass Dock anchoring the faded silhouette */}
        <div className="absolute inset-x-0 bottom-0 z-20 sm:inset-x-3">
          <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0b0f0b]/80 p-4 shadow-[0_24px_50px_-16px_rgba(0,0,0,0.92),inset_0_1px_0_0_rgba(255,255,255,0.08)] backdrop-blur-2xl sm:px-5 sm:py-4">
            {/* Subtle centered lime hairline sheen along the top edge of the dock */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#b6f04a]/75 to-transparent"
            />

            <div className="flex flex-wrap items-center justify-between gap-4">
              {/* Start: Live Chapter Label + Availability Pill */}
              <div className="min-w-0 space-y-2 text-start">
                <div className="h-4 overflow-hidden">
                  <AnimatePresence mode="wait">
                    <motion.p
                      key={activeChapter?.id || 'default'}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.25, ease: EASE }}
                      className="truncate font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-200 rtl:font-sans rtl:text-xs rtl:tracking-normal"
                    >
                      {activeChapter?.dockLabel}
                    </motion.p>
                  </AnimatePresence>
                </div>

                <span className="inline-flex items-center gap-2 rounded-full border border-[#b6f04a]/30 bg-[#b6f04a]/10 px-3 py-1 text-[11px] font-semibold text-[#b6f04a]">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#b6f04a] opacity-75" />
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#b6f04a]" />
                  </span>
                  <span>{availability}</span>
                </span>
              </div>

              {/* End: Glowing Neon Lime Download CV CTA */}
              {cv?.href && (
                <a
                  href={cv.href}
                  download={cv.download || undefined}
                  target={cv.download ? undefined : '_blank'}
                  rel={cv.download ? undefined : 'noopener noreferrer'}
                  className="group/cv inline-flex shrink-0 items-center gap-2 rounded-full bg-[#b6f04a] px-5 py-2.5 font-mono text-xs font-extrabold tracking-[0.06em] text-[#0a0c0a] shadow-[0_0_28px_-4px_rgba(182,240,74,0.8)] transition-all duration-200 hover:scale-[1.03] hover:bg-[#c8f76c] active:scale-[0.98] rtl:font-sans rtl:tracking-normal"
                >
                  <span>{downloadCvLabel}</span>
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover/cv:translate-x-0.5 group-hover/cv:-translate-y-0.5 rtl:-scale-x-100 rtl:group-hover/cv:-translate-x-0.5" />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}