'use client';

import { useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';

export function ArchiveFilterDock({
    filterBarRef,
    search = '',
    onSearchChange,
    searchPlaceholder = 'Search...',
    categories = [],
    activeCategory = 'all',
    onCategoryChange,
    categoryCounts = null,
    controls = null,          // Optional slot: selects, toggles (Projects)
    mobileControls = null,    // Optional slot: mobile versions inside drawer
    trailing = null,          // Optional slot: Grid/List switcher
    activeFilterCount = 0,
    isRtl = false,
}) {
    const [mobileOpen, setMobileOpen] = useState(false);

    return (
        <div
            ref={filterBarRef}
            className="sticky top-0 z-30 -mx-4 mb-8 bg-[#0a0c0a]/95 px-4 pb-3 pt-20 backdrop-blur-xl sm:-mx-6 sm:px-6 sm:pt-24 lg:-mx-8 lg:px-8"
        >
            {/* Bottom gradient fade */}
            <div className="pointer-events-none absolute inset-x-0 -bottom-4 h-4 bg-gradient-to-b from-[#0a0c0a]/90 to-transparent" />

            <div className="relative rounded-2xl border border-white/10 bg-[#0d110c]/95 p-3 shadow-[0_18px_40px_-14px_rgba(0,0,0,0.85)]">
                {/* Top Row */}
                <div className="flex items-center gap-2.5 sm:flex-wrap sm:gap-3">
                    <div className="relative min-w-0 flex-1 sm:min-w-[200px]">
                        <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                        <input
                            type="search"
                            value={search}
                            onChange={(e) => onSearchChange(e.target.value)}
                            placeholder={searchPlaceholder}
                            className="h-11 w-full rounded-xl border border-white/10 bg-black/45 pe-9 ps-10 text-xs text-white placeholder:text-zinc-500 transition-colors focus:border-[#b6f04a]/50 focus:outline-none"
                        />
                        {search && (
                            <button
                                type="button"
                                onClick={() => onSearchChange('')}
                                aria-label={isRtl ? 'مسح البحث' : 'Clear search'}
                                className="absolute end-3 top-1/2 -translate-y-1/2 cursor-pointer text-zinc-400 hover:text-[#b6f04a]"
                            >
                                <X className="h-3.5 w-3.5" />
                            </button>
                        )}
                    </div>

                    {/* Mobile Filter Toggle */}
                    <button
                        type="button"
                        onClick={() => setMobileOpen((v) => !v)}
                        className={`relative inline-flex h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border px-3 text-xs font-medium sm:hidden ${mobileOpen || activeFilterCount > 0 || activeCategory !== 'all'
                            ? 'border-[#b6f04a]/60 bg-[#b6f04a]/15 text-[#b6f04a]'
                            : 'border-white/10 bg-black/45 text-zinc-300'
                            }`}
                    >
                        {mobileOpen ? <X className="h-4 w-4" /> : <SlidersHorizontal className="h-4 w-4" />}
                        <span>{isRtl ? 'فلتر' : 'Filters'}</span>
                    </button>

                    {/* Desktop Extra Controls Slot */}
                    {controls && <div className="hidden items-center gap-3 sm:flex">{controls}</div>}

                    {/* Trailing Slot (e.g. Grid/List toggle) */}
                    {trailing}
                </div>

                {/* Mobile Extra Controls Drawer */}
                {mobileOpen && mobileControls && (
                    <div className="mt-3 space-y-3 border-t border-white/[0.07] pt-3 sm:hidden">
                        {mobileControls}
                    </div>
                )}

                {/* Category Pills */}
                {categories.length > 0 && (
                    <div
                        className={`mt-3 items-center gap-2 overflow-x-auto border-t border-white/[0.07] pt-3 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${mobileOpen ? 'flex' : 'hidden sm:flex'
                            }`}
                    >
                        {categories.map((cat, idx) => {
                            const catKey = cat.id ?? cat.value ?? cat.slug ?? `${cat.label}-${idx}`;
                            const isActive = activeCategory === catKey;
                            const count = categoryCounts?.[catKey];

                            return (
                                <button
                                    key={catKey}
                                    type="button"
                                    onClick={() => onCategoryChange(catKey)}
                                    className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[11px] font-medium transition-all ${isActive
                                            ? 'border-[#b6f04a] bg-[#b6f04a] text-[#0a0c0a]'
                                            : 'border-white/10 bg-white/[0.03] text-zinc-300 hover:border-white/25 hover:text-white'
                                        }`}
                                >
                                    <span>{cat.label}</span>
                                    {count !== undefined && (
                                        <span
                                            className={`font-mono text-[10px] tabular-nums ${isActive ? 'text-[#0a0c0a]/75' : 'text-zinc-500'
                                                }`}
                                        >
                                            {count}
                                        </span>
                                    )}
                                </button>
                            );
                        })}

                    </div>
                )}
            </div>
        </div>
    );
}
