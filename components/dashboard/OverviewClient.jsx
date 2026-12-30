'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import {
  Activity,
  BarChart3,
  CheckCircle2,
  Download,
  Eye,
  FileText,
  FolderKanban,
  Inbox,
  Plus,
  RefreshCw,
  Sliders,
  TrendingUp,
  Upload,
} from 'lucide-react';
import {
  useAdminProjects,
  useDashboardOverview,
  useSiteSettings,
  useUpdateSiteSettings,
  useUploadSiteMedia,
} from '@/lib/dashboard-api/hooks';
import { useDashboardQueryState } from '@/lib/dashboard/navigation/useDashboardQueryState';
import { useDashboardLocale } from './i18n';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  EmptyState,
  ErrorState,
} from './ui';

const RANGES = ['7d', '30d', '90d'];

const OVERVIEW_QUERY_SCHEMA = {
  range: {
    type: 'enum',
    allowed: RANGES,
    defaultValue: '30d',
    history: 'replace',
  },
};

function toFiniteNumber(val) {
  return typeof val === 'number' && Number.isFinite(val) ? val : null;
}

function formatActivityTimestamp(value, lang) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleString(lang === 'ar' ? 'ar' : 'en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

function TrafficChart({ series = [], isLoading, t }) {
  const [activeIdx, setActiveIdx] = useState(null);

  const chart = useMemo(() => {
    const width = 640;
    const height = 196;
    const padX = 16;
    const padY = 20;
    const safeSeries = Array.isArray(series) ? series : [];

    const validValues = safeSeries.flatMap((d) => {
      const v = toFiniteNumber(d?.views);
      const c = toFiniteNumber(d?.cvDownloads);
      return [v, c].filter((n) => n !== null);
    });

    const maxVal = Math.max(1, ...validValues);
    const stepX =
      safeSeries.length > 1
        ? (width - padX * 2) / (safeSeries.length - 1)
        : 0;
    const hitWidth =
      safeSeries.length > 1 ? Math.max(8, stepX) : width - padX * 2;

    const points = safeSeries.map((item, i) => {
      const views = toFiniteNumber(item?.views);
      const cvDownloads = toFiniteNumber(item?.cvDownloads);
      const x =
        safeSeries.length === 1 ? width / 2 : padX + i * stepX;
      const yViews =
        views !== null
          ? height - padY - (views / maxVal) * (height - padY * 2)
          : null;
      const yCv =
        cvDownloads !== null
          ? height - padY - (cvDownloads / maxVal) * (height - padY * 2)
          : null;
      return {
        x,
        yViews,
        yCv,
        views,
        cvDownloads,
        date: item?.date || '',
      };
    });

    const buildLinePath = (pts, key) => {
      let path = '';
      let started = false;
      pts.forEach((p) => {
        if (p[key] === null) {
          started = false;
          return;
        }
        path += `${started ? 'L' : 'M'} ${p.x.toFixed(1)} ${p[key].toFixed(1)} `;
        started = true;
      });
      return path.trim();
    };

    const viewsLinePath = buildLinePath(points, 'yViews');
    const cvLinePath = buildLinePath(points, 'yCv');

    const validViewsPts = points.filter((p) => p.yViews !== null);
    const areaPath =
      validViewsPts.length > 1
        ? `${viewsLinePath} L ${validViewsPts[validViewsPts.length - 1].x.toFixed(1)} ${height - padY} L ${validViewsPts[0].x.toFixed(1)} ${height - padY} Z`
        : '';

    return {
      width,
      height,
      padY,
      maxVal,
      hitWidth,
      points,
      viewsLinePath,
      cvLinePath,
      areaPath,
    };
  }, [series]);

  if (isLoading) {
    return <div className="studio-skeleton h-52 w-full rounded-xl" />;
  }

  if (!chart.points.length) {
    return (
      <EmptyState
        icon={BarChart3}
        title={t.overview.noTelemetryPoints}
        className="min-h-[208px] py-8"
      />
    );
  }

  const safeActiveIdx =
    activeIdx !== null && activeIdx >= 0 && activeIdx < chart.points.length
      ? activeIdx
      : chart.points.length - 1;
  const activePoint = chart.points[safeActiveIdx];

  const handlePointKeyDown = (e, idx) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      setActiveIdx(Math.min(chart.points.length - 1, idx + 1));
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setActiveIdx(Math.max(0, idx - 1));
    }
  };

  const firstDate = chart.points[0]?.date;
  const lastDate = chart.points[chart.points.length - 1]?.date;

  return (
    <div className="space-y-2.5" dir="ltr">
      {/* Live Readout + Legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-mono text-[11px] text-[var(--studio-muted)]">
          {activePoint?.date || '—'}
        </span>
        <div className="flex items-center gap-4 font-mono text-[11px] tabular-nums">
          <span className="inline-flex items-center gap-1.5 text-[var(--studio-accent)]">
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full bg-[var(--studio-accent)]"
            />
            {activePoint?.views !== null ? activePoint.views : '—'}{' '}
            {t.overview.legendViews}
          </span>
          <span className="inline-flex items-center gap-1.5 text-[var(--studio-info)]">
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full bg-[var(--studio-info)]"
            />
            {activePoint?.cvDownloads !== null ? activePoint.cvDownloads : '—'}{' '}
            {t.overview.legendCv}
          </span>
        </div>
      </div>

      <div className="relative h-52 w-full overflow-hidden rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-input)] p-2">
        <svg
          viewBox={`0 0 ${chart.width} ${chart.height}`}
          preserveAspectRatio="none"
          className="h-full w-full"
          role="img"
          aria-label={t.overview.trafficTitle}
          onMouseLeave={() => setActiveIdx(null)}
        >
          <defs>
            <linearGradient id="studioTrafficFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--studio-accent)" stopOpacity="0.22" />
              <stop offset="100%" stopColor="var(--studio-accent)" stopOpacity="0" />
            </linearGradient>
          </defs>

          {[0.25, 0.5, 0.75].map((ratio) => (
            <line
              key={ratio}
              x1="0"
              x2={chart.width}
              y1={chart.height * ratio}
              y2={chart.height * ratio}
              stroke="var(--studio-border)"
              strokeDasharray="4 4"
            />
          ))}

          {chart.areaPath && (
            <path d={chart.areaPath} fill="url(#studioTrafficFill)" />
          )}

          {chart.cvLinePath && (
            <path
              d={chart.cvLinePath}
              fill="none"
              stroke="var(--studio-info)"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeOpacity="0.8"
            />
          )}

          {chart.viewsLinePath && (
            <path
              d={chart.viewsLinePath}
              fill="none"
              stroke="var(--studio-accent)"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {chart.points.map((pt, idx) => {
            const isSelected = safeActiveIdx === idx && activeIdx !== null;
            return (
              <g key={pt.date || idx}>
                {isSelected && (
                  <line
                    x1={pt.x}
                    x2={pt.x}
                    y1={0}
                    y2={chart.height}
                    stroke="var(--studio-border-strong)"
                    strokeDasharray="3 3"
                  />
                )}
                {pt.yViews !== null && (
                  <circle
                    cx={pt.x}
                    cy={pt.yViews}
                    r={isSelected ? 4.5 : chart.points.length === 1 ? 4 : 2}
                    fill="var(--studio-accent)"
                  />
                )}
                {pt.yCv !== null && (
                  <circle
                    cx={pt.x}
                    cy={pt.yCv}
                    r={isSelected ? 3.5 : chart.points.length === 1 ? 3 : 1.5}
                    fill="var(--studio-info)"
                  />
                )}
                <rect
                  x={pt.x - chart.hitWidth / 2}
                  y={0}
                  width={chart.hitWidth}
                  height={chart.height}
                  fill="transparent"
                  tabIndex={0}
                  role="button"
                  aria-label={`${pt.date}: ${pt.views ?? '—'} ${t.overview.legendViews}, ${pt.cvDownloads ?? '—'} ${t.overview.legendCv}`}
                  className="cursor-pointer outline-none"
                  onMouseEnter={() => setActiveIdx(idx)}
                  onFocus={() => setActiveIdx(idx)}
                  onClick={() => setActiveIdx(idx)}
                  onKeyDown={(e) => handlePointKeyDown(e, idx)}
                />
              </g>
            );
          })}
        </svg>

        {/* Y-Axis Scale Hint */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute start-2.5 top-2 font-mono text-[10px] text-[var(--studio-muted)]"
        >
          {chart.maxVal}
        </span>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-1.5 start-2.5 font-mono text-[10px] text-[var(--studio-muted)]"
        >
          0
        </span>
      </div>

      {/* X-Axis Start / End Date Context */}
      {firstDate && (
        <div className="flex items-center justify-between font-mono text-[10px] text-[var(--studio-muted)]">
          <span>{firstDate}</span>
          {lastDate && lastDate !== firstDate && <span>{lastDate}</span>}
        </div>
      )}
    </div>
  );
}

