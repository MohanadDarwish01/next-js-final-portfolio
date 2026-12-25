'use client';

import { useAboutContent } from '../hooks/useAboutContent';
import { aboutMock } from '../mocks/about.mock';
import { AboutTrustStrip } from './AboutTrustStrip';
import { AboutStatsRow } from './AboutStatsRow';
import { AboutExperienceSection } from './AboutExperienceSection';
import { AboutSkillsMatrix } from './AboutSkillsMatrix';
import { AboutHeroSection } from './AboutHeroSection';

export function AboutPage({ initialData = null, initialLang = 'en' }) {
    const content = useAboutContent(initialLang, initialData);
    const locale = content?.locale || initialLang;
    const data = content?.data ?? initialData ?? aboutMock[locale] ?? aboutMock.en;
    const isRtl = locale === 'ar';

    if (!data) return null;

    return (
        <div
            dir={isRtl ? 'rtl' : 'ltr'}
            className="relative min-h-screen overflow-hidden bg-[#0b0d0a] text-white pt-12 md:pt-20"
        >
            {/* Background grid overlay */}
            <div
                dir="ltr"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-0 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_80%)] [-webkit-mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_80%)]"
            >
                <div
                    className="h-full w-full"
                    style={{
                        backgroundImage:
                            'linear-gradient(to right, rgba(182, 240, 74, 0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(182, 240, 74, 0.05) 1px, transparent 1px)',
                        backgroundSize: '64px 64px',
                    }}
                />
            </div>

            {/* Main Content */}
            <div className="relative z-10 mx-auto max-w-7xl ">
                <AboutHeroSection
                    badge={data.badge}
                    heading={data.heading}
                    bio={data.bio}
                    primaryCta={data.primaryCta}
                    secondaryCta={data.secondaryCta}
                    portrait={data.portrait}
                    isRtl={isRtl}
                />

                <AboutTrustStrip trustStrip={data.trustStrip} />

                <AboutStatsRow stats={data.stats} />

                <section className="grid grid-cols-1 lg:grid-cols-12">
                    <AboutExperienceSection
                        title={data.experienceTitle}
                        items={data.experience}
                    />
                    <AboutSkillsMatrix
                        title={data.skillsTitle}
                        skills={data.skills}
                    />
                </section>
            </div>
        </div>
    );
}

export default AboutPage;
