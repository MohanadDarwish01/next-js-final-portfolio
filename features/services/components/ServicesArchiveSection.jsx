'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import {
    ArrowRight,
    Check,
    Code2,
    Gauge,
    Layers,
    Palette,
    RotateCcw,
    Sparkles,
} from 'lucide-react';
import { useArchiveParams } from '@/components/archive/useArchiveParams';
import { ArchiveFilterDock } from '@/components/archive/ArchiveFilterDock';

const ICON_MAP = {
    code: Code2,
    palette: Palette,
    sparkles: Sparkles,
    gauge: Gauge,
    layers: Layers,
};

export function ServicesArchiveSection({
    eyebrow,
    heading,
    searchPlaceholder,
    categories = [],
    items = [],
    isRtl = false,
}) {
    const {
        getParam,
        updateParams,
        resetParams,
        filterBarRef,
        resultsRef,
    } = useArchiveParams();

    const category = getParam('category', 'all');
    const search = getParam('q', '');

    const categoryCounts = useMemo(() => {
        const counts = { all: items.length };
        items.forEach((item) => {
            if (item.category) {
                counts[item.category] = (counts[item.category] || 0) + 1;
            }
        });
        return counts;
    }, [items]);

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        return items.filter((item) => {
            if (category !== 'all' && item.category !== category) return false;
            if (q) {
                const hay = `${item.title} ${item.summary} ${(item.tags ?? []).join(' ')} ${(item.deliverables ?? []).join(' ')}`.toLowerCase();
                if (!hay.includes(q)) return false;
            }
            return true;
        });
    }, [items, category, search]);

    const hasActiveFilters = category !== 'all' || search.trim() !== '';

    return (
        <section className="relative z-10 mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8">
            {/* Header */}
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
                <div className="flex flex-col items-start gap-2">
                    <div className="flex items-center gap-3">
                        <span className="h-px w-8 bg-[#b6f04a]/60" />
                        <span className="font-mono text-xs font-semibold tracking-[0.18em] text-[#b6f04a] uppercase rtl:font-sans rtl:tracking-normal">
                            {eyebrow}
                        </span>
                    </div>
                    <h2 className="text-3xl font-black tracking-tight text-white sm:text-5xl rtl:leading-[1.25]">
                        {heading}
                    </h2>
                </div>

                <div className="flex items-center gap-3">
                    {hasActiveFilters && (
                        <button
                            type="button"
                            onClick={resetParams}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-zinc-300 transition-colors hover:border-[#b6f04a]/40 hover:text-[#b6f04a]"
                        >
                            <RotateCcw className="h-3.5 w-3.5" />
                            {isRtl ? 'إعادة ضبط' : 'Reset'}
                        </button>
                    )}
                    <span className="font-mono text-xs text-zinc-400 tabular-nums">
                        {isRtl
                            ? `عرض ${filtered.length} من ${items.length}`
                            : `Showing ${filtered.length} of ${items.length}`}
                    </span>
                </div>
            </div>

            {/* Reusable Sticky Filter Dock */}
            <ArchiveFilterDock
                filterBarRef={filterBarRef}
                search={search}
                onSearchChange={(q) => updateParams({ q })}
                searchPlaceholder={searchPlaceholder}
                categories={categories}
                activeCategory={category}
                onCategoryChange={(cat) =>
                    updateParams({ category: cat }, { shouldScroll: true })
                }
                categoryCounts={categoryCounts}
                isRtl={isRtl}
            />

            {/* Services Grid */}
            <div ref={resultsRef} className="relative z-10">
                {filtered.length > 0 ? (
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {filtered.map((service) => {
                            const Icon = ICON_MAP[service.icon] || Code2;
                            return (
                                <article
                                    key={service.slug}
                                    className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-[#101410]/90 p-6 transition-all duration-300 hover:border-[#b6f04a]/50 hover:shadow-[0_16px_40px_-20px_rgba(182,240,74,0.3)]"
                                >
                                    <div>
                                        <div className="flex items-center justify-between gap-3">
                                            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#b6f04a]/30 bg-[#b6f04a]/10 text-[#b6f04a]">
                                                <Icon className="h-5 w-5" />
                                            </div>
                                            <span className="font-mono text-[11px] text-zinc-500">
                                                {service.timeline}
                                            </span>
                                        </div>

                                        <h3 className="mt-4 text-lg font-bold text-white group-hover:text-[#b6f04a]">
                                            {service.title}
                                        </h3>
                                        <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                                            {service.summary}
                                        </p>

                                        {Array.isArray(service.deliverables) && (
                                            <ul className="mt-4 space-y-2 border-t border-white/10 pt-4">
                                                {service.deliverables.slice(0, 4).map((d) => (
                                                    <li
                                                        key={d}
                                                        className="flex items-start gap-2 text-xs text-zinc-300"
                                                    >
                                                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#b6f04a]" />
                                                        <span>{d}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        )}
                                    </div>

                                    <div className="mt-6 flex items-center justify-between gap-3 border-t border-white/10 pt-4">
                                        <div className="flex flex-wrap gap-1.5">
                                            {(service.tags ?? []).slice(0, 2).map((tag) => (
                                                <span
                                                    key={tag}
                                                    className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[10px] text-zinc-300"
                                                >
                                                    {tag}
                                                </span>
                                            ))}
                                        </div>

                                        <Link
                                            href={`/contact?service=${encodeURIComponent(service.slug)}`}
                                            className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[#b6f04a] hover:underline"
                                        >
                                            {isRtl ? 'اطلب الخدمة' : 'Start'}
                                            <ArrowRight className="h-3.5 w-3.5 rtl:-scale-x-100" />
                                        </Link>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-white/10 bg-[#101410]/60 py-16 text-center">
                        <p className="text-sm text-zinc-400">
                            {isRtl
                                ? 'لا توجد خدمات مطابقة لبحثك.'
                                : 'No services match your filters.'}
                        </p>
                        {hasActiveFilters && (
                            <button
                                type="button"
                                onClick={resetParams}
                                className="cursor-pointer rounded-full bg-[#b6f04a] px-4 py-1.5 text-xs font-bold text-[#0a0c0a]"
                            >
                                {isRtl ? 'عرض كل الخدمات' : 'Show all services'}
                            </button>
                        )}
                    </div>
                )}
            </div>
        </section>
    );
}

export default ServicesArchiveSection;
