'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, BadgeCheck, Pause, Play } from 'lucide-react';
import SectionHeader from '@/components/ui/SectionHeader';

const AUTO_PLAY_MS = 4500;

export function FeaturedProjectsSwiper({
    eyebrow,
    heading,
    subtitle,
    items = [],
    kpis = [],
    isRtl = false,
}) {
    const featured = items.filter((i) => i.featured);
    const slides = featured.length ? featured : items.slice(0, 5);

    const [active, setActive] = useState(0);
    const [isPlaying, setIsPlaying] = useState(true);
    const [isHovered, setIsHovered] = useState(false);

    const total = slides.length;

    useEffect(() => {
        if (!isPlaying || isHovered || total <= 1) return;
        const id = window.setInterval(() => {
            setActive((prev) => (prev + 1) % total);
        }, AUTO_PLAY_MS);
        return () => window.clearInterval(id);
    }, [isPlaying, isHovered, total]);

    if (!total) return null;

    const goTo = (index) => {
        if (index === active) return;
        setActive(index);
    };

    const goPrev = () => setActive((prev) => (prev - 1 + total) % total);
    const goNext = () => setActive((prev) => (prev + 1) % total);

    const getRelativeOffset = (index) => {
        let diff = index - active;
        if (diff > total / 2) diff -= total;
        if (diff < -total / 2) diff += total;
        return diff;
    };

    const radius = 21;
    const circumference = 2 * Math.PI * radius;

    return (
        <section className="relative overflow-x-clip py-8 sm:py-10">
            <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <SectionHeader
                    eyebrow={eyebrow}
                    heading={heading}
                    subtitle={subtitle}
                    theme="lime"
                    layout="center"
                    className="mb-8 lg:mb-10"
                />

                {/* Deck Stage: natural height on mobile, stacked fan deck on lg+ */}
                <div
                    className="relative mx-auto flex max-w-6xl items-center justify-center lg:min-h-[385px]"
                    onMouseEnter={() => setIsHovered(true)}
                    onMouseLeave={() => setIsHovered(false)}
                >
                    {slides.map((slide, index) => {
                        const offset = getRelativeOffset(index);
                        const absOffset = Math.abs(offset);

                        if (absOffset > 2) return null;

                        const isCenter = offset === 0;
                        const xPercent = offset * (absOffset === 1 ? 56 : 92);
                        const scale = isCenter ? 1 : absOffset === 1 ? 0.86 : 0.74;
                        const rotate = offset * (isRtl ? -4 : 4);
                        const opacity = isCenter ? 1 : absOffset === 1 ? 0.42 : 0.18;
                        const zIndex = 30 - absOffset * 10;

                        return (
                            <motion.div
                                key={slide.slug}
                                initial={false}
                                animate={{
                                    x: `${isRtl ? -xPercent : xPercent}%`,
                                    scale,
                                    rotate,
                                    opacity,
                                    zIndex,
                                }}
                                transition={{
                                    type: 'spring',
                                    stiffness: 220,
                                    damping: 26,
                                    mass: 0.9,
                                }}
                                onClick={!isCenter ? () => goTo(index) : undefined}
                                drag={isCenter ? 'x' : false}
                                dragConstraints={{ left: 0, right: 0 }}
                                dragElastic={0.18}
                                onDragEnd={(_, info) => {
                                    if (!isCenter) return;
                                    if (info.offset.x < -70) isRtl ? goPrev() : goNext();
                                    if (info.offset.x > 70) isRtl ? goNext() : goPrev();
                                }}
                                className={`${isCenter
                                    ? 'relative w-full max-w-[740px] cursor-grab active:cursor-grabbing lg:absolute'
                                    : 'hidden cursor-pointer select-none lg:absolute lg:block lg:w-full lg:max-w-[740px]'
                                    }`}
                            >
                                <article
                                    className={`relative rounded-2xl border p-4 backdrop-blur-xl transition-colors sm:p-6 ${isCenter
                                        ? 'border-[#b6f04a]/45 bg-[#101410]/95 shadow-[0_24px_70px_-24px_rgba(0,0,0,0.9),0_0_36px_-18px_rgba(182,240,74,0.35)]'
                                        : 'border-white/10 bg-[#101410]/70 hover:border-white/25'
                                        }`}
                                >
                                    {/* Lime Corner Brackets on Active Card */}
                                    {isCenter && (
                                        <>
                                            <span className="pointer-events-none absolute -start-px -top-px h-4 w-4 rounded-ss-2xl border-s-2 border-t-2 border-[#b6f04a]" />
                                            <span className="pointer-events-none absolute -end-px -top-px h-4 w-4 rounded-se-2xl border-e-2 border-t-2 border-[#b6f04a]" />
                                            <span className="pointer-events-none absolute -start-px -bottom-px h-4 w-4 rounded-es-2xl border-s-2 border-b-2 border-[#b6f04a]" />
                                            <span className="pointer-events-none absolute -end-px -bottom-px h-4 w-4 rounded-ee-2xl border-e-2 border-b-2 border-[#b6f04a]" />
                                        </>
                                    )}

                                    {/* Top Row */}
                                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
                                        <span className="font-mono text-[11px] text-zinc-400 tabular-nums">
                                            <strong className={isCenter ? 'text-[#b6f04a]' : 'text-zinc-300'}>
                                                {String(index + 1).padStart(2, '0')}
                                            </strong>{' '}
                      // {String(total).padStart(2, '0')}
                                            {isCenter && (
                                                <> • {isRtl ? 'دراسة حالة نشطة' : 'ACTIVE CASE STUDY'}</>
                                            )}
                                        </span>

                                        {isCenter && (
                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setIsPlaying((p) => !p);
                                                }}
                                                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#b6f04a]/35 bg-[#b6f04a]/10 px-2.5 py-0.5 font-mono text-[10px] font-medium text-[#b6f04a] transition-colors hover:bg-[#b6f04a]/20"
                                            >
                                                {isPlaying && !isHovered ? (
                                                    <Pause className="h-2.5 w-2.5" />
                                                ) : (
                                                    <Play className="h-2.5 w-2.5" />
                                                )}
                                                {isPlaying
                                                    ? isHovered
                                                        ? isRtl
                                                            ? 'متوقف مؤقتاً'
                                                            : 'Hover Paused'
                                                        : isRtl
                                                            ? 'تشغيل تلقائي'
                                                            : 'Auto-Playing'
                                                    : isRtl
                                                        ? 'متوقف'
                                                        : 'Paused'}
                                            </button>
                                        )}
                                    </div>

                                    {/* Title & Summary */}
                                    <Link
                                        href={`/projects/${slide.slug}`}
                                        onClick={(e) => !isCenter && e.preventDefault()}
                                        className="group block focus:outline-none"
                                    >
                                        <h2 className="line-clamp-2 text-base font-bold text-white transition-colors group-hover:text-[#b6f04a] sm:line-clamp-1 sm:text-xl">
                                            {slide.title}
                                        </h2>
                                        <p className="mt-1 line-clamp-2 text-xs text-zinc-400 sm:line-clamp-1">
                                            {slide.summary}
                                        </p>
                                    </Link>

                                    {/* Tech Stack Tags */}
                                    {Array.isArray(slide.tags) && slide.tags.length > 0 && (
                                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                                            {slide.tags.slice(0, 6).map((tag) => (
                                                <span
                                                    key={tag}
                                                    className="rounded border border-[#b6f04a]/25 bg-[#b6f04a]/[0.06] px-2 py-0.5 font-mono text-[10px] text-[#b6f04a]"
                                                >
                                                    {tag}
                                                </span>
                                            ))}
                                        </div>
                                    )}

                                    {/* Split Body: Visual + Quote */}
                                    <div className="mt-3.5 grid grid-cols-1 gap-3.5 rounded-xl border border-white/10 bg-black/40 p-3 sm:grid-cols-12">
                                        <div className="sm:col-span-5">
                                            <div className="aspect-[16/10] w-full overflow-hidden rounded-lg border border-white/10 bg-[#0b0d0a] sm:aspect-[16/9]">
                                                {(slide.cover || slide.image || slide.coverImage) && (
                                                    <img
                                                        src={slide.cover || slide.image || slide.coverImage}
                                                        alt={slide.title}
                                                        className="h-full w-full object-cover"
                                                        draggable={false}
                                                    />
                                                )}
                                            </div>
                                        </div>

                                        <div className="flex flex-col justify-between gap-2.5 sm:col-span-7">
                                            {slide.quote ? (
                                                <p className="line-clamp-3 text-xs leading-relaxed text-zinc-200">
                                                    &ldquo;{slide.quote}&rdquo;
                                                </p>
                                            ) : (
                                                <p className="line-clamp-3 text-xs leading-relaxed text-zinc-400">
                                                    {slide.summary}
                                                </p>
                                            )}

                                            <div>
                                                {slide.author && (
                                                    <div className="flex flex-wrap items-center gap-1 text-[11px] text-zinc-400">
                                                        <span className="font-semibold text-white">
                                                            — {slide.author}
                                                        </span>
                                                        <BadgeCheck className="h-3 w-3 shrink-0 text-[#b6f04a]" />
                                                        <span className="truncate">{slide.authorRole}</span>
                                                    </div>
                                                )}

                                                {(() => {
                                                    const metricPills =
                                                        Array.isArray(slide.metrics) && slide.metrics.length > 0
                                                            ? slide.metrics
                                                            : Array.isArray(slide.stats) && slide.stats.length > 0
                                                                ? slide.stats.map((s) =>
                                                                    typeof s === 'string' ? s : `${s.value} ${s.label}`
                                                                )
                                                                : [];

                                                    return metricPills.length > 0 ? (
                                                        <div className="mt-2 flex flex-wrap gap-1.5">
                                                            {metricPills.slice(0, 3).map((m) => (
                                                                <span
                                                                    key={m}
                                                                    className="rounded-full border border-[#b6f04a]/30 bg-[#b6f04a]/10 px-2.5 py-0.5 font-mono text-[10px] font-medium text-[#b6f04a]"
                                                                >
                                                                    {m}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    ) : null;
                                                })()}
                                            </div>
                                        </div>
                                    </div>
                                </article>
                            </motion.div>
                        );
                    })}
                </div>

                {/* Controls with Animated Progress Ring */}
                <div className="relative z-40 mt-6 flex items-center justify-center gap-4 sm:gap-5">
                    <button
                        type="button"
                        onClick={goPrev}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.03] px-3.5 py-1.5 font-mono text-[11px] font-medium text-zinc-300 transition-colors hover:border-[#b6f04a]/50 hover:text-[#b6f04a]"
                    >
                        {isRtl ? (
                            <ArrowRight className="h-3.5 w-3.5" />
                        ) : (
                            <ArrowLeft className="h-3.5 w-3.5" />
                        )}
                        {isRtl ? 'السابق' : 'PREV'}
                    </button>

                    {/* Dots */}
                    <div className="hidden items-center gap-1.5 sm:flex">
                        {slides.map((_, i) => (
                            <button
                                key={i}
                                type="button"
                                onClick={() => goTo(i)}
                                aria-label={`Go to slide ${i + 1}`}
                                className={`h-1.5 cursor-pointer rounded-full transition-all ${i === active
                                    ? 'w-4 bg-[#b6f04a]'
                                    : 'w-1.5 bg-white/20 hover:bg-white/40'
                                    }`}
                            />
                        ))}
                    </div>

                    {/* Circular Auto-Play Progress Ring */}
                    <div className="relative flex h-12 w-12 shrink-0 items-center justify-center">
                        <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 48 48">
                            <circle
                                cx="24"
                                cy="24"
                                r={radius}
                                fill="none"
                                stroke="rgba(255,255,255,0.1)"
                                strokeWidth="2.5"
                            />
                            <AnimatePresence mode="wait">
                                <motion.circle
                                    key={`${active}-${isPlaying}-${isHovered}`}
                                    cx="24"
                                    cy="24"
                                    r={radius}
                                    fill="none"
                                    stroke="#b6f04a"
                                    strokeWidth="2.5"
                                    strokeLinecap="round"
                                    strokeDasharray={circumference}
                                    initial={{ strokeDashoffset: circumference }}
                                    animate={{
                                        strokeDashoffset:
                                            isPlaying && !isHovered ? 0 : circumference * 0.25,
                                    }}
                                    transition={{
                                        duration: isPlaying && !isHovered ? AUTO_PLAY_MS / 1000 : 0.3,
                                        ease: 'linear',
                                    }}
                                />
                            </AnimatePresence>
                        </svg>
                        <span className="font-mono text-xs font-bold text-[#b6f04a] tabular-nums">
                            {String(active + 1).padStart(2, '0')}
                        </span>
                    </div>

                    <button
                        type="button"
                        onClick={goNext}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#b6f04a]/50 bg-[#b6f04a]/10 px-3.5 py-1.5 font-mono text-[11px] font-medium text-[#b6f04a] transition-colors hover:bg-[#b6f04a]/20"
                    >
                        {isRtl ? 'التالي' : 'NEXT'}
                        {isRtl ? (
                            <ArrowLeft className="h-3.5 w-3.5" />
                        ) : (
                            <ArrowRight className="h-3.5 w-3.5" />
                        )}
                    </button>
                </div>

                {/* Compact KPI Strip */}
                {Array.isArray(kpis) && kpis.length > 0 && (
                    <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
                        {kpis.map((kpi) => (
                            <div
                                key={kpi.label}
                                className="flex flex-col items-start gap-1 rounded-xl border border-white/10 bg-[#101410]/80 px-4 py-3 backdrop-blur-sm sm:flex-row sm:items-center sm:gap-3"
                            >
                                <span className="font-mono text-xl font-black text-[#b6f04a] tabular-nums sm:text-2xl">
                                    {kpi.value}
                                </span>
                                <div className="min-w-0">
                                    <p className="truncate text-[11px] font-semibold text-white">
                                        {kpi.label}
                                    </p>
                                    <p className="truncate text-[10px] text-zinc-500">{kpi.sub}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
}

export default FeaturedProjectsSwiper;
