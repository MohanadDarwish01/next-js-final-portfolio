'use client';

import { useEffect, useState } from 'react';
import { BarChart3, Download, Eye, GitBranch, MousePointerClick, Users } from 'lucide-react';
import {
  getDashboardAnalyticsSummary,
  getProjectAnalytics,
} from '@/features/analytics/services/analytics.service';
import { getProjects } from '@/features/projects/services/projects.service';
import { adaptProjectsToCards } from '@/features/projects/adapters/portfolio.adapter';

export default function DashboardAnalyticsPage() {
  const [summary, setSummary] = useState(null);
  const [projects, setProjects] = useState([]);
  const [selectedId, setSelectedId] = useState('honda-automotive');
  const [projectStats, setProjectStats] = useState(null);

  useEffect(() => {
    Promise.all([
      getDashboardAnalyticsSummary(),
      getProjects({ limit: 20 }),
    ]).then(([sum, projRes]) => {
      setSummary(sum);
      setProjects(adaptProjectsToCards(projRes.items, 'en'));
    });
  }, []);

  useEffect(() => {
    if (!selectedId) return;
    getProjectAnalytics(selectedId).then(setProjectStats);
  }, [selectedId]);

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold">Project Analytics (Simulated)</h1>
        <p className="text-sm text-zinc-400">
          Privacy-conscious event metrics distinguishing measured events from visitor estimates.
        </p>
      </div>

      {/* Global Summary */}
      <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {[
          { label: 'Measured Views', value: summary?.totalViews?.toLocaleString() || '—', icon: Eye },
          { label: 'Unique Est.', value: summary?.uniqueVisitorsEstimate?.toLocaleString() || '—', icon: Users },
          { label: 'Demo Clicks', value: summary?.liveDemoClicks?.toLocaleString() || '—', icon: MousePointerClick },
          { label: 'Repo Clicks', value: summary?.repoClicks?.toLocaleString() || '—', icon: GitBranch },
          { label: 'Downloads', value: summary?.assetDownloads?.toLocaleString() || '—', icon: Download },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="rounded-2xl border border-white/10 bg-[#101410] p-4">
              <div className="flex items-center justify-between text-zinc-400">
                <span className="text-[11px]">{card.label}</span>
                <Icon className="h-4 w-4 text-[#b6f04a]" />
              </div>
              <p className="mt-2 text-xl font-extrabold text-white">{card.value}</p>
            </div>
          );
        })}
      </div>

      {/* Per-Project Breakdown */}
      <div className="space-y-4 rounded-2xl border border-white/10 bg-[#101410] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-[#b6f04a]" />
            <h2 className="text-base font-bold text-white">Project Engagement Breakdown</h2>
          </div>
          <select
            aria-label="Select project for analytics"
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
            className="rounded-xl border border-white/12 bg-black/50 px-3 py-2 text-xs text-white focus:border-[#b6f04a] focus:outline-none"
          >
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>
        </div>

        {projectStats && (
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-3">
              <p className="font-mono text-xs text-zinc-400">SECTION COMPLETION</p>
              {projectStats.sectionEngagement.map((sec) => (
                <div key={sec.section} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-zinc-200">{sec.section}</span>
                    <span className="font-mono text-[#b6f04a]">{sec.completionRate}%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-[#b6f04a]"
                      style={{ width: `${sec.completionRate}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-3">
              <p className="font-mono text-xs text-zinc-400">RECENT DAILY VIEWS</p>
              <div className="space-y-2">
                {projectStats.dailyTrend.map((day) => (
                  <div
                    key={day.date}
                    className="flex items-center justify-between rounded-xl border border-white/8 bg-black/30 px-3.5 py-2 text-xs"
                  >
                    <span className="font-mono text-zinc-400">{day.date}</span>
                    <div className="flex gap-4 font-mono">
                      <span className="text-white">{day.views} views</span>
                      <span className="text-[#b6f04a]">{day.demoClicks} demo clicks</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
