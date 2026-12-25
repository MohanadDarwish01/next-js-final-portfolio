'use client';

import Link from 'next/link';
import SectionScrollReveal from '@/components/common/SectionScrollReveal';
import Button from '@/components/ui/Button';
import { AboutPortraitCard } from './AboutPortraitCard';
import { ArrowRight, Download } from 'lucide-react';

export function AboutHeroSection({
    portrait,
    badge,
    heading,
    bio,
    primaryCta,
    secondaryCta,
    isRtl = false,
}) {
    return (
        <SectionScrollReveal
            as="section"
            animateChildren
            stagger={0.1}
            start="top 88%"
            className="grid grid-cols-1 border-b border-white/10 lg:grid-cols-12"
        >
            <div
                data-reveal="slide-start"
                className="flex flex-col justify-center gap-7 px-6 py-16 sm:px-12 lg:col-span-7 lg:border-e lg:border-white/10"
            >
                <div className="inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-4 py-1.5 font-mono text-[11px] font-medium uppercase tracking-widest text-zinc-200 rtl:font-sans rtl:tracking-normal">
                    <span className="h-2 w-2 rounded-full bg-[#a9f542] shadow-[0_0_8px_#a9f542]" />
                    {badge}
                </div>

                <h1 className="text-4xl font-bold leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-[54px]">
                    {heading}
                </h1>

                <p className="max-w-xl text-base leading-relaxed text-zinc-400">
                    {bio}
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                    <Button asChild variant="primary" size="lg">
                        <Link href={primaryCta.href}>
                            {primaryCta.label}
                            <ArrowRight
                                className={`h-4 w-4 transition-transform duration-200 group-hover:translate-x-1 ${isRtl ? 'rotate-180 group-hover:-translate-x-1' : ''
                                    }`}
                            />
                        </Link>
                    </Button>

                    <Button asChild variant="glass" size="lg">
                        <Link href={secondaryCta.href}>
                            <Download className="h-4 w-4 transition-transform duration-200 group-hover:scale-110" />
                            {secondaryCta.label}
                        </Link>
                    </Button>
                </div>
            </div>

            <div
                data-reveal="slide-end"
                data-reveal-delay="0.1"
                className="flex items-center justify-center px-6 py-12 sm:px-12 lg:col-span-5"
            >
                <AboutPortraitCard portrait={portrait} />
            </div>
        </SectionScrollReveal>
    );
}


export default AboutHeroSection;