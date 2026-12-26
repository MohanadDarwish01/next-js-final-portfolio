'use client';

import { useState } from 'react';
import {
    BadgeCheck,
    ChevronLeft,
    ChevronRight,
    Quote,
    Star,
} from 'lucide-react';

function getInitials(name = '') {
    return name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() || '')
        .join('') || 'C';
}

function RatingStars({ rating = 5, max = 5, centered = false }) {
    const safeRating = Math.max(0, Math.min(max, Number(rating) || 0));

    return (
        <div
            className={`flex items-center gap-1 ${centered ? 'justify-center' : ''}`}
            aria-label={`${safeRating} out of ${max} stars`}
        >
            {Array.from({ length: max }).map((_, i) => (
                <Star
                    key={i}
                    className={`h-4 w-4 transition-colors ${i < safeRating
                            ? 'fill-[#A8FF35] text-[#A8FF35]'
                            : 'text-zinc-700'
                        }`}
                />
            ))}
        </div>
    );
}

function TestimonialCard({
    item,
    showRating = true,
    showAvatar = true,
    showBadge = true,
    isCentered = false,
    variant = 'spotlight', // 'spotlight' | 'grid'
}) {
    if (!item?.quote) return null;

    const {
        quote,
        author,
        role,
        company,
        avatar,
        rating = 5,
        verified = false,
        date,
        source,
    } = item;

    const isSpotlight = variant === 'spotlight';

    return (
        <figure
            className={`group relative flex h-full flex-col justify-between overflow-hidden rounded-3xl border border-white/10 bg-[#101410]/90 transition-all duration-300 hover:border-[#A8FF35]/40 ${isSpotlight ? 'p-7 sm:p-12' : 'p-6 sm:p-7'
                } ${isCentered ? 'text-center' : ''}`}
        >
            {/* Subtle lime ambient glow */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -end-24 h-56 w-56 rounded-full bg-[#A8FF35]/[0.06] blur-3xl transition-opacity duration-300 group-hover:opacity-100"
            />

            <div className="relative z-10">
                <div
                    className={`mb-5 flex items-center justify-between gap-3 ${isCentered ? 'flex-col' : ''
                        }`}
                >
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-[#A8FF35]/25 bg-[#A8FF35]/10 text-[#A8FF35]">
                        <Quote className="h-5 w-5" />
                    </span>

                    {showRating && (
                        <RatingStars rating={rating} centered={isCentered} />
                    )}
                </div>

                <blockquote
                    className={`font-medium leading-relaxed text-white ${isSpotlight
                            ? 'text-lg sm:text-2xl sm:leading-[1.55]'
                            : 'text-sm leading-7 text-zinc-100 sm:text-base'
                        }`}
                >
                    “{quote}”
                </blockquote>
            </div>

            <figcaption
                className={`relative z-10 mt-8 flex items-center gap-3.5 border-t border-white/10 pt-5 ${isCentered ? 'flex-col justify-center' : 'justify-between'
                    }`}
            >
                <div
                    className={`flex items-center gap-3.5 ${isCentered ? 'flex-col' : ''
                        }`}
                >
                    {showAvatar && (
                        <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full border border-white/15 bg-[#080A08]">
                            {avatar ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                    src={avatar}
                                    alt={author || 'Client'}
                                    className="h-full w-full object-cover"
                                />
                            ) : (
                                <span className="flex h-full w-full items-center justify-center font-mono text-xs font-bold text-[#A8FF35]">
                                    {getInitials(author)}
                                </span>
                            )}
                        </div>
                    )}

                    <div className="min-w-0">
                        <div
                            className={`flex items-center gap-1.5 ${isCentered ? 'justify-center' : ''
                                }`}
                        >
                            <span className="truncate text-sm font-bold text-white">
                                {author}
                            </span>
                            {showBadge && verified && (
                                <BadgeCheck className="h-4 w-4 shrink-0 text-[#A8FF35]" />
                            )}
                        </div>
                        {(role || company) && (
                            <p className="mt-0.5 truncate text-xs text-zinc-400">
                                {[role, company].filter(Boolean).join(' · ')}
                            </p>
                        )}
                    </div>
                </div>

                {(source || date) && (
                    <div
                        className={`flex shrink-0 flex-col font-mono text-[10px] text-zinc-500 ${isCentered ? 'items-center' : 'items-end'
                            }`}
                    >
                        {source && (
                            <span className="rounded-full border border-white/10 bg-[#080A08] px-2.5 py-0.5 text-zinc-400">
                                {source}
                            </span>
                        )}
                        {date && <span className="mt-1">{date}</span>}
                    </div>
                )}
            </figcaption>
        </figure>
    );
}

export function TestimonialBlock({ ui = {}, content = {}, isRtl = false }) {
    const {
        layout = 'auto', // 'auto' | 'spotlight' | 'grid' | 'carousel'
        columns = 2,     // 2 | 3 (used in 'grid' mode)
        align = 'left',  // 'left' | 'center'
        showRating = true,
        showAvatar = true,
        showBadge = true,
    } = ui;

    const { eyebrow, heading, description } = content;

    // Normalize single-object or array `items` into one consistent list
    const items = Array.isArray(content.items) && content.items.length > 0
        ? content.items.filter((i) => i?.quote)
        : content.quote
            ? [content]
            : [];

    const [activeIndex, setActiveIndex] = useState(0);

    if (items.length === 0) return null;

    const resolvedLayout =
        layout === 'auto'
            ? items.length === 1
                ? 'spotlight'
                : 'grid'
            : layout;

    const isCentered = align === 'center';
    const gridColsClass =
        columns === 3 && items.length >= 3
            ? 'md:grid-cols-2 lg:grid-cols-3'
            : 'md:grid-cols-2';

    const prevSlide = () =>
        setActiveIndex((i) => (i - 1 + items.length) % items.length);
    const nextSlide = () =>
        setActiveIndex((i) => (i + 1) % items.length);

    return (
        <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
            {/* Optional Section Header */}
            {(eyebrow || heading || description || (resolvedLayout === 'carousel' && items.length > 1)) && (
                <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div className="max-w-2xl">
                        {eyebrow && (
                            <p className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold tracking-[0.16em] text-[#A8FF35] uppercase rtl:font-sans rtl:tracking-normal">
                                <span className="h-1.5 w-1.5 rounded-full bg-[#A8FF35]" />
                                <span>{eyebrow}</span>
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

                    {resolvedLayout === 'carousel' && items.length > 1 && (
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={prevSlide}
                                aria-label={isRtl ? 'السابق' : 'Previous testimonial'}
                                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-[#101410] text-zinc-200 transition-colors hover:border-[#A8FF35]/50 hover:text-[#A8FF35]"
                            >
                                <ChevronLeft className="h-4 w-4 rtl:-scale-x-100" />
                            </button>
                            <button
                                type="button"
                                onClick={nextSlide}
                                aria-label={isRtl ? 'التالي' : 'Next testimonial'}
                                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-[#101410] text-zinc-200 transition-colors hover:border-[#A8FF35]/50 hover:text-[#A8FF35]"
                            >
                                <ChevronRight className="h-4 w-4 rtl:-scale-x-100" />
                            </button>
                        </div>
                    )}
                </div>
            )}

            {/* Spotlight / Single */}
            {resolvedLayout === 'spotlight' && (
                <TestimonialCard
                    item={items[0]}
                    showRating={showRating}
                    showAvatar={showAvatar}
                    showBadge={showBadge}
                    isCentered={isCentered}
                    variant="spotlight"
                />
            )}

            {/* Multi-card Grid */}
            {resolvedLayout === 'grid' && (
                <div className={`grid grid-cols-1 gap-5 ${gridColsClass}`}>
                    {items.map((item, idx) => (
                        <TestimonialCard
                            key={item.id || `${item.author}-${idx}`}
                            item={item}
                            showRating={showRating}
                            showAvatar={showAvatar}
                            showBadge={showBadge}
                            isCentered={isCentered}
                            variant="grid"
                        />
                    ))}
                </div>
            )}

            {/* Carousel */}
            {resolvedLayout === 'carousel' && (
                <div>
                    <TestimonialCard
                        item={items[activeIndex]}
                        showRating={showRating}
                        showAvatar={showAvatar}
                        showBadge={showBadge}
                        isCentered={isCentered}
                        variant="spotlight"
                    />

                    {items.length > 1 && (
                        <div className="mt-5 flex items-center justify-center gap-2">
                            {items.map((_, idx) => (
                                <button
                                    key={idx}
                                    type="button"
                                    onClick={() => setActiveIndex(idx)}
                                    aria-label={`Go to testimonial ${idx + 1}`}
                                    className={`h-1.5 cursor-pointer rounded-full transition-all ${idx === activeIndex
                                            ? 'w-6 bg-[#A8FF35]'
                                            : 'w-1.5 bg-zinc-700 hover:bg-zinc-500'
                                        }`}
                                />
                            ))}
                        </div>
                    )}
                </div>
            )}
        </section>
    );
}

export default TestimonialBlock;
