'use client';

import { useCallback, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useHeroBreakpoint } from '@/features/hero/hooks/useHeroBreakpoint';
import { useFrameSequence } from '@/hooks/useFrameSequence';
import { HERO_VARIANTS } from '../services/hero.mock';
import HeroCanvas, { drawFrameToCanvas } from './HeroCanvas';
import HeroIntroText from './HeroIntroText';
import HeroOverlay from './HeroOverlay';
import HeroLoader from './HeroLoader';
import { useHeroContent } from '@/features/hero/hooks/useHeroContent';


if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
}

export default function HeroSection({
  initialData = null,
  initialLang = null,
}) {
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const introRef = useRef(null);
  const overlayRef = useRef(null);
  const progressTextRef = useRef(null);
  const progressBarRef = useRef(null);

  const currentFrameRef = useRef(0);
  const scrollTriggerRef = useRef(null);
  const autoScrollTweenRef = useRef(null);
  const stopAutoScrollRef = useRef(null);

  const { lang, intro, overlay } = useHeroContent(initialData, initialLang);

  const variantKey = useHeroBreakpoint();
  const variantConfig = variantKey ? HERO_VARIANTS[variantKey] : null;

  const { imagesRef, progress, isLoaded } = useFrameSequence(variantConfig);

  // تفعيل زر SCROLL TO EXPLORE مع إيقاف فوري لو اليوزر حرّك الماوس أو لمس الشاشة
  const handleScrollExplore = useCallback(() => {
    const st = scrollTriggerRef.current;
    if (!st) return;

    stopAutoScrollRef.current?.();

    const targetY = st.start + (st.end - st.start) * 0.96;
    const proxy = { y: window.scrollY };

    const stopAutoScroll = () => {
      autoScrollTweenRef.current?.kill();
      autoScrollTweenRef.current = null;
      window.removeEventListener('wheel', stopAutoScroll);
      window.removeEventListener('touchstart', stopAutoScroll);
      window.removeEventListener('keydown', stopAutoScroll);
    };

    stopAutoScrollRef.current = stopAutoScroll;

    window.addEventListener('wheel', stopAutoScroll, { passive: true });
    window.addEventListener('touchstart', stopAutoScroll, { passive: true });
    window.addEventListener('keydown', stopAutoScroll, { passive: true });

    autoScrollTweenRef.current = gsap.to(proxy, {
      y: targetY,
      duration: 2.6,
      ease: 'power2.inOut',
      onUpdate: () => window.scrollTo(0, proxy.y),
      onComplete: stopAutoScroll,
    });
  }, []);

  useEffect(() => {
    if (!isLoaded || !variantConfig) return;

    const { frameCount, scrollDistance, overlayStart, key } = variantConfig;

    const renderFrame = (index) => {
      const clamped = Math.max(0, Math.min(frameCount - 1, Math.round(index)));
      currentFrameRef.current = clamped;
      drawFrameToCanvas(
        canvasRef.current,
        imagesRef.current[clamped],
        clamped,
        frameCount,
        key
      );
    };

    renderFrame(0);

    const playhead = { frame: 0 };

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: scrollDistance,
          scrub: key === 'mobile' ? 0.4 : 0.6,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          refreshPriority: 1,
          onUpdate: (self) => {
            const pct = Math.round(self.progress * 100);
            if (progressTextRef.current) {
              progressTextRef.current.textContent = `${String(pct).padStart(2, '0')}% // SEQ`;
            }
            if (progressBarRef.current) {
              progressBarRef.current.style.transform = `scaleX(${self.progress})`;
            }
          },
        },
      });

      scrollTriggerRef.current = tl.scrollTrigger;

      // 1. تشغيل فريمات الفيديو على مدار التايملاين
      tl.to(
        playhead,
        {
          frame: frameCount - 1,
          ease: 'none',
          duration: 1,
          onUpdate: () => renderFrame(playhead.frame),
        },
        0
      );

      // 2. إخفاء نصوص البداية والقائمة وزر الـ Scroll واحد واحد مع بداية السكرول
      tl.fromTo(
        '.intro-exit-item',
        {
          autoAlpha: 1,
          y: 0,
          filter: 'blur(0px)',
        },
        {
          autoAlpha: 0,
          y: -28,
          filter: 'blur(6px)',
          ease: 'power2.in',
          duration: 0.055,
          stagger: 0.022,
        },
        0.01
      );

      // 3. إظهار الـ HeroOverlay النهائي في آخر السيكوينس (autoAlpha يمنع الضغط على الأزرار وهي مخفية)
      tl.fromTo(
        overlayRef.current,
        { autoAlpha: 0, y: 32 },
        { autoAlpha: 1, y: 0, ease: 'power2.out', duration: 0.22 },
        overlayStart
      );
    }, sectionRef);

    const refreshRafId = window.requestAnimationFrame(() => {
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    });

    let lastWidth = window.innerWidth;
    const handleResize = () => {
      renderFrame(currentFrameRef.current);
      if (window.innerWidth !== lastWidth) {
        lastWidth = window.innerWidth;
        ScrollTrigger.refresh();
      }
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.cancelAnimationFrame(refreshRafId);
      stopAutoScrollRef.current?.();
      window.removeEventListener('resize', handleResize);
      ctx.revert();
    };
  }, [isLoaded, variantConfig, imagesRef]);

  return (
    <div className="relative">
      {(!variantConfig || !isLoaded) && <HeroLoader progress={progress} />}

      {/* Dedicated wrapper so GSAP ScrollTrigger's pin-spacer never detaches <section> from siblings React reconciles */}
      <div className="relative">
        <section
          ref={sectionRef}
          className="bg-hero-grid relative h-[100svh] w-full overflow-hidden bg-[var(--color-bg-page)]"
        >
          {/* Mirrors the video frames horizontally in RTL */}
          <div className="pointer-events-none absolute inset-0 h-full w-full rtl:-scale-x-100">
            <HeroCanvas ref={canvasRef} />
          </div>

          {/* Seamless bottom melt into Services (#0a0c0a) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[36%]"
            style={{
              background:
                'linear-gradient(to top, var(--color-bg-page) 0%, rgba(10, 12, 10, 0.94) 22%, rgba(10, 12, 10, 0.6) 55%, rgba(10, 12, 10, 0.18) 80%, transparent 100%)',
            }}
          />

          <HeroIntroText
            content={intro}
            introRef={introRef}
            progressTextRef={progressTextRef}
            progressBarRef={progressBarRef}
            onScrollExplore={handleScrollExplore}
          />

          <HeroOverlay ref={overlayRef} content={overlay} langKey={lang} />
        </section>
      </div>
    </div>
  );
}