'use client';

import SectionHeader from '@/components/ui/SectionHeader';
import { useStatsContent } from '../hooks/useStatsContent';
import { StatBentoCard } from './StatBentoCard';
import SectionScrollReveal from '@/components/common/SectionScrollReveal';

export function StatsSection({ initialData = null, initialLang = 'en' }) {
  const { data, locale } = useStatsContent(initialLang, initialData);
  const isRtl = locale === 'ar';

  return (
    <section
      dir={isRtl ? 'rtl' : 'ltr'}
      className="relative overflow-hidden bg-[#0b0d0a] py-24 text-white"
    >
      {/* Subtle dark grid background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-30 [background-image:linear-gradient(to_right,rgba(255,255,255,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.06)_1px,transparent_1px)] [background-size:64px_64px] [mask-image:radial-gradient(ellipse_at_center,black_45%,transparent_85%)]"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-6">

        <SectionScrollReveal
          as="header"
          animateChildren
          y={18}
          duration={0.58}
          stagger={0.085}
          start="top 86%"
          className="mx-auto mb-12 flex max-w-3xl flex-col items-center space-y-4 text-center lg:mb-14"
        >
          <SectionHeader
            eyebrow={data.badge}
            heading={data.headingStart}
            headingAccent={data.headingHighlight}
            theme="lime"
            layout="center"
          />
        </SectionScrollReveal>

        <SectionScrollReveal
          preset="fade-up"
          y={18}
          duration={0.58}
          start="top 90%"
        >
          <div className="grid grid-cols-1 backdrop-blur-sm md:grid-cols-2 lg:grid-cols-4 lg:rtl:divide-x-reverse">
            {data.items.map((item) => (


              <StatBentoCard key={item.id} item={item} />

            ))}
          </div>
        </SectionScrollReveal>
      </div>
    </section>
  );
}

export default StatsSection;
