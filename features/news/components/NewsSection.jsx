'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import SectionScrollReveal from '@/components/common/SectionScrollReveal';
import { useNewsDeck } from '../hooks/useNewsDeck';
import NewsCardStack from './NewsCardStack';
import NewsReaderModal from './NewsReaderModal';

export default function NewsSection({
  initialData = null,
  initialLang = null,
}) {
  const {
    isRtl,
    content,
    activeCategory,
    selectCategory,
    filteredItems,
    activeIndex,
    total,
    goNext,
    goPrev,
    readingItem,
    setReadingItem,
  } = useNewsDeck(initialData, initialLang);

  const progressRatio = total > 0 ? (activeIndex + 1) / total : 0;

  return (
    <section
      id="news"
      className="relative overflow-x-clip bg-[var(--color-bg-page)] pt-24 text-[var(--color-text-primary)] sm:pt-32"
    >
      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-12 lg:gap-10">
          {/* START COLUMN: Editorial Copy, Category Pills & Deck Controls */}
          <SectionScrollReveal
            animateChildren
            preset="fade-up"
            y={18}
            duration={0.58}
            stagger={0.08}
            start="top 84%"
            className="space-y-7 text-start lg:col-span-6"
          >
            {/* Editorial Eyebrow: hairline + glowing dot + uppercase pulse + hairline */}
            <div data-reveal="pop-badge" className="inline-flex items-center gap-3">
              <span
                aria-hidden="true"
                className="h-px w-6 bg-gradient-to-r from-transparent to-[#b6f04a]/70 rtl:bg-gradient-to-l"
              />
              <span className="h-2 w-2 rounded-full bg-[#b6f04a] shadow-[0_0_10px_rgba(182,240,74,0.9)]" />
              <span className="font-mono text-[11px] font-semibold tracking-[0.2em] text-[#b6f04a] rtl:font-sans rtl:text-xs rtl:tracking-normal">
                {content.eyebrow}
              </span>
              <span
                aria-hidden="true"
                className="h-px w-8 bg-gradient-to-l from-transparent to-[#b6f04a]/50 rtl:bg-gradient-to-r"
              />
            </div>

            {/* Stacked Two-Tone Display Headline */}
            <h2 className="text-4xl font-black leading-[1.06] tracking-tight text-white rtl:leading-[1.24] rtl:tracking-normal sm:text-5xl lg:text-[3.5rem]">
              <span className="block">{content.heading}</span>
              <span className="block text-[var(--color-primary-text)]">
                {content.headingAccent}
              </span>
            </h2>

            {/* Subtitle */}
            <p className="max-w-lg text-sm leading-relaxed text-[var(--color-text-muted)] sm:text-base">
              {content.subtitle}
            </p>

            {/* Category Filter Pills */}
            <div
              data-reveal="pop-badge"
              role="tablist"
              aria-label="News categories"
              className="flex flex-wrap items-center gap-2.5 pt-1"
            >
              {content.categories.map((cat) => {
                const isSelected = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => selectCategory(cat.id)}
                    className={cn(
                      'inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-all duration-200',
                      isSelected
                        ? 'border-[#b6f04a] bg-[#b6f04a] text-[#0a0c0a] shadow-[0_0_24px_-4px_rgba(182,240,74,0.75)]'
                        : 'border-white/12 bg-white/[0.03] text-zinc-300 hover:border-white/25 hover:bg-white/[0.06] hover:text-white'
                    )}
                  >
                    {!isSelected && (
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-white/30"
                      />
                    )}
                    <span>{cat.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Divider + Progress Track + Navigation Arrows */}
            <div className="max-w-lg border-t border-white/10 pt-6">
              <div className="flex items-center gap-4">
                {/* Counter */}
                <div
                  dir="ltr"
                  className="flex shrink-0 items-baseline gap-1 font-mono text-sm font-bold"
                >
                  <span className="text-base text-[#b6f04a]">
                    {String(total > 0 ? activeIndex + 1 : 0).padStart(2, '0')}
                  </span>
                  <span className="text-white/30">/</span>
                  <span className="text-xs text-zinc-500">
                    {String(total).padStart(2, '0')}
                  </span>
                </div>

                {/* Progress Track with Glowing Lime Tip */}
                <div className="relative h-[2px] flex-1 rounded-full bg-white/15">
                  <div
                    className="relative h-full rounded-full bg-[#b6f04a] transition-all duration-300 ease-out"
                    style={{ width: `${progressRatio * 100}%` }}
                  >
                    <span
                      aria-hidden="true"
                      className="absolute -end-1.5 top-1/2 h-1.5 w-4 -translate-y-1/2 rounded-full bg-[#b6f04a] shadow-[0_0_14px_2px_rgba(182,240,74,0.9)]"
                    />
                  </div>
                </div>

                {/* Circular Prev / Next Controls */}
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={goPrev}
                    disabled={total <= 1}
                    aria-label={isRtl ? 'البطاقة السابقة' : 'Previous card'}
                    className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-white transition-all duration-200 hover:border-[#b6f04a] hover:bg-[#b6f04a] hover:text-[#0a0c0a] active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft className="h-4 w-4 rtl:rotate-180" />
                  </button>

                  <button
                    type="button"
                    onClick={goNext}
                    disabled={total <= 1}
                    aria-label={isRtl ? 'البطاقة التالية' : 'Next card'}
                    className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-white transition-all duration-200 hover:border-[#b6f04a] hover:bg-[#b6f04a] hover:text-[#0a0c0a] active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronRight className="h-4 w-4 rtl:rotate-180" />
                  </button>
                </div>
              </div>

              {/* Subtle Interaction Hint */}
              <p className="mt-3 text-xs text-zinc-500">
                {content.dragHint} • {total} {content.itemsSuffix}
              </p>
            </div>
          </SectionScrollReveal>

          {/* END COLUMN: Interactive Fanned 3D Card Stack */}
          <SectionScrollReveal
            preset="slide-end"
            x={18}
            y={14}
            duration={0.62}
            delay={0.08}
            start="top 84%"
            className="lg:col-span-6"
          >
            {filteredItems.length > 0 ? (
              <NewsCardStack
                items={filteredItems}
                activeIndex={activeIndex}
                isRtl={isRtl}
                readMoreLabel={content.readMoreLabel}
                onNext={goNext}
                onPrev={goPrev}
                onRead={setReadingItem}
              />
            ) : (
              <div className="rounded-3xl border border-white/10 bg-[var(--color-bg-card)] p-12 text-center text-sm text-[var(--color-text-muted)]">
                {content.emptyLabel}
              </div>
            )}
          </SectionScrollReveal>
        </div>
      </div>

      {/* Quick-Reader Modal triggered by READ STORY */}
      <NewsReaderModal
        item={readingItem}
        onClose={() => setReadingItem(null)}
        keyTakeawaysLabel={content.keyTakeawaysLabel}
        externalLinkLabel={content.externalLinkLabel}
      />
    </section>
  );
}
