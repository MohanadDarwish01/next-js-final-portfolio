'use client';

import { useMemo } from 'react';
import {
    ArrowUpDown,
    Calendar,
    ChevronLeft,
    ChevronRight,
    Globe,
    LayoutGrid,
    List,
    RotateCcw,
} from 'lucide-react';
import { ProjectCard } from './ProjectCard';
import { SelectInput } from '@/components/ui/FormField';
import SectionHeader from '@/components/ui/SectionHeader';
import { useArchiveParams } from '@/components/archive/useArchiveParams';
import { ArchiveFilterDock } from '@/components/archive/ArchiveFilterDock';

const ITEMS_PER_PAGE = 6;

export function ProjectsArchiveSection({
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

    // Read filters & page from URL
    const category = getParam('category', 'all');
    const search = getParam('q', '');
    const yearFilter = getParam('year', 'all');
    const onlyLive = getParam('live') === '1';
    const sortBy = getParam('sort', 'featured');
    const viewMode = getParam('view') === 'list' ? 'list' : 'grid';
    const rawPage = Number(getParam('page', '1')) || 1;

    const defaults = useMemo(
        () => ({ sort: 'featured', view: 'grid' }),
        []
    );

    const activeFilterCount =
        (category !== 'all' ? 1 : 0) +
        (yearFilter !== 'all' ? 1 : 0) +
        (onlyLive ? 1 : 0) +
        (sortBy !== 'featured' ? 1 : 0);

    const years = useMemo(
        () =>
            Array.from(new Set(items.map((i) => i.year).filter(Boolean)))
                .sort()
                .reverse(),
        [items]
    );

    const categoryCounts = useMemo(() => {
        const counts = { all: items.length };
        items.forEach((item) => {
            if (item.category) {
                counts[item.category] = (counts[item.category] || 0) + 1;
            }
        });
        return counts;
    }, [items]);

    const yearOptions = useMemo(
        () => [
            { value: 'all', label: isRtl ? 'كل السنوات' : 'All Years' },
            ...years.map((y) => ({ value: y, label: y })),
        ],
        [years, isRtl]
    );

    const sortOptions = useMemo(
        () => [
            { value: 'featured', label: isRtl ? 'المميز أولاً' : 'Featured First' },
            { value: 'newest', label: isRtl ? 'الأحدث أولاً' : 'Newest First' },
        ],
        [isRtl]
    );

    const handleSelectChange = (paramKey) => (e) => {
        const val = e?.target ? e.target.value : e;
        updateParams({ [paramKey]: val }, { resetPage: true, defaults });
    };

    const hasActiveFilters =
        category !== 'all' ||
        search.trim() !== '' ||
        yearFilter !== 'all' ||
        onlyLive ||
        sortBy !== 'featured';

    // Filter & sort
    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        const list = items.filter((item) => {
            if (category !== 'all' && item.category !== category) return false;
            if (yearFilter !== 'all' && item.year !== yearFilter) return false;
            if (onlyLive && !item.liveDemo) return false;
            if (q) {
                const hay = `${item.title} ${item.summary} ${(item.tags ?? []).join(' ')}`.toLowerCase();
                if (!hay.includes(q)) return false;
            }
            return true;
        });

        if (sortBy === 'newest') {
            return [...list].sort((a, b) => Number(b.year) - Number(a.year));
        }
        return [...list].sort(
            (a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured))
        );
    }, [items, category, yearFilter, onlyLive, search, sortBy]);

    // Pagination calculations
    const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
    const currentPage = Math.min(Math.max(1, rawPage), totalPages);
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const paginatedItems = filtered.slice(startIndex, startIndex + ITEMS_PER_PAGE);

    const goToPage = (page) => {
        const target = Math.min(Math.max(1, page), totalPages);
        if (target === currentPage) return;
        updateParams({ page: target }, { shouldScroll: true, defaults });
    };

    return (
        <section className="relative z-10 mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8">
            {/* Header */}
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                <div className="flex flex-col items-start gap-2">
                    <SectionHeader
                        eyebrow={eyebrow}
                        heading={heading}
                        theme="lime"
                        layout="left"
                        className="mb-8 lg:mb-10"
                    />
                </div>

                {/* Live Count + Reset */}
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
                            ? `عرض ${filtered.length === 0 ? 0 : startIndex + 1}–${Math.min(
                                startIndex + ITEMS_PER_PAGE,
                                filtered.length
                            )} من ${filtered.length}`
                            : `Showing ${filtered.length === 0 ? 0 : startIndex + 1}–${Math.min(
                                startIndex + ITEMS_PER_PAGE,
                                filtered.length
                            )} of ${filtered.length}`}
                    </span>
                </div>
            </div>

            {/* Reusable Sticky Filter Dock */}
            <ArchiveFilterDock
                filterBarRef={filterBarRef}
                search={search}
                onSearchChange={(q) => updateParams({ q }, { resetPage: true, defaults })}
                searchPlaceholder={searchPlaceholder}
                categories={categories}
                activeCategory={category}
                onCategoryChange={(cat) =>
                    updateParams({ category: cat }, { resetPage: true, defaults })
                }
                categoryCounts={categoryCounts}
                activeFilterCount={activeFilterCount}
                isRtl={isRtl}
                controls={
                    <>
                        <div className="relative z-40 w-44">
                            <SelectInput
                                name="year"
                                placeholder={isRtl ? 'كل السنوات' : 'All Years'}
                                options={yearOptions}
                                leftIcon={Calendar}
                                value={yearFilter}
                                onChange={handleSelectChange('year')}
                            />
                        </div>

                        <div className="relative z-30 w-48">
                            <SelectInput
                                name="sort"
                                placeholder={isRtl ? 'الترتيب' : 'Sort by'}
                                options={sortOptions}
                                leftIcon={ArrowUpDown}
                                value={sortBy}
                                onChange={handleSelectChange('sort')}
                            />
                        </div>

                        <button
                            type="button"
                            onClick={() =>
                                updateParams(
                                    { live: onlyLive ? false : '1' },
                                    { resetPage: true, defaults }
                                )
                            }
                            className={`inline-flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3.5 text-xs font-medium transition-all ${onlyLive
                                    ? 'border-[#b6f04a]/60 bg-[#b6f04a]/15 text-[#b6f04a] shadow-[0_0_16px_-6px_rgba(182,240,74,0.45)]'
                                    : 'border-white/10 bg-black/45 text-zinc-300 hover:border-white/25 hover:text-white'
                                }`}
                        >
                            <Globe className="h-3.5 w-3.5" />
                            {isRtl ? 'عرض تفاعلي' : 'Live Demo'}
                        </button>
                    </>
                }
                mobileControls={
                    <>
                        <div className="grid grid-cols-1 gap-2.5">
                            <div className="relative z-40 w-full">
                                <SelectInput
                                    name="year-mobile"
                                    placeholder={isRtl ? 'كل السنوات' : 'All Years'}
                                    options={yearOptions}
                                    leftIcon={Calendar}
                                    value={yearFilter}
                                    onChange={handleSelectChange('year')}
                                />
                            </div>

                            <div className="relative z-30 w-full">
                                <SelectInput
                                    name="sort-mobile"
                                    placeholder={isRtl ? 'الترتيب' : 'Sort by'}
                                    options={sortOptions}
                                    leftIcon={ArrowUpDown}
                                    value={sortBy}
                                    onChange={handleSelectChange('sort')}
                                />
                            </div>
                        </div>

                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() =>
                                    updateParams(
                                        { live: onlyLive ? false : '1' },
                                        { resetPage: true, defaults }
                                    )
                                }
                                className={`inline-flex h-10 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-medium transition-all ${onlyLive
                                        ? 'border-[#b6f04a]/60 bg-[#b6f04a]/15 text-[#b6f04a]'
                                        : 'border-white/10 bg-black/45 text-zinc-300'
                                    }`}
                            >
                                <Globe className="h-3.5 w-3.5" />
                                {isRtl ? 'عرض تفاعلي' : 'Live Demo'}
                            </button>

                            {hasActiveFilters && (
                                <button
                                    type="button"
                                    onClick={resetParams}
                                    className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 text-xs text-zinc-300"
                                >
                                    <RotateCcw className="h-3.5 w-3.5" />
                                    {isRtl ? 'مسح' : 'Clear'}
                                </button>
                            )}
                        </div>
                    </>
                }
                trailing={
                    <div className="flex h-11 shrink-0 items-center rounded-xl border border-white/10 bg-black/45 p-1">
                        <button
                            type="button"
                            onClick={() => updateParams({ view: 'grid' }, { shouldScroll: true, defaults })}
                            aria-label="Grid view"
                            className={`cursor-pointer rounded-lg p-2 transition-colors ${viewMode === 'grid'
                                    ? 'bg-[#b6f04a] text-[#0a0c0a]'
                                    : 'text-zinc-400 hover:text-white'
                                }`}
                        >
                            <LayoutGrid className="h-4 w-4" />
                        </button>
                        <button
                            type="button"
                            onClick={() => updateParams({ view: 'list' }, { shouldScroll: true, defaults })}
                            aria-label="List view"
                            className={`cursor-pointer rounded-lg p-2 transition-colors ${viewMode === 'list'
                                    ? 'bg-[#b6f04a] text-[#0a0c0a]'
                                    : 'text-zinc-400 hover:text-white'
                                }`}
                        >
                            <List className="h-4 w-4" />
                        </button>
                    </div>
                }
            />

            {/* Results Grid / List */}
            <div ref={resultsRef} className="relative z-10">
                {paginatedItems.length > 0 ? (
                    <div
                        className={
                            viewMode === 'grid'
                                ? 'grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3'
                                : 'flex flex-col gap-5'
                        }
                    >
                        {paginatedItems.map((project) => (
                            <ProjectCard
                                key={project.slug}
                                project={project}
                                viewMode={viewMode}
                                isRtl={isRtl}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-white/10 bg-[#101410]/60 py-16 text-center">
                        <p className="text-sm text-zinc-400">
                            {isRtl
                                ? 'لا توجد مشاريع مطابقة لبحثك.'
                                : 'No projects match your filters.'}
                        </p>
                        {hasActiveFilters && (
                            <button
                                type="button"
                                onClick={resetParams}
                                className="cursor-pointer rounded-full bg-[#b6f04a] px-4 py-1.5 text-xs font-bold text-[#0a0c0a]"
                            >
                                {isRtl ? 'عرض كل المشاريع' : 'Show all projects'}
                            </button>
                        )}
                    </div>
                )}
            </div>

            {/* Pagination Bar */}
            {totalPages > 1 && (
                <nav
                    aria-label="Projects pagination"
                    className="mt-12 flex flex-wrap items-center justify-center gap-2"
                >
                    <button
                        type="button"
                        onClick={() => goToPage(currentPage - 1)}
                        disabled={currentPage === 1}
                        className="inline-flex h-10 cursor-pointer items-center gap-1 rounded-xl border border-white/10 bg-[#101410] px-3.5 text-xs font-medium text-zinc-300 transition-colors hover:border-[#b6f04a]/45 hover:text-[#b6f04a] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        <ChevronLeft className="h-4 w-4 rtl:-scale-x-100" />
                        {isRtl ? 'السابق' : 'Prev'}
                    </button>

                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                        const isActive = page === currentPage;
                        return (
                            <button
                                key={page}
                                type="button"
                                onClick={() => goToPage(page)}
                                aria-current={isActive ? 'page' : undefined}
                                className={`flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border font-mono text-xs font-bold tabular-nums transition-all ${isActive
                                        ? 'border-[#b6f04a] bg-[#b6f04a] text-[#0a0c0a] shadow-[0_0_20px_-6px_rgba(182,240,74,0.6)]'
                                        : 'border-white/10 bg-[#101410] text-zinc-300 hover:border-white/25 hover:text-white'
                                    }`}
                            >
                                {String(page).padStart(2, '0')}
                            </button>
                        );
                    })}

                    <button
                        type="button"
                        onClick={() => goToPage(currentPage + 1)}
                        disabled={currentPage === totalPages}
                        className="inline-flex h-10 cursor-pointer items-center gap-1 rounded-xl border border-white/10 bg-[#101410] px-3.5 text-xs font-medium text-zinc-300 transition-colors hover:border-[#b6f04a]/45 hover:text-[#b6f04a] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        {isRtl ? 'التالي' : 'Next'}
                        <ChevronRight className="h-4 w-4 rtl:-scale-x-100" />
                    </button>
                </nav>
            )}
        </section>
    );
}

export default ProjectsArchiveSection;
