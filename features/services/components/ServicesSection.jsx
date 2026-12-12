'use client';

import Link from 'next/link';
import { ArrowUpRight, Layers } from 'lucide-react';
import SectionScrollReveal from '@/components/common/SectionScrollReveal';
import CenteredCarousel from '@/components/common/CenteredCarousel';
import { useServicesContent } from '../hooks/useServicesContent';
import ServiceCard from './ServiceCard';

export default function ServicesSection({
  initialData = null,
  initialLang = null,
}) {
  const { lang, content } = useServicesContent(initialData, initialLang);

  return (
    <section
      id="services"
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

        {/* Shared Centered ServicesSwiper */}
        <SectionScrollReveal
          preset="fade-up"
          y={20}
          duration={0.62}
          delay={0.06}
          start="top 86%"
        >
          <CenteredCarousel
            items={content.items}
            lang={lang}
            ctaLabel={content.ctaLabel}
            renderItem={(service, { index, isActive, goToSlide }) => (
              <ServiceCard
                service={service}
                index={index}
                isActive={isActive}
                onSelect={goToSlide}
                ctaLabel={content.ctaLabel}
                href={content.ctaHref}
              />
            )}
          />
        </SectionScrollReveal>

        {/* Bottom CTA Banner */}
        {content.bottomBanner && (
          <SectionScrollReveal
            preset="fade-up"
            y={18}
            duration={0.58}
            start="top 90%"
          >
            <div className="group relative mt-12 flex flex-col items-start justify-between gap-6 overflow-hidden rounded-[1.75rem] border border-white/10 bg-[#101410]/90 p-5 backdrop-blur-xl transition-colors duration-300 hover:border-[#b6f04a]/35 sm:flex-row sm:items-center sm:px-7 sm:py-6">
              <div className="flex items-center gap-4 text-start">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#b6f04a]/35 bg-[#b6f04a]/10 text-[#b6f04a] transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-6">
                  <Layers className="h-5 w-5" />
                </div>

                <div className="space-y-1">
                  <h3 className="text-base font-bold text-white sm:text-lg">
                    {content.bottomBanner.title}
                  </h3>
                  {content.bottomBanner.subtitle && (
                    <p className="text-xs text-[var(--color-text-muted)] sm:text-sm">
                      {content.bottomBanner.subtitle}
                    </p>
                  )}
                </div>
              </div>

              <Link
                href={content.bottomBanner.href}
                className="group/btn inline-flex shrink-0 items-center gap-2 rounded-full border border-[#b6f04a]/55 bg-[#b6f04a]/[0.06] px-5 py-2.5 font-mono text-xs font-bold tracking-[0.08em] text-[#b6f04a] transition-all duration-200 hover:bg-[#b6f04a] hover:text-[#0a0c0a] hover:shadow-[0_0_24px_-4px_rgba(182,240,74,0.75)] rtl:font-sans rtl:tracking-normal"
              >
                <span>{content.bottomBanner.ctaLabel}</span>
                <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 rtl:-scale-x-100 rtl:group-hover/btn:-translate-x-0.5" />
              </Link>
            </div>
          </SectionScrollReveal>
        )}
      </div>
    </section>
  );
}
