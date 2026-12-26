'use client';

import { Suspense } from 'react';
import { projectsMock } from '../data/projects.mock';
import { FeaturedProjectsSwiper } from './FeaturedProjectsSwiper';
import { ProjectsArchiveSection } from './ProjectsArchiveSection';

export function ProjectsPage({ data = null, isRtl = false }) {
    const fallback = isRtl ? projectsMock.ar : projectsMock.en;
    const content = data ?? fallback;

    return (
        <main
            dir={isRtl ? 'rtl' : 'ltr'}
            className="relative min-h-screen overflow-x-clip bg-[#0a0c0a] pt-16 text-white"
        >

            {/* Signature 64px lime grid */}
            <div
                dir="ltr"
                aria-hidden="true"
                className="pointer-events-none fixed inset-0 z-0 [mask-image:radial-gradient(ellipse_at_center,black_35%,transparent_88%)] [-webkit-mask-image:radial-gradient(ellipse_at_center,black_35%,transparent_88%)]"
            >
                <div
                    className="h-full w-full"
                    style={{
                        backgroundImage:
                            'linear-gradient(to right, rgba(182, 240, 74, 0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(182, 240, 74, 0.045) 1px, transparent 1px)',
                        backgroundSize: '64px 64px',
                    }}
                />
            </div>

            <FeaturedProjectsSwiper
                eyebrow={content.featuredEyebrow || content.eyebrow || fallback.featuredEyebrow}
                heading={content.featuredHeading || content.heading || fallback.featuredHeading}
                subtitle={content.featuredSubtitle || fallback.featuredSubtitle}
                items={content.items ?? fallback.items}
                kpis={content.kpis ?? fallback.kpis}
                isRtl={isRtl}
            />

            <Suspense fallback={null}>
                <ProjectsArchiveSection
                    eyebrow={content.archiveEyebrow || fallback.archiveEyebrow}
                    heading={content.archiveHeading || fallback.archiveHeading}
                    searchPlaceholder={content.searchPlaceholder || fallback.searchPlaceholder}
                    categories={content.categories ?? fallback.categories}
                    items={content.items ?? fallback.items}
                    isRtl={isRtl}
                />
            </Suspense>
        </main>
    );
}

export default ProjectsPage;
