'use client';

import SectionScrollReveal from '@/components/common/SectionScrollReveal';
import { AboutTimelineItem } from './AboutTimelineItem';

export function AboutExperienceSection({ title, items }) {
    return (
        <div className="px-6 py-12 sm:px-12 lg:col-span-6 lg:border-e lg:border-white/10">
            <h2 className="mb-8 font-mono text-xs font-medium uppercase tracking-widest text-zinc-400 rtl:font-sans rtl:text-sm rtl:tracking-normal">
                {title}
            </h2>

            <SectionScrollReveal
                animateChildren
                preset="slide-start"
                stagger={0.1}
                start="top 86%"
            >
                {items.map((item) => (
                    <AboutTimelineItem key={item.id} item={item} />
                ))}
            </SectionScrollReveal>
        </div>
    );
}
