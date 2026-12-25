'use client';

import { Suspense } from 'react';
import { servicesMock } from '../services/services.mock';
import { FeaturedServicesSwiper } from './FeaturedServicesSwiper';
import { ServicesArchiveSection } from './ServicesArchiveSection';

export function ServicesPage({ data = null, isRtl = false }) {
    const content = data ?? (isRtl ? servicesMock.ar : servicesMock.en);

    return (
        <main
            dir={isRtl ? 'rtl' : 'ltr'}
            className="relative min-h-screen overflow-x-clip bg-[#0a0c0a] pt-16 text-white"
        >
            {/* Signature 64px lime architectural grid */}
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

            <FeaturedServicesSwiper
                eyebrow={content.featuredEyebrow}
                heading={content.featuredHeading}
                subtitle={content.featuredSubtitle}
                items={content.items}
                kpis={content.kpis}
                isRtl={isRtl}
            />

            <Suspense fallback={null}>
                <ServicesArchiveSection
                    eyebrow={content.archiveEyebrow}
                    heading={content.archiveHeading}
                    searchPlaceholder={content.searchPlaceholder}
                    categories={content.categories}
                    items={content.items}
                    isRtl={isRtl}
                />
            </Suspense>
        </main>
    );
}

export default ServicesPage;