export default function OverviewClient() {
  const { values, setParam, canonicalize } = useDashboardQueryState(OVERVIEW_QUERY_SCHEMA);
  const range = values.range;
  const setRange = (nextRange) => setParam('range', nextRange, { history: 'replace' });

  useEffect(() => {
    canonicalize({ history: 'replace' });
  }, [canonicalize]);

  const cvInputRef = useRef(null);
  const { lang, t } = useDashboardLocale();

  const { data, isLoading, isFetching, isError, error, refetch } =
    useDashboardOverview(range);
  const {
    data: settingsRes,
    isLoading: settingsLoading,
    isError: settingsError,
    error: settingsErr,
    refetch: refetchSettings,
  } = useSiteSettings();
  const {
    data: projectsRes,
    isLoading: projectsLoading,
    isError: projectsError,
  } = useAdminProjects();
  const updateSettings = useUpdateSiteSettings();
  const uploadMedia = useUploadSiteMedia();

  const settings = settingsRes?.data || null;
  const projectsList = Array.isArray(projectsRes?.data) ? projectsRes.data : null;
  const totalProjectsFromMeta = toFiniteNumber(projectsRes?.meta?.total);
  const isProjectsComplete =
    !projectsLoading &&
    !projectsError &&
    projectsList !== null &&
    (totalProjectsFromMeta === null || projectsList.length >= totalProjectsFromMeta);

  const featuredCount = isProjectsComplete
    ? projectsList.filter((p) => Boolean(p.featured)).length
    : null;

  const swiperCap =
    typeof settings?.home_swiper_cap === 'number' &&
    Number.isFinite(settings.home_swiper_cap) &&
    settings.home_swiper_cap > 0
      ? settings.home_swiper_cap
      : null;

  const swiperPercent =
    featuredCount !== null && swiperCap !== null
      ? Math.min(100, Math.round((featuredCount / swiperCap) * 100))
      : null;

  const isAvailabilityKnown =
    Boolean(settings) &&
    typeof settings.is_available === 'boolean';
  const isAvailable = isAvailabilityKnown ? settings.is_available : false;

  const isCvKnown = Boolean(settings) && settings.media !== undefined;
  const hasCv = isCvKnown ? Boolean(settings.media?.cv) : false;

  const handleToggleAvailability = async () => {
    if (updateSettings.isPending || !isAvailabilityKnown) return;
    try {
      await updateSettings.mutateAsync({ is_available: !isAvailable });
      toast.success(
        !isAvailable
          ? t.overview.availabilityOnToast
          : t.overview.availabilityOffToast
      );
    } catch (err) {
      toast.error(err?.message || t.overview.availabilityErrorToast);
    }
  };

  const handleCvUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      toast.error(t.overview.cvPdfOnlyError);
      e.target.value = '';
      return;
    }

    try {
      await uploadMedia.mutateAsync({ collection: 'cv', file });
      toast.success(t.overview.cvUploadSuccessToast);
    } catch (err) {
      toast.error(err?.message || t.overview.cvUploadErrorToast);
    } finally {
      e.target.value = '';
    }
  };

  const formatActivityLabel = (action = '') =>
    t.overview.activityEvents?.[action] || action;

  const rangeDisplayLabel = t.overview.ranges?.[range] || range;

  const totalViewsVal = toFiniteNumber(data?.totalViews);
  const projectsPubVal = toFiniteNumber(data?.projectsPublished);
  const projectsTotVal = toFiniteNumber(data?.projectsTotal);
  const unreadVal = toFiniteNumber(data?.unreadMessages);
  const servicesVal = toFiniteNumber(data?.servicesTotal);
  const newsVal = toFiniteNumber(data?.newsTotal);
  const cvDownloadsVal = toFiniteNumber(data?.cvDownloads);

  const hasOverviewData = Boolean(data);

  const kpis = [
    {
      key: 'views',
      label: `${t.overview.viewsInRange} (${rangeDisplayLabel})`,
      value: totalViewsVal !== null ? totalViewsVal : '—',
      sub: `${rangeDisplayLabel} · ${t.overview.rangeWindowLabel}`,
      icon: Eye,
      accent: true,
    },
    {
      key: 'projects',
      label: t.overview.publishedProjects,
      value:
        projectsPubVal !== null && projectsTotVal !== null
          ? `${projectsPubVal} / ${projectsTotVal}`
          : '—',
      sub:
        featuredCount !== null
          ? swiperCap !== null
            ? `${t.overview.homeSwiper}: ${featuredCount} / ${swiperCap}`
            : `${t.overview.homeSwiper}: ${featuredCount}`
          : t.overview.homeSwiper,
      progress: swiperPercent,
      icon: FolderKanban,
    },
    {
      key: 'inquiries',
      label: t.overview.unreadMessages,
      value: unreadVal !== null ? unreadVal : '—',
      sub: `${servicesVal !== null ? servicesVal : '—'} ${t.overview.services} · ${newsVal !== null ? newsVal : '—'} ${t.overview.news}`,
      icon: Inbox,
    },
    {
      key: 'cv',
      label: t.overview.cvDownloads,
      value: cvDownloadsVal !== null ? cvDownloadsVal : '—',
      sub: `${rangeDisplayLabel} · ${t.overview.trackedDownloadsLabel}`,
      icon: Download,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-[var(--studio-text)] sm:text-3xl">
            {t.overview.title}
          </h1>
          <p className="mt-1 text-sm text-[var(--studio-muted)]">
            {t.overview.subtitle}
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
              {t.overview.refreshing}
            </span>
          )}

          <Link
            href="/dashboard/projects/new"
            className="studio-focus-ring inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-lg bg-[var(--studio-accent)] px-4 text-xs font-bold text-[var(--studio-accent-ink)] transition-colors hover:bg-[var(--studio-accent-hover)] sm:text-sm"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{t.overview.newProject}</span>
          </Link>
        </div>
      </div>

      {/* Overview Error Banner (both initial error and background refetch error) */}
      {isError && (
        <ErrorState
          title={t.overview.loadErrorTitle}
          message={error?.message || t.overview.loadErrorMessage}
          onRetry={() => refetch()}
          retryLabel={t.overview.retry}
        />
      )}

      {/* 4 KPI Cards — hidden only when initial load failed with no cached data */}
      {(!isError || hasOverviewData) && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {kpis.map((kpi) => {
            const Icon = kpi.icon;
            return (
              <Card key={kpi.key} className="p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[var(--studio-muted)]">
                    {kpi.label}
                  </span>
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--studio-border-strong)] bg-[var(--studio-accent-soft)] text-[var(--studio-accent)]">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                </div>

                {isLoading ? (
                  <div className="studio-skeleton mt-3 h-8 w-20 rounded-md" />
                ) : (
                  <p
                    dir="ltr"
                    className={`mt-3 font-mono text-3xl font-black tracking-tight tabular-nums ${
                      kpi.accent
                        ? 'text-[var(--studio-accent)]'
                        : 'text-[var(--studio-text)]'
                    }`}
                  >
                    {kpi.value}
                  </p>
                )}

                <p className="mt-1.5 text-xs text-[var(--studio-muted)]">
                  {kpi.sub}
                </p>

                {typeof kpi.progress === 'number' && !isLoading && (
                  <div
                    role="progressbar"
                    aria-valuenow={featuredCount}
                    aria-valuemin={0}
                    aria-valuemax={swiperCap}
                    aria-label={t.overview.homeSwiper}
                    className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--studio-neutral-soft)]"
                  >
                    <div
                      className="h-full rounded-full bg-[var(--studio-accent)] transition-all motion-reduce:transition-none"
                      style={{ width: `${kpi.progress}%` }}
                    />
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      {/* Traffic Analytics + Live Portfolio Controls */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-8">
          <CardHeader className="items-center">
            <div className="flex items-center gap-2">
              <TrendingUp
                className="h-4 w-4 shrink-0 text-[var(--studio-accent)]"
                aria-hidden="true"
              />
              <CardTitle>{t.overview.trafficTitle}</CardTitle>
            </div>

            <div className="flex items-center gap-1 rounded-full border border-[var(--studio-border)] bg-[var(--studio-surface-input)] p-1">
              {RANGES.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRange(r)}
                  aria-pressed={range === r}
                  className={`studio-focus-ring cursor-pointer rounded-full px-3 py-1 font-mono text-xs font-semibold transition-colors rtl:font-sans ${
                    range === r
                      ? 'bg-[var(--studio-accent)] text-[var(--studio-accent-ink)]'
                      : 'text-[var(--studio-muted)] hover:text-[var(--studio-text)]'
                  }`}
                >
                  {t.overview.ranges?.[r] || r}
                </button>
              ))}
            </div>
          </CardHeader>

          <CardContent className="space-y-5">
            {isError && !hasOverviewData ? (
              <EmptyState
                icon={BarChart3}
                title={t.overview.loadErrorTitle}
                className="min-h-[208px] py-8"
              />
            ) : (
              <TrafficChart
                series={data?.series || []}
                isLoading={isLoading}
                t={t}
              />
            )}

            {/* Top Referral Sources */}
            <div className="border-t border-[var(--studio-border)] pt-4">
              <p className="mb-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--studio-muted)] rtl:font-sans rtl:tracking-normal">
                {t.overview.topReferrals}
              </p>
              {isLoading ? (
                <div className="studio-skeleton h-7 w-48 rounded-full" />
              ) : data?.topReferrals?.length ? (
                <div className="flex flex-wrap gap-2">
                  {data.topReferrals.map((ref) => (
                    <span
                      key={ref.source}
                      className="inline-flex items-center gap-2 rounded-full border border-[var(--studio-border)] bg-[var(--studio-surface-input)] px-3 py-1 text-xs"
                    >
                      <span
                        dir="ltr"
                        className="font-mono text-[var(--studio-text-secondary)]"
                      >
                        {ref.source}
                      </span>
                      <span
                        dir="ltr"
                        className="rounded-full bg-[var(--studio-accent-soft)] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[var(--studio-accent)] tabular-nums"
                      >
                        {ref.count}
                      </span>
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[var(--studio-muted)]">
                  {t.overview.noReferrals}
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Live Portfolio Controls */}
        <Card className="lg:col-span-4">
          <CardHeader className="items-center">
            <div className="flex items-center gap-2">
              <Sliders
                className="h-4 w-4 shrink-0 text-[var(--studio-accent)]"
                aria-hidden="true"
              />
              <CardTitle>{t.overview.liveControls}</CardTitle>
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            {settingsLoading ? (
              <div className="space-y-3">
                <div className="studio-skeleton h-28 w-full rounded-xl" />
                <div className="studio-skeleton h-28 w-full rounded-xl" />
              </div>
            ) : settingsError && !settings ? (
              <ErrorState
                message={settingsErr?.message || t.overview.settingsErrorMessage}
                onRetry={() => refetchSettings()}
                retryLabel={t.overview.retry}
                className="py-6"
              />
            ) : (
              <>
                {/* Availability Toggle */}
                <div className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-input)] p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold text-[var(--studio-text)]">
                          {t.overview.availabilityLabel}
                        </p>
                        {isAvailabilityKnown && (
                          <Badge variant={isAvailable ? 'lime' : 'neutral'} dot>
                            {isAvailable
                              ? t.overview.statusAvailable
                              : t.overview.statusUnavailable}
                          </Badge>
                        )}
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-[var(--studio-muted)]">
                        {t.overview.availabilityDesc}
                      </p>
                    </div>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={isAvailable}
                      aria-label={t.overview.availabilityLabel}
                      disabled={updateSettings.isPending || !isAvailabilityKnown}
                      onClick={handleToggleAvailability}
                      className={`studio-focus-ring relative mt-0.5 inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                        isAvailable
                          ? 'border-[var(--studio-accent)] bg-[var(--studio-accent-soft)]'
                          : 'border-[var(--studio-border-hover)] bg-[var(--studio-neutral-soft)]'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full transition-transform motion-reduce:transition-none ${
                          isAvailable
                            ? 'translate-x-5 bg-[var(--studio-accent)] rtl:-translate-x-5'
                            : 'translate-x-1 bg-[var(--studio-muted)] rtl:-translate-x-1'
                        }`}
                      />
                    </button>
                  </div>
                </div>

                {/* Quick CV PDF Upload */}
                <div className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-input)] p-4">
                  <div className="flex items-start gap-2.5">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--studio-border)] bg-[var(--studio-surface-elevated)] text-[var(--studio-accent)]">
                      <FileText className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-[var(--studio-text)]">
                        {t.overview.cvUploadLabel}
                      </p>
                      {isCvKnown && (
                        <div className="mt-1 flex items-center gap-1.5 text-xs text-[var(--studio-muted)]">
                          {hasCv ? (
                            <>
                              <CheckCircle2
                                className="h-3.5 w-3.5 shrink-0 text-[var(--studio-accent)]"
                                aria-hidden="true"
                              />
                              <span>{t.overview.cvUploaded}</span>
                            </>
                          ) : (
                            <span>{t.overview.cvMissing}</span>
                          )}
                        </div>
                      )}

                      <input
                        ref={cvInputRef}
                        type="file"
                        accept="application/pdf"
                        onChange={handleCvUpload}
                        className="hidden"
                      />
                      <Button
                        variant="secondary"
                        size="sm"
                        leftIcon={Upload}
                        loading={uploadMedia.isPending}
                        onClick={() => cvInputRef.current?.click()}
                        className="mt-3 w-full"
                      >
                        {uploadMedia.isPending
                          ? t.overview.uploadingCv
                          : t.overview.uploadCv}
                      </Button>
                    </div>
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity Feed */}
      <Card>
        <CardHeader className="items-center">
          <div className="flex items-center gap-2">
            <Activity
              className="h-4 w-4 shrink-0 text-[var(--studio-accent)]"
              aria-hidden="true"
            />
            <CardTitle>{t.overview.recentActivity}</CardTitle>
          </div>
          {data?.recentActivity?.length ? (
            <Badge variant="neutral" mono>
              {data.recentActivity.length}
            </Badge>
          ) : null}
        </CardHeader>

        <CardContent>
          {isLoading ? (
            <div className="space-y-2.5">
              {[0, 1, 2].map((i) => (
                <div key={i} className="studio-skeleton h-10 w-full rounded-lg" />
              ))}
            </div>
          ) : data?.recentActivity?.length ? (
            <div className="divide-y divide-[var(--studio-border)]">
              {data.recentActivity.map((item) => {
                const readableLabel = formatActivityLabel(item.action);
                const hasReadableOverride = readableLabel !== item.action;
                const formattedDate = formatActivityTimestamp(item.createdAt, lang);

                return (
                  <div
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs first:pt-0 last:pb-0"
                  >
                    <div className="flex min-w-0 flex-wrap items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="h-2 w-2 shrink-0 rounded-full bg-[var(--studio-accent)]"
                      />
                      <span className="font-semibold text-[var(--studio-text)]">
                        {readableLabel}
                      </span>
                      {hasReadableOverride && (
                        <span
                          dir="ltr"
                          className="font-mono text-[10px] text-[var(--studio-muted)]"
                        >
                          {item.action}
                        </span>
                      )}
                      {item.targetType && (
                        <Badge variant="neutral" mono>
                          {item.targetType}
                          {item.targetId ? ` #${item.targetId}` : ''}
                        </Badge>
                      )}
                    </div>

                    <div className="flex items-center gap-3 text-[11px] text-[var(--studio-muted)]">
                      {item.actor?.name && (
                        <span className="font-medium text-[var(--studio-text-secondary)]">
                          {item.actor.name}
                        </span>
                      )}
                      {formattedDate && (
                        <span dir="ltr" className="font-mono tabular-nums">
                          {formattedDate}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <EmptyState
              icon={Activity}
              title={t.overview.noActivity}
              className="py-8"
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
