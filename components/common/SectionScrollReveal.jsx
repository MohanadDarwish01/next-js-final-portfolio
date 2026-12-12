'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { cn } from '@/lib/utils';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

let refreshRafId = null;

/**
 * Coalesces multiple ScrollTrigger.refresh() requests within the same frame
 * so dynamically mounted or resized sections update trigger positions together.
 */
export function scheduleScrollTriggerRefresh() {
  if (typeof window === 'undefined') return;
  if (refreshRafId !== null) {
    window.cancelAnimationFrame(refreshRafId);
  }
  refreshRafId = window.requestAnimationFrame(() => {
    refreshRafId = null;
    ScrollTrigger.refresh();
  });
}

function getIsRtl(el) {
  if (typeof window === 'undefined') return false;
  const dirHost = el?.closest?.('[dir]') || document.documentElement;
  const explicitDir = dirHost?.getAttribute?.('dir');
  if (explicitDir === 'rtl') return true;
  if (explicitDir === 'ltr') return false;
  return (
    window.getComputedStyle(el || document.documentElement).direction === 'rtl'
  );
}

const PRESETS = {
  'fade-up': ({ y, scale }) => ({
    from: { opacity: 0, y, scale: scale ?? 0.98 },
    to: { opacity: 1, y: 0, scale: 1 },
    defaultEase: 'power2.out',
  }),
  'fade-down': ({ y, scale }) => ({
    from: { opacity: 0, y: -Math.abs(y), scale: scale ?? 0.98 },
    to: { opacity: 1, y: 0, scale: 1 },
    defaultEase: 'power2.out',
  }),
  'scale-in': ({ y, scale }) => ({
    from: { opacity: 0, y: Math.round(y * 0.65), scale: scale ?? 0.965 },
    to: { opacity: 1, y: 0, scale: 1 },
    defaultEase: 'power2.out',
  }),
  'pop-badge': ({ y, scale }) => ({
    from: {
      opacity: 0,
      y: Math.min(14, Math.round(y * 0.65)),
      scale: scale ?? 0.94,
    },
    to: { opacity: 1, y: 0, scale: 1 },
    defaultEase: 'back.out(1.15)',
  }),
  'slide-start': ({ x, y, scale, isRtl }) => ({
    from: {
      opacity: 0,
      x: isRtl ? Math.abs(x) : -Math.abs(x),
      y: Math.min(12, Math.round(y * 0.55)),
      scale: scale ?? 0.985,
    },
    to: { opacity: 1, x: 0, y: 0, scale: 1 },
    defaultEase: 'power2.out',
  }),
  'slide-end': ({ x, y, scale, isRtl }) => ({
    from: {
      opacity: 0,
      x: isRtl ? -Math.abs(x) : Math.abs(x),
      y: Math.min(12, Math.round(y * 0.55)),
      scale: scale ?? 0.985,
    },
    to: { opacity: 1, x: 0, y: 0, scale: 1 },
    defaultEase: 'power2.out',
  }),
  'blur-in': ({ y, scale }) => ({
    from: {
      opacity: 0,
      y: Math.round(y * 0.6),
      scale: scale ?? 0.98,
      filter: 'blur(6px)',
    },
    to: { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' },
    defaultEase: 'power2.out',
  }),
};

function resolvePreset(presetName, options) {
  const builder = PRESETS[presetName] || PRESETS['fade-up'];
  return builder(options);
}

/**
 * Single source of truth for warm, organic scroll-reveal entrances across the portfolio.
 * Supports staggered inner choreography, per-child `data-reveal` presets, RTL/LTR
 * directional mirroring, `prefers-reduced-motion`, and automatic ScrollTrigger refresh safety.
 */
export default function SectionScrollReveal({
  children,
  className = '',
  as: Component = 'div',
  preset = 'fade-up',
  y = 18,
  x = 18,
  scale = undefined,
  duration = 0.6,
  delay = 0,
  stagger = 0.085,
  staggerFrom = 'start',
  ease = undefined,
  start = 'top 86%',
  once = false,
  scrub = false,
  animateChildren = false,
  selector = null,
  onReveal = null,
  onReset = null,
  ...rest
}) {
  const ref = useRef(null);
  const onRevealRef = useRef(onReveal);
  const onResetRef = useRef(onReset);

  useEffect(() => {
    onRevealRef.current = onReveal;
    onResetRef.current = onReset;
  }, [onReveal, onReset]);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof window === 'undefined') return;

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mediaQuery.matches) {
      onRevealRef.current?.({ reducedMotion: true });
      return;
    }

    let cancelled = false;
    let played = false;
    let rafId = null;
    let st = null;
    let resetSt = null;
    let targets = [el];

    const resolveTargets = () => {
      if (selector) {
        const matched = el.querySelectorAll(selector);
        if (matched.length) return Array.from(matched);
      } else if (animateChildren) {
        const directChildren = Array.from(el.children);
        if (directChildren.length) return directChildren;
      }
      return [el];
    };

    const ctx = gsap.context(() => {
      targets = resolveTargets();
      const initialIsRtl = getIsRtl(el);

      if (scrub) {
        const scrubPreset = resolvePreset(preset, {
          y,
          x,
          scale,
          isRtl: initialIsRtl,
        });
        gsap.fromTo(targets, scrubPreset.from, {
          ...scrubPreset.to,
          ease: 'none',
          stagger:
            targets.length > 1
              ? { amount: stagger * 2, from: staggerFrom }
              : 0,
          scrollTrigger: {
            trigger: el,
            start: 'top bottom',
            end: 'bottom top',
            scrub: typeof scrub === 'number' ? scrub : 1,
          },
        });
        return;
      }

      const applyInitialPose = () => {
        const isRtl = getIsRtl(el);
        const hasOverrides = targets.some((t) => Boolean(t.dataset?.reveal));

        if (!hasOverrides) {
          const config = resolvePreset(preset, { y, x, scale, isRtl });
          gsap.set(targets, config.from);
          return;
        }

        targets.forEach((target) => {
          const targetPreset = target.dataset?.reveal || preset;
          const config = resolvePreset(targetPreset, { y, x, scale, isRtl });
          gsap.set(target, config.from);
        });
      };

      applyInitialPose();

      const runReveal = () => {
        if (played || cancelled) return;
        played = true;
        onRevealRef.current?.({ reducedMotion: false });

        const isRtl = getIsRtl(el);
        const hasOverrides = targets.some((t) => Boolean(t.dataset?.reveal));

        if (!hasOverrides) {
          const config = resolvePreset(preset, { y, x, scale, isRtl });
          gsap.to(targets, {
            ...config.to,
            duration,
            delay,
            ease: ease || config.defaultEase,
            stagger:
              targets.length > 1
                ? { each: stagger, from: staggerFrom }
                : 0,
            clearProps: 'opacity,transform,filter',
          });
          return;
        }

        const total = targets.length;
        targets.forEach((target, index) => {
          const targetPreset = target.dataset?.reveal || preset;
          const config = resolvePreset(targetPreset, { y, x, scale, isRtl });
          const orderIndex =
            staggerFrom === 'end' ? total - 1 - index : index;
          const extraDelay = Number(target.dataset?.revealDelay) || 0;

          gsap.to(target, {
            ...config.to,
            duration,
            delay: delay + orderIndex * stagger + extraDelay,
            ease: ease || config.defaultEase,
            clearProps: 'opacity,transform,filter',
          });
        });
      };

      const resetReveal = () => {
        if (once || !played || cancelled) return;
        played = false;
        gsap.killTweensOf(targets);
        applyInitialPose();
        onResetRef.current?.();
      };

      const checkViewport = () => {
        if (played || cancelled) return;
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 && rect.height === 0) return;

        const triggerLine = window.innerHeight * 0.94;
        const nearPageBottom =
          window.innerHeight + window.scrollY >=
          document.documentElement.scrollHeight - 24;

        if (rect.top <= triggerLine || nearPageBottom) {
          runReveal();
        }
      };

      st = ScrollTrigger.create({
        trigger: el,
        start,
        once,
        invalidateOnRefresh: true,
        onEnter: runReveal,
        onEnterBack: runReveal,
      });

      if (!once) {
        // Reset only after the element exits completely below the viewport when scrolling up
        resetSt = ScrollTrigger.create({
          trigger: el,
          start: 'top bottom',
          invalidateOnRefresh: true,
          onLeaveBack: resetReveal,
        });
      }

      ScrollTrigger.addEventListener('refresh', checkViewport);

      // Re-sync directional offsets and trigger coordinates if dir="rtl"/"ltr" switches dynamically
      const dirObserver = new MutationObserver(() => {
        if (!played && !cancelled) {
          applyInitialPose();
        }
        scheduleScrollTriggerRefresh();
      });
      dirObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['dir'],
      });

      const handleMotionChange = (event) => {
        if (!event.matches || cancelled) return;
        played = true;
        gsap.killTweensOf(targets);
        gsap.set(targets, { clearProps: 'opacity,transform,filter' });
        onRevealRef.current?.({ reducedMotion: true });
      };
      mediaQuery.addEventListener('change', handleMotionChange);

      // Viewport safety check on mount + coalesced refresh once layout & fonts settle
      rafId = window.requestAnimationFrame(() => {
        checkViewport();
        scheduleScrollTriggerRefresh();
      });

      if (document.fonts?.ready) {
        document.fonts.ready.then(() => {
          if (cancelled) return;
          scheduleScrollTriggerRefresh();
          checkViewport();
        });
      }

      return () => {
        cancelled = true;
        if (rafId !== null) window.cancelAnimationFrame(rafId);
        ScrollTrigger.removeEventListener('refresh', checkViewport);
        mediaQuery.removeEventListener('change', handleMotionChange);
        dirObserver.disconnect();
        st?.kill();
        resetSt?.kill();
      };
    }, ref);

    return () => {
      cancelled = true;
      ctx.revert();
    };
  }, [
    preset,
    y,
    x,
    scale,
    duration,
    delay,
    stagger,
    staggerFrom,
    ease,
    start,
    once,
    scrub,
    animateChildren,
    selector,
  ]);

  return (
    <Component ref={ref} className={cn(className)} {...rest}>
      {children}
    </Component>
  );
}
