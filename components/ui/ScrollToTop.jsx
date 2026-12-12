'use client';

import { useState } from 'react';
import {
  motion,
  AnimatePresence,
  useScroll,
  useMotionValueEvent,
} from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import { cn } from '@/lib/utils';

const SMOOTH_EASE = [0.22, 1, 0.36, 1];

export default function ScrollToTop({
  threshold = 300,
  showProgressRing = true,
  className = '',
}) {
  const { scrollY, scrollYProgress } = useScroll();
  const [isVisible, setIsVisible] = useState(false);

  useMotionValueEvent(scrollY, 'change', (latest) => {
    const shouldShow = latest > threshold;
    setIsVisible((prev) => (prev !== shouldShow ? shouldShow : prev));
  });

  const handleScrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.button
          type="button"
          onClick={handleScrollToTop}
          aria-label="Scroll to top"
          initial={{ opacity: 0, y: 16, scale: 0.85 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.85 }}
          transition={{ duration: 0.28, ease: SMOOTH_EASE }}
          className={cn(
            'group fixed bottom-6 end-6 z-[998] flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-[var(--nav-control-border)] bg-[var(--color-bg-glass)] text-[var(--nav-control-text)] shadow-[0_12px_32px_rgba(0,0,0,0.28)] backdrop-blur-xl transition-transform duration-200 hover:scale-105 hover:text-[var(--nav-active-text)] active:scale-95',
            className
          )}
        >
          {/* Animated Scroll Progress Ring */}
          {showProgressRing && (
            <svg
              viewBox="0 0 48 48"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
            >
              <circle
                cx="24"
                cy="24"
                r="22"
                fill="none"
                stroke="var(--color-border)"
                strokeWidth="2"
              />
              <motion.circle
                cx="24"
                cy="24"
                r="22"
                fill="none"
                stroke="var(--color-primary-text)"
                strokeWidth="2.5"
                strokeLinecap="round"
                style={{ pathLength: scrollYProgress }}
              />
            </svg>
          )}

          <ArrowUp className="relative z-10 h-5 w-5 transition-transform duration-200 group-hover:-translate-y-0.5" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}