'use client';

import {
  ChevronDown,
  LayoutGrid,
  List,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';

function SelectControl({ label, value, options, allLabel, onChange }) {
  return (
    <label className="relative flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#0d100d] px-3 py-2 text-xs text-zinc-400 transition-colors focus-within:border-[#b6f04a]/50 hover:border-white/20">
      <span className="shrink-0 text-zinc-500">{label}:</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={label}
        className="cursor-pointer appearance-none bg-transparent pe-5 font-medium text-white focus:outline-none"
      >
        <option value="all" className="bg-[#101410] text-white">
          {allLabel}
        </option>
        {options.map((opt) => (
          <option key={opt} value={opt} className="bg-[#101410] text-white">
            {opt}
          </option>
        ))}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute end-2.5 h-3.5 w-3.5 text-zinc-400"
      />
    </label>
  );
}

export default function ProjectFilters({
  i18n,
  searchQuery,
  onSearchChange,
  industry,
  onIndustryChange,
  year,
  onYearChange,
  deliverable,
  onDeliverableChange,
  sort,
  onSortChange,
  viewMode,
  onViewModeChange,
  options,
  hasActiveFilters,
  onClearFilters,
}) {
  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2.5 rounded-2xl border border-white/10 bg-[#101410]/90 p-2.5 shadow-[0_12px_40px_-20px_rgba(0,0,0,0.85)] backdrop-blur-xl lg:flex-row lg:items-center lg:justify-between">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={i18n.searchPlaceholder}
            aria-label={i18n.searchPlaceholder}
            className="w-full rounded-xl border border-white/8 bg-[#0b0e0b] py-2.5 pe-9 ps-10 text-sm text-white placeholder:text-zinc-500 transition-colors focus:border-[#b6f04a]/55 focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label={i18n.clearFilters}
              className="absolute end-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-zinc-400 hover:bg-white/10 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Filter Selects + Sort + View Toggle */}
        <div className="flex flex-wrap items-center gap-2">
          <SelectControl
            label={i18n.industryLabel}
            value={industry}
            options={options.industries}
            allLabel={i18n.allOption}
            onChange={onIndustryChange}
          />

          <SelectControl
            label={i18n.yearLabel}
            value={year}
            options={options.years}
            allLabel={i18n.allOption}
            onChange={onYearChange}
          />

          <SelectControl
            label={i18n.deliverableLabel}
            value={deliverable}
            options={options.deliverables}
            allLabel={i18n.allOption}
            onChange={onDeliverableChange}
          />

          {/* Sort Select */}
          <label className="relative flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#0d100d] px-3 py-2 text-xs text-zinc-400 transition-colors focus-within:border-[#b6f04a]/50 hover:border-white/20">
            <span className="shrink-0 text-zinc-500">{i18n.sortLabel}:</span>
            <select
              value={sort}
              onChange={(e) => onSortChange(e.target.value)}
              aria-label={i18n.sortLabel}
              className="cursor-pointer appearance-none bg-transparent pe-5 font-medium text-white focus:outline-none"
            >
              {Object.entries(i18n.sortOptions).map(([key, label]) => (
                <option key={key} value={key} className="bg-[#101410] text-white">
                  {label}
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden="true"
              className="pointer-events-none absolute end-2.5 h-3.5 w-3.5 text-zinc-400"
            />
          </label>

          {/* Grid / List View Toggle */}
          <div
            role="group"
            aria-label="View mode"
            className="flex items-center rounded-xl border border-white/10 bg-[#0d100d] p-1"
          >
            <button
              type="button"
              onClick={() => onViewModeChange('grid')}
              aria-label={i18n.viewGridAria}
              aria-pressed={viewMode === 'grid'}
              className={cn(
                'flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg transition-all',
                viewMode === 'grid'
                  ? 'bg-[#b6f04a]/15 text-[#b6f04a] shadow-[0_0_12px_-4px_rgba(182,240,74,0.6)]'
                  : 'text-zinc-500 hover:text-zinc-200'
              )}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onViewModeChange('list')}
              aria-label={i18n.viewListAria}
              aria-pressed={viewMode === 'list'}
              className={cn(
                'flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg transition-all',
                viewMode === 'list'
                  ? 'bg-[#b6f04a]/15 text-[#b6f04a] shadow-[0_0_12px_-4px_rgba(182,240,74,0.6)]'
                  : 'text-zinc-500 hover:text-zinc-200'
              )}
            >
              <List className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Active Clear Filters Action */}
      {hasActiveFilters && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onClearFilters}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#b6f04a]/30 bg-[#b6f04a]/10 px-3.5 py-1 text-xs font-medium text-[#b6f04a] transition-colors hover:bg-[#b6f04a]/20"
          >
            <RotateCcw className="h-3 w-3" />
            <span>{i18n.clearFilters}</span>
          </button>
        </div>
      )}
    </div>
  );
}
