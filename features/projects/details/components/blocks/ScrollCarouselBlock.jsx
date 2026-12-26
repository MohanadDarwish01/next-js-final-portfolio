'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const ASPECT_MAP = {
    '16/9': 'aspect-video',
    '4/3': 'aspect-[4/3]',
    '3/4': 'aspect-[3/4]',
    square: 'aspect-square',
    wide: 'aspect-[16/10]',
};

const WIDTH_MAP = {
    sm: 'w-[260px] sm:w-[300px]',
    md: 'w-[300px] sm:w-[400px] lg:w-[460px]',
    lg: 'w-[320px] sm:w-[520px] lg:w-[620px]',
};

export function ScrollCarouselBlock({ ui = {}, content = {}, isRtl = false }) {
    const {
        aspectRatio = '16/9',
        cardWidth = 'md',     // 'sm' | 'md' | 'lg'
        showFadeMasks = true,
        showProgressBar = true,
        showArrows = true,
        showCaptions = true,
        showCounter = true,
    } = ui;

    const { eyebrow, heading, description, items = [] } = content;

    const trackRef = useRef(null);
    const dragState = useRef({
        isDown: false,
        startX: 0,
        startScrollLeft: 0,
        hasDragged: false,
    });

    const [isDragging, setIsDragging] = useState(false);
    const [progress, setProgress] = useState(0);
    const [canPrev, setCanPrev] = useState(false);
    const [canNext, setCanNext] = useState(true);

    const aspectClass = ASPECT_MAP[aspectRatio] || ASPECT_MAP['16/9'];
    const widthClass = WIDTH_MAP[cardWidth] || WIDTH_MAP.md;

    const updateScrollState = useCallback(() => {
        const el = trackRef.current;
        if (!el) return;

        const maxScroll = el.scrollWidth - el.clientWidth;
        if (maxScroll <= 1) {
            setProgress(100);
            setCanPrev(false);
            setCanNext(false);
            return;
        }

        // Normalize scrollLeft for RTL (browsers vary between negative and positive RTL scrollLeft)
        const current = Math.abs(el.scrollLeft);
        const pct = Math.min(100, Math.max(0, (current / maxScroll) * 100));

        setProgress(pct);
        setCanPrev(current > 4);
        setCanNext(current < maxScroll - 4);
    }, []);

    useEffect(() => {
        updateScrollState();
        window.addEventListener('resize', updateScrollState);
        return () => window.removeEventListener('resize', updateScrollState);
    }, [items.length, updateScrollState]);

    if (!Array.isArray(items) || items.length === 0) return null;

    const handlePointerDown = (e) => {
        const el = trackRef.current;
        if (!el) return;
        dragState.current = {
            isDown: true,
            startX: e.clientX,
            startScrollLeft: el.scrollLeft,
            hasDragged: false,
        };
        setIsDragging(true);
    };

    const handlePointerMove = (e) => {
        const el = trackRef.current;
        if (!el || !dragState.current.isDown) return;

        const deltaX = e.clientX - dragState.current.startX;
        if (Math.abs(deltaX) > 4) {
            dragState.current.hasDragged = true;
        }
        el.scrollLeft = dragState.current.startScrollLeft - deltaX;
    };

    const endDrag = () => {
        dragState.current.isDown = false;
        setIsDragging(false);
    };

    const scrollByStep = (direction) => {
        const el = trackRef.current;
        if (!el) return;
        const step = Math.round(el.clientWidth * 0.75);
        // Flip horizontal scroll delta in RTL
        const signedStep = isRtl ? -direction * step : direction * step;
        el.scrollBy({ left: signedStep, behavior: 'smooth' });
    };

    return (
        <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
            {/* Header Row */}
            {(eyebrow || heading || description || showArrows) && (
                <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div className="max-w-2xl">
                        {eyebrow && (
                            <p className="font-mono text-xs font-semibold tracking-[0.18em] text-[#b6f04a] uppercase rtl:font-sans rtl:tracking-normal">
                                {eyebrow}
                            </p>
                        )}
                        {heading && (
                            <h2 className="mt-2 text-2xl font-black tracking-tight text-white sm:text-4xl">
                                {heading}
                            </h2>
                        )}
                        {description && (
                            <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                                {description}
                            </p>
                        )}
                    </div>

                    {showArrows && (
                        <div className="flex shrink-0 items-center gap-2">
                            <button
                                type="button"
                                onClick={() => scrollByStep(-1)}
                                disabled={!canPrev}
                                aria-label={isRtl ? 'السابق' : 'Scroll previous'}
                                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-[#101410] text-zinc-200 transition-colors hover:border-[#b6f04a]/50 hover:text-[#b6f04a] disabled:cursor-not-allowed disabled:opacity-35"
                            >
                                <ChevronLeft className="h-4 w-4 rtl:-scale-x-100" />
                            </button>
                            <button
                                type="button"
                                onClick={() => scrollByStep(1)}
                                disabled={!canNext}
                                aria-label={isRtl ? 'التالي' : 'Scroll next'}
                                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-[#101410] text-zinc-200 transition-colors hover:border-[#b6f04a]/50 hover:text-[#b6f04a] disabled:cursor-not-allowed disabled:opacity-35"
                            >
                                <ChevronRight className="h-4 w-4 rtl:-scale-x-100" />
                            </button>
                        </div>
                    )}
                </div>
            )}

            {/* Carousel Wrapper with Edge-Fade Masks */}
            <div className="relative">
                {showFadeMasks && (
                    <>
                        <div
                            className={`pointer-events-none absolute inset-y-0 start-0 z-10 w-10 bg-gradient-to-e from-[#0a0c0a] to-transparent transition-opacity duration-300 sm:w-20 ${canPrev ? 'opacity-100' : 'opacity-0'
                                }`}
                        />
                        <div
                            className={`pointer-events-none absolute inset-y-0 end-0 z-10 w-10 bg-gradient-to-s from-[#0a0c0a] to-transparent transition-opacity duration-300 sm:w-20 ${canNext ? 'opacity-100' : 'opacity-0'
                                }`}
                        />
                    </>
                )}

                {/* Draggable Scroll Strip */}
                <div
                    ref={trackRef}
                    onScroll={updateScrollState}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={endDrag}
                    onPointerLeave={endDrag}
                    onPointerCancel={endDrag}
                    className={`flex gap-4 overflow-x-auto pb-2 select-none [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${isDragging
                            ? 'cursor-grabbing snap-none'
                            : 'cursor-grab snap-x snap-mandatory scroll-smooth'
                        }`}
                >
                    {items.map((item, idx) => (
                        <figure
                            key={`${item.src}-${idx}`}
                            onDragStart={(e) => e.preventDefault()}
                            className={`group shrink-0 snap-start overflow-hidden rounded-2xl border border-white/10 bg-[#101410] transition-colors hover:border-[#b6f04a]/40 ${widthClass}`}
                        >
                            <div className={`relative w-full overflow-hidden ${aspectClass}`}>
                                <Image
                                    src={item.src}
                                    alt={item.alt || item.title || `Slide ${idx + 1}`}
                                    fill
                                    draggable={false}
                                    className="pointer-events-none object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                                />
                                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0a0c0a]/80 via-transparent to-transparent" />
                                {item.badge && (
                                    <span className="pointer-events-none absolute top-3 start-3 rounded-full border border-white/15 bg-[#0a0c0a]/80 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#b6f04a] backdrop-blur-md">
                                        {item.badge}
                                    </span>
                                )}
                            </div>

                            {showCaptions && (item.title || item.caption) && (
                                <figcaption className="p-4">
                                    {item.title && (
                                        <p className="text-sm font-bold text-white">
                                            {item.title}
                                        </p>
                                    )}
                                    {item.caption && (
                                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-zinc-400">
                                            {item.caption}
                                        </p>
                                    )}
                                </figcaption>
                            )}
                        </figure>
                    ))}
                </div>
            </div>

            {/* Subtle Lime Scroll Progress Bar */}
            {showProgressBar && (
                <div className="mt-5 flex items-center gap-4">
                    <div className="relative h-1 flex-1 overflow-hidden rounded-full bg-white/10">
                        <div
                            className="h-full rounded-full bg-[#b6f04a] shadow-[0_0_12px_rgba(182,240,74,0.6)] transition-[width] duration-100"
                            style={{ width: `${Math.max(8, progress)}%` }}
                        />
                    </div>
                    {showCounter && (
                        <span className="shrink-0 font-mono text-[11px] text-zinc-400 tabular-nums">
                            {Math.round(progress)}%
                        </span>
                    )}
                </div>
            )}
        </section>
    );
}

export default ScrollCarouselBlock;
