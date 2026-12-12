'use client';

import SectionScrollReveal from '@/components/common/SectionScrollReveal';
import { useAboutContent } from '../hooks/useAboutContent';
import AboutChapterItem from './AboutChapterItem';
import AboutPortraitCard from './AboutPortraitCard';

export default function AboutSection({
  initialData = null,
  initialLang = null,
}) {
  const {
    content,
    portrait,
    cv,
    chapters,
    activeIndex,
    activeChapter,
    setActiveIndex,
  } = useAboutContent(initialData, initialLang);

  return (
    <section
      id="about"
      className="relative overflow-x-clip bg-[var(--color-bg-page)] pt-24 text-[var(--color-text-primary)] sm:pt-32"
    >
      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 items-start gap-14 lg:grid-cols-12 lg:gap-12">
          {/* START COLUMN: Centered Eyebrow + Interactive 3-Chapter Timeline */}
          <div className="lg:col-span-7">
            {/* Editorial Eyebrow: ─── ABOUT ME ─── */}
            <SectionScrollReveal
              preset="pop-badge"
              y={12}
              duration={0.55}
              start="top 86%"
              className="mb-10 flex items-center justify-center gap-3.5 lg:mb-12"
            >
              <span
                aria-hidden="true"
                className="h-px w-8 bg-gradient-to-r from-transparent to-[#b6f04a]/75 rtl:bg-gradient-to-l"
              />
              <span className="font-mono text-xs font-semibold uppercase tracking-[0.26em] text-[#b6f04a] rtl:font-sans rtl:text-sm rtl:tracking-normal">
                {content.eyebrow}
              </span>
              <span
                aria-hidden="true"
                className="h-px w-8 bg-gradient-to-l from-transparent to-[#b6f04a]/75 rtl:bg-gradient-to-r"
              />
            </SectionScrollReveal>

            {/* Interactive Chapter List */}
            <SectionScrollReveal
              selector=".about-chapter-reveal"
              preset="slide-start"
              x={16}
              y={14}
              duration={0.58}
              stagger={0.09}
              start="top 84%"
              className="about-chapters-list space-y-8 sm:space-y-9"
            >
              {chapters.map((chapter, idx) => (
                <div key={chapter.id} className="about-chapter-reveal">
                  <AboutChapterItem
                    chapter={chapter}
                    isActive={idx === activeIndex}
                    distance={Math.abs(idx - activeIndex)}
                    onSelect={() => setActiveIndex(idx)}
                  />
                </div>
              ))}
            </SectionScrollReveal>
          </div>

          {/* END COLUMN: Dark-Glass Portrait Card + Live Chapter & CV Dock */}
          <SectionScrollReveal
            preset="slide-end"
            x={18}
            y={16}
            duration={0.64}
            delay={0.08}
            start="top 84%"
            className="lg:col-span-5"
          >
            <AboutPortraitCard
              portrait={portrait}
              activeChapter={activeChapter}
              availability={content.availability}
              downloadCvLabel={content.downloadCvLabel}
              cv={cv}
            />
          </SectionScrollReveal>
        </div>
      </div>
    </section>
  );
}
