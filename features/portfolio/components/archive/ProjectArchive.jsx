'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { ChevronLeft, ChevronRight, FolderSearch } from 'lucide-react';
import { cn } from '@/lib/utils';
import { PORTFOLIO_I18N } from '../../data/portfolio.i18n';
import {
  filterAndSortProjects,
  getArchiveProjects,
  getCategoryCounts,
  getFilterOptions,
} from '../../lib/portfolio.adapter';
import ArchiveProjectCard from './ArchiveProjectCard';
import ProjectCategoryTabs from './ProjectCategoryTabs';
import ProjectFilters from './ProjectFilters';

const PAGE_SIZE = 6;
const ARCHIVE_QUERY_KEY = 'portfolio_archive_query';

export default function ProjectArchive({ initialLang = 'en' }) {
  const { i18n } = useTranslation();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const rawLang = i18n.resolvedLanguage || i18n.language || initialLang || 'en';
  const lang = rawLang.startsWith('ar') ? 'ar' : 'en';
  const isRtl = lang === 'ar';
  const copy = PORTFOLIO_I18N[lang]?.archive || PORTFOLIO_I18N.en.archive;

  // Read filter state from URL query params
  const category = searchParams.get('category') || 'all';
  const searchQuery = searchParams.get('q') || '';
  const industry = searchParams.get('industry') || 'all';
  const year = searchParams.get('year') || 'all';
  const deliverable = searchParams.get('deliverable') || 'all';
  const sort = searchParams.get('sort') || 'featured';
  const viewMode = searchParams.get('view') === 'list' ? 'list' : 'grid';

  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  // Persist current query string so Back to Portfolio restores filters
  useEffect(() => {
    try {
      const qs = searchParams.toString();
      if (qs) {
        sessionStorage.setItem(ARCHIVE_QUERY_KEY, `?${qs}`);
      } else {
        sessionStorage.removeItem(ARCHIVE_QUERY_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, [searchParams]);

  const updateParam = useCallback(
    (updates) => {
      setVisibleCount(PAGE_SIZE);
      const next = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(updates)) {
        if (!value || value === 'all' || (key === 'sort' && value === 'featured') || (key === 'view' && value === 'grid')) {
          next.delete(key);
        } else {
          next.set(key, value);
        }
      }
      const qs = next.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  const allProjects = useMemo(() => getArchiveProjects(lang), [lang]);
  const counts = useMemo(() => getCategoryCounts(allProjects), [allProjects]);
  const filterOptions = useMemo(() => getFilterOptions(allProjects), [allProjects]);

  const filteredProjects = useMemo(
    () =>
      filterAndSortProjects(allProjects, {
        category,
        q: searchQuery,
        industry,
        year,
        deliverable,
        sort,
      }),
    [allProjects, category, searchQuery, industry, year, deliverable, sort]
  );

  const visibleProjects = useMemo(
    () => filteredProjects.slice(0, visibleCount),
    [filteredProjects, visibleCount]
  );

  const hasMore = visibleCount < filteredProjects.length;
  const hasActiveFilters =
    category !== 'all' ||
    Boolean(searchQuery.trim()) ||
    industry !== 'all' ||
    year !== 'all' ||
    deliverable !== 'all' ||
    sort !== 'featured';

  const handleClearFilters = () => {
    setVisibleCount(PAGE_SIZE);
    router.replace(viewMode === 'list' ? `${pathname}?view=list` : pathname, {
      scroll: false,
    });
  };

  const handleSaveArchiveQuery = () => {
    try {
      const qs = searchParams.toString();
      if (qs) {
        sessionStorage.setItem(ARCHIVE_QUERY_KEY, `?${qs}`);
      } else {
        sessionStorage.removeItem(ARCHIVE_QUERY_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <main
      dir={isRtl ? 'rtl' : 'ltr'}
      className="relative min-h-screen overflow-x-clip bg-[var(--color-bg-page)] pb-24 pt-28 text-[var(--color-text-primary)] sm:pt-32"
    >
      {/* Subtle Square Grid Background */}
      <div
        dir="ltr"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 [mask-image:radial-gradient(ellipse_at_top,black_35%,transparent_82%)] [-webkit-mask-image:radial-gradient(ellipse_at_top,black_35%,transparent_82%)]"
      >
        <div
          className="h-full w-full"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(182, 240, 74, 0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(182, 240, 74, 0.05) 1px, transparent 1px)',
            backgroundSize: '64px 64px',
          }}
        />
      </div>

      {/* Soft top radial ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-16 z-0 h-72 w-[680px] -translate-x-1/2 rounded-full opacity-15 blur-[110px]"
        style={{
          background: 'radial-gradient(circle, #b6f04a 0%, transparent 70%)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        {/* Archive Header */}
        <header className="mx-auto mb-10 flex max-w-3xl flex-col items-center text-center">
          <div className="mb-4 inline-flex items-center gap-3">
            <span
              aria-hidden="true"
              className="h-[1.5px] w-10 bg-gradient-to-r from-transparent to-[#b6f04a]/70 rtl:bg-gradient-to-l"
            />
            <span className="h-2 w-2 rounded-full bg-[#b6f04a]" />
            <span className="font-mono text-xs font-bold uppercase tracking-[0.22em] text-[#b6f04a] rtl:font-sans rtl:text-sm rtl:tracking-normal">
              {copy.eyebrow}
            </span>
            <span
              aria-hidden="true"
              className="h-[1.5px] w-10 bg-gradient-to-l from-transparent to-[#b6f04a]/70 rtl:bg-gradient-to-r"
            />
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <h1 className="text-4xl font-black tracking-tight text-white rtl:tracking-normal sm:text-5xl lg:text-6xl">
              {copy.heading}{' '}
              <span className="text-[#b6f04a]">{copy.headingAccent}</span>
            </h1>
            <span
              dir="ltr"
              className="inline-flex items-center rounded-full border border-white/15 bg-[#121612] px-3 py-1 font-mono text-xs font-semibold text-zinc-400"
            >
              ({allProjects.length})
            </span>
          </div>
        </header>

        {/* Category Navigation Tabs */}
        <div className="mb-8">
          <ProjectCategoryTabs
            categories={copy.categories}
            counts={counts}
            activeCategory={category}
            onSelect={(catId) => updateParam({ category: catId })}
          />
        </div>

        {/* Search & Advanced Filters */}
        <div className="mb-10">
          <ProjectFilters
            i18n={copy}
            searchQuery={searchQuery}
            onSearchChange={(q) => updateParam({ q })}
            industry={industry}
            onIndustryChange={(val) => updateParam({ industry: val })}
            year={year}
            onYearChange={(val) => updateParam({ year: val })}
            deliverable={deliverable}
            onDeliverableChange={(val) => updateParam({ deliverable: val })}
            sort={sort}
            onSortChange={(val) => updateParam({ sort: val })}
            viewMode={viewMode}
            onViewModeChange={(val) => updateParam({ view: val })}
            options={filterOptions}
            hasActiveFilters={hasActiveFilters}
            onClearFilters={handleClearFilters}
          />
        </div>

        {/* Results Grid / List or Empty State */}
        {visibleProjects.length > 0 ? (
          <>
            <div
              className={cn(
                viewMode === 'list'
                  ? 'flex flex-col gap-4'
                  : 'grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3'
              )}
            >
              {visibleProjects.map((project) => (
                <ArchiveProjectCard
                  key={project.id}
                  project={project}
                  viewMode={viewMode}
                  onBeforeNavigate={handleSaveArchiveQuery}
                />
              ))}
            </div>

            {/* Pagination Footer */}
            <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 sm:flex-row">
              <p className="text-sm text-zinc-400">
                {copy.showingPrefix}{' '}
                <span className="font-mono font-semibold text-white">
                  {visibleProjects.length}
                </span>{' '}
                {copy.ofLabel}{' '}
                <span className="font-mono font-semibold text-white">
                  {filteredProjects.length}
                </span>{' '}
                {copy.projectsLabel}
              </p>

              <div className="flex items-center gap-3">
                {hasMore && (
                  <button
                    type="button"
                    onClick={() =>
                      setVisibleCount((prev) =>
                        Math.min(prev + PAGE_SIZE, filteredProjects.length)
                      )
                    }
                    className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/15 bg-[#121612] px-6 py-2.5 text-sm font-semibold text-white transition-all hover:border-[#b6f04a]/60 hover:text-[#b6f04a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b6f04a]"
                  >
                    {copy.loadMore}
                  </button>
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={visibleCount <= PAGE_SIZE}
                    onClick={() =>
                      setVisibleCount((prev) => Math.max(PAGE_SIZE, prev - PAGE_SIZE))
                    }
                    aria-label="Show fewer projects"
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-[#101410] text-zinc-300 transition-colors hover:border-[#b6f04a]/50 hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <ChevronLeft className="h-4 w-4 rtl:rotate-180" />
                  </button>
                  <button
                    type="button"
                    disabled={!hasMore}
                    onClick={() =>
                      setVisibleCount((prev) =>
                        Math.min(prev + PAGE_SIZE, filteredProjects.length)
                      )
                    }
                    aria-label="Show more projects"
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-[#101410] text-zinc-300 transition-colors hover:border-[#b6f04a]/50 hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <ChevronRight className="h-4 w-4 rtl:rotate-180" />
                  </button>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-white/10 bg-[#101410]/80 px-6 py-20 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#b6f04a]/30 bg-[#b6f04a]/10 text-[#b6f04a]">
              <FolderSearch className="h-6 w-6" />
            </div>
            <h2 className="text-xl font-bold text-white">{copy.emptyTitle}</h2>
            <p className="mt-2 max-w-md text-sm text-zinc-400">
              {copy.emptySubtitle}
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#b6f04a] px-5 py-2.5 text-xs font-bold text-[#0a0c0a] transition-transform hover:scale-105"
              >
                {copy.clearFilters}
              </button>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
