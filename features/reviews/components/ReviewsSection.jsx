'use client';

import Image from 'next/image';
import { motion, useAnimationFrame, useMotionValue } from 'framer-motion';
import { Star } from 'lucide-react';
import { useRef, useState } from 'react';
import SectionScrollReveal from '@/components/common/SectionScrollReveal';
import { ReviewCard } from './ReviewCard';
import { reviewsMock } from '../mocks/reviews.mock';
import SectionHeader from '@/components/ui/SectionHeader';

export function ReviewsSection({ data = null, isRtl = false }) {
    const content = data ?? (isRtl ? reviewsMock.ar : reviewsMock.en);
    const items = content?.items ?? [];
    const [isPaused, setIsPaused] = useState(false);

    const trackRef = useRef(null);
    const x = useMotionValue(0);

    // Speed in pixels per second (adjust higher for faster, lower for slower)
    const speed = 55;

    useAnimationFrame((_, delta) => {
        if (isPaused || !trackRef.current) return;

        const halfWidth = trackRef.current.scrollWidth / 2;
        if (!halfWidth) return;

        const move = (speed * delta) / 1000;
        let nextX = x.get() + (isRtl ? move : -move);

        if (!isRtl && nextX <= -halfWidth) {
            nextX += halfWidth;
        } else if (isRtl && nextX >= 0) {
            nextX -= halfWidth;
        }

        x.set(nextX);
    });

    if (!items.length) return null;

    const avgRating = (
        items.reduce((sum, item) => sum + (Number(item.rating) || 5), 0) /
        items.length
    ).toFixed(1);

    return (
        <section
            dir={isRtl ? 'rtl' : 'ltr'}
            className="relative overflow-hidden bg-[#0b0d0a] py-20 sm:py-28"
        >
            {/* Background grid overlay */}
            <div
                dir="ltr"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-0 [mask-image:radial-gradient(ellipse_at_center,black_35%,transparent_82%)] [-webkit-mask-image:radial-gradient(ellipse_at_center,black_35%,transparent_82%)]"
            >
                <div
                    className="h-full w-full"
                    style={{
                        backgroundImage:
                            'linear-gradient(to right, rgba(169, 245, 66, 0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(169, 245, 66, 0.045) 1px, transparent 1px)',
                        backgroundSize: '64px 64px',
                    }}
                />
            </div>



            {/* Header */}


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
                    eyebrow={content.badge}
                    heading={content.heading}
                    subtitle={content.subtitle}
                    layout="center"
                />

                {/* Compact Trust Summary Strip */}
                <div className="-mt-6 inline-flex flex-wrap items-center justify-center gap-3 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 backdrop-blur-sm">
                    <div className="flex -space-x-2 rtl:space-x-reverse">
                        {items.slice(0, 4).map((client) => (
                            <div
                                key={client.id}
                                className="relative h-7 w-7 overflow-hidden rounded-full border-2 border-[#0b0d0a] bg-zinc-900"
                            >
                                <Image
                                    src={client.avatar}
                                    alt={client.name}
                                    fill
                                    sizes="28px"
                                    className="object-cover"
                                />
                            </div>
                        ))}
                    </div>

                    <span className="h-4 w-px bg-white/10" aria-hidden="true" />

                    <div className="flex items-center gap-1.5">
                        <Star className="h-3.5 w-3.5 fill-[#a9f542] text-[#a9f542]" />
                        <span className="font-mono text-xs font-bold text-white tabular-nums">
                            {avgRating}
                        </span>
                        <span className="text-xs text-zinc-400">
                            {isRtl
                                ? `من ${items.length} عملاء`
                                : `from ${items.length} reviews`}
                        </span>
                    </div>
                </div>

            </SectionScrollReveal>




            {/* Smooth Framer Motion Marquee (freezes in place on hover) */}
            <div
                dir="ltr"
                onMouseEnter={() => setIsPaused(true)}
                onMouseLeave={() => setIsPaused(false)}
                className="relative z-10 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)] [-webkit-mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]"
            >
                <motion.div
                    ref={trackRef}
                    style={{ x }}
                    className="flex w-max items-stretch py-3 will-change-transform"
                >
                    {/* Track A */}
                    {items.map((item) => (
                        <div
                            key={`track-a-${item.id}`}
                            dir={isRtl ? 'rtl' : 'ltr'}
                            className="flex shrink-0 pr-6"
                        >
                            <ReviewCard item={item} isRtl={isRtl} />
                        </div>
                    ))}

                    {/* Track B (seamless clone) */}
                    {items.map((item) => (
                        <div
                            key={`track-b-${item.id}`}
                            dir={isRtl ? 'rtl' : 'ltr'}
                            aria-hidden="true"
                            className="flex shrink-0 pr-6"
                        >
                            <ReviewCard item={item} isRtl={isRtl} />
                        </div>
                    ))}
                </motion.div>
            </div>
        </section>
    );
}

export default ReviewsSection;
