'use client';

import { useCallback, useEffect, useRef } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ArrowUpRight } from 'lucide-react';
import SectionScrollReveal from '@/components/common/SectionScrollReveal';
import { useStatsContent } from '../hooks/useStatsContent';
import StatBentoCard from './StatBentoCard';
import {
  AscendingBarsVisual,
  GrowthCurveVisual,
  NetworkReviewsVisual,
} from './StatVisuals';

function formatStatNumber(val, { suffix = '', padZero = false }) {
  const rounded = Math.round(val);
  const numStr = padZero ? String(rounded).padStart(2, '0') : String(rounded);
  return `${numStr}${suffix}`;
}

export default function StatsSection({
  initialData = null,
  initialLang = null,
}) {
  const sectionRef = useRef(null);
  const hasRevealedRef = useRef(false);
  const metricsCtxRef = useRef(null);
  const { content } = useStatsContent(initialData, initialLang);
  const { projects, users, years, satisfaction } = content.items;

  // Prepare SVG stroke/bar initial state before reveal (skipped when reduced motion is active)
  useEffect(() => {
    const root = sectionRef.current;
    if (!root || typeof window === 'undefined') return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion) return;

    const initCtx = gsap.context(() => {
      if (hasRevealedRef.current) return;

      const curvePath = root.querySelector('.stat-curve-path');
      if (curvePath && typeof curvePath.getTotalLength === 'function') {
        const length = curvePath.getTotalLength();
        gsap.set(curvePath, {
          strokeDasharray: length,
          strokeDashoffset: length,
        });
      }

      gsap.set('.stat-curve-area', { opacity: 0 });
      gsap.set('.stat-curve-dot', {
        opacity: 0,
        scale: 0.5,
        transformOrigin: 'center',
      });
      gsap.set('.stat-bar-col', { scaleY: 0 });
    }, sectionRef);

    return () => {
      initCtx.revert();
      metricsCtxRef.current?.revert();
      metricsCtxRef.current = null;
    };
  }, []);

  // Synchronized count-up, SVG growth curve draw, and bar rise triggered by SectionScrollReveal
  const handleGridReveal = useCallback(({ reducedMotion } = {}) => {
    if (reducedMotion || hasRevealedRef.current) return;
    const root = sectionRef.current;
    if (!root) return;

    hasRevealedRef.current = true;
    metricsCtxRef.current?.revert();

    metricsCtxRef.current = gsap.context(() => {
      const tl = gsap.timeline();

      gsap.utils.toArray('.stat-counter-value').forEach((el) => {
        const target = Number(el.dataset.target) || 0;
        const suffix = el.dataset.suffix || '';
        const padZero = el.dataset.pad === 'true';
        const tracker = { val: 0 };

        tl.to(
          tracker,
          {
            val: target,
            duration: 1.25,
            ease: 'power2.out',
            onUpdate: () => {
              el.textContent = formatStatNumber(tracker.val, {
                suffix,
                padZero,
              });
            },
          },
          0.1
        );
      });

      const curvePath = root.querySelector('.stat-curve-path');
      if (curvePath && typeof curvePath.getTotalLength === 'function') {
        const length = curvePath.getTotalLength();
        tl.fromTo(
          curvePath,
          { strokeDasharray: length, strokeDashoffset: length },
          { strokeDashoffset: 0, duration: 1.15, ease: 'power2.out' },
          0.15
        );
      }

      tl.fromTo(
        '.stat-curve-area',
        { opacity: 0 },
        { opacity: 1, duration: 0.85, ease: 'power2.out' },
        0.3
      );

      tl.fromTo(
        '.stat-curve-dot',
        { opacity: 0, scale: 0.5, transformOrigin: 'center' },
        {
          opacity: 1,
          scale: 1,
          duration: 0.5,
          stagger: 0.09,
          ease: 'back.out(1.15)',
          clearProps: 'transform',
        },
        0.35
      );

      tl.fromTo(
        '.stat-bar-col',
        { scaleY: 0 },
        {
          scaleY: 1,
          duration: 0.65,
          stagger: 0.08,
          ease: 'power2.out',
          clearProps: 'transform',
        },
        0.2
      );
    }, sectionRef);
  }, []);

  const handleGridReset = useCallback(() => {
    const root = sectionRef.current;
    if (!root || !hasRevealedRef.current) return;

    hasRevealedRef.current = false;
    metricsCtxRef.current?.revert();
    metricsCtxRef.current = null;

    const curvePath = root.querySelector('.stat-curve-path');
    if (curvePath && typeof curvePath.getTotalLength === 'function') {
      const length = curvePath.getTotalLength();
      gsap.set(curvePath, {
        strokeDasharray: length,
        strokeDashoffset: length,
      });
    }

    gsap.set(root.querySelectorAll('.stat-curve-area'), { opacity: 0 });
    gsap.set(root.querySelectorAll('.stat-curve-dot'), {
      opacity: 0,
      scale: 0.5,
      transformOrigin: 'center',
    });
    gsap.set(root.querySelectorAll('.stat-bar-col'), { scaleY: 0 });

    root.querySelectorAll('.stat-counter-value').forEach((el) => {
      const suffix = el.dataset.suffix || '';
      const padZero = el.dataset.pad === 'true';
      el.textContent = formatStatNumber(0, { suffix, padZero });
    });
  }, []);

  return (
    <section
      id="stats"
      ref={sectionRef}
      className="relative overflow-x-clip bg-[var(--color-bg-page)] pt-24 text-[var(--color-text-primary)] sm:pt-32"
    >
      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        {/* Centered Header */}
        <SectionScrollReveal
          as="header"
          animateChildren
          y={18}
          duration={0.58}
          stagger={0.085}
          start="top 86%"
          className="mx-auto mb-12 flex max-w-3xl flex-col items-center space-y-4 text-center lg:mb-14"
        >
          <div data-reveal="pop-badge" className="inline-flex items-center gap-3">
            <span
              aria-hidden="true"
              className="h-px w-8 bg-gradient-to-r from-transparent to-[#b6f04a]/70 rtl:bg-gradient-to-l"
            />
            <span className="h-2 w-2 rounded-full bg-[#b6f04a] shadow-[0_0_10px_rgba(182,240,74,0.9)]" />
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#b6f04a] rtl:font-sans rtl:text-xs rtl:tracking-normal">
              {content.eyebrow}
            </span>
            <span
              aria-hidden="true"
              className="h-px w-8 bg-gradient-to-l from-transparent to-[#b6f04a]/70 rtl:bg-gradient-to-r"
            />
          </div>

          <h2 className="text-3xl font-black leading-[1.12] tracking-tight text-white rtl:leading-[1.28] rtl:tracking-normal sm:text-5xl">
            {content.heading}{' '}
            <span className="text-[var(--color-primary-text)]">
              {content.headingAccent}
            </span>
          </h2>
        </SectionScrollReveal>

        {/* Mirrored Asymmetric Bento Grid (8+4 over 4+8) */}
        <SectionScrollReveal
          selector=".stat-bento-card"
          preset="fade-up"
          y={20}
          duration={0.6}
          stagger={0.085}
          start="top 84%"
          onReveal={handleGridReveal}
          onReset={handleGridReset}
          className="stats-bento-grid grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-12"
        >
          {/* CARD 1: Projects Shipped (Wide — 8 cols) */}
          <StatBentoCard
            topGlow
            className="md:col-span-2 lg:col-span-8"
            innerClassName="gap-6 sm:flex-row sm:items-end sm:justify-between"
          >
            <div className="relative z-10 flex flex-col justify-between space-y-5">
              <div className="space-y-2">
                <span
                  dir="ltr"
                  data-target={projects.value}
                  data-suffix={projects.suffix}
                  data-pad={String(projects.padZero)}
                  className={`stat-counter-value inline-block text-5xl font-black leading-none tracking-tight sm:text-6xl ${
                    projects.accentValue ? 'text-[#b6f04a]' : 'text-white'
                  }`}
                >
                  {formatStatNumber(projects.value, projects)}
                </span>

                <h3 className="text-xl font-bold text-white sm:text-2xl">
                  {projects.title}
                </h3>

                <p className="text-sm text-[var(--color-text-muted)]">
                  {projects.subtitle}
                </p>
              </div>

              <SectionScrollReveal
                as="ul"
                selector="li"
                preset="pop-badge"
                y={10}
                duration={0.55}
                stagger={0.06}
                delay={0.14}
                start="top 90%"
                className="flex flex-wrap gap-2 pt-1"
              >
                {projects.tags.map((tag) => (
                  <li
                    key={tag}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-3 py-1 text-xs font-medium text-zinc-200"
                  >
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full bg-[#b6f04a]"
                    />
                    <span>{tag}</span>
                  </li>
                ))}
              </SectionScrollReveal>
            </div>

            <div className="relative z-10 flex justify-end sm:shrink-0">
              <GrowthCurveVisual />
            </div>
          </StatBentoCard>

          {/* CARD 2: Live Product Users (Compact — 4 cols) */}
          <StatBentoCard topGlow className="md:col-span-1 lg:col-span-4">
            <div className="relative z-10 space-y-2">
              <span
                dir="ltr"
                data-target={users.value}
                data-suffix={users.suffix}
                data-pad={String(users.padZero)}
                className={`stat-counter-value inline-block text-5xl font-black leading-none tracking-tight sm:text-6xl ${
                  users.accentValue ? 'text-[#b6f04a]' : 'text-white'
                }`}
              >
                {formatStatNumber(users.value, users)}
              </span>

              <h3 className="text-xl font-bold text-white sm:text-2xl">
                {users.title}
              </h3>
            </div>

            <div className="relative z-10">
              <AscendingBarsVisual />
            </div>
          </StatBentoCard>

          {/* CARD 3: Years of Craft (Compact — 4 cols) */}
          <StatBentoCard className="md:col-span-1 lg:col-span-4">
            <div className="relative z-10 space-y-4">
              <div className="space-y-2">
                <span
                  dir="ltr"
                  data-target={years.value}
                  data-suffix={years.suffix}
                  data-pad={String(years.padZero)}
                  className={`stat-counter-value inline-block text-5xl font-black leading-none tracking-tight sm:text-6xl ${
                    years.accentValue ? 'text-[#b6f04a]' : 'text-white'
                  }`}
                >
                  {formatStatNumber(years.value, years)}
                </span>

                <h3 className="text-xl font-bold text-white sm:text-2xl">
                  {years.title}
                </h3>
              </div>

              <SectionScrollReveal
                preset="pop-badge"
                y={10}
                duration={0.55}
                delay={0.16}
                start="top 90%"
              >
                <span className="inline-flex items-center gap-2 rounded-full border border-[#b6f04a]/30 bg-[#b6f04a]/10 px-3.5 py-1.5 text-xs font-semibold text-zinc-100">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#b6f04a] shadow-[0_0_8px_rgba(182,240,74,0.9)]" />
                  <span>{years.badge}</span>
                </span>
              </SectionScrollReveal>
            </div>

            <p className="relative z-10 mt-7 text-xs font-medium text-[var(--color-text-muted)]">
              {years.footnote}
            </p>
          </StatBentoCard>

          {/* CARD 4: Client Satisfaction & On-Time Delivery (Wide — 8 cols) */}
          <StatBentoCard
            className="md:col-span-2 lg:col-span-8"
            innerClassName="relative gap-6 sm:flex-row sm:items-end sm:justify-between"
          >
            {/* Top-End Neon Action Circle */}
            <Link
              href={satisfaction.ctaHref}
              aria-label={satisfaction.ctaLabel}
              className="group/cta absolute end-6 top-6 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-[#b6f04a] text-[#0a0c0a] shadow-[0_0_26px_-2px_rgba(182,240,74,0.85)] transition-all duration-200 hover:scale-110 hover:bg-[#c8f76c] active:scale-95"
            >
              <ArrowUpRight className="h-5 w-5 transition-transform duration-200 group-hover/cta:translate-x-0.5 group-hover/cta:-translate-y-0.5 rtl:-scale-x-100 rtl:group-hover/cta:-translate-x-0.5" />
            </Link>

            <div className="relative z-10 flex flex-col justify-between space-y-5 pe-14 sm:pe-0">
              <div className="space-y-2.5">
                <span
                  dir="ltr"
                  data-target={satisfaction.value}
                  data-suffix={satisfaction.suffix}
                  data-pad={String(satisfaction.padZero)}
                  className={`stat-counter-value inline-block text-5xl font-black leading-none tracking-tight sm:text-6xl ${
                    satisfaction.accentValue ? 'text-[#b6f04a]' : 'text-white'
                  }`}
                >
                  {formatStatNumber(satisfaction.value, satisfaction)}
                </span>

                <h3 className="whitespace-pre-line text-xl font-bold leading-snug text-white sm:text-2xl">
                  {satisfaction.title}
                </h3>
              </div>

              <SectionScrollReveal
                preset="pop-badge"
                y={10}
                duration={0.55}
                delay={0.16}
                start="top 90%"
              >
                <span className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-zinc-200">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#b6f04a] opacity-75" />
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#b6f04a]" />
                  </span>
                  <span>{satisfaction.badge}</span>
                </span>
              </SectionScrollReveal>
            </div>

            <SectionScrollReveal
              selector=".stat-node-card"
              preset="pop-badge"
              y={12}
              duration={0.55}
              stagger={0.08}
              delay={0.2}
              start="top 90%"
              className="relative z-10"
            >
              <NetworkReviewsVisual />
            </SectionScrollReveal>
          </StatBentoCard>
        </SectionScrollReveal>
      </div>
    </section>
  );
}
