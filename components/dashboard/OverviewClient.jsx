'use client';

import { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import {
  Activity,
  ArrowUpRight,
  CheckCircle2,
  Download,
  Eye,
  FileText,
  FolderKanban,
  Inbox,
  RefreshCw,
  Sliders,
  Sparkles,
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
import { useDashboardLocale } from './i18n';

const RANGES = ['7d', '30d', '90d'];

function TrafficChart({ series = [], isLoading }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const chart = useMemo(() => {
    const width = 640;
    const height = 190;
    const padX = 12;
    const padY = 18;
    const safeSeries = series.length > 0 ? series : [];
    const maxVal = Math.max(
      1,
      ...safeSeries.map((d) => Math.max(d.views || 0, d.cvDownloads || 0))
    );

    const stepX =
      safeSeries.length > 1
        ? (width - padX * 2) / (safeSeries.length - 1)
        : 0;

    const points = safeSeries.map((item, i) => {
      const x = padX + i * stepX;
      const y =
        height - padY - ((item.views || 0) / maxVal) * (height - padY * 2);
      return { x, y, ...item };
    });

    const linePath = points
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(' ');

    const areaPath =
      points.length > 0
        ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${height - padY} L ${points[0].x.toFixed(1)} ${height - padY} Z`
        : '';

    return { width, height, padY, points, linePath, areaPath };
  }, [series]);

  if (isLoading) {
    return (
      <div className="h-48 w-full animate-pulse rounded-2xl bg-white/[0.03]" />
    );
  }

  if (!chart.points.length) {
    return (
      <div className="flex h-48 items-center justify-center rounded-2xl border border-dashed border-white/10 text-xs text-zinc-500">
        No telemetry points available.
      </div>
    );
  }

  const activePoint =
    hoveredIdx !== null && chart.points[hoveredIdx]
      ? chart.points[hoveredIdx]
      : chart.points[chart.points.length - 1];

  return (
    <div className="space-y-3" dir="ltr">
      <div className="flex items-center justify-between text-xs">
        <span className="font-mono text-zinc-400">{activePoint?.date}</span>
        <div className="flex items-center gap-4 font-mono">
          <span className="text-[#b6f04a]">
            {activePoint?.views ?? 0} views
          </span>
          <span className="text-emerald-300">
            {activePoint?.cvDownloads ?? 0} CV
          </span>
        </div>
      </div>

      <div className="relative h-48 w-full overflow-hidden rounded-2xl border border-white/8 bg-[#0a0b09]/90 p-2">
        <svg
          viewBox={`0 0 ${chart.width} ${chart.height}`}
          preserveAspectRatio="none"
          className="h-full w-full"
          onMouseLeave={() => setHoveredIdx(null)}
        >
          <defs>
            <linearGradient id="studioTrafficFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#b6f04a" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#b6f04a" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {[0.25, 0.5, 0.75].map((ratio) => (
            <line
              key={ratio}
              x1="0"
              x2={chart.width}
              y1={chart.height * ratio}
              y2={chart.height * ratio}
              stroke="rgba(255,255,255,0.05)"
              strokeDasharray="4 4"
            />
          ))}

          {chart.areaPath && (
            <path d={chart.areaPath} fill="url(#studioTrafficFill)" />
          )}

          {chart.linePath && (
            <path
              d={chart.linePath}
              fill="none"
              stroke="#b6f04a"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {chart.points.map((pt, idx) => (
            <g key={pt.date}>
              <circle
                cx={pt.x}
                cy={pt.y}
                r={hoveredIdx === idx ? 5 : 2.5}
                fill={hoveredIdx === idx ? '#e4ff9e' : '#b6f04a'}
                className="transition-all"
              />
              <rect
                x={pt.x - 10}
                y={0}
                width={20}
                height={chart.height}
                fill="transparent"
                onMouseEnter={() => setHoveredIdx(idx)}
              />
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}

export default function OverviewClient() {
  const [range, setRange] = useState('30d');
  const cvInputRef = useRef(null);
  const { t } = useDashboardLocale();

  const { data, isLoading, isError, error, refetch } =
    useDashboardOverview(range);
  const { data: settingsRes } = useSiteSettings();
  const { data: projectsRes } = useAdminProjects();
  const updateSettings = useUpdateSiteSettings();
  const uploadMedia = useUploadSiteMedia();

  const settings = settingsRes?.data || null;
  const projects = projectsRes?.data || [];
  const featuredCount = projects.filter((p) => p.featured).length;
  const isAvailable = Boolean(settings?.is_available);

  const handleToggleAvailability = async () => {
    try {
      await updateSettings.mutateAsync({ is_available: !isAvailable });
      toast.success(
        !isAvailable
          ? 'Portfolio status set to Available for Freelance.'
          : 'Portfolio status set to Unavailable.'
      );
    } catch (err) {
      toast.error(err?.message || 'Unable to update availability.');
    }
  };

  const handleCvUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      toast.error('Only PDF files are accepted for CV uploads.');
      e.target.value = '';
      return;
    }

    try {
      await uploadMedia.mutateAsync({ collection: 'cv', file });
      toast.success('Private CV PDF uploaded successfully.');
    } catch (err) {
      toast.error(err?.message || 'CV upload failed.');
    } finally {
      e.target.value = '';
    }
  };

  const kpis = [
    {
      label: t.overview.monthlyViews,
      value: data?.totalViews ?? 0,
      sub: `${range} telemetry window`,
      icon: Eye,
      accent: true,
    },
    {
      label: t.overview.publishedProjects,
      value: `${data?.projectsPublished ?? 0} / ${data?.projectsTotal ?? 0}`,
      sub: `${t.overview.homeSwiper}: ${featuredCount} / 6`,
      icon: FolderKanban,
    },
    {
      label: t.overview.unreadMessages,
      value: data?.unreadMessages ?? 0,
      sub: `${data?.servicesTotal ?? 0} ${t.overview.services} • ${data?.newsTotal ?? 0} ${t.overview.news}`,
      icon: Inbox,
    },
    {
      label: t.overview.cvDownloads,
      value: data?.cvDownloads ?? 0,
      sub: `${range} tracked downloads`,
      icon: Download,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header + Range Switcher */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white sm:text-3xl">
            {t.overview.title}
          </h1>
          <p className="mt-1 text-sm text-zinc-400">{t.overview.subtitle}</p>
        </div>

        <div className="flex items-center gap-1.5 rounded-full border border-white/10 bg-[#11130e] p-1">
          {RANGES.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRange(r)}
              className={`cursor-pointer rounded-full px-3.5 py-1 font-mono text-xs font-semibold transition ${
                range === r
                  ? 'bg-[#b6f04a] text-[#080a08]'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {isError && (
        <div className="studio-card flex items-center justify-between gap-4 rounded-2xl border-rose-500/30 p-4 text-sm text-rose-200">
          <span>{error?.message || 'Failed to load dashboard overview.'}</span>
          <button
            type="button"
            onClick={() => refetch()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-semibold text-white hover:border-[#b6f04a]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            {t.overview.retry}
          </button>
        </div>
      )}

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="studio-card rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-zinc-400">
                  {kpi.label}
                </span>
                <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#b6f04a]/25 bg-[#b6f04a]/10 text-[#b6f04a]">
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p
                className={`mt-3 font-mono text-3xl font-black ${
                  kpi.accent ? 'text-[#b6f04a]' : 'text-white'
                }`}
              >
                {isLoading ? '—' : kpi.value}
              </p>
              <p className="mt-1.5 text-xs text-zinc-500">{kpi.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Traffic Chart + Live Portfolio Controls */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="studio-card rounded-2xl p-5 lg:col-span-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <TrendingUp className="h-4 w-4 text-[#b6f04a]" />
              <span>{t.overview.trafficTitle}</span>
            </div>
            <span className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-0.5 font-mono text-[11px] text-zinc-400">
              UTC • {range}
            </span>
          </div>

          <TrafficChart series={data?.series || []} isLoading={isLoading} />

          {/* Top Referral Sources Pills */}
          <div className="mt-5 border-t border-white/8 pt-4">
            <p className="mb-2.5 font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-400">
              {t.overview.topReferrals}
            </p>
            {data?.topReferrals?.length ? (
              <div className="flex flex-wrap gap-2">
                {data.topReferrals.map((ref) => (
                  <span
                    key={ref.source}
                    className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.03] px-3 py-1 text-xs"
                  >
                    <span className="font-mono text-zinc-200">{ref.source}</span>
                    <span className="rounded-full bg-[#b6f04a]/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#b6f04a]">
                      {ref.count}
                    </span>
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-zinc-500">{t.overview.noData}</p>
            )}
          </div>
        </div>

        {/* Live Portfolio Controls */}
        <div className="studio-card flex flex-col justify-between gap-5 rounded-2xl p-5 lg:col-span-4">
          <div className="space-y-5">
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <Sliders className="h-4 w-4 text-[#b6f04a]" />
              <span>{t.overview.liveControls}</span>
            </div>

            {/* Availability Toggle */}
            <div className="rounded-2xl border border-white/10 bg-[#0a0b09]/80 p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-white">
                    {t.overview.availabilityLabel}
                  </p>
                  <p className="mt-0.5 text-xs text-zinc-400">
                    {t.overview.availabilityDesc}
                  </p>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={isAvailable}
                  disabled={updateSettings.isPending || !settings}
                  onClick={handleToggleAvailability}
                  className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border transition-colors ${
                    isAvailable
                      ? 'border-[#b6f04a] bg-[#b6f04a]/25'
                      : 'border-white/15 bg-white/10'
                  }`}
                >
                  <span
                    className={`inline-block h-5 w-5 transform rounded-full transition-transform ${
                      isAvailable
                        ? 'translate-x-6 bg-[#b6f04a] rtl:-translate-x-6'
                        : 'translate-x-1 bg-zinc-400 rtl:-translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Quick CV PDF Upload */}
            <div className="rounded-2xl border border-white/10 bg-[#0a0b09]/80 p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <FileText className="h-4 w-4 text-[#b6f04a]" />
                  <div>
                    <p className="text-sm font-semibold text-white">
                      {t.overview.cvUploadLabel}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-zinc-400">
                      {settings?.media?.cv ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5 text-[#b6f04a]" />
                          <span>{t.overview.cvUploaded}</span>
                        </>
                      ) : (
                        <span>{t.overview.cvMissing}</span>
                      )}
                    </p>
                  </div>
                </div>

                <input
                  ref={cvInputRef}
                  type="file"
                  accept="application/pdf"
                  onChange={handleCvUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={uploadMedia.isPending}
                  onClick={() => cvInputRef.current?.click()}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#b6f04a]/40 bg-[#b6f04a]/10 px-3 py-1.5 text-xs font-bold text-[#b6f04a] transition hover:bg-[#b6f04a] hover:text-[#080a08] disabled:opacity-50"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>
                    {uploadMedia.isPending ? '...' : t.overview.uploadCv}
                  </span>
                </button>
              </div>
            </div>
          </div>

          <Link
            href="/dashboard/projects/new"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#b6f04a] px-4 py-2.5 text-xs font-bold text-[#080a08] shadow-[0_0_24px_-6px_rgba(182,240,74,0.85)] transition hover:bg-[#c8f76c]"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Create New Project</span>
            <ArrowUpRight className="h-3.5 w-3.5 rtl:-scale-x-100" />
          </Link>
        </div>
      </div>

      {/* Recent Activity Feed */}
      <div className="studio-card rounded-2xl p-5">
        <div className="mb-4 flex items-center gap-2 text-sm font-bold text-white">
          <Activity className="h-4 w-4 text-[#b6f04a]" />
          <span>{t.overview.recentActivity}</span>
        </div>

        {data?.recentActivity?.length ? (
          <div className="divide-y divide-white/8">
            {data.recentActivity.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 py-2.5 text-xs"
              >
                <div className="flex items-center gap-2.5">
                  <span className="h-2 w-2 rounded-full bg-[#b6f04a]" />
                  <span className="font-mono font-semibold text-zinc-100">
                    {item.action}
                  </span>
                  {item.targetType && (
                    <span className="rounded-md border border-white/10 bg-white/[0.03] px-2 py-0.5 font-mono text-[10px] text-zinc-400">
                      {item.targetType}
                      {item.targetId ? ` #${item.targetId}` : ''}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3 font-mono text-[11px] text-zinc-500">
                  {item.actor?.name && <span>{item.actor.name}</span>}
                  <span>
                    {item.createdAt
                      ? new Date(item.createdAt).toLocaleString()
                      : ''}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-zinc-500">{t.overview.noData}</p>
        )}
      </div>
    </div>
  );
}
