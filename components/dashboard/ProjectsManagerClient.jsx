'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { resolveDashboardMediaUrl } from '@/lib/dashboard/media/dashboardMediaUrl';
import {
  ArrowLeft,
  ArrowRight,
  Edit3,
  FolderKanban,
  ImageOff,
  Layers,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import {
  useAdminProjectCategories,
  useAdminProjects,
  useDeleteProject,
  useReorderProjects,
  useSiteSettings,
  useToggleProjectFeatured,
} from '@/lib/dashboard-api/hooks';
import { useDashboardQueryState } from '@/lib/dashboard/navigation/useDashboardQueryState';
import { resolveAuthoritativeFilterValue } from '@/lib/dashboard/navigation/dashboardQueryUtils';
import { useDashboardLocale } from './i18n';
import ConfirmDeleteModal from './ConfirmDeleteModal';
import {
  Badge,
  Button,
  Card,
  Dropdown,
  EmptyState,
  ErrorState,
  FilterPill,
  Input,
  ViewModeSwitcher,
} from './ui';

const TEMPLATE_KEYS = ['case_study', 'photoshoot', 'social_media', 'branding'];

const PROJECTS_QUERY_SCHEMA = {
  search: { type: 'string', defaultValue: '', trim: false },
  category: { type: 'string', defaultValue: 'all', trim: true, allowEmpty: false },
  template: {
    type: 'enum',
    allowed: ['all', ...TEMPLATE_KEYS],
    defaultValue: 'all',
  },
  view: {
    type: 'enum',
    allowed: ['grid', 'table'],
    defaultValue: 'grid',
  },
};

function getProjectThumbnailUrl(project) {
  const url = project?.thumbnail?.url;
  return typeof url === 'string' && url.trim() ? url.trim() : null;
}

function ProjectThumbnail({
  src,
  alt = '',
  className = '',
  iconClassName = 'h-6 w-6',
}) {
  const [failedSrc, setFailedSrc] = useState(null);
  const displaySrc = resolveDashboardMediaUrl(src);
  const isFailed = !displaySrc || failedSrc === displaySrc;

  if (isFailed) {
    return (
      <div
        aria-hidden="true"
        className={`flex items-center justify-center bg-[var(--studio-surface-input)] text-[var(--studio-muted)] ${className}`}
      >
        <ImageOff className={`opacity-50 ${iconClassName}`} />
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={displaySrc}
      alt={alt}
      loading="lazy"
      onError={() => setFailedSrc(displaySrc)}
      className={`object-cover ${className}`}
    />
  );
}

function LocaleBadges({ project, t, wrap = true }) {
  return (
    <div
      className={`flex items-center gap-1.5 ${wrap ? 'flex-wrap' : 'flex-nowrap'
        }`}
    >
      <Badge variant={project.has_en ? 'lime' : 'warning'} mono>
        {project.has_en ? t.projects.enReady : t.projects.enPending}
      </Badge>
      <Badge variant={project.has_ar ? 'lime' : 'warning'} mono>
        {project.has_ar ? t.projects.arReady : t.projects.arPending}
      </Badge>
    </div>
  );
}

export default function ProjectsManagerClient() {
  const { lang, t } = useDashboardLocale();
  const {
    values,
    setParam,
    removeParam,
    resetParams,
    scheduleParam,
    canonicalize,
  } = useDashboardQueryState(PROJECTS_QUERY_SCHEMA);

  const [searchDraftState, setSearchDraftState] = useState(() => ({
    syncedUrlSearch: values.search,
    draft: values.search,
  }));
  const search =
    searchDraftState.syncedUrlSearch === values.search
      ? searchDraftState.draft
      : values.search;

  const template = values.template;
  const viewMode = values.view;

  const setSearch = (nextValue) => {
    setSearchDraftState({ syncedUrlSearch: values.search, draft: nextValue });
    scheduleParam('search', nextValue, { delayMs: 250, history: 'replace' });
  };
  const clearSearchInput = () => {
    setSearchDraftState({ syncedUrlSearch: '', draft: '' });
    setParam('search', '', { history: 'replace' });
  };
  const setCategoryId = (nextCategory) =>
    setParam('category', nextCategory, { history: 'replace' });
  const setTemplate = (nextTemplate) =>
    setParam('template', nextTemplate, { history: 'replace' });
  const setViewMode = (nextView) =>
    setParam('view', nextView, { history: 'replace' });

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteError, setDeleteError] = useState(null);

  const {
    data: projectsRes,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useAdminProjects();
  const {
    data: categoriesRes,
    isLoading: categoriesLoading,
    isError: categoriesError,
    refetch: refetchCategories,
  } = useAdminProjectCategories();
  const { data: settingsRes } = useSiteSettings();
  const toggleFeatured = useToggleProjectFeatured();
  const reorderProjects = useReorderProjects();
  const deleteProject = useDeleteProject();

  const isMutating =
    toggleFeatured.isPending ||
    reorderProjects.isPending ||
    deleteProject.isPending;

  const hasLoadedProjects = Array.isArray(projectsRes?.data);
  const projects = useMemo(
    () => (hasLoadedProjects ? projectsRes.data : []),
    [hasLoadedProjects, projectsRes]
  );

  const totalFromMeta =
    typeof projectsRes?.meta?.total === 'number' &&
      Number.isFinite(projectsRes.meta.total)
      ? projectsRes.meta.total
      : null;

  const isCompleteDataset =
    hasLoadedProjects &&
    (totalFromMeta === null || projects.length >= totalFromMeta) &&
    (!projectsRes?.meta?.last_page || projectsRes.meta.last_page <= 1);

  const categories = useMemo(
    () => (Array.isArray(categoriesRes?.data) ? categoriesRes.data : []),
    [categoriesRes]
  );

  const isCategoriesAuthoritative =
    !categoriesLoading &&
    !categoriesError &&
    Array.isArray(categoriesRes?.data);

  const categoryValidation = useMemo(
    () =>
      resolveAuthoritativeFilterValue(
        values.category,
        categories.map((cat) => String(cat.id)),
        {
          defaultValue: 'all',
          isAuthoritative: isCategoriesAuthoritative,
        }
      ),
    [values.category, categories, isCategoriesAuthoritative]
  );
  const categoryId = categoryValidation.value;

  useEffect(() => {
    canonicalize({
      keys: ['search', 'template', 'view'],
      history: 'replace',
    });
  }, [canonicalize]);

  useEffect(() => {
    if (!isCategoriesAuthoritative) return;
    if (categoryValidation.shouldClean) {
      removeParam('category', { history: 'replace' });
    } else {
      canonicalize({ keys: ['category'], history: 'replace' });
    }
  }, [isCategoriesAuthoritative, categoryValidation.shouldClean, removeParam, canonicalize]);

  const categoryMap = useMemo(() => {
    const map = new Map();
    categories.forEach((cat) => {
      map.set(String(cat.id), cat.label?.[lang] || cat.label?.en || cat.slug);
    });
    return map;
  }, [categories, lang]);

  const rawCap = settingsRes?.data?.home_swiper_cap;
  const swiperCap =
    typeof rawCap === 'number' && Number.isFinite(rawCap) && rawCap > 0
      ? rawCap
      : null;

  const featuredProjects = useMemo(
    () =>
      projects
        .filter((p) => Boolean(p.featured))
        .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)),
    [projects]
  );

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((project) => {
      if (
        categoryId !== 'all' &&
        String(project.project_category_id) !== String(categoryId)
      ) {
        return false;
      }
      if (
        template !== 'all' &&
        (project.template_type || 'case_study') !== template
      ) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        project.slug,
        project.title?.en,
        project.title?.ar,
        project.description?.en,
        project.description?.ar,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [projects, categoryId, template, search]);

  const hasActiveFilters =
    Boolean(search.trim()) || categoryId !== 'all' || template !== 'all';

  const getTemplateLabel = (tpl) =>
    t.projects.templates?.[tpl || 'case_study'] || tpl || 'case_study';

  const templateOptions = useMemo(
    () => [
      { value: 'all', label: t.projects.allTemplates },
      ...TEMPLATE_KEYS.map((key) => ({
        value: key,
        label: t.projects.templates?.[key] || key,
      })),
    ],
    [t]
  );

  const clearFilters = () => {
    setSearchDraftState({ syncedUrlSearch: '', draft: '' });
    resetParams(['search', 'category', 'template'], { history: 'replace' });
  };

  const handleToggleFeatured = async (project) => {
    if (isMutating) return;
    try {
      await toggleFeatured.mutateAsync(project.id);
      toast.success(
        project.featured
          ? t.projects.toasts.removedFeatured
          : t.projects.toasts.addedFeatured
      );
    } catch (err) {
      toast.error(
        err?.errors?.featured?.[0] ||
        err?.message ||
        t.projects.toasts.featuredError
      );
    }
  };

  const handleMoveSpotlight = async (index, direction) => {
    if (isMutating || !isCompleteDataset) return;
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= featuredProjects.length) return;

    const reorderedFeatured = [...featuredProjects];
    const [moved] = reorderedFeatured.splice(index, 1);
    reorderedFeatured.splice(targetIdx, 0, moved);

    const featuredIds = reorderedFeatured.map((p) => p.id);
    const nonFeaturedIds = projects
      .filter((p) => !p.featured)
      .map((p) => p.id);
    const fullIds = Array.from(new Set([...featuredIds, ...nonFeaturedIds]));

    if (fullIds.length !== projects.length) return;

    try {
      await reorderProjects.mutateAsync(fullIds);
      toast.success(t.projects.toasts.orderUpdated);
    } catch (err) {
      toast.error(err?.message || t.projects.toasts.orderError);
    }
  };

  const handleDelete = (project) => {
    if (isMutating) return;
    setDeleteError(null);
    setDeleteTarget(project);
  };

  const confirmDelete = async () => {
    if (!deleteTarget || isMutating) return;
    setDeleteError(null);
    try {
      await deleteProject.mutateAsync(deleteTarget.id);
      toast.success(t.projects.toasts.deleted);
      setDeleteTarget(null);
    } catch (err) {
      const msg = err?.message || t.projects.toasts.deleteError;
      setDeleteError(msg);
      toast.error(msg);
    }
  };

  const swiperPercent = swiperCap
    ? Math.min(100, Math.round((featuredProjects.length / swiperCap) * 100))
    : null;

  return (
    <div className="min-w-0 space-y-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-black tracking-tight text-[var(--studio-text)] sm:text-3xl">
              {t.projects.title}
            </h1>
            {hasLoadedProjects && (
              <Badge variant="neutral" mono>
                {projects.length} {t.projects.totalProjects}
              </Badge>
            )}
          </div>
          <p className="mt-1 text-sm text-[var(--studio-muted)]">
            {t.projects.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isFetching && !isLoading && (
            <span
              role="status"
              aria-live="polite"
              className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[var(--studio-muted)]"
            >
              <RefreshCw
                aria-hidden="true"
                className="h-3 w-3 animate-spin text-[var(--studio-accent)] motion-reduce:animate-none"
              />
              {t.projects.refreshing}
            </span>
          )}

          <Link
            href="/dashboard/projects/new"
            className="studio-focus-ring inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-lg bg-[var(--studio-accent)] px-4 text-xs font-bold text-[var(--studio-accent-ink)] transition-colors hover:bg-[var(--studio-accent-hover)] sm:text-sm"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{t.projects.newProject}</span>
          </Link>
        </div>
      </div>

      {/* API Error Banner */}
      {isError && (
        <ErrorState
          title={t.projects.loadErrorTitle}
          message={error?.message || t.projects.loadErrorMessage}
          onRetry={() => refetch()}
          retryLabel={t.projects.retry}
        />
      )}

      {/* CMS Featured Projects Strip */}
      {hasLoadedProjects && (
        <Card className="p-5">
          <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <Sparkles
                  className="h-4 w-4 shrink-0 text-[var(--studio-accent)]"
                  aria-hidden="true"
                />
                <h2 className="text-sm font-bold text-[var(--studio-text)]">
                  {t.projects.featuredTitle}
                </h2>
              </div>
              <p className="mt-1 text-xs text-[var(--studio-muted)]">
                {t.projects.featuredNote}
              </p>
            </div>

            <div className="flex flex-col items-end gap-1.5">
              <Badge
                variant={
                  swiperCap && featuredProjects.length >= swiperCap
                    ? 'warning'
                    : 'lime'
                }
                mono
              >
                {swiperCap
                  ? `${featuredProjects.length} / ${swiperCap} ${t.projects.slotsLabel}`
                  : `${featuredProjects.length} ${t.projects.featuredBadge}`}
              </Badge>
              {typeof swiperPercent === 'number' && (
                <div
                  role="progressbar"
                  aria-valuenow={featuredProjects.length}
                  aria-valuemin={0}
                  aria-valuemax={swiperCap}
                  aria-label={t.projects.featuredTitle}
                  className="h-1 w-24 overflow-hidden rounded-full bg-[var(--studio-neutral-soft)]"
                >
                  <div
                    className="h-full rounded-full bg-[var(--studio-accent)] transition-all motion-reduce:transition-none"
                    style={{ width: `${swiperPercent}%` }}
                  />
                </div>
              )}
            </div>
          </div>

          {featuredProjects.length === 0 ? (
            <p className="rounded-lg border border-dashed border-[var(--studio-border-dashed)] bg-[var(--studio-surface-input)]/50 px-4 py-3 text-xs text-[var(--studio-muted)]">
              {t.projects.noFeatured}
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
              {featuredProjects.map((project, idx) => {
                const thumbUrl = getProjectThumbnailUrl(project);
                const title =
                  project.title?.[lang] || project.title?.en || project.slug;

                return (
                  <div
                    key={project.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[var(--studio-border-strong)]/60 bg-[var(--studio-surface-input)] p-2.5"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <ProjectThumbnail
                        src={thumbUrl}
                        alt={title}
                        className="h-10 w-14 shrink-0 overflow-hidden rounded-lg border border-[var(--studio-border)]"
                        iconClassName="h-4 w-4"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span
                            dir="ltr"
                            className="font-mono text-[10px] font-bold text-[var(--studio-accent)]"
                          >
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <p className="truncate text-xs font-semibold text-[var(--studio-text)]">
                            {title}
                          </p>
                        </div>
                        <p className="mt-0.5 truncate font-mono text-[10px] text-[var(--studio-muted)]">
                          {getTemplateLabel(project.template_type)}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0 || isMutating || !isCompleteDataset}
                        onClick={() => handleMoveSpotlight(idx, -1)}
                        aria-label={t.projects.moveEarlier}
                        title={t.projects.moveEarlier}
                        className="studio-focus-ring flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-[var(--studio-border-control)] text-[var(--studio-text-secondary)] transition-colors hover:border-[var(--studio-border-strong)] hover:text-[var(--studio-accent)] disabled:cursor-not-allowed disabled:opacity-30"
                      >
                        <ArrowLeft
                          className="h-3.5 w-3.5 rtl:rotate-180"
                          aria-hidden="true"
                        />
                      </button>
                      <button
                        type="button"
                        disabled={
                          idx === featuredProjects.length - 1 ||
                          isMutating ||
                          !isCompleteDataset
                        }
                        onClick={() => handleMoveSpotlight(idx, 1)}
                        aria-label={t.projects.moveLater}
                        title={t.projects.moveLater}
                        className="studio-focus-ring flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-[var(--studio-border-control)] text-[var(--studio-text-secondary)] transition-colors hover:border-[var(--studio-border-strong)] hover:text-[var(--studio-accent)] disabled:cursor-not-allowed disabled:opacity-30"
                      >
                        <ArrowRight
                          className="h-3.5 w-3.5 rtl:rotate-180"
                          aria-hidden="true"
                        />
                      </button>
                      <button
                        type="button"
                        disabled={isMutating}
                        aria-pressed={Boolean(project.featured)}
                        onClick={() => handleToggleFeatured(project)}
                        aria-label={t.projects.removeFeatured}
                        title={t.projects.removeFeatured}
                        className="studio-focus-ring flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-[var(--studio-border-strong)] bg-[var(--studio-accent-soft)] text-[var(--studio-accent)] transition-colors hover:border-[var(--studio-danger-border-strong)] hover:bg-[var(--studio-danger-soft)] hover:text-[var(--studio-danger)] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Star
                          className="h-3.5 w-3.5 fill-current"
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      )}

      {/* Two-Row Public-Style Filter Dock */}
      <div className="relative z-20 min-w-0 rounded-2xl border border-[var(--studio-border)] bg-[var(--studio-surface)]/95 p-3">
        {/* Row 1: Search + Template Dropdown + Clear + View Mode Switcher */}
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <div className="relative min-w-0 flex-1 basis-[200px]">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--studio-muted)]"
            />
            <Input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.projects.searchPlaceholder}
              aria-label={t.projects.searchPlaceholder}
              className="h-11 rounded-xl pe-9 ps-10 text-xs"
            />
            {search && (
              <button
                type="button"
                onClick={clearSearchInput}
                aria-label={t.projects.clearSearch}
                className="studio-focus-ring absolute end-3 top-1/2 flex h-5 w-5 -translate-y-1/2 cursor-pointer items-center justify-center rounded text-[var(--studio-muted)] transition-colors hover:text-[var(--studio-accent)]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="w-full sm:w-48">
            <Dropdown
              value={template}
              onChange={setTemplate}
              options={templateOptions}
              leftIcon={Layers}
              placeholder={t.projects.allTemplates}
              ariaLabel={t.projects.allTemplates}
              emptyLabel={t.projects.noOptions}
            />
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {hasActiveFilters && (
              <Button
                variant="ghost"
                size="sm"
                leftIcon={X}
                onClick={clearFilters}
                className="h-11 rounded-xl border border-[var(--studio-border-control)] px-3.5 text-xs"
              >
                {t.projects.clearFilters}
              </Button>
            )}

            <ViewModeSwitcher
              value={viewMode}
              onChange={setViewMode}
              gridLabel={t.projects.gridView}
              tableLabel={t.projects.tableView}
            />
          </div>
        </div>

        {/* Row 2: Dynamic CMS Category Pills */}
        <div className="mt-3 flex min-w-0 items-center gap-2 overflow-x-auto border-t border-[var(--studio-border)] pt-3 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {categoriesLoading && categories.length === 0 ? (
            <>
              <FilterPill
                active={categoryId === 'all'}
                onClick={() => setCategoryId('all')}
              >
                {t.projects.allProjects}
              </FilterPill>
              <div className="studio-skeleton h-7 w-20 shrink-0 rounded-full" />
              <div className="studio-skeleton h-7 w-24 shrink-0 rounded-full" />
              <div className="studio-skeleton h-7 w-20 shrink-0 rounded-full" />
            </>
          ) : categoriesError && categories.length === 0 ? (
            <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--studio-danger)]">
              <span>{t.projects.categoriesError}</span>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => refetchCategories()}
                className="h-7 px-2.5 text-[11px]"
              >
                {t.projects.retry}
              </Button>
            </div>
          ) : (
            <>
              <FilterPill
                active={categoryId === 'all'}
                onClick={() => setCategoryId('all')}
              >
                {t.projects.allProjects}
              </FilterPill>

              {categories.map((cat) => {
                const idStr = String(cat.id);
                const label = cat.label?.[lang] || cat.label?.en || cat.slug;
                return (
                  <FilterPill
                    key={idStr}
                    active={String(categoryId) === idStr}
                    onClick={() => setCategoryId(idStr)}
                  >
                    {label}
                  </FilterPill>
                );
              })}

              {categoriesError && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => refetchCategories()}
                  className="h-7 shrink-0 px-2.5 text-[11px] text-[var(--studio-danger)]"
                >
                  {t.projects.retry}
                </Button>
              )}
            </>
          )}
        </div>

        {hasLoadedProjects && hasActiveFilters && (
          <p className="mt-2.5 text-xs text-[var(--studio-muted)]">
            {t.projects.showingFiltered}{' '}
            <span className="font-mono font-semibold text-[var(--studio-text)] tabular-nums">
              {filteredProjects.length}
            </span>{' '}
            {t.projects.of}{' '}
            <span className="font-mono font-semibold text-[var(--studio-text)] tabular-nums">
              {projects.length}
            </span>
          </p>
        )}
      </div>

      {/* Archive Content */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="overflow-hidden">
              <div className="studio-skeleton aspect-[16/10] w-full" />
              <div className="space-y-2.5 p-4">
                <div className="studio-skeleton h-4 w-2/3 rounded-md" />
                <div className="studio-skeleton h-3 w-full rounded-md" />
                <div className="studio-skeleton h-5 w-1/2 rounded-full" />
              </div>
            </Card>
          ))}
        </div>
      ) : isError && !hasLoadedProjects ? null : projects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title={t.projects.emptyTitle}
          description={t.projects.emptyDescription}
          action={
            <Link
              href="/dashboard/projects/new"
              className="studio-focus-ring inline-flex h-9 items-center gap-2 rounded-lg bg-[var(--studio-accent)] px-4 text-xs font-bold text-[var(--studio-accent-ink)] hover:bg-[var(--studio-accent-hover)]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>{t.projects.newProject}</span>
            </Link>
          }
        />
      ) : filteredProjects.length === 0 ? (
        <EmptyState
          icon={Search}
          title={t.projects.noMatchesTitle}
          description={t.projects.noMatchesDescription}
          action={
            <Button variant="secondary" size="sm" leftIcon={X} onClick={clearFilters}>
              {t.projects.clearFilters}
            </Button>
          }
        />
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredProjects.map((project) => {
            const thumbUrl = getProjectThumbnailUrl(project);
            const title =
              project.title?.[lang] || project.title?.en || project.slug;
            const description =
              project.description?.[lang] || project.description?.en || '';
            const categoryLabel = categoryMap.get(
              String(project.project_category_id)
            );

            return (
              <Card
                key={project.id}
                className="group flex min-w-0 flex-col overflow-hidden"
              >
                {/* 16:10 Image Stage */}
                <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-[var(--studio-border)] bg-[var(--studio-surface-input)]">
                  <ProjectThumbnail
                    src={thumbUrl}
                    alt={title}
                    className="h-full w-full transition-transform duration-300 group-hover:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                    iconClassName="h-8 w-8"
                  />

                  <div className="absolute start-3 top-3">
                    <Badge
                      variant={project.is_published ? 'lime' : 'neutral'}
                      dot
                      className="backdrop-blur-md"
                    >
                      {project.is_published
                        ? t.projects.published
                        : t.projects.draft}
                    </Badge>
                  </div>

                  <button
                    type="button"
                    disabled={isMutating}
                    aria-pressed={Boolean(project.featured)}
                    onClick={() => handleToggleFeatured(project)}
                    aria-label={
                      project.featured
                        ? t.projects.removeFeatured
                        : t.projects.featureAction
                    }
                    title={
                      project.featured
                        ? t.projects.removeFeatured
                        : t.projects.featureAction
                    }
                    className={`studio-focus-ring absolute end-3 top-3 flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border backdrop-blur-md transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${project.featured
                      ? 'border-[var(--studio-border-strong)] bg-[var(--studio-accent)] text-[var(--studio-accent-ink)]'
                      : 'border-[var(--studio-border-control)] bg-[var(--studio-bg)]/75 text-[var(--studio-text-secondary)] hover:border-[var(--studio-accent)] hover:text-[var(--studio-accent)]'
                      }`}
                  >
                    <Star
                      className={`h-3.5 w-3.5 ${project.featured ? 'fill-current' : ''
                        }`}
                      aria-hidden="true"
                    />
                  </button>
                </div>

                {/* Card Body */}
                <div className="flex flex-1 flex-col gap-3 p-4">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant="neutral" mono>
                      {getTemplateLabel(project.template_type)}
                    </Badge>
                    {categoryLabel && (
                      <span className="truncate text-[11px] font-medium text-[var(--studio-muted)]">
                        · {categoryLabel}
                      </span>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-base font-bold text-[var(--studio-text)]">
                      {title}
                    </h3>
                    {description && (
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--studio-muted)]">
                        {description}
                      </p>
                    )}
                  </div>

                  <LocaleBadges project={project} t={t} wrap />
                </div>

                {/* Card Footer */}
                <div className="mt-auto flex items-center justify-between gap-2 border-t border-[var(--studio-border)] bg-[var(--studio-surface-input)]/40 px-4 py-2.5">
                  <span
                    dir="ltr"
                    className="truncate font-mono text-[10px] text-[var(--studio-muted)]"
                  >
                    /{project.slug}
                  </span>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <Link
                      href={`/dashboard/projects/${project.id}`}
                      className="studio-focus-ring inline-flex h-7 items-center gap-1 rounded-lg border border-[var(--studio-border-control)] px-2.5 text-xs font-semibold text-[var(--studio-text-secondary)] transition-colors hover:border-[var(--studio-border-strong)] hover:text-[var(--studio-accent)]"
                    >
                      <Edit3 className="h-3 w-3" aria-hidden="true" />
                      <span>{t.projects.edit}</span>
                    </Link>
                    <button
                      type="button"
                      disabled={isMutating}
                      onClick={() => handleDelete(project)}
                      aria-label={t.projects.delete}
                      title={t.projects.delete}
                      className="studio-focus-ring flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-[var(--studio-border-control)] text-[var(--studio-muted)] transition-colors hover:border-[var(--studio-danger-border-strong)] hover:bg-[var(--studio-danger-soft)] hover:text-[var(--studio-danger)] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card className="min-w-0 overflow-hidden">
          <div className="w-full min-w-0 overflow-x-auto">
            <table className="w-full min-w-[850px] text-start text-xs">
              <thead className="border-b border-[var(--studio-border)] bg-[var(--studio-surface-input)]/60 font-mono text-[10px] uppercase tracking-wider text-[var(--studio-muted)] rtl:font-sans rtl:tracking-normal">
                <tr>
                  <th scope="col" className="min-w-[260px] px-4 py-3 text-start">
                    {t.projects.tableProject}
                  </th>
                  <th
                    scope="col"
                    className="min-w-[140px] whitespace-nowrap px-4 py-3 text-start"
                  >
                    {t.projects.tableTemplate}
                  </th>
                  <th
                    scope="col"
                    className="min-w-[180px] whitespace-nowrap px-4 py-3 text-start"
                  >
                    {t.projects.tableLocales}
                  </th>
                  <th
                    scope="col"
                    className="min-w-[120px] whitespace-nowrap px-4 py-3 text-start"
                  >
                    {t.projects.tableStatus}
                  </th>
                  <th
                    scope="col"
                    className="min-w-[150px] whitespace-nowrap px-4 py-3 text-end"
                  >
                    {t.projects.tableActions}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--studio-border)]">
                {filteredProjects.map((project) => {
                  const thumbUrl = getProjectThumbnailUrl(project);
                  const title =
                    project.title?.[lang] || project.title?.en || project.slug;

                  return (
                    <tr
                      key={project.id}
                      className="transition-colors hover:bg-[var(--studio-neutral-soft)]"
                    >
                      <td className="max-w-[320px] px-4 py-3">
                        <div className="flex items-center gap-3">
                          <ProjectThumbnail
                            src={thumbUrl}
                            alt={title}
                            className="h-9 w-12 shrink-0 overflow-hidden rounded-md border border-[var(--studio-border)]"
                            iconClassName="h-3.5 w-3.5"
                          />
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-[var(--studio-text)]">
                              {title}
                            </p>
                            <p
                              dir="ltr"
                              className="truncate font-mono text-[10px] text-[var(--studio-muted)]"
                            >
                              /{project.slug}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <Badge variant="neutral" mono>
                          {getTemplateLabel(project.template_type)}
                        </Badge>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <LocaleBadges project={project} t={t} wrap={false} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <Badge
                          variant={project.is_published ? 'lime' : 'neutral'}
                          dot
                        >
                          {project.is_published
                            ? t.projects.published
                            : t.projects.draft}
                        </Badge>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <div className="flex shrink-0 items-center justify-end gap-1.5">
                          <button
                            type="button"
                            disabled={isMutating}
                            aria-pressed={Boolean(project.featured)}
                            onClick={() => handleToggleFeatured(project)}
                            aria-label={
                              project.featured
                                ? t.projects.removeFeatured
                                : t.projects.featureAction
                            }
                            title={
                              project.featured
                                ? t.projects.removeFeatured
                                : t.projects.featureAction
                            }
                            className={`studio-focus-ring flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg border transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${project.featured
                              ? 'border-[var(--studio-border-strong)] bg-[var(--studio-accent-soft)] text-[var(--studio-accent)]'
                              : 'border-[var(--studio-border-control)] text-[var(--studio-muted)] hover:border-[var(--studio-border-strong)] hover:text-[var(--studio-accent)]'
                              }`}
                          >
                            <Star
                              className={`h-3.5 w-3.5 ${project.featured ? 'fill-current' : ''
                                }`}
                              aria-hidden="true"
                            />
                          </button>
                          <Link
                            href={`/dashboard/projects/${project.id}`}
                            className="studio-focus-ring inline-flex h-7 shrink-0 items-center rounded-lg border border-[var(--studio-border-control)] px-2.5 text-xs font-medium text-[var(--studio-text-secondary)] transition-colors hover:border-[var(--studio-border-strong)] hover:text-[var(--studio-accent)]"
                          >
                            {t.projects.edit}
                          </Link>
                          <button
                            type="button"
                            disabled={isMutating}
                            onClick={() => handleDelete(project)}
                            aria-label={t.projects.delete}
                            title={t.projects.delete}
                            className="studio-focus-ring flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[var(--studio-border-control)] text-[var(--studio-muted)] transition-colors hover:border-[var(--studio-danger-border-strong)] hover:bg-[var(--studio-danger-soft)] hover:text-[var(--studio-danger)] disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        entityType={t.projects.deleteEntity}
        itemName={
          deleteTarget?.title?.[lang] ||
          deleteTarget?.title?.en ||
          deleteTarget?.slug ||
          ''
        }
        warningNote={t.projects.deleteWarning}
        isPending={deleteProject.isPending}
        error={deleteError}
        onClose={() => {
          if (deleteProject.isPending) return;
          setDeleteTarget(null);
          setDeleteError(null);
        }}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
