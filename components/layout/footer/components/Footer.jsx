'use client';

import SectionScrollReveal from '@/components/common/SectionScrollReveal';
import { useFooterContent } from '../hooks/useFooterContent';
import FooterBrandBlock from './FooterBrandBlock';
import FooterNavColumns from './FooterNavColumns';
import FooterContactBlock from './FooterContactBlock';
import FooterBottomBar from './FooterBottomBar';

export default function Footer({
  initialData = null,
  initialLang = null,
}) {
  const { content } = useFooterContent(initialData, initialLang);

  return (
    <footer className="relative overflow-x-clip bg-[var(--color-bg-page)] pt-12 text-[var(--color-text-primary)]">
      {/* Large Top-Rounded Dark Container */}
      <SectionScrollReveal
        preset="fade-up"
        y={18}
        scale={1}
        duration={0.6}
        start="top 94%"
      >
        <div className="relative z-10 rounded-t-[2.75rem] border-t border-white/[0.07] bg-[#121412]/95 pt-16 pb-9 shadow-[0_-24px_70px_-30px_rgba(0,0,0,0.9)] backdrop-blur-xl sm:rounded-t-[3.5rem] sm:pt-20">
          <div className="relative z-10 mx-auto max-w-7xl px-6 sm:px-10 lg:px-14">
            <SectionScrollReveal
              animateChildren
              preset="fade-up"
              y={16}
              duration={0.55}
              stagger={0.085}
              delay={0.06}
              start="top 95%"
              className="grid grid-cols-1 gap-12 md:grid-cols-3 md:gap-8 lg:gap-16"
            >
              {/* Column 1: Signature Logo, Bio & Hire Me CTA */}
              <FooterBrandBlock content={content} />

              {/* Column 2: Quick Links */}
              <div className="md:mx-auto">
                <FooterNavColumns
                  title={content.quickLinksTitle}
                  links={content.quickLinks}
                />
              </div>

              {/* Column 3: Contact Info & Social Circles */}
              <div className="md:ms-auto">
                <FooterContactBlock content={content} />
              </div>
            </SectionScrollReveal>

            <SectionScrollReveal
              preset="fade-up"
              y={12}
              duration={0.5}
              delay={0.14}
              start="top 98%"
            >
              <FooterBottomBar copyright={content.copyright} />
            </SectionScrollReveal>
          </div>
        </div>
      </SectionScrollReveal>
    </footer>
  );
}
