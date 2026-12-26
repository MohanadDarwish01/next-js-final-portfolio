'use client';

import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { projectsMock } from '../data/projects.mock';
import PortfolioSwiper from './PortfolioSwiper';
import SectionHeader from '@/components/ui/SectionHeader';

export function HomeProjectsSection({ data = null, isRtl = false }) {
    const fallback = isRtl ? projectsMock.ar : projectsMock.en;
    const content = data ?? fallback;

    const eyebrow =
        content?.featuredEyebrow ||
        content?.eyebrow ||
        fallback.featuredEyebrow ||
        fallback.eyebrow;
    const heading =
        content?.featuredHeading ||
        content?.heading ||
        fallback.featuredHeading ||
        fallback.heading;

    // Show featured items first, falling back to first 6 projects
    const items = Array.isArray(content?.items) ? content.items : fallback.items;
    const homeProjects = items.filter((i) => i.featured).length
        ? items.filter((i) => i.featured)
        : items.slice(0, 6);

    return (
        <section
            id="projects"
            dir={isRtl ? 'rtl' : 'ltr'}
            className="relative overflow-hidden bg-[#0a0c0a] py-20 sm:py-24"
        >
            <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="mb-10 flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <SectionHeader
                            eyebrow={eyebrow}
                            heading={heading}
                            theme="lime"
                            layout="start"
                            className="mb-8 lg:mb-10"
                        />
                    </div>

                    <Link
                        href="/projects"
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#b6f04a]/40 bg-[#b6f04a]/10 px-4 py-2 text-xs font-semibold text-[#b6f04a] transition-colors hover:bg-[#b6f04a] hover:text-[#0a0c0a]"
                    >
                        {isRtl ? 'عرض كل المشاريع' : 'View All Projects'}
                        <ArrowUpRight className="h-3.5 w-3.5 rtl:-scale-x-100" />
                    </Link>
                </div>

                {/* Reused Swiper */}
                <PortfolioSwiper items={homeProjects} lang={isRtl ? 'ar' : 'en'} />
            </div>
        </section>
    );
}

export default HomeProjectsSection;
