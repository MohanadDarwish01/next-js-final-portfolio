'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  Eye,
  FolderKanban,
  Globe,
  Layers,
  MousePointerClick,
  Plus,
} from 'lucide-react';
import { getProjects } from '@/features/projects/services/projects.service';
import { getDashboardAnalyticsSummary } from '@/features/analytics/services/analytics.service';
import { adaptProjectsToCards } from '@/features/projects/adapters/portfolio.adapter';

export default function DashboardOverviewPage() {
  const [projects, setProjects] = useState([]);
  const [analytics, setAnalytics] = useState(null);

  useEffect(() => {
    Promise.all([
      getProjects({ limit: 5, sort: 'newest' }),
      getDashboardAnalyticsSummary(),
    ]).then(([projRes, stats]) => {
      setProjects(adaptProjectsToCards(projRes.items, 'en'));
      setAnalytics(stats);
    });
  }, []);

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            Studio Overview
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Manage modular projects, visual blocks, media assets, and starter templates.
          </p>
        </div>
        <Link
          href="/dashboard/projects"
          className="inline-flex items-center gap-2 rounded-full bg-[#b6f04a] px-5 py-2.5 text-xs font-bold text-[#0a0c0a] hover:brightness-110"
        >
          <Plus className="h-4 w-4" />
          <span>New Project</span>
        </Link>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Total Views', value: analytics?.totalViews?.toLocaleString() || '—', icon: Eye },
          { label: 'Live Demo Clicks', value: analytics?.liveDemoClicks?.toLocaleString() || '—', icon: MousePointerClick },
          { label: 'Published Projects', value: '20', icon: FolderKanban },
          { label: 'Block Types Available', value: '45+', icon: Layers },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="rounded-2xl border border-white/10 bg-[#101410] p-5">
              <div className="flex items-center justify-between text-zinc-400">
                <span className="text-xs font-medium">{kpi.label}</span>
                <Icon className="h-4 w-4 text-[#b6f04a]" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-white">{kpi.value}</p>
            </div>
          );
        })}
      </div>

      {/* Recent Projects */}
      <section className="rounded-2xl border border-white/10 bg-[#101410] p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-bold text-white">Recent Projects</h2>
          <Link href="/dashboard/projects" className="text-xs font-semibold text-[#b6f04a] hover:underline">
            Manage All →
          </Link>
        </div>
        <div className="divide-y divide-white/8">
          {projects.map((p) => (
            <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.image} alt={p.title} className="h-11 w-16 rounded-lg object-cover" />
                <div>
                  <p className="text-sm font-bold text-white">{p.title}</p>
                  <p className="text-xs text-zinc-400">
                    {p.category} · {p.year}
                    {p.hasInteractiveDemo && (
                      <span className="ms-2 inline-flex items-center gap-1 text-[#b6f04a]">
                        <Globe className="h-3 w-3" /> Interactive
                      </span>
                    )}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  href={`/dashboard/projects/${p.id}/edit`}
                  className="rounded-lg bg-[#b6f04a]/15 px-3 py-1.5 text-xs font-semibold text-[#b6f04a] hover:bg-[#b6f04a] hover:text-[#0a0c0a]"
                >
                  Open Builder
                </Link>
                <Link
                  href={`/projects/${p.slug}`}
                  target="_blank"
                  className="rounded-lg border border-white/10 p-1.5 text-zinc-400 hover:text-white"
                  aria-label="View public page"
                >
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
