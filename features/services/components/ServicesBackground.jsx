'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';

const GRID_SIZE = 64;

export default function ServicesBackground() {
  const bgRef = useRef(null);

  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        // حركة بطيئة وسلسة للشبكة (بتلف 64px وتعيد من غير أي تقطيع)
        gsap.fromTo(
          '.svc-simple-grid',
          { y: 0 },
          {
            y: GRID_SIZE,
            duration: 18,
            ease: 'none',
            repeat: -1,
          }
        );

        // تنفّس هادي جداً للإضاءة الخلفية
        gsap.to('.svc-soft-glow', {
          opacity: 0.16,
          scale: 1.08,
          duration: 7,
          ease: 'sine.inOut',
          repeat: -1,
          yoyo: true,
        });
      }, bgRef);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  return (
    <div
      ref={bgRef}
      dir="ltr"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* 1. إضاءة خضراء غامقة وهادية جداً في الخلفية */}
      <div
        className="svc-soft-glow absolute top-[18%] left-[6%] h-[28rem] w-[28rem] rounded-full opacity-[0.09] blur-[120px]"
        style={{
          background:
            'radial-gradient(circle, rgba(182, 240, 74, 0.55) 0%, transparent 70%)',
        }}
      />

      {/* 2. الشبكة الأساسية بحركة ناعمة وبسيطة (مسحوبة 64px زيادة عشان اللوب يبقى مخفي تماماً) */}
      <div
        className="svc-simple-grid absolute -inset-[64px]"
        style={{
          backgroundImage: `
            linear-gradient(to right, rgba(182, 240, 74, 0.075) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(182, 240, 74, 0.075) 1px, transparent 1px)
          `,
          backgroundSize: `${GRID_SIZE}px ${GRID_SIZE}px`,
        }}
      />

      {/* 3. إضاءة ناعمة جداً بتظهر حوالين الماوس بس */}
      <div
        className="absolute inset-0 opacity-0 transition-opacity duration-500 group-hover/section:opacity-100"
        style={{
          background:
            'radial-gradient(380px circle at var(--sec-mx, 50%) var(--sec-my, 50%), rgba(182, 240, 74, 0.08), transparent 70%)',
        }}
      />

      {/* 4. تدرج علوي وسفلي لدمج الشبكة بنعومة مع الـ Hero والسيكشن اللي بعده */}
      <div
        className="absolute inset-x-0 top-0 z-10 h-44"
        style={{
          background:
            'linear-gradient(to bottom, var(--color-bg-page) 0%, rgba(10, 12, 10, 0.85) 35%, transparent 100%)',
        }}
      />
      <div
        className="absolute inset-x-0 bottom-0 z-10 h-36"
        style={{
          background:
            'linear-gradient(to top, var(--color-bg-page) 0%, rgba(10, 12, 10, 0.85) 35%, transparent 100%)',
        }}
      />
    </div>
  );
}