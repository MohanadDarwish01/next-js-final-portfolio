'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  Globe,
  LayoutGrid,
  List,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';
import { useProjectsData } from '@/features/projects/hooks/useProjectsData';
import SectionHeader from '@/components/ui/SectionHeader';

const PAGE_SIZE = 9;

export default function ProjectsArchiveClient({
  initialProjects = [],
  initialCategories = [],
  initialLang = 'en',
}) {
  const { i18n } = useTranslation();
  const rawLang = i18n.resolvedLanguage || i18n.language || initialLang || 'en';
  const lang = rawLang.startsWith('ar') ? 'ar' : 'en';

  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('all');
  const [technology, setTechnology] = useState('');
  const [year, setYear] = useState('');
  const [interactiveOnly, setInteractiveOnly] = useState(false);
  const [sort, setSort] = useState('featured');
  const [viewMode, setViewMode] = useState('grid');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const { projects, categories, isLoading } = useProjectsData(
    {
      search,
      categoryId,
      technology,
      year,
      interactiveOnly,
      sort,
      status: 'published',
      limit: 100,
    },
    lang
  );

  const displayProjects = projects.length || !isLoading ? projects : initialProjects;
  const displayCategories = categories.length ? categories : initialCategories;

  const availableTechs = useMemo(() => {
    const set = new Set();
    initialProjects.forEach((p) => (p.technologies || []).forEach((t) => set.add(t)));
    return Array.from(set).sort();
  }, [initialProjects]);

  const availableYears = useMemo(() => {
    const set = new Set();
    initialProjects.forEach((p) => p.year && set.add(p.year));
    return Array.from(set).sort((a, b) => b - a);
  }, [initialProjects]);

  const sliced = displayProjects.slice(0, visibleCount);
  const hasMore = visibleCount < displayProjects.length;

  const clearFilters = () => {
    setSearch('');
    setCategoryId('all');
    setTechnology('');
    setYear('');
    setInteractiveOnly(false);
    setSort('featured');
  };

  return (
    <main className="min-h-screen bg-[var(--color-bg-page)] pb-24 pt-28 text-[var(--color-text-primary)] sm:pt-36">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        {/* Header */}
        <div className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeader
            eyebrow={lang === 'ar' ? 'الأرشيف الكامل' : 'COMPLETE ARCHIVE'}
            heading={lang === 'ar' ? 'كل' : 'All'}
            headingAccent={lang === 'ar' ? 'المشاريع' : 'Projects'}
            theme="lime"
            layout="start"
          />
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-full border border-[#b6f04a]/45 bg-[#b6f04a]/10 px-4 py-2 text-xs font-bold text-[#b6f04a] transition-colors hover:bg-[#b6f04a] hover:text-[#0a0c0a]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{lang === 'ar' ? 'محرر المشاريع' : 'Open Studio Builder'}</span>
            </Link>
          </div>
        </div>

        {/* Category Pills */}
        <div className="mb-6 flex flex-wrap gap-2">
          {displayCategories.map((cat) => {
            const active = categoryId === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setCategoryId(cat.id);
                  setVisibleCount(PAGE_SIZE);
                }}
                className={cn(
                  'rounded-full border px-4 py-2 text-xs font-semibold transition-all',
                  active
                    ? 'border-[#b6f04a] bg-[#b6f04a] text-[#0a0c0a] shadow-[0_0_20px_-4px_rgba(182,240,74,0.65)]'
                    : 'border-white/12 bg-white/[0.03] text-zinc-300 hover:border-white/25 hover:text-white'
                )}
              >
                {cat.label?.[lang] || cat.label?.en || cat.id}
              </button>
            );
          })}
        </div>

        {/* Search & Secondary Filters Bar */}
        <div className="mb-10 flex flex-col gap-3 rounded-2xl border border-white/10 bg-[#101410] p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                lang === 'ar'
                  ? 'ابحث بالعنوان، التقنية، أو الوسوم...'
                  : 'Search by title, stack, or tag...'
              }
              className="w-full rounded-xl border border-white/10 bg-black/40 py-2.5 pe-4 ps-10 text-sm text-white placeholder:text-zinc-500 focus:border-[#b6f04a] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              aria-label="Filter by technology"
              value={technology}
              onChange={(e) => setTechnology(e.target.value)}
              className="rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-xs text-zinc-200 focus:border-[#b6f04a] focus:outline-none"
            >
              <option value="">All Tech</option>
              {availableTechs.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by year"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-xs text-zinc-200 focus:border-[#b6f04a] focus:outline-none"
            >
              <option value="">All Years</option>
              {availableYears.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setInteractiveOnly((v) => !v)}
              aria-pressed={interactiveOnly}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition-colors',
                interactiveOnly
                  ? 'border-[#b6f04a] bg-[#b6f04a]/15 text-[#b6f04a]'
                  : 'border-white/10 bg-black/40 text-zinc-300 hover:border-white/25'
              )}
            >
              <Globe className="h-3.5 w-3.5" />
              <span>Interactive Demo</span>
            </button>

            <select
              aria-label="Sort projects"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-xs text-zinc-200 focus:border-[#b6f04a] focus:outline-none"
            >
              <option value="featured">Featured First</option>
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
              <option value="title">A–Z</option>
            </select>

            <div className="flex items-center rounded-xl border border-white/10 bg-black/40 p-0.5">
              <button
                type="button"
                aria-label="Grid view"
                onClick={() => setViewMode('grid')}
                className={cn(
                  'rounded-lg p-1.5',
                  viewMode === 'grid' ? 'bg-[#b6f04a] text-[#0a0c0a]' : 'text-zinc-400 hover:text-white'
                )}
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="List view"
                onClick={() => setViewMode('list')}
                className={cn(
                  'rounded-lg p-1.5',
                  viewMode === 'list' ? 'bg-[#b6f04a] text-[#0a0c0a]' : 'text-zinc-400 hover:text-white'
                )}
              >
                <List className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Results Grid / List */}
        {sliced.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-white/15 bg-[#101410]/60 py-20 text-center">
            <p className="text-lg font-bold text-white">No matching projects found</p>
            <p className="mt-1 text-sm text-zinc-400">
              Try adjusting your search query or clearing active filters.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-[#b6f04a]/50 bg-[#b6f04a]/10 px-5 py-2 text-xs font-bold text-[#b6f04a]"
            >
              <X className="h-3.5 w-3.5" />
              <span>Reset Filters</span>
            </button>
          </div>
        ) : (
          <div
            className={cn(
              viewMode === 'grid'
                ? 'grid gap-6 sm:grid-cols-2 lg:grid-cols-3'
                : 'space-y-4'
            )}
          >
            {sliced.map((project) => (
              <Link
                key={project.id}
                href={`/projects/${project.slug}`}
                className={cn(
                  'group overflow-hidden rounded-[1.5rem] border border-white/10 bg-[#101410] transition-all duration-300 hover:border-[#b6f04a]/45 hover:shadow-[0_20px_50px_-24px_rgba(182,240,74,0.35)]',
                  viewMode === 'list' ? 'flex flex-col sm:flex-row sm:items-center' : 'flex flex-col'
                )}
              >
                <div
                  className={cn(
                    'relative overflow-hidden bg-[#0b0e0b]',
                    viewMode === 'list' ? 'h-48 w-full shrink-0 sm:h-40 sm:w-64' : 'aspect-[16/10] w-full'
                  )}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={project.image}
                    alt={project.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  {project.hasInteractiveDemo && (
                    <span className="absolute start-3 top-3 inline-flex items-center gap-1 rounded-full bg-[#b6f04a] px-2.5 py-1 font-mono text-[10px] font-extrabold text-[#0a0c0a]">
                      <Globe className="h-3 w-3" />
                      LIVE DEMO
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-[#b6f04a]">{project.category}</span>
                      <span className="font-mono text-zinc-500">{project.year}</span>
                    </div>
                    <h2 className="text-lg font-bold text-white group-hover:text-[#d9ff7a]">
                      {project.title}
                    </h2>
                    <p className="line-clamp-2 text-sm text-zinc-400">{project.description}</p>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 pt-2">
                    <div className="flex flex-wrap gap-1.5">
                      {(project.tags || []).slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-0.5 text-[11px] text-zinc-300"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/15 text-zinc-300 transition-colors group-hover:border-[#b6f04a] group-hover:bg-[#b6f04a] group-hover:text-[#0a0c0a]">
                      <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Load More */}
        {hasMore && (
          <div className="mt-12 flex justify-center">
            <button
              type="button"
              onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
              className="rounded-full border border-[#b6f04a]/50 bg-[#b6f04a]/10 px-7 py-3 text-xs font-bold tracking-wider text-[#b6f04a] transition-colors hover:bg-[#b6f04a] hover:text-[#0a0c0a]"
            >
              LOAD MORE ({displayProjects.length - visibleCount} REMAINING)
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
