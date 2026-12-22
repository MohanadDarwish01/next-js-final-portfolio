import { cloneData, getMockStore, simulateLatency } from '@/features/projects/services/mockStore';

/**
 * Fetch analytics for a specific project.
 * Future API: GET /api/v1/analytics/projects/:id
 */
export async function getProjectAnalytics(projectId) {
  await simulateLatency(40);
  const store = getMockStore();
  const existing = store.analytics.byProjectId[projectId];

  if (existing) {
    return cloneData(existing);
  }

  // Deterministic baseline for projects without custom series
  return {
    projectId,
    views: 1240,
    uniqueVisitorsEstimate: 890,
    demoClicks: 185,
    repoClicks: 92,
    assetDownloads: 44,
    avgDurationSeconds: 175,
    sectionEngagement: [
      { section: 'Project Overview', completionRate: 86 },
      { section: 'Visual Showcase', completionRate: 71 },
    ],
    dailyTrend: [
      { date: '2025-02-10', views: 42, demoClicks: 6 },
      { date: '2025-02-11', views: 51, demoClicks: 8 },
      { date: '2025-02-12', views: 63, demoClicks: 11 },
      { date: '2025-02-13', views: 58, demoClicks: 9 },
      { date: '2025-02-14', views: 74, demoClicks: 14 },
    ],
  };
}

/**
 * Fetch portfolio-wide analytics summary for the Dashboard Overview.
 */
export async function getDashboardAnalyticsSummary() {
  await simulateLatency(40);
  return cloneData(getMockStore().analytics.summary);
}

/**
 * Simulated client-side event tracking (increments in-memory counters).
 */
export async function trackProjectEvent(projectId, eventType) {
  const store = getMockStore();
  const summary = store.analytics.summary;
  if (eventType === 'view') summary.totalViews += 1;
  if (eventType === 'demo_click') summary.liveDemoClicks += 1;
  if (eventType === 'repo_click') summary.repoClicks += 1;
  if (eventType === 'asset_download') summary.assetDownloads += 1;

  const entry = store.analytics.byProjectId[projectId];
  if (entry) {
    if (eventType === 'view') entry.views += 1;
    if (eventType === 'demo_click') entry.demoClicks += 1;
    if (eventType === 'repo_click') entry.repoClicks += 1;
    if (eventType === 'asset_download') entry.assetDownloads += 1;
  }

  return { tracked: true, projectId, eventType };
}
