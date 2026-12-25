'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
    ArrowLeft,
    ArrowRight,
    Check,
    Code2,
    Gauge,
    Layers,
    Palette,
    Pause,
    Play,
    Sparkles,
} from 'lucide-react';
import SectionHeader from '@/components/ui/SectionHeader';

const AUTO_PLAY_MS = 4500;

const ICON_MAP = {
    code: Code2,
    palette: Palette,
    sparkles: Sparkles,
    gauge: Gauge,
    layers: Layers,
};

export function FeaturedServicesSwiper({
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
        <section className="relative overflow-x-clip py-10 sm:py-12">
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

                {/* 3D Fanned Coverflow Stage */}
                <div
                    className="relative mx-auto flex max-w-6xl items-center justify-center lg:min-h-[455px]"
                    onMouseEnter={() => setIsHovered(true)}
                    onMouseLeave={() => setIsHovered(false)}
                >
                    {slides.map((service, index) => {
                        const offset = getRelativeOffset(index);
                        const absOffset = Math.abs(offset);
                        if (absOffset > 2) return null;

                        const isCenter = offset === 0;
                        const xPercent = offset * (absOffset === 1 ? 74 : 122);
                        const scale = isCenter ? 1 : absOffset === 1 ? 0.85 : 0.72;
                        const rotate = offset * (isRtl ? -5 : 5);
                        const opacity = isCenter ? 1 : absOffset === 1 ? 0.65 : 0.25;
                        const zIndex = 30 - absOffset * 10;
                        const Icon = ICON_MAP[service.icon] || Code2;

                        return (
                            <motion.div
                                key={service.slug}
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
                                    ? 'relative w-full max-w-[390px] cursor-grab active:cursor-grabbing lg:absolute'
                                    : 'hidden cursor-pointer select-none lg:absolute lg:block lg:w-full lg:max-w-[340px]'
                                    }`}
                            >
                                <article
                                    className={`relative flex flex-col rounded-2xl border p-5 backdrop-blur-xl transition-colors ${isCenter
                                        ? 'border-[#b6f04a]/45 bg-[#101410]/95 shadow-[0_24px_70px_-24px_rgba(0,0,0,0.9),0_0_40px_-18px_rgba(182,240,74,0.35)]'
                                        : 'border-white/10 bg-[#101410]/75 hover:border-white/25'
                                        }`}
                                >
                                    {/* Lime Corner Brackets */}
                                    {isCenter && (
                                        <>
                                            <span className="pointer-events-none absolute -start-px -top-px h-4 w-4 rounded-ss-2xl border-s-2 border-t-2 border-[#b6f04a]" />
                                            <span className="pointer-events-none absolute -end-px -top-px h-4 w-4 rounded-se-2xl border-e-2 border-t-2 border-[#b6f04a]" />
                                            <span className="pointer-events-none absolute -start-px -bottom-px h-4 w-4 rounded-es-2xl border-s-2 border-b-2 border-[#b6f04a]" />
                                            <span className="pointer-events-none absolute -end-px -bottom-px h-4 w-4 rounded-ee-2xl border-e-2 border-b-2 border-[#b6f04a]" />
                                        </>
                                    )}

                                    {/* Top Row */}
                                    <div className="mb-4 flex items-center justify-between gap-2 border-b border-white/10 pb-3">
                                        <span className="font-mono text-[11px] text-zinc-400 tabular-nums">
                                            <strong className={isCenter ? 'text-[#b6f04a]' : 'text-zinc-300'}>
                                                {String(index + 1).padStart(2, '0')}
                                            </strong>{' '}
                      // {String(total).padStart(2, '0')}
                                            {isCenter && service.badge && (
                                                <> • {service.badge}</>
                                            )}
                                        </span>

                                        {isCenter && (
                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setIsPlaying((p) => !p);
                                                }}
                                                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#b6f04a]/35 bg-[#b6f04a]/10 px-2.5 py-0.5 font-mono text-[10px] font-medium text-[#b6f04a] transition-colors hover:bg-[#b6f04a]/20"
                                            >
                                                {isPlaying && !isHovered ? (
                                                    <Pause className="h-2.5 w-2.5" />
                                                ) : (
                                                    <Play className="h-2.5 w-2.5" />
                                                )}
                                                {isPlaying
                                                    ? isHovered
                                                        ? isRtl ? 'متوقف' : 'Paused'
                                                        : isRtl ? 'تلقائي • إيقاف' : 'Auto-Playing • Pause'
                                                    : isRtl ? 'تشغيل' : 'Play'}
                                            </button>
                                        )}
                                    </div>

                                    {/* Icon + Title + Summary */}
                                    <div className="flex items-start gap-3.5">
                                        <div
                                            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${isCenter
                                                ? 'border-[#b6f04a]/40 bg-[#b6f04a]/15 text-[#b6f04a]'
                                                : 'border-white/10 bg-white/[0.04] text-zinc-300'
                                                }`}
                                        >
                                            <Icon className="h-5 w-5" />
                                        </div>
                                        <div className="min-w-0">
                                            <h2 className="text-lg font-bold text-white">
                                                {service.title}
                                            </h2>
                                            <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-zinc-400">
                                                {service.summary}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Tech Tags (Center card) */}
                                    {isCenter && Array.isArray(service.tags) && service.tags.length > 0 && (
                                        <div className="mt-4 flex flex-wrap gap-1.5">
                                            {service.tags.map((tag) => (
                                                <span
                                                    key={tag}
                                                    className="rounded border border-[#b6f04a]/25 bg-[#b6f04a]/[0.06] px-2 py-0.5 font-mono text-[10px] text-[#b6f04a]"
                                                >
                                                    {tag}
                                                </span>
                                            ))}
                                        </div>
                                    )}

                                    {/* Key Deliverables */}
                                    {Array.isArray(service.deliverables) && service.deliverables.length > 0 && (
                                        <div className="mt-4 border-t border-white/10 pt-3.5">
                                            {!isCenter && (
                                                <p className="mb-2 text-[11px] font-semibold text-zinc-300">
                                                    {isRtl ? 'المخرجات الرئيسية' : 'Key Deliverables'}
                                                </p>
                                            )}
                                            <ul className="space-y-2">
                                                {service.deliverables.slice(0, 5).map((item) => (
                                                    <li
                                                        key={item}
                                                        className="flex items-start gap-2 text-xs text-zinc-300"
                                                    >
                                                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#b6f04a]" />
                                                        <span className="line-clamp-1">{item}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}

                                    {/* CTA on Active Card */}
                                    {isCenter && (
                                        <Link
                                            href={`/contact?service=${encodeURIComponent(service.slug)}`}
                                            className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#b6f04a] px-4 text-xs font-bold text-[#0a0c0a] shadow-[0_0_24px_-6px_rgba(182,240,74,0.7)] transition-transform hover:scale-[1.01] hover:bg-[#c5f567]"
                                        >
                                            {isRtl ? 'ابدأ هذه الخدمة' : 'Start This Service'}
                                            <ArrowRight className="h-4 w-4 rtl:-scale-x-100" />
                                        </Link>
                                    )}
                                </article>
                            </motion.div>
                        );
                    })}
                </div>

                {/* Navigation Controls */}
                <div className="relative z-40 mt-6 flex items-center justify-center gap-4 sm:gap-6">
                    <button
                        type="button"
                        onClick={goPrev}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.03] px-3.5 py-1.5 font-mono text-[11px] font-medium text-zinc-300 transition-colors hover:border-[#b6f04a]/50 hover:text-[#b6f04a]"
                    >
                        {isRtl ? <ArrowRight className="h-3.5 w-3.5" /> : <ArrowLeft className="h-3.5 w-3.5" />}
                        {isRtl ? 'السابق' : 'PREV'}
                    </button>

                    <div className="hidden items-center gap-1.5 sm:flex">
                        {slides.map((_, i) => (
                            <button
                                key={i}
                                type="button"
                                onClick={() => goTo(i)}
                                aria-label={`Go to service ${i + 1}`}
                                className={`h-1.5 cursor-pointer rounded-full transition-all ${i === active ? 'w-4 bg-[#b6f04a]' : 'w-1.5 bg-white/20 hover:bg-white/40'
                                    }`}
                            />
                        ))}
                    </div>

                    {/* Circular Progress Ring */}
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
                                        strokeDashoffset: isPlaying && !isHovered ? 0 : circumference * 0.25,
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
                        {isRtl ? <ArrowLeft className="h-3.5 w-3.5" /> : <ArrowRight className="h-3.5 w-3.5" />}
                    </button>
                </div>

                {/* Bottom KPI Strip */}
                {Array.isArray(kpis) && kpis.length > 0 && (
                    <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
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

export default FeaturedServicesSwiper;
